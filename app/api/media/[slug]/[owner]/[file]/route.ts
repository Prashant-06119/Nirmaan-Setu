import {assetPath,bucket,storeSchema} from '@/lib/schema';
import {adminClient,err} from '@/lib/server';
export const dynamic='force-dynamic';
export async function GET(_req:Request,{params}:{params:Promise<{slug:string;owner:string;file:string}>}){
 try{const {slug,owner,file}=await params;const path=assetPath('asset:'+owner+'/'+file);if(!path||!(/^[a-z0-9-]{1,80}$/.test(slug)))return err('Image not found.',404);
 const admin=adminClient();const {data,error}=await admin.from('published_storefronts').select('content').eq('slug',slug).maybeSingle();if(error||!data)return err('Image not found.',404);
 const store=storeSchema.safeParse(data.content);if(!store.success||(store.data.logo!=='asset:'+path&&!store.data.products.some(p=>p.image==='asset:'+path)&&!store.data.gallery?.some(g=>g.image==='asset:'+path)))return err('Image not found.',404);
 const ownerCheck=await admin.from('storefronts').select('owner_id').eq('slug',slug).maybeSingle();if(ownerCheck.error||ownerCheck.data?.owner_id!==owner)return err('Image not found.',404);const ready=await admin.from('media_assets').select('id').eq('owner_id',owner).eq('path',path).eq('status','ready').maybeSingle();if(ready.error||!ready.data)return err('Image not found.',404);const result=await admin.storage.from(bucket).download(path);if(result.error||!result.data)return err('Image not found.',404);
 return new Response(result.data,{headers:{'Content-Type':'image/webp','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}})
 }catch{return err('Image unavailable.',404)}
}
