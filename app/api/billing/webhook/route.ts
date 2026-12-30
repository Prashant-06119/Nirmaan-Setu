import {adminClient,err,boundedBody} from '@/lib/server';
import {billingConfigured,providerPlan,razorpay,signedWebhook} from '@/lib/billing';
export async function POST(req:Request){try{if(!billingConfigured())return err('Webhook unavailable.',503);
 if(Number(req.headers.get('content-length'))>100000)return err('Payload too large.',413);
 const raw=await boundedBody(req,100000);
 if(!signedWebhook(raw,req.headers.get('x-razorpay-signature')||''))return err('Invalid signature.',401);
 const event=JSON.parse(raw.toString('utf8')),id=req.headers.get('x-razorpay-event-id');if(!id||id.length>160)return err('Missing event id.');
 if(!String(event.event).startsWith('subscription.'))return Response.json({ok:true});
 const sid=event.payload?.subscription?.entity?.id;if(typeof sid!=='string'||!/^sub_[A-Za-z0-9]+$/.test(sid))return err('Missing subscription.');
 const db=adminClient();const {data:current,error}=await db.from('subscriptions').select('pending_plan').eq('provider_subscription_id',sid).maybeSingle();if(error)return err('Billing database unavailable.',503);if(!current)return Response.json({ok:true});
 const checkedAt=new Date().toISOString();const fetched=await razorpay('subscriptions/'+sid);if(fetched.id!==sid||fetched.plan_id!==providerPlan(current.pending_plan))return err('Plan mismatch.',400);
 const result=await db.rpc('apply_subscription_event',{p_event:id,p_subscription:sid,p_plan:current.pending_plan,p_status:fetched.status,p_checked_at:checkedAt});if(result.error)return err('Webhook transaction failed.',503);return Response.json({ok:true});
 }catch(e){return err(e instanceof Error&&e.message.includes('too large')?'Payload too large.':'Webhook processing unavailable.',e instanceof Error&&e.message.includes('too large')?413:503)}}
