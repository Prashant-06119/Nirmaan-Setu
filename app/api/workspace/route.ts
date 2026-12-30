import {authed} from '@/lib/supabase';
import {adminClient,boundedJson,err,errorResponse} from '@/lib/server';
import {z} from 'zod';
import {currentSite,requestedSite} from '@/lib/site-scope';
const noStore={'Cache-Control':'no-store'};
export async function GET(req:Request){try{
 const {client,user}=await authed(req);const site=await currentSite(client,user.id,requestedSite(req));
 let turnsQuery=client.from('workspace_turns').select('id,request,summary,questions,created_at').eq('owner_id',user.id);turnsQuery=site?turnsQuery.eq('storefront_id',site.id):turnsQuery.is('storefront_id',null);
 const [turns,enquiries,media,usage]=await Promise.all([
  turnsQuery.order('created_at',{ascending:false}).limit(50),
  site?client.from('customer_enquiries').select('id,name,contact,message,status,created_at').eq('owner_id',user.id).eq('slug',site.slug).order('created_at',{ascending:false}).limit(100):Promise.resolve({data:[],error:null}),
  client.from('media_assets').select('id,path,bytes,created_at').eq('owner_id',user.id).eq('status','ready').order('created_at',{ascending:false}).limit(100),
  client.from('ai_credits').select('id,kind,status,model,input_tokens,output_tokens,created_at').eq('owner_id',user.id).order('created_at',{ascending:false}).limit(30)
 ]);
 if([turns,enquiries,media,usage].some(x=>x.error))return err('Advanced workspace unavailable. Apply the latest NirmaanSetu migration.',503);
 return Response.json({turns:turns.data,enquiries:enquiries.data,media:media.data,usage:usage.data},{headers:noStore});
}catch(e){return errorResponse(e)}}
export async function POST(req:Request){try{
 const {user,client}=await authed(req);const site=await currentSite(client,user.id,requestedSite(req));
 const body=z.discriminatedUnion('action',[
  z.object({action:z.literal('clear-conversation')}).strict(),
  z.object({action:z.literal('enquiry-status'),id:z.uuid(),status:z.enum(['new','read','resolved'])}).strict(),
  z.object({action:z.literal('delete-enquiry'),id:z.uuid()}).strict()
 ]).parse(await boundedJson(req,4000));
 const admin=adminClient();
 if(body.action==='clear-conversation'){
  const q=admin.from('workspace_turns').delete().eq('owner_id',user.id);const {error}=await (site?q.eq('storefront_id',site.id):q.is('storefront_id',null));return error?err('Unable to clear conversation.',503):Response.json({ok:true},{headers:noStore});
 }
 if(!site)return err('Enquiry not found.',404);
 const result=body.action==='delete-enquiry'
  ?await admin.from('customer_enquiries').delete().eq('owner_id',user.id).eq('id',body.id).select('id').maybeSingle()
  :await admin.from('customer_enquiries').update({status:body.status}).eq('owner_id',user.id).eq('id',body.id).select('id').maybeSingle();
 return result.error?err('Enquiry update unavailable.',503):!result.data?err('Enquiry not found.',404):Response.json({ok:true},{headers:noStore});
}catch(e){return errorResponse(e)}}
