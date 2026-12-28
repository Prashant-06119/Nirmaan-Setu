import type {MetadataRoute} from 'next';
import {publicClient} from '@/lib/supabase';
export const dynamic='force-dynamic';
export default async function sitemap():Promise<MetadataRoute.Sitemap>{const base=process.env.NEXT_PUBLIC_APP_URL||'http://localhost:3000';const db=publicClient();const {data}=db?await db.from('published_storefronts').select('slug,updated_at').limit(1000):{data:[]};return [{url:base},...(data||[]).map(x=>({url:base+'/shop/'+x.slug,lastModified:x.updated_at}))]}
