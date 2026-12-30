-- Existing stores become primary stores. New stores are explicitly scoped by UUID.
alter table public.storefronts add column is_primary boolean not null default true;
alter table public.storefronts drop constraint storefronts_owner_id_key;
create unique index storefronts_primary_owner on public.storefronts(owner_id) where is_primary;
create index storefronts_owner on public.storefronts(owner_id,updated_at desc);
alter table public.workspace_turns add column storefront_id uuid references public.storefronts(id) on delete cascade;
update public.workspace_turns t set storefront_id=s.id from public.storefronts s where s.owner_id=t.owner_id and s.is_primary;
create index workspace_turns_site_time on public.workspace_turns(owner_id,storefront_id,created_at desc,id);
grant update on public.workspace_turns to service_role;

create function public.save_store_v5(p_user uuid,p_site uuid,p_slug text,p_data jsonb,p_publish boolean,p_expected timestamptz,p_new boolean default false)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare v_id uuid; v_updated timestamptz; v_slug text; v_old jsonb; v_plan text; v_limit integer; v_photo text; v_count integer; v_primary boolean;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_user::text,0));
 if p_new and (p_site is not null or p_publish or p_expected is not null) then raise exception 'Invalid new storefront request';end if;
 select plan into v_plan from public.subscriptions where owner_id=p_user and status='active';
 v_limit:=case v_plan when 'business' then 200 when 'starter' then 50 else 10 end;
 if jsonb_typeof(p_data->'products') is distinct from 'array' then raise exception 'Invalid catalogue';end if;
 if jsonb_array_length(p_data->'products')>v_limit then raise exception 'Product plan limit reached';end if;
 for v_photo in select x->>'image' from jsonb_array_elements(p_data->'products') x loop
  if coalesce(v_photo,'')<>'' and (v_photo not like 'asset:%' or not exists(select 1 from public.media_assets where path=substring(v_photo from 7) and owner_id=p_user and status='ready')) then raise exception 'Invalid or unowned product image';end if;
 end loop;
 if not p_new then
  select id,slug,draft,updated_at into v_id,v_slug,v_old,v_updated from public.storefronts
   where owner_id=p_user and (case when p_site is null then is_primary else id=p_site end) for update;
  if p_site is not null and v_id is null then raise exception 'Storefront not found';end if;
  if v_updated is distinct from p_expected then raise exception 'Draft conflict: reload your latest saved version';end if;
 end if;
 if v_id is null then
  select count(*) into v_count from public.storefronts where owner_id=p_user;
  -- Two free shops for experimentation; quotas/media remain shared by the account.
  if v_count>=(case v_plan when 'business' then 10 when 'starter' then 3 else 2 end) then raise exception 'Storefront plan limit reached';end if;
  v_primary:=v_count=0;
  v_slug:=left(p_slug,69)||'-'||substr(gen_random_uuid()::text,1,8);
  insert into public.storefronts(owner_id,slug,draft,is_primary,updated_at) values(p_user,v_slug,p_data,v_primary,clock_timestamp()) returning id,updated_at into v_id,v_updated;
  if v_primary then update public.workspace_turns set storefront_id=v_id where owner_id=p_user and storefront_id is null;end if;
 else
  update public.storefronts set draft=p_data,updated_at=clock_timestamp() where id=v_id returning updated_at into v_updated;
 end if;
 if v_old is distinct from p_data then insert into public.storefront_versions(storefront_id,owner_id,snapshot) values(v_id,p_user,p_data);end if;
 if p_publish then insert into public.published_storefronts(slug,content) values(v_slug,p_data) on conflict(slug) do update set content=excluded.content,updated_at=clock_timestamp();end if;
 insert into public.audit_events(owner_id,kind,slug) values(p_user,case when p_publish then 'publish' else 'save' end,v_slug);
 return jsonb_build_object('id',v_id,'slug',v_slug,'updated_at',v_updated);
end $$;
revoke all on function public.save_store_v5(uuid,uuid,text,jsonb,boolean,timestamptz,boolean) from public,anon,authenticated;
grant execute on function public.save_store_v5(uuid,uuid,text,jsonb,boolean,timestamptz,boolean) to service_role;

-- Older deployments and scripts continue editing the primary storefront, never a random secondary one.
create or replace function public.save_store_v2(p_user uuid,p_slug text,p_data jsonb,p_publish boolean,p_expected timestamptz)
returns jsonb language sql security invoker set search_path='' as $$
 select public.save_store_v5(p_user,null,p_slug,p_data,p_publish,p_expected,false)
$$;
create or replace function public.save_store(p_user uuid,p_slug text,p_data jsonb,p_publish boolean) returns text
language plpgsql security invoker set search_path='' as $$
declare v_expected timestamptz;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_user::text,0));
 select updated_at into v_expected from public.storefronts where owner_id=p_user and is_primary;
 return public.save_store_v5(p_user,null,p_slug,p_data,p_publish,v_expected,false)->>'slug';
end $$;

create function public.site_analytics(p_user uuid,p_site uuid,p_days integer) returns jsonb
language sql stable security invoker set search_path='' as $$
 select coalesce(jsonb_object_agg(kind,n),'{}'::jsonb) from (
  select a.kind,count(*) n from public.analytics_events a join public.storefronts s on s.slug=a.slug
  where a.owner_id=p_user and s.owner_id=p_user and (case when p_site is null then s.is_primary else s.id=p_site end)
   and (p_days=0 or (p_days in (7,30) and a.created_at>=now()-make_interval(days=>p_days))) group by a.kind
 ) e
$$;
revoke all on function public.site_analytics(uuid,uuid,integer) from public,anon,authenticated;
grant execute on function public.site_analytics(uuid,uuid,integer) to service_role;
create function public.append_site_turn(p_user uuid,p_site uuid,p_request text,p_summary text,p_questions jsonb) returns uuid
language plpgsql security invoker set search_path='' as $$
declare v_site uuid;v_id uuid;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_user::text,8));
 select id into v_site from public.storefronts where owner_id=p_user and (case when p_site is null then is_primary else id=p_site end);
 if p_site is not null and v_site is null then raise exception 'Storefront not found';end if;
 insert into public.workspace_turns(owner_id,storefront_id,request,summary,questions) values(p_user,v_site,p_request,p_summary,p_questions) returning id into v_id;
 delete from public.workspace_turns where owner_id=p_user and storefront_id is not distinct from v_site and id in (
  select id from public.workspace_turns where owner_id=p_user and storefront_id is not distinct from v_site order by created_at desc,id desc offset 50
 );
 return v_id;
end $$;
revoke all on function public.append_site_turn(uuid,uuid,text,text,jsonb) from public,anon,authenticated;
grant execute on function public.append_site_turn(uuid,uuid,text,text,jsonb) to service_role;
create or replace function public.append_workspace_turn(p_user uuid,p_request text,p_summary text,p_questions jsonb) returns uuid
language sql security invoker set search_path='' as $$ select public.append_site_turn(p_user,null,p_request,p_summary,p_questions) $$;

-- Domain claims are private until DNS proof and operator-side Vercel verification.
create table public.storefront_domains(
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
 storefront_id uuid not null references public.storefronts(id) on delete cascade,
 hostname text not null check(char_length(hostname)<=253 and hostname ~ '^[a-z0-9][a-z0-9.-]*\.[a-z][a-z0-9-]+$'),
 token uuid not null default gen_random_uuid(), status text not null default 'pending' check(status in ('pending','dns_verified','active')),
 created_at timestamptz not null default now(), verified_at timestamptz,last_checked timestamptz, unique(storefront_id,hostname)
);
create unique index storefront_active_domain on public.storefront_domains(hostname) where status='active';
alter table public.storefront_domains enable row level security;
create policy owner_read_domains on public.storefront_domains for select to authenticated using((select auth.uid())=owner_id);
revoke all on public.storefront_domains from public,anon,authenticated;
grant select on public.storefront_domains to authenticated;
grant select,insert,update,delete on public.storefront_domains to service_role;
create function public.request_storefront_domain(p_user uuid,p_site uuid,p_hostname text) returns uuid
language plpgsql security invoker set search_path='' as $$
declare v_id uuid;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_user::text,9));
 if not exists(select 1 from public.storefronts where owner_id=p_user and id=p_site) then raise exception 'Storefront not found';end if;
 if exists(select 1 from public.storefront_domains where hostname=p_hostname and status='active') then raise exception 'Domain already connected';end if;
 if (select count(*) from public.storefront_domains where owner_id=p_user)>=10 then raise exception 'Domain request limit reached';end if;
 insert into public.storefront_domains(owner_id,storefront_id,hostname) values(p_user,p_site,p_hostname) on conflict(storefront_id,hostname) do nothing returning id into v_id;
 if v_id is null then select id into v_id from public.storefront_domains where storefront_id=p_site and hostname=p_hostname;end if;
 return v_id;
end $$;
revoke all on function public.request_storefront_domain(uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.request_storefront_domain(uuid,uuid,text) to service_role;
-- Public lookup reveals only an exact, active, currently published domain-to-slug mapping.
create function public.resolve_storefront_domain(p_hostname text) returns text
language sql stable security definer set search_path='' as $$
 select s.slug from public.storefront_domains d join public.storefronts s on s.id=d.storefront_id and s.owner_id=d.owner_id
 join public.published_storefronts p on p.slug=s.slug where d.hostname=p_hostname and d.status='active' limit 1
$$;
revoke all on function public.resolve_storefront_domain(text) from public;
grant execute on function public.resolve_storefront_domain(text) to anon,authenticated,service_role;

-- Durable generation record. Invocation runs after HTTP response; expired runs are not retried automatically.
create table public.generation_jobs(
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
 storefront_id uuid references public.storefronts(id) on delete cascade,
 request_key uuid not null, base_revision timestamptz, credit_id bigint not null references public.ai_credits(id) on delete cascade,
 state text not null default 'queued' check(state in ('queued','running','succeeded','failed')),
 input jsonb, result jsonb, error_message text, created_at timestamptz not null default clock_timestamp(),
 started_at timestamptz, completed_at timestamptz, unique(owner_id,request_key)
);
create index generation_jobs_owner_time on public.generation_jobs(owner_id,created_at desc);
alter table public.generation_jobs enable row level security;
create policy owner_job_read on public.generation_jobs for select to authenticated using((select auth.uid())=owner_id);
revoke all on public.generation_jobs from public,anon,authenticated;
grant select(id,owner_id,storefront_id,base_revision,state,result,error_message,created_at,started_at,completed_at) on public.generation_jobs to authenticated;
grant select,insert,update,delete on public.generation_jobs to service_role;
create function public.enqueue_generation(p_user uuid,p_site uuid,p_request uuid,p_input jsonb,p_cap integer) returns uuid
language plpgsql security invoker set search_path='' as $$
declare v_site uuid;v_credit bigint;v_job uuid;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_user::text,10));
 perform pg_advisory_xact_lock(hashtextextended(p_user::text,0));
 select id into v_site from public.storefronts where owner_id=p_user and (case when p_site is null then is_primary else id=p_site end);
 if v_site is null then raise exception 'Storefront not found';end if;
 if not exists(select 1 from public.storefronts where id=v_site and updated_at=(p_input->>'baseRevision')::timestamptz) then raise exception 'Draft conflict';end if;
 delete from public.generation_jobs where owner_id=p_user and created_at<now()-interval '1 day' and state in ('succeeded','failed');
 select id into v_job from public.generation_jobs where owner_id=p_user and request_key=p_request;
 if v_job is not null then return v_job;end if;
 if exists(select 1 from public.generation_jobs where owner_id=p_user and state in ('queued','running')) then raise exception 'A generation job is already active';end if;
 v_credit:=public.reserve_ai_credit_v3(p_user,'generate',p_cap,p_request);
 if v_credit is null or v_credit<0 then return null;end if;
 insert into public.generation_jobs(owner_id,storefront_id,request_key,base_revision,credit_id,input) values(p_user,v_site,p_request,(select updated_at from public.storefronts where id=v_site),v_credit,p_input) returning id into v_job;
 return v_job;
end $$;
revoke all on function public.enqueue_generation(uuid,uuid,uuid,jsonb,integer) from public,anon,authenticated;
grant execute on function public.enqueue_generation(uuid,uuid,uuid,jsonb,integer) to service_role;
create function public.expire_generation_jobs(p_user uuid) returns void
language plpgsql security invoker set search_path='' as $$
begin
 with expired as (
  update public.generation_jobs set state='failed',input=null,error_message='Generation interrupted. No draft was changed. Start a new request if needed.',completed_at=clock_timestamp()
  where owner_id=p_user and state in ('queued','running') and created_at<now()-interval '3 minutes' returning credit_id
 )
 update public.ai_credits set status='failed',completed_at=clock_timestamp() where id in (select credit_id from expired) and status='reserved';
 delete from public.generation_jobs where owner_id=p_user and created_at<now()-interval '1 day' and state in ('succeeded','failed');
end $$;
revoke all on function public.expire_generation_jobs(uuid) from public,anon,authenticated;
grant execute on function public.expire_generation_jobs(uuid) to service_role;
create function public.platform_schema_ready() returns boolean
language sql stable security invoker set search_path='' as $$
 select public.workspace_schema_ready()
 and to_regprocedure('public.save_store_v5(uuid,uuid,text,jsonb,boolean,timestamp with time zone,boolean)') is not null
 and to_regclass('public.generation_jobs') is not null and to_regclass('public.storefront_domains') is not null
 and to_regclass('public.storefronts_primary_owner') is not null
$$;
revoke all on function public.platform_schema_ready() from public,anon,authenticated;
grant execute on function public.platform_schema_ready() to service_role;

create function public.activate_storefront_domain(p_id uuid) returns boolean
language plpgsql security invoker set search_path='' as $$
begin
 update public.storefront_domains set status='active' where id=p_id and status='dns_verified' and verified_at>now()-interval '1 day';
 return found;
end $$;
revoke all on function public.activate_storefront_domain(uuid) from public,anon,authenticated;
grant execute on function public.activate_storefront_domain(uuid) to service_role;
