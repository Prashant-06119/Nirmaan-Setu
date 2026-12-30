import {siteUrl} from '@/lib/site-url';
import type {MetadataRoute} from 'next';
import {publicClient} from '@/lib/supabase';
export const dynamic='force-dynamic';
export default async function sitemap():Promise<MetadataRoute.Sitemap>{const base=siteUrl();const db=publicClient();const {data}=db?await db.from('published_storefronts').select('slug,updated_at,content').limit(1000):{data:[]};return [{url:base},...(data||[]).flatMap(x=>[{url:base+'/shop/'+x.slug,lastModified:x.updated_at},...(x.content?.appearance?.navigation==='pages'?['products','about','contact'].map(page=>({url:base+'/shop/'+x.slug+'/'+page,lastModified:x.updated_at})):[])])]}
