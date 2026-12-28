import {z} from 'zod';
import {createHmac} from 'node:crypto';
import {adminClient,boundedJson,err,errorResponse} from '@/lib/server';
export async function POST(req:Request){try{
 const b=z.object({slug:z.string().regex(/^[a-z0-9-]{1,80}$/),kind:z.enum(['pageview','product','whatsapp','phone','qr']),product_id:z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/).optional()}).parse(await boundedJson(req,3000));
 const secret=process.env.ANALYTICS_HASH_SECRET||process.env.SUPABASE_SERVICE_ROLE_KEY;if(!secret)return err('Analytics not configured.',503);
 const ip=(req.headers.get('x-vercel-forwarded-for')||req.headers.get('x-forwarded-for')||'local').split(',')[0].trim().slice(0,100);
 const subject=createHmac('sha256',secret).update(new Date().toISOString().slice(0,10)+':'+ip).digest('hex');
 const {data,error}=await adminClient().rpc('record_shop_event',{p_slug:b.slug,p_kind:b.kind,p_product_id:b.product_id||null,p_subject:subject});
 if(error)return err('Analytics unavailable.',503);if(!data)return err('Event not accepted.',429);return Response.json({ok:true});
 }catch(e){return errorResponse(e)}}
