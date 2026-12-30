import {notFound} from 'next/navigation';
import type {Metadata} from 'next';
import Storefront from '@/components/Storefront';
import {storeSchema,exampleStore,exampleCafe} from '@/lib/schema';
import {publicClient} from '@/lib/supabase';
import type {BlockKey} from '@/lib/design';
export const dynamic='force-dynamic';
const pages=['products','about','contact'];
async function load(slug:string,section:string){
 if(!pages.includes(section))return null;
 if(slug==='demo-sharma-fashion'||slug==='demo-bean-bloom')return null; // demos are deliberately fixed single-page examples
 const db=publicClient();if(!db)return null;
 const {data,error}=await db.from('published_storefronts').select('content').eq('slug',slug).maybeSingle();
 if(error||!data)return null;
 const parsed=storeSchema.safeParse(data.content);return parsed.success&&parsed.data.appearance?.navigation==='pages'?parsed.data:null;
}
export async function generateMetadata({params}:{params:Promise<{slug:string;section:string}>}):Promise<Metadata>{
 const {slug,section}=await params;const store=await load(slug,section);
 return store?{title:section[0].toUpperCase()+section.slice(1)+' | '+(store.seo?.title||store.name),description:store.seo?.description||store.description,alternates:{canonical:'/shop/'+slug+'/'+section}}:{title:'Page not found',robots:{index:false,follow:false}}
}
export default async function Page({params}:{params:Promise<{slug:string;section:string}>}){
 const {slug,section}=await params;const store=await load(slug,section);if(!store)notFound();
 return <Storefront store={store} slug={slug} page={section as BlockKey}/>;
}
