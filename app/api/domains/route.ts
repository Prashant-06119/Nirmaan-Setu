import {authed} from '@/lib/supabase';
import {adminClient,boundedJson,errorResponse,err} from '@/lib/server';
import {currentSite,requestedSite} from '@/lib/site-scope';
import {validDomain,dnsRecord} from '@/lib/domain-policy';
import {Resolver} from 'node:dns/promises';
import {z} from 'zod';
export const maxDuration=15;
const noStore={'Cache-Control':'no-store'};
export async function GET(req:Request){try{
 const {user,client}=await authed(req);const site=await currentSite(client,user.id,requestedSite(req));if(!site)return Response.json({domains:[]},{headers:noStore});
 const {data,error}=await client.from('storefront_domains').select('id,hostname,status,token,verified_at').eq('owner_id',user.id).eq('storefront_id',site.id).order('created_at',{ascending:false});if(error)return err('Domain service unavailable.',503);return Response.json({domains:data},{headers:noStore});
}catch(e){return errorResponse(e)}}
export async function POST(req:Request){try{
 const {user,client}=await authed(req);const site=await currentSite(client,user.id,requestedSite(req));if(!site)return err('Save your storefront first.');
 const b=z.discriminatedUnion('action',[z.object({action:z.literal('request'),hostname:z.string().max(254)}),z.object({action:z.literal('verify'),id:z.uuid()}),z.object({action:z.literal('remove'),id:z.uuid()})]).parse(await boundedJson(req,2000));
 const admin=adminClient();
 if(b.action==='request'){
  const host=validDomain(b.hostname);if(!host)return err('Enter an owned public hostname, without a URL or path.');
  const {data,error}=await admin.rpc('request_storefront_domain',{p_user:user.id,p_site:site.id,p_hostname:host});if(error||!data)return err('Domain request unavailable or already connected.',409);
  return Response.json({id:data},{headers:noStore});
 }
 const {data:domain,error}=await admin.from('storefront_domains').select('id,hostname,status,token').eq('id',b.id).eq('owner_id',user.id).eq('storefront_id',site.id).maybeSingle();if(error||!domain)return err('Domain not found.',404);
 if(b.action==='remove'){const deleted=await admin.from('storefront_domains').delete().eq('id',domain.id).eq('owner_id',user.id).eq('storefront_id',site.id);return deleted.error?err('Unable to remove mapping.',503):Response.json({ok:true},{headers:noStore});}
 if(domain.status==='active')return Response.json({status:'active'},{headers:noStore});
 const now=new Date().toISOString();const past=new Date(Date.now()-60000).toISOString();
 const lock=await admin.from('storefront_domains').update({last_checked:now}).eq('id',domain.id).eq('owner_id',user.id).neq('status','active').or('last_checked.is.null,last_checked.lt.'+past).select('id').maybeSingle();if(lock.error)return err('Domain verification unavailable.',503);if(!lock.data)return err('Wait a minute before checking DNS again.',429);
 const resolver=new Resolver({timeout:2500,tries:1});let records:string[][]=[];try{records=await resolver.resolveTxt(dnsRecord(domain.hostname))}catch{}
 if(!records.some(r=>r.join('')==='nirmaan='+domain.token))return err('TXT ownership record not found yet. Check your DNS provider and try later.',409);
 const updated=await admin.from('storefront_domains').update({status:'dns_verified',verified_at:now}).eq('id',domain.id).eq('owner_id',user.id).eq('storefront_id',site.id).neq('status','active');if(updated.error)return err('Unable to record DNS proof.',503);
 return Response.json({status:'dns_verified',message:'DNS proof verified. Hosting attachment and TLS verification are still required.'},{headers:noStore});
}catch(e){return errorResponse(e)}}
