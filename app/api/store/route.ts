import {authed} from '@/lib/supabase';
import {adminClient,boundedJson,errorResponse,err} from '@/lib/server';
import {storeSchema,slugify,missing,plans,bucket,type Plan} from '@/lib/schema';
import {z} from 'zod';
import {currentSite,requestedSite,siteLimit} from '@/lib/site-scope';
import {recentlyAuthenticated} from '@/lib/auth-policy';
export async function GET(req:Request){try{
 const {client,user}=await authed(req);const admin=adminClient();const period=new URL(req.url).searchParams.get('period')||'all';if(!['all','7','30'].includes(period))return err('Invalid analytics period.');
 const site=await currentSite(client,user.id,requestedSite(req));
 const [sites,versions,subscription,credits,events]=await Promise.all([
  client.from('storefronts').select('id,slug,name:draft->>name,is_primary,updated_at').eq('owner_id',user.id).order('is_primary',{ascending:false}).order('updated_at',{ascending:false}).limit(10),
  site?client.from('storefront_versions').select('id,snapshot,created_at').eq('owner_id',user.id).eq('storefront_id',site.id).order('created_at',{ascending:false}).limit(30):Promise.resolve({data:[],error:null}),
  client.from('subscriptions').select('plan,status,pending_plan,updated_at').eq('owner_id',user.id).maybeSingle(),
  client.from('ai_credits').select('id',{count:'exact',head:true}).eq('owner_id',user.id).in('status',['reserved','succeeded']).gte('created_at',new Date(Date.UTC(new Date().getUTCFullYear(),new Date().getUTCMonth(),1)).toISOString()),
  admin.rpc('site_analytics',{p_user:user.id,p_site:site?.id||null,p_days:period==='all'?0:Number(period)})
 ]);
 if([sites,versions,subscription,credits].some(x=>x.error))return err('Database unavailable. Apply the NirmaanSetu schema.',503);
 const plan=(subscription.data?.status==='active'?subscription.data.plan:'free') as Plan;
 const published=site?await client.from('published_storefronts').select('slug').eq('slug',site.slug).maybeSingle():null;
 if(published?.error)return err('Publishing state unavailable.',503);
 return Response.json({store:site,sites:sites.data,siteLimit:siteLimit(plan),versions:versions.data,plan:plans[plan]?plan:'free',subscriptionStatus:subscription.data?.status||'free',pendingPlan:subscription.data?.pending_plan||null,creditsUsed:credits.count||0,metricsAvailable:!events.error,metrics:events.error?{}:{pageview:0,product:0,whatsapp:0,phone:0,qr:0,...events.data},published:!!published?.data},{headers:{'Cache-Control':'no-store'}});
 }catch(e){return errorResponse(e)}}
export async function POST(req:Request){try{
 const {user,client,token}=await authed(req);const admin=adminClient();
 const body=z.object({action:z.enum(['save','publish','unpublish','support','delete-account','create-site']),store:storeSchema.optional(),expectedUpdatedAt:z.iso.datetime({offset:true}).nullable().optional(),message:z.string().trim().min(1).max(2000).optional(),confirmation:z.string().optional()}).parse(await boundedJson(req));
 if(body.action==='support'){if(!body.message)return err('Message required.');const {count,error:e}=await admin.from('support_requests').select('id',{count:'exact',head:true}).eq('owner_id',user.id).gte('created_at',new Date(Date.now()-86400000).toISOString());if(e)return err('Support unavailable.',503);if((count||0)>=5)return err('Daily support request limit reached.',429);const {error}=await admin.from('support_requests').insert({owner_id:user.id,message:body.message});if(error)return err('Unable to send support request.');await admin.from('audit_events').insert({owner_id:user.id,kind:'support'});return Response.json({ok:true});}
 if(body.action==='delete-account'){
  if(body.confirmation!=='DELETE')return err('Type DELETE to confirm.');
  const verification=await client.auth.getClaims(token);if(verification.error||verification.data?.claims.sub!==user.id||!recentlyAuthenticated(verification.data?.claims.amr))return err('Sign out and sign in again within 10 minutes before deleting your account.',403);
  const {data:sub,error:subError}=await admin.from('subscriptions').select('status,provider_subscription_id').eq('owner_id',user.id).maybeSingle();
  if(subError)return err('Subscription status unavailable.',503);
  if(sub?.status==='creating')return err('Resolve your pending test checkout with support before deleting your account.',409);
  if(sub?.provider_subscription_id&&!['cancelled','completed','expired'].includes(sub.status))return err('Cancel the existing subscription before deleting your account.');
  const {data:owned,error:storeError}=await admin.from('storefronts').select('slug').eq('owner_id',user.id);
  if(storeError)return err('Unable to check published storefront.',503);
  if(owned?.length){const result=await admin.from('published_storefronts').delete().in('slug',owned.map(s=>s.slug));if(result.error)return err('Unable to unpublish before deletion.',503);}
  // Remove Storage objects first; the relational asset rows and business data cascade on auth deletion.
  while(true){const {data,error}=await admin.from('media_assets').select('id,path').eq('owner_id',user.id).limit(100);if(error)return err('Media cleanup failed. Retry account deletion.',503);if(!data?.length)break;const removed=await admin.storage.from(bucket).remove(data.map(x=>x.path));if(removed.error)return err('Media cleanup failed. Retry account deletion.',503);const deleted=await admin.from('media_assets').delete().in('id',data.map(x=>x.id)).eq('owner_id',user.id);if(deleted.error)return err('Media cleanup failed. Retry account deletion.',503);}
  await admin.from('audit_events').insert({owner_id:user.id,kind:'delete_account'});
  const {error}=await admin.auth.admin.deleteUser(user.id);return error?err('Account deletion failed. Retry.'):Response.json({ok:true});
 }
 if(body.action==='unpublish'){const data=await currentSite(client,user.id,requestedSite(req));if(!data)return err('Store not found.');const result=await admin.from('published_storefronts').delete().eq('slug',data.slug);if(result.error)return err('Unpublish failed.');await admin.from('audit_events').insert({owner_id:user.id,kind:'unpublish',slug:data.slug});return Response.json({ok:true});}
 if(!body.store||body.expectedUpdatedAt===undefined)return err('Store data and current revision required.');
 if(body.action==='create-site'&&!body.store.name.trim())return err('Business name required.');
 if(body.action==='publish'&&missing(body.store).length)return err('Complete business name, location, hours, and contact details before publishing.');
 const {data,error}=await admin.rpc('save_store_v5',{p_user:user.id,p_site:body.action==='create-site'?null:requestedSite(req),p_slug:slugify(body.store.name),p_data:body.store,p_publish:body.action==='publish',p_expected:body.expectedUpdatedAt,p_new:body.action==='create-site'});
 if(error){if(error.code==='PGRST202'||error.code==='42883')return err('Release schema missing. Apply the latest NirmaanSetu migrations before saving.',503);if(error.message.includes('Draft conflict'))return err('Draft conflict: another session saved changes. Export your draft or reload the latest saved version.',409);if(error.message.includes('Storefront not found'))return err('Storefront not found.',404);if(error.message.includes('Storefront plan limit'))return err('Storefront plan limit reached.',403);if(error.message.includes('Product plan limit'))return err('Product plan limit reached.');if(error.message.includes('Business plan required'))return err('Business plan required to remove branding. Switch branding back on to save.',403);if(error.message.includes('business logo'))return err('Upload a business logo owned by your account before saving.');if(error.message.includes('gallery image'))return err('Upload gallery images owned by your account before saving.');if(error.message.includes('product image'))return err('Upload product images to your account before saving.');return err('Unable to save storefront. Verify database configuration.',503);}
 return Response.json({id:data.id,slug:data.slug,updatedAt:data.updated_at,ok:true});
 }catch(e){return errorResponse(e)}}
