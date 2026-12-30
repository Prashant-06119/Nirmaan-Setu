import {after} from 'next/server';
import {z} from 'zod';
import {authed} from '@/lib/supabase';
import {adminClient,boundedJson,errorResponse,err} from '@/lib/server';
import {currentSite,requestedSite} from '@/lib/site-scope';
import {aiConfig,understand} from '@/lib/ai';
import {storeSchema,languages,plans,type Plan} from '@/lib/schema';
import {followUpSchema} from '@/lib/ai-contract';
export const maxDuration=60;
const noStore={'Cache-Control':'no-store'};
const bodySchema=z.object({transcript:z.string().trim().min(3).max(6000),language:z.enum(languages),history:followUpSchema.optional(),remember:z.boolean().optional(),baseRevision:z.iso.datetime({offset:true})});
const storedSchema=bodySchema.extend({current:storeSchema});
async function runJob(owner:string,id:string){
 const db=adminClient();
 // Atomic single claim, including after duplicate transport retries.
 const claimed=await db.from('generation_jobs').update({state:'running',started_at:new Date().toISOString()}).eq('id',id).eq('owner_id',owner).eq('state','queued').select('id,input,credit_id,storefront_id').maybeSingle();
 if(claimed.error||!claimed.data)return;const job=claimed.data;let model=aiConfig('generate').model;
 try{
  const input=storedSchema.parse(job.input);const result=await understand(input);model=result.modelUsed;
  const subscription=await db.from('subscriptions').select('plan,status').eq('owner_id',owner).maybeSingle();if(subscription.error)throw Error('Subscription service unavailable.');
  const plan=(subscription.data?.status==='active'?subscription.data.plan:'free') as Plan;
  if(result.store.products.length>(plans[plan]||plans.free).products)throw Error('Your AI proposal exceeds your product plan limit. Try adding fewer products.');
  const usage=await db.from('ai_credits').update({status:'succeeded',completed_at:new Date().toISOString(),model,input_tokens:result.usage.input,output_tokens:result.usage.output}).eq('id',job.credit_id).eq('owner_id',owner);
  if(usage.error)throw Error('Usage accounting unavailable. No draft was changed.');
  let conversationSaved:boolean|undefined;
  if(input.remember){const logged=await db.rpc('append_site_turn',{p_user:owner,p_site:job.storefront_id,p_request:input.transcript.slice(0,1500),p_summary:result.summary,p_questions:result.questions});conversationSaved=!logged.error;}
  await db.from('generation_jobs').update({state:'succeeded',input:null,result:{...result,conversationSaved},completed_at:new Date().toISOString()}).eq('id',id).eq('owner_id',owner).eq('state','running');
 }catch(e){
  const safe=await errorResponse(e).json();
  await db.from('ai_credits').update({status:'failed',completed_at:new Date().toISOString(),model}).eq('id',job.credit_id).eq('owner_id',owner);
  await db.from('generation_jobs').update({state:'failed',input:null,error_message:safe.error,completed_at:new Date().toISOString()}).eq('id',id).eq('owner_id',owner).eq('state','running');
 }
}
export async function POST(req:Request){try{
 const {client,user}=await authed(req);const site=await currentSite(client,user.id,requestedSite(req));if(!site)return err('Save your private storefront before using background generation.',409);
 if(!aiConfig('generate').key)return err('AI provider not configured.',503);
 const body=bodySchema.parse(await boundedJson(req,20000));
 if(new Date(body.baseRevision).getTime()!==new Date(site.updated_at).getTime())return err('Draft changed. Reload before starting a background job.',409);
 const cap=Number(process.env.AI_GLOBAL_DAILY_LIMIT||'30');if(!Number.isInteger(cap)||cap<1||cap>10000)return err('AI quota not configured.',503);
 const key=z.uuid().parse(req.headers.get('x-request-id')||crypto.randomUUID()),db=adminClient();
 const expired=await db.rpc('expire_generation_jobs',{p_user:user.id});if(expired.error)return err('Background service unavailable. Apply the latest migration.',503);
 const queued=await db.rpc('enqueue_generation',{p_user:user.id,p_site:site.id,p_request:key,p_input:{...body,current:storeSchema.parse(site.draft)},p_cap:cap});
 if(queued.error){if(queued.error.message.includes('already active'))return err('A background generation is already active. Check AI activity.',409);if(queued.error.message.includes('Draft conflict'))return err('Draft changed. Reload before starting a background job.',409);return err('Background generation unavailable.',503);}
 if(!queued.data)return err('AI credits or request quota exhausted. Try later.',429);
 const owner=user.id,id=String(queued.data);after(()=>runJob(owner,id));
 return Response.json({id,state:'queued'},{status:202,headers:noStore});
}catch(e){return errorResponse(e)}}
export async function GET(req:Request){try{
 const {client,user}=await authed(req);const site=await currentSite(client,user.id,requestedSite(req));if(!site)return Response.json({jobs:[]},{headers:noStore});
 const db=adminClient();const expired=await db.rpc('expire_generation_jobs',{p_user:user.id});if(expired.error)return err('Background service unavailable.',503);
 const value=new URL(req.url).searchParams.get('id');
 const fields='id,state,error_message,base_revision,created_at,completed_at';
 if(value){const id=z.uuid().parse(value);const q=await client.from('generation_jobs').select(fields+',result').eq('id',id).eq('owner_id',user.id).eq('storefront_id',site.id).maybeSingle();if(q.error||!q.data)return err('Job not found.',404);return Response.json({job:q.data},{headers:noStore});}
 const q=await client.from('generation_jobs').select(fields).eq('owner_id',user.id).eq('storefront_id',site.id).order('created_at',{ascending:false}).limit(10);if(q.error)return err('Unable to load generation jobs.',503);return Response.json({jobs:q.data},{headers:noStore});
}catch(e){return errorResponse(e)}}
