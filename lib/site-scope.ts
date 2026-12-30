import {z} from 'zod';
import type {SupabaseClient} from '@supabase/supabase-js';
export function requestedSite(req:Request){const value=req.headers.get('x-storefront-id');return value?z.uuid().parse(value):null;}
export async function currentSite(client:SupabaseClient,owner:string,site:string|null){
 let q=client.from('storefronts').select('id,slug,draft,updated_at,is_primary').eq('owner_id',owner);
 q=site?q.eq('id',site):q.eq('is_primary',true);
 const {data,error}=await q.maybeSingle();if(error)throw Error('Storefront service unavailable. Apply the latest NirmaanSetu migration.');
 if(site&&!data)throw Error('Storefront not found.');
 return data;
}
export const siteLimit=(plan:string)=>plan==='business'?10:plan==='starter'?3:2;
