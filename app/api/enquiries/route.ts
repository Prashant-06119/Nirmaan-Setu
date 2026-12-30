import {createHmac} from 'node:crypto';
import {z} from 'zod';
import {adminClient,boundedJson,err,errorResponse} from '@/lib/server';
const schema=z.object({slug:z.string().regex(/^[a-z0-9-]{1,80}$/),name:z.string().trim().min(1).max(100),contact:z.string().trim().min(3).max(160).refine(x=>/^\+?[\d ()-]{8,20}$/.test(x)||z.email().safeParse(x).success),message:z.string().trim().min(5).max(1000),consent:z.literal(true),website:z.literal('').optional()}).strict();
export async function POST(req:Request){try{
 const body=schema.parse(await boundedJson(req,5000));const secret=process.env.ANALYTICS_HASH_SECRET;
 if(!secret||secret.length<32)return err('Enquiry service unavailable.',503);
 // Use the platform-forwarded key where available; shared fallback is intentionally conservative.
 const address=(req.headers.get('x-vercel-forwarded-for')||'unverified').split(',')[0].trim().slice(0,100);
 const subject=createHmac('sha256',secret).update('enquiry:'+new Date().toISOString().slice(0,10)+':'+address).digest('hex');
 const {data,error}=await adminClient().rpc('record_customer_enquiry',{p_slug:body.slug,p_name:body.name,p_contact:body.contact,p_message:body.message,p_subject:subject});
 if(error)return err('Enquiry service unavailable.',503);if(!data)return err('This shop cannot receive more enquiries right now.',429);
 return Response.json({ok:true},{headers:{'Cache-Control':'no-store'}});
}catch(e){return errorResponse(e)}}
