import {PGlite} from '@electric-sql/pglite';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const db=new PGlite();
try {
 await db.exec("create role anon;create role authenticated;create role service_role bypassrls;create schema auth;create table auth.users(id uuid primary key);create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;grant usage on schema auth to authenticated,anon,service_role;grant execute on function auth.uid() to authenticated,anon,service_role;");
 // PGlite executes PostgreSQL SQL, with minimal stand-ins for hosted Supabase Auth/Storage metadata.
 await db.exec("create schema storage; create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]); create table storage.objects(id uuid primary key default gen_random_uuid(),bucket_id text,name text); alter table storage.objects enable row level security; create function storage.foldername(text) returns text[] language sql immutable as $$ select string_to_array($1,'/') $$; grant usage on schema storage to authenticated,service_role; grant select on storage.objects to authenticated; grant all on storage.objects to service_role;");
 for(const file of fs.readdirSync('supabase/migrations').filter(x=>x.endsWith('.sql')).sort())await db.exec(fs.readFileSync('supabase/migrations/'+file,'utf8'));
 const a='11111111-1111-1111-1111-111111111111',b='22222222-2222-2222-2222-222222222222';
 await db.exec("insert into auth.users values ('"+a+"'),('"+b+"')");
 await db.exec('set role service_role');
 let out=await db.query("select public.save_store($1,'example',$2::jsonb,false) slug",[a,JSON.stringify({name:'Secret draft',products:[]})]);const slug=out.rows[0].slug;
 await db.exec('reset role;set role anon');let r=await db.query('select * from public.published_storefronts');assert.equal(r.rows.length,0);
 await db.exec('reset role;set role authenticated');await db.query("select set_config('request.jwt.claim.sub',$1,false)",[b]);r=await db.query("select * from public.storefronts");assert.equal(r.rows.length,0);
 await assert.rejects(db.query("select public.save_store($1,'bad','{\"products\":[]}'::jsonb,false)",[a]));
 await db.exec('reset role;set role service_role');await db.query("select public.save_store($1,'example',$2::jsonb,true)",[a,JSON.stringify({name:'Published',products:[]})]);
 await db.query("select public.save_store($1,'example',$2::jsonb,false)",[a,JSON.stringify({name:'Unsaved public change',products:[]})]);
 for(let i=0;i<6;i++){r=await db.query("select public.reserve_ai_credit($1,'generate') allowed",[a]);assert.equal(r.rows[0].allowed,i<5)}
 await assert.rejects(db.query("select public.save_store($1,'example',$2::jsonb,false)",[a,JSON.stringify({products:Array(11).fill({})})]));
 await db.query("insert into public.subscriptions(owner_id,plan,status,provider_subscription_id,pending_plan) values($1,'free','created','sub_test','starter')",[a]);
 r=await db.query("select public.apply_subscription_event('event1','sub_test','starter','active',now()) ok");assert.equal(r.rows[0].ok,true);
 r=await db.query("select public.apply_subscription_event('event1','sub_test','starter','cancelled',now()) ok");assert.equal(r.rows[0].ok,false);
 r=await db.query("select plan from public.subscriptions where owner_id=$1",[a]);assert.equal(r.rows[0].plan,'starter');
 await db.exec('reset role;set role anon');r=await db.query("select content from public.published_storefronts where slug=$1",[slug]);assert.equal(r.rows[0].content.name,'Published');
 await db.exec('reset role;set role service_role');
 const asset=a+'/11111111-1111-1111-1111-111111111112.webp';
 const other=b+'/22222222-2222-2222-2222-222222222223.webp';
 r=await db.query("select public.reserve_media_asset($1,$2,1024) ok",[a,asset]);assert.equal(r.rows[0].ok,true);
 r=await db.query("select public.reserve_media_asset($1,$2,1024) ok",[a,other]);assert.equal(r.rows[0].ok,false);
 await db.query("update public.media_assets set status='ready' where path=$1",[asset]);
 await db.query("insert into storage.objects(bucket_id,name) values('nirmaan-product-media',$1)",[asset]);
 const rev=(await db.query("select updated_at::text rev from public.storefronts where owner_id=$1",[a])).rows[0].rev;
 const draft={name:'Media publish',products:[{id:'p1',image:'asset:'+asset}]};
 await assert.rejects(db.query("select public.save_store_v2($1,'example',$2::jsonb,true,null)",[a,JSON.stringify(draft)]),/Draft conflict/);
 await assert.rejects(db.query("select public.save_store_v2($1,'example',$2::jsonb,true,null)",[b,JSON.stringify(draft)]),/Invalid or unowned/);
 r=await db.query("select public.save_store_v2($1,'example',$2::jsonb,true,$3::timestamptz) result",[a,JSON.stringify(draft),rev]);assert.equal(r.rows[0].result.slug,slug);
 await assert.rejects(db.query("select public.save_store_v2($1,'example',$2::jsonb,true,$3::timestamptz)",[a,JSON.stringify(draft),rev]),/Draft conflict/);
 r=await db.query("select public.reserve_ai_credit_v2($1,'generate',5) id",[b]);assert.equal(r.rows[0].id,null); // 5 existing attempts already hit global cap
 for(let i=0;i<5;i++){r=await db.query("select public.reserve_ai_credit_v2($1,'transcribe',30) id",[b]);assert.equal(r.rows[0].id!==null,i<4)}
 const subject='a'.repeat(64);
 r=await db.query("select public.record_shop_event($1,'product','fake',$2) ok",[slug,subject]);assert.equal(r.rows[0].ok,false);
 await db.exec('begin');
 for(let i=0;i<31;i++){r=await db.query("select public.record_shop_event($1,'product','p1',$2) ok",[slug,subject]);assert.equal(r.rows[0].ok,i<30)}
 await db.exec('commit');
 r=await db.query("select public.owner_analytics_summary($1) m",[a]);assert.equal(r.rows[0].m.product,30);
 await db.exec('reset role;set role authenticated');await db.query("select set_config('request.jwt.claim.sub',$1,false)",[b]);assert.equal((await db.query('select * from public.media_assets')).rows.length,0);assert.equal((await db.query('select * from storage.objects')).rows.length,0);await assert.rejects(db.query("select public.reserve_ai_credit_v2($1,'generate',30)",[b]));
 await db.query("select set_config('request.jwt.claim.sub',$1,false)",[a]);assert.equal((await db.query('select * from storage.objects')).rows.length,1);assert.equal((await db.query('select * from public.audit_events')).rows.length,1);
 await db.exec('reset role;set role service_role');
 // RC: plan entitlement, private visibility, logo ownership and period counts.
 const revision=async()=> (await db.query("select updated_at::text rev from public.storefronts where owner_id=$1",[a])).rows[0].rev;
 const save=async(data)=>db.query("select public.save_store_v3($1,'example',$2::jsonb,true,$3::timestamptz)",[a,JSON.stringify(data),await revision()]);
 await assert.rejects(save({...draft,brandHidden:true}),/Business plan required/);
 await assert.rejects(save({...draft,logo:'asset:'+other}),/Invalid or unowned business logo/);
 await db.query("update public.subscriptions set plan='business',status='active' where owner_id=$1",[a]);
 const branded={...draft,logo:'asset:'+asset,brandHidden:true,products:[...draft.products,{id:'private',image:'',name:'Private product',hidden:true}]};
 await save(branded);
 r=await db.query("select content from public.published_storefronts where slug=$1",[slug]);assert.equal(r.rows[0].content.brandHidden,true);assert.equal(r.rows[0].content.products.length,1);assert.equal(r.rows[0].content.logo,'asset:'+asset);
 r=await db.query("select draft from public.storefronts where owner_id=$1",[a]);assert.equal(r.rows[0].draft.products.length,2);
 r=await db.query("select public.record_shop_event($1,'product','private',$2) ok",[slug,'c'.repeat(64)]);assert.equal(r.rows[0].ok,false);
 await db.query("update public.subscriptions set plan='free',status='cancelled' where owner_id=$1",[a]);
 r=await db.query("select content from public.published_storefronts where slug=$1",[slug]);assert.equal(r.rows[0].content.brandHidden,false);assert.equal(r.rows[0].content.name,branded.name);
 r=await db.query("select public.owner_analytics_period($1,7) m",[a]);assert.equal(r.rows[0].m.product,30);
 await db.exec('reset role;set role anon');await assert.rejects(db.query("select public.owner_analytics_period($1,7)",[a]));
 await db.exec('reset role');const preflight=await db.query(fs.readFileSync('supabase/preflight.sql','utf8'));assert.ok(preflight.rows.every(r=>r.pass===true),JSON.stringify(preflight.rows.filter(r=>!r.pass)));
 console.log('RC SQL passed: logo ownership, paid branding, downgrade attribution, private products absent from public snapshot and period analytics authorization.');
 await db.exec('reset role;set role service_role');await db.query("delete from public.published_storefronts where slug=$1",[slug]);r=await db.query("select public.record_shop_event($1,'pageview',null,$2) ok",[slug,'b'.repeat(64)]);assert.equal(r.rows[0].ok,false);
 console.log('SQL hardening passed: asset path/ownership, stale draft rejection, private storage RLS (metadata stand-in), global AI and burst limits, analytics throttling, audit, unpublish.');
 console.log('SQL smoke passed: migration, private draft isolation, cross-tenant denial, service-only mutation, snapshot isolation, free product limit, credit cap, billing event idempotency and public publishing.');
} finally {await db.close()}
