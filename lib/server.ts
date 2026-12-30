import 'server-only';
import {createClient} from '@supabase/supabase-js';
export function adminClient(){if(!process.env.NEXT_PUBLIC_SUPABASE_URL||!process.env.SUPABASE_SERVICE_ROLE_KEY)throw Error('Server database key is not configured.');return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}})}
export function err(message:string,status=400){return Response.json({error:message},{status,headers:{'Cache-Control':'no-store'}})}
export async function boundedBody(req:Request,max:number){const declared=Number(req.headers.get('content-length'));if(declared>max)throw Error('Request too large.');if(!req.body)throw Error('Empty request.');const reader=req.body.getReader();let size=0;const parts:Uint8Array[]=[];while(true){const r=await reader.read();if(r.done)break;size+=r.value.byteLength;if(size>max){await reader.cancel();throw Error('Request too large.')}parts.push(r.value)}return Buffer.concat(parts);}
export async function boundedJson(req:Request,max=1_500_000){return JSON.parse((await boundedBody(req,max)).toString('utf8'))}
export async function boundedForm(req:Request,max:number){const bytes=await boundedBody(req,max);return new Response(new Uint8Array(bytes),{headers:{'content-type':req.headers.get('content-type')||''}}).formData()}
const safeErrors:Record<string,number>={
 'Storefront not found.':404,'Storefront service unavailable. Apply the latest NirmaanSetu migration.':503,'Sign in required.':401,'Supabase is not configured.':503,'Server database key is not configured.':503,
 'AI generation is not configured.':503,'Speech transcription is not configured.':503,
 'AI provider quota or rate limit reached. Try later.':429,'AI credentials rejected by provider. Check server configuration.':503,
 'AI provider request failed. Check configured model or try later.':502,
 'AI provider returned an invalid response.':502,'AI provider response is too large.':502,'AI provider returned invalid JSON.':502,
 'AI returned an incomplete proposal. Try a shorter description.':502,
 'AI returned an invalid proposal. Your draft was not changed. Try a shorter, more specific request.':502,
 'Upload supported audio up to 3.75 MB.':400,'No speech detected. Try again or type your description.':422,
 'Subscription service unavailable.':503,'Usage accounting unavailable. No draft was changed.':503,
 'Your AI proposal exceeds your product plan limit. Try adding fewer products.':400,
 'Razorpay test billing is not configured. Live payments are disabled.':503,
 'Razorpay test request failed. Check test keys and plan configuration.':502,
 'Could not record test checkout.':503,'Request too large.':413,'Empty request.':400
};
export function errorResponse(e:unknown){const m=e instanceof Error?e.message:'';
 if(Object.hasOwn(safeErrors,m))return err(m,safeErrors[m]);
 if(e instanceof SyntaxError||e instanceof Error&&e.name==='ZodError')return err('Invalid request data.');
 if(e instanceof Error&&(e.name==='TimeoutError'||e.name==='AbortError'))return err('Service request timed out. Please try again.',504);
 return err('Service temporarily unavailable. Please try again.',503);
}
