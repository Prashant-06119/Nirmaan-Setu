import {randomUUID} from 'node:crypto';
import sharp from 'sharp';
import {authed} from '@/lib/supabase';
import {adminClient,boundedForm,err,errorResponse} from '@/lib/server';
import {bucket} from '@/lib/schema';
export const runtime='nodejs';
export async function POST(req:Request){try{
 const {user}=await authed(req);
 const form=await boundedForm(req,4_000_000),file=form.get('image');
 if(!(file instanceof File)||!/^image\/(jpeg|png|webp)$/.test(file.type)||!file.size||file.size>3_750_000)return err('Upload a JPG, PNG or WebP image up to 3.75 MB.');
 let data:Buffer;try{const img=sharp(Buffer.from(await file.arrayBuffer()),{limitInputPixels:25_000_000,failOn:'error'});const meta=await img.metadata();if(!['jpeg','png','webp'].includes(meta.format||'')||(meta.pages||1)>1)throw Error('Unsupported image');data=await img.rotate().resize({width:1200,height:1200,fit:'inside',withoutEnlargement:true}).webp({quality:82}).toBuffer()}catch{return err('Invalid or unsupported image.')}
 if(data.length>2_000_000)return err('Image is too large after compression.',413);
 const admin=adminClient(),path=user.id+'/'+randomUUID()+'.webp';
 const reservation=await admin.rpc('reserve_media_asset',{p_user:user.id,p_path:path,p_bytes:data.length});if(reservation.error)return err('Media quota service unavailable.',503);if(!reservation.data)return err('Image storage or upload quota reached.',429);
 const upload=await admin.storage.from(bucket).upload(path,data,{contentType:'image/webp',upsert:false});
 if(upload.error){await admin.from('media_assets').delete().eq('path',path);return err('Image upload failed.',503)}
 const ready=await admin.from('media_assets').update({status:'ready'}).eq('path',path).eq('owner_id',user.id);
 if(ready.error){const r=await admin.storage.from(bucket).remove([path]);if(!r.error)await admin.from('media_assets').delete().eq('path',path);return err('Image upload could not be finalized.',503)}
 return Response.json({image:'asset:'+path});
 }catch(e){return errorResponse(e)}}
