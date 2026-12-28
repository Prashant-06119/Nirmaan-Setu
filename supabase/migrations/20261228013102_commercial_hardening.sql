-- NirmaanSetu commercial hardening; dedicated project only.
alter table public.ai_credits add column status text not null default 'reserved' check(status in ('reserved','succeeded','failed'));
alter table public.ai_credits add column completed_at timestamptz;
alter table public.ai_credits add column input_tokens integer not null default 0 check(input_tokens >= 0);
alter table public.ai_credits add column output_tokens integer not null default 0 check(output_tokens >= 0);
alter table public.ai_credits add column model text;
create index ai_credits_global_created on public.ai_credits(created_at);
create table public.media_assets (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
 path text not null unique, bytes integer not null check(bytes between 1 and 2000000),
 status text not null default 'reserved' check(status in ('reserved','ready')),
 created_at timestamptz not null default now()
);
create index media_owner on public.media_assets(owner_id,created_at);
create table public.audit_events (
 id bigint generated always as identity primary key, owner_id uuid references auth.users(id) on delete set null,
 kind text not null check(kind in ('save','publish','unpublish','support','moderate','delete_account','billing')),
 slug text, created_at timestamptz not null default now()
);
create index audit_owner_created on public.audit_events(owner_id,created_at desc);
create table public.analytics_throttle (
 subject text not null, window_start timestamptz not null, events integer not null check(events>0),
 primary key(subject,window_start)
);
create index analytics_throttle_window on public.analytics_throttle(window_start);
alter table public.media_assets enable row level security;
alter table public.audit_events enable row level security;
alter table public.analytics_throttle enable row level security;
create policy nirmaan_owner_media on public.media_assets for select to authenticated using((select auth.uid())=owner_id);
create policy nirmaan_owner_audit on public.audit_events for select to authenticated using((select auth.uid())=owner_id);
revoke all on public.media_assets,public.audit_events,public.analytics_throttle from anon,authenticated;
grant select on public.media_assets,public.audit_events to authenticated;
grant all on public.media_assets,public.audit_events,public.analytics_throttle to service_role;
grant usage,select on all sequences in schema public to service_role;

-- The private bucket permits owner reads, with server-controlled and size-limited writes only.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('nirmaan-product-media','nirmaan-product-media',false,2000000,array['image/webp'])
on conflict(id) do nothing;
create policy nirmaan_media_read on storage.objects for select to authenticated
using(bucket_id='nirmaan-product-media' and (storage.foldername(name))[1]=(select auth.uid())::text);

create function public.reserve_media_asset(p_user uuid,p_path text,p_bytes integer)
returns boolean language plpgsql security invoker set search_path='' as $$
declare v_plan text;v_bytes bigint;v_count int;v_limit bigint;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_user::text,3));
 if p_path !~ ('^'||p_user::text||'/[0-9a-f-]{36}\.webp$') or p_bytes not between 1 and 2000000 then return false;end if;
 select plan into v_plan from public.subscriptions where owner_id=p_user and status='active';
 v_limit:=case v_plan when 'starter' then 75000000 when 'business' then 200000000 else 15000000 end;
 select coalesce(sum(bytes),0),count(*) filter(where created_at>=now()-interval '1 hour') into v_bytes,v_count from public.media_assets where owner_id=p_user;
 if v_bytes+p_bytes>v_limit or v_count>=30 then return false;end if;
 insert into public.media_assets(owner_id,path,bytes) values(p_user,p_path,p_bytes);
 return true;
end $$;
revoke all on function public.reserve_media_asset(uuid,text,integer) from public,anon,authenticated;
grant execute on function public.reserve_media_asset(uuid,text,integer) to service_role;

-- AI reservation is atomic across tenants (global daily safety cap) and within an owner.
create function public.reserve_ai_credit_v2(p_user uuid,p_kind text,p_global_daily integer)
returns bigint language plpgsql security invoker set search_path='' as $$
declare v_plan text;v_count int;v_limit int;v_id bigint;
begin
 if p_kind not in ('generate','transcribe') or p_global_daily not between 1 and 10000 then return null; end if;
 perform pg_advisory_xact_lock(hashtextextended('nirmaan-ai-global',0));
 perform pg_advisory_xact_lock(hashtextextended(p_user::text,1));
 select count(*) into v_count from public.ai_credits where created_at>=date_trunc('day',now());
 if v_count>=p_global_daily then return null; end if;
 select count(*) into v_count from public.ai_credits where owner_id=p_user and created_at>=now()-interval '1 minute';
 if v_count>=4 then return null;end if;
 select plan into v_plan from public.subscriptions where owner_id=p_user and status='active';
 v_limit:=case v_plan when 'starter' then 40 when 'business' then 120 else 5 end;
 select count(*) into v_count from public.ai_credits where owner_id=p_user and created_at>=date_trunc('month',now());
 if v_count>=v_limit then return null;end if;
 insert into public.ai_credits(owner_id,kind) values(p_user,p_kind) returning id into v_id;
 return v_id;
end $$;
revoke all on function public.reserve_ai_credit_v2(uuid,text,integer) from public,anon,authenticated;
grant execute on function public.reserve_ai_credit_v2(uuid,text,integer) to service_role;

-- Optimistic revision prevents overwriting someone else's newer draft/session.
create function public.save_store_v2(p_user uuid,p_slug text,p_data jsonb,p_publish boolean,p_expected timestamptz)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare v_updated timestamptz;v_slug text;v_path text;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_user::text,0));
 select updated_at into v_updated from public.storefronts where owner_id=p_user;
 if v_updated is distinct from p_expected then raise exception 'Draft conflict: reload your latest saved version';end if;
 if jsonb_typeof(p_data->'products') is distinct from 'array' then raise exception 'Invalid catalogue';end if;
 for v_path in select x->>'image' from jsonb_array_elements(p_data->'products') x loop
  if v_path is not null and v_path<>'' then
    if v_path not like 'asset:%' or not exists(select 1 from public.media_assets where path=substring(v_path from 7) and owner_id=p_user and status='ready') then raise exception 'Invalid or unowned product image';end if;
  end if;
 end loop;
 v_slug:=public.save_store(p_user,p_slug,p_data,p_publish);
 select updated_at into v_updated from public.storefronts where owner_id=p_user;
 insert into public.audit_events(owner_id,kind,slug) values(p_user,case when p_publish then 'publish' else 'save' end,v_slug);
 return jsonb_build_object('slug',v_slug,'updated_at',v_updated);
end $$;
revoke all on function public.save_store_v2(uuid,text,jsonb,boolean,timestamptz) from public,anon,authenticated;
grant execute on function public.save_store_v2(uuid,text,jsonb,boolean,timestamptz) to service_role;

-- Distributed analytics throttle. Subject is an app-side HMAC of request metadata, not a raw IP.
create function public.record_shop_event(p_slug text,p_kind text,p_product_id text,p_subject text)
returns boolean language plpgsql security invoker set search_path='' as $$
declare v_owner uuid;v_content jsonb;v_count int;v_window timestamptz;
begin
 if p_kind not in ('pageview','product','whatsapp','phone','qr') or p_subject !~ '^[a-f0-9]{64}$' then return false;end if;
 select s.owner_id,p.content into v_owner,v_content from public.published_storefronts p join public.storefronts s using(slug) where p.slug=p_slug;
 if v_owner is null then return false;end if;
 if p_product_id is not null and not exists(select 1 from jsonb_array_elements(v_content->'products') x where x->>'id'=p_product_id) then return false;end if;
 v_window:=date_trunc('minute',now());
 insert into public.analytics_throttle(subject,window_start,events) values(p_subject,v_window,1)
 on conflict(subject,window_start) do update set events=public.analytics_throttle.events+1 where public.analytics_throttle.events<30 returning events into v_count;
 if v_count is null then return false;end if;
 insert into public.analytics_events(owner_id,slug,kind,product_id) values(v_owner,p_slug,p_kind,p_product_id);
 return true;
end $$;
revoke all on function public.record_shop_event(text,text,text,text) from public,anon,authenticated;
grant execute on function public.record_shop_event(text,text,text,text) to service_role;

create function public.owner_analytics_summary(p_user uuid) returns jsonb
language sql security invoker set search_path='' as $$
 select coalesce(jsonb_object_agg(kind,n),'{}'::jsonb) from (select kind,count(*) n from public.analytics_events where owner_id=p_user group by kind) a
$$;
revoke all on function public.owner_analytics_summary(uuid) from public,anon,authenticated;
grant execute on function public.owner_analytics_summary(uuid) to service_role;
