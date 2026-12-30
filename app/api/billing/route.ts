import {authed} from '@/lib/supabase';
import {adminClient,boundedJson,err,errorResponse} from '@/lib/server';
import {billingConfigured,providerPlan,razorpay} from '@/lib/billing';
import {z} from 'zod';
import {terminalSubscription,subscriptionId,safeCheckoutUrl} from '@/lib/billing-policy';
export async function POST(req:Request){try{
 const {user}=await authed(req);if(!billingConfigured())return err('Razorpay test billing is not configured.',503);
 const b=z.object({action:z.enum(['checkout','cancel']),plan:z.enum(['starter','business']).optional()}).parse(await boundedJson(req,3000));const db=adminClient();
 const {data:current,error}=await db.from('subscriptions').select('*').eq('owner_id',user.id).maybeSingle();if(error)return err('Billing database unavailable.',503);
 if(b.action==='cancel'){
  if(!subscriptionId(current?.provider_subscription_id))return err('No test subscription found.');
  const sid=current.provider_subscription_id,checkedAt=new Date().toISOString();
  let data=await razorpay('subscriptions/'+sid);
  if(!terminalSubscription(data.status))data=await razorpay('subscriptions/'+sid+'/cancel',{cancel_at_cycle_end:0});
  if(data.id!==sid||!terminalSubscription(data.status))return err('Cancellation not yet confirmed by Razorpay. Refresh and retry.',502);
  const updated=await db.from('subscriptions').update({status:data.status,plan:'free',checkout_url:null,updated_at:new Date().toISOString(),provider_checked_at:checkedAt}).eq('owner_id',user.id).eq('provider_subscription_id',sid).select('owner_id').maybeSingle();
  if(updated.error||!updated.data)return err('Razorpay cancelled the test subscription, but sync failed. Retry to reconcile.',503);
  return Response.json({ok:true},{headers:{'Cache-Control':'no-store'}})
 }
 if(!b.plan)return err('Select a paid plan.');
 if(current?.status==='creating')return err('A previous checkout may still exist. Contact support to reconcile before creating another.',409);
 if(current?.provider_subscription_id&&!terminalSubscription(current.status)){if(current.pending_plan===b.plan&&safeCheckoutUrl(current.checkout_url)&&current.status==='created')return Response.json({url:current.checkout_url},{headers:{'Cache-Control':'no-store'}});return err('Cancel your existing test subscription before choosing another plan.');}
 // Prevent concurrent checkout creation by reserving a database row before calling the provider.
 const reservation={owner_id:user.id,plan:'free',status:'creating',pending_plan:b.plan,provider_subscription_id:null,checkout_url:null,updated_at:new Date().toISOString(),provider_checked_at:null};
 const lock=current?await db.from('subscriptions').update(reservation).eq('owner_id',user.id).eq('status',current.status).neq('status','creating').select('owner_id').maybeSingle():await db.from('subscriptions').insert(reservation).select('owner_id').maybeSingle();
 if(lock.error||!lock.data)return err('Checkout already in progress. Try again shortly.',409);
 // A provider timeout can be ambiguous: keep the reservation so retries cannot create duplicates.
 const data=await razorpay('subscriptions',{plan_id:providerPlan(b.plan),total_count:12,quantity:1,customer_notify:1,notes:{nirmaan_owner:user.id}});
 if(!subscriptionId(data.id)||data.plan_id!==providerPlan(b.plan)||!safeCheckoutUrl(data.short_url))return err('Checkout response could not be verified. Contact support before retrying.',502);
 const result=await db.from('subscriptions').update({provider_subscription_id:data.id,status:'created',checkout_url:data.short_url,updated_at:new Date().toISOString()}).eq('owner_id',user.id).eq('status','creating').select('owner_id').maybeSingle();
 if(result.error||!result.data)return err('Checkout may exist but could not be recorded. Contact support before retrying.',503);
 return Response.json({url:data.short_url},{headers:{'Cache-Control':'no-store'}});
 }catch(e){return errorResponse(e)}}
