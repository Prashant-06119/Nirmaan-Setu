import {authed} from '@/lib/supabase';
import {adminClient,boundedJson,err,errorResponse} from '@/lib/server';
import {billingConfigured,providerPlan,razorpay} from '@/lib/billing';
import {z} from 'zod';
export async function POST(req:Request){try{
 const {user}=await authed(req);if(!billingConfigured())return err('Razorpay test billing is not configured.',503);
 const b=z.object({action:z.enum(['checkout','cancel']),plan:z.enum(['starter','business']).optional()}).parse(await boundedJson(req,3000));const db=adminClient();
 const {data:current,error}=await db.from('subscriptions').select('*').eq('owner_id',user.id).maybeSingle();if(error)return err('Billing database unavailable.',503);
 if(b.action==='cancel'){if(!current?.provider_subscription_id)return err('No test subscription found.');const data=await razorpay('subscriptions/'+encodeURIComponent(current.provider_subscription_id)+'/cancel',{cancel_at_cycle_end:0});await db.from('subscriptions').update({status:'cancelled',plan:'free',checkout_url:null}).eq('owner_id',user.id).eq('provider_subscription_id',data.id);return Response.json({ok:true})}
 if(!b.plan)return err('Select a paid plan.');
 if(current?.provider_subscription_id&&!['cancelled','completed','expired'].includes(current.status)){if(current.pending_plan===b.plan&&current.checkout_url&&current.status==='created')return Response.json({url:current.checkout_url});return err('Cancel your existing test subscription before choosing another plan.');}
 // Prevent concurrent checkout creation by reserving a database row before calling the provider.
 const reservation={owner_id:user.id,plan:'free',status:'creating',pending_plan:b.plan,provider_subscription_id:null,checkout_url:null};
 const lock=current?await db.from('subscriptions').update(reservation).eq('owner_id',user.id).eq('status',current.status).neq('status','creating').select('owner_id').maybeSingle():await db.from('subscriptions').insert(reservation).select('owner_id').maybeSingle();
 if(lock.error||!lock.data)return err('Checkout already in progress. Try again shortly.',409);
 try{const data=await razorpay('subscriptions',{plan_id:providerPlan(b.plan),total_count:12,quantity:1,customer_notify:1,notes:{nirmaan_owner:user.id}});
 const url=z.string().url().refine(u=>/^https:\/\/(rzp\.io|razorpay\.com|pages\.razorpay\.com)\//.test(u)).parse(data.short_url);
 const result=await db.from('subscriptions').update({provider_subscription_id:data.id,status:'created',checkout_url:url}).eq('owner_id',user.id).eq('status','creating');if(result.error)throw Error('Could not record test checkout.');
 return Response.json({url});
 }catch(e){await db.from('subscriptions').update({status:'expired'}).eq('owner_id',user.id).eq('status','creating');throw e;}
 }catch(e){return errorResponse(e)}}
