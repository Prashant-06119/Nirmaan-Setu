-- NirmaanSetu first-release schema. Run only on a new project.
create table public.subscriptions (
 owner_id uuid primary key references auth.users(id) on delete cascade,
 plan text not null default 'free' check(plan in ('free','starter','business')),
 status text not null default 'active', provider_subscription_id text unique,
 updated_at timestamptz not null default now()
);
create table public.storefronts (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null unique references auth.users(id) on delete cascade,
 slug text not null unique check(slug ~ '^[a-z0-9-]{1,80}$'), draft jsonb not null check(jsonb_typeof(draft)='object'),
 updated_at timestamptz not null default now()
);
create table public.storefront_versions (
 id uuid primary key default gen_random_uuid(), storefront_id uuid not null references public.storefronts(id) on delete cascade,
 owner_id uuid not null references auth.users(id) on delete cascade, snapshot jsonb not null, created_at timestamptz default now()
);
create index versions_owner_created on public.storefront_versions(owner_id,created_at desc);
-- This separate projection contains exclusively owner-approved public data.
create table public.published_storefronts (
 slug text primary key references public.storefronts(slug) on delete cascade,
 content jsonb not null, updated_at timestamptz not null default now()
);
create table public.analytics_events (
 id bigint generated always as identity primary key, owner_id uuid not null references auth.users(id) on delete cascade,
 slug text not null references public.storefronts(slug) on delete cascade,
 kind text not null check(kind in ('pageview','product','whatsapp','phone','qr')),
 product_id text, created_at timestamptz not null default now()
);
create index analytics_owner_created on public.analytics_events(owner_id,created_at desc);
create table public.ai_credits (
 id bigint generated always as identity primary key, owner_id uuid not null references auth.users(id) on delete cascade,
 kind text not null check(kind in ('generate','transcribe')), created_at timestamptz default now()
);
create index ai_credits_owner_created on public.ai_credits(owner_id,created_at desc);
create table public.ai_usage_details (
 id bigint generated always as identity primary key, owner_id uuid not null references auth.users(id) on delete cascade,
 kind text not null, input_tokens integer not null default 0 check(input_tokens>=0), output_tokens integer not null default 0 check(output_tokens>=0), created_at timestamptz default now()
);
create table public.payment_events(event_id text primary key, provider_subscription_id text, received_at timestamptz default now());
create table public.support_requests(id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade, message text not null check(length(message)<=2000), created_at timestamptz default now());
alter table public.subscriptions enable row level security;
alter table public.storefronts enable row level security;
alter table public.storefront_versions enable row level security;
alter table public.published_storefronts enable row level security;
alter table public.analytics_events enable row level security;
alter table public.ai_credits enable row level security;
alter table public.ai_usage_details enable row level security;
alter table public.payment_events enable row level security;
alter table public.support_requests enable row level security;
create policy owner_subscription on public.subscriptions for select to authenticated using((select auth.uid())=owner_id);
create policy owner_store on public.storefronts for select to authenticated using((select auth.uid())=owner_id);
create policy owner_versions on public.storefront_versions for select to authenticated using((select auth.uid())=owner_id);
create policy approved_public on public.published_storefronts for select to anon,authenticated using(true);
create policy owner_analytics on public.analytics_events for select to authenticated using((select auth.uid())=owner_id);
create policy owner_credits on public.ai_credits for select to authenticated using((select auth.uid())=owner_id);
create policy owner_ai_usage on public.ai_usage_details for select to authenticated using((select auth.uid())=owner_id);
create policy owner_support on public.support_requests for select to authenticated using((select auth.uid())=owner_id);
revoke all on public.subscriptions,public.storefronts,public.storefront_versions,public.published_storefronts,public.analytics_events,public.ai_credits,public.ai_usage_details,public.payment_events,public.support_requests from anon,authenticated;
grant select on public.subscriptions,public.storefronts,public.storefront_versions,public.analytics_events,public.ai_credits,public.ai_usage_details,public.support_requests to authenticated;
grant select on public.published_storefronts to anon,authenticated;
grant all on public.subscriptions,public.storefronts,public.storefront_versions,public.published_storefronts,public.analytics_events,public.ai_credits,public.ai_usage_details,public.payment_events,public.support_requests to service_role;
grant usage,select on all sequences in schema public to service_role;
-- Service-only function; serializes user operations and maintains version history + publish atomicity.
create function public.save_store(p_user uuid,p_slug text,p_data jsonb,p_publish boolean) returns text
language plpgsql security invoker set search_path = '' as $$
declare v_id uuid; v_slug text; v_old jsonb; v_plan text; v_limit int;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_user::text,0));
 select plan into v_plan from public.subscriptions where owner_id=p_user and status='active';
 v_limit:=case v_plan when 'starter' then 50 when 'business' then 200 else 10 end;
 if jsonb_array_length(p_data->'products')>v_limit then raise exception 'Product plan limit reached'; end if;
 select id,slug,draft into v_id,v_slug,v_old from public.storefronts where owner_id=p_user;
 if v_id is null then
  v_slug:=p_slug||'-'||substr(gen_random_uuid()::text,1,8);
  insert into public.storefronts(owner_id,slug,draft) values(p_user,v_slug,p_data) returning id into v_id;
 else
  update public.storefronts set draft=p_data,updated_at=now() where id=v_id;
 end if;
 if v_old is distinct from p_data then insert into public.storefront_versions(storefront_id,owner_id,snapshot) values(v_id,p_user,p_data); end if;
 if p_publish then insert into public.published_storefronts(slug,content) values(v_slug,p_data) on conflict(slug) do update set content=excluded.content,updated_at=now(); end if;
 return v_slug;
end $$;
revoke all on function public.save_store(uuid,text,jsonb,boolean) from public,anon,authenticated;
grant execute on function public.save_store(uuid,text,jsonb,boolean) to service_role;
create function public.reserve_ai_credit(p_user uuid,p_kind text) returns boolean
language plpgsql security invoker set search_path = '' as $$
declare v_plan text; v_count int; v_limit int;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_user::text,1));
 select plan into v_plan from public.subscriptions where owner_id=p_user and status='active';
 v_limit:=case v_plan when 'starter' then 40 when 'business' then 120 else 5 end;
 select count(*) into v_count from public.ai_credits where owner_id=p_user and created_at>=date_trunc('month',now());
 if v_count>=v_limit then return false;end if;
 insert into public.ai_credits(owner_id,kind) values(p_user,p_kind);return true;
end $$;
revoke all on function public.reserve_ai_credit(uuid,text) from public,anon,authenticated;
grant execute on function public.reserve_ai_credit(uuid,text) to service_role;

-- Test billing: pending checkout never grants a paid plan.
alter table public.subscriptions add column pending_plan text check(pending_plan in ('starter','business'));
alter table public.subscriptions add column checkout_url text;
alter table public.subscriptions add column provider_checked_at timestamptz;
create function public.apply_subscription_event(p_event text,p_subscription text,p_plan text,p_status text,p_checked_at timestamptz)
returns boolean language plpgsql security invoker set search_path='' as $$
declare v_found text;
begin
 insert into public.payment_events(event_id,provider_subscription_id) values(p_event,p_subscription) on conflict do nothing returning event_id into v_found;
 if v_found is null then return false; end if;
 update public.subscriptions set plan=case when p_status='active' then p_plan else 'free' end,
 status=p_status, updated_at=now(),provider_checked_at=p_checked_at
 where provider_subscription_id=p_subscription and pending_plan=p_plan and (provider_checked_at is null or provider_checked_at<=p_checked_at);
 return true;
end $$;
revoke all on function public.apply_subscription_event(text,text,text,text,timestamptz) from public,anon,authenticated;
grant execute on function public.apply_subscription_event(text,text,text,text,timestamptz) to service_role;
