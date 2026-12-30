import {currentSite,requestedSite} from '@/lib/site-scope';
import {authed} from '@/lib/supabase';
import {boundedJson,boundedForm,errorResponse,err,adminClient} from '@/lib/server';
import {understand,transcribe,validAudio,aiConfig} from '@/lib/ai';
import {storeSchema,languages,plans,type Plan} from '@/lib/schema';
import {z} from 'zod';
import {followUpSchema} from '@/lib/ai-contract';
export const maxDuration=60;
export async function POST(req:Request){try{
 const {user,client}=await authed(req);const site=await currentSite(client,user.id,requestedSite(req));const kind=req.headers.get('content-type')?.includes('multipart/form-data')?'transcribe':'generate';
 const config=aiConfig(kind);if(!config.key)return err('AI or speech provider not configured.',503);
 let requestKey=z.uuid().parse(req.headers.get('x-request-id')||crypto.randomUUID());let audio:File|undefined;let language:string='Hinglish';let input:z.infer<typeof bodySchema>|undefined;
 if(kind==='transcribe'){const form=await boundedForm(req,4_000_000);const a=form.get('audio');if(!(a instanceof File)||!validAudio(a))return err('Upload supported audio up to 3.75 MB.');audio=a;language=z.enum(languages).parse(form.get('language')||'Hinglish')}
 else input=bodySchema.parse(await boundedJson(req));
 const admin=adminClient();const cap=Number(process.env.AI_GLOBAL_DAILY_LIMIT||'30');if(!Number.isInteger(cap)||cap<1||cap>10000)return err('AI quota not configured correctly.',503);
 const {data:id,error}=await admin.rpc('reserve_ai_credit_v3',{p_user:user.id,p_kind:kind,p_global_daily:cap,p_request:requestKey});if(error)return err('Usage service unavailable. Apply all NirmaanSetu migrations.',503);if(id===-1)return err('This request was already received. Check your workspace before starting another request.',409);if(id==null)return err('AI credits or request quota exhausted. Try later.',429);
 try{
  let result:Record<string,unknown>,usage={input:0,output:0},modelUsed=config.model;
  if(audio){result={text:await transcribe(audio,language)}}else{
   const generated=await understand(input!);
   const {data:subscription,error:subError}=await admin.from('subscriptions').select('plan,status').eq('owner_id',user.id).maybeSingle();
   if(subError)throw Error('Subscription service unavailable.');
   const plan=(subscription?.status==='active'?subscription.plan:'free') as Plan;
   if(generated.store.products.length>(plans[plan]||plans.free).products)throw Error('Your AI proposal exceeds your product plan limit. Try adding fewer products.');
   result=generated;usage=generated.usage;modelUsed=generated.modelUsed;
   if(input!.remember){const logged=await admin.rpc('append_site_turn',{p_user:user.id,p_site:site?.id||null,p_request:input!.transcript.slice(0,1500),p_summary:generated.summary,p_questions:generated.questions});result.conversationSaved=!logged.error;}
  }
  const completed=await admin.from('ai_credits').update({status:'succeeded',completed_at:new Date().toISOString(),model:modelUsed,input_tokens:usage.input,output_tokens:usage.output}).eq('id',id).eq('owner_id',user.id);
  if(completed.error)throw Error('Usage accounting unavailable. No draft was changed.');
  return Response.json(result,{headers:{'Cache-Control':'no-store'}});
 }catch(e){await admin.from('ai_credits').update({status:'failed',completed_at:new Date().toISOString(),model:config.model}).eq('id',id).eq('owner_id',user.id);return errorResponse(e)}
 }catch(e){return errorResponse(e)}}
const bodySchema=z.object({transcript:z.string().trim().min(3).max(6000),current:storeSchema,language:z.enum(languages),history:followUpSchema.optional(),remember:z.boolean().optional()});
