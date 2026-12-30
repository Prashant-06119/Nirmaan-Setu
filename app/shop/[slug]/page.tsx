import {notFound} from 'next/navigation';
import type {Metadata} from 'next';
import Storefront from '@/components/Storefront';
import {exampleStore,exampleCafe,storeSchema} from '@/lib/schema';
import {publicClient} from '@/lib/supabase';
export const dynamic='force-dynamic';
async function load(slug:string){if(slug==='demo-sharma-fashion')return exampleStore;if(slug==='demo-bean-bloom')return exampleCafe;const db=publicClient();if(!db)return null;const {data,error}=await db.from('published_storefronts').select('content').eq('slug',slug).maybeSingle();if(error||!data)return null;const parsed=storeSchema.safeParse(data.content);return parsed.success?parsed.data:null}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{const {slug}=await params;const s=await load(slug);return s?{title:s.seo?.title||s.name+' — '+s.category,description:s.seo?.description||s.description,alternates:{canonical:'/shop/'+slug},robots:slug.startsWith('demo-')?{index:false,follow:true}:undefined,openGraph:{title:s.name,description:s.description}}:{title:'Shop not found'}}
export default async function Page({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const s=await load(slug);if(!s)notFound();const demo=slug==='demo-sharma-fashion'||slug==='demo-bean-bloom';const json={'@context':'https://schema.org','@type':'LocalBusiness',name:s.name,description:s.description,address:s.address||s.location,telephone:s.phone||undefined};return <>{!demo&&<script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(json).replace(/</g,'\\u003c')}}/>}<Storefront store={s} slug={slug} demo={demo}/></>}
