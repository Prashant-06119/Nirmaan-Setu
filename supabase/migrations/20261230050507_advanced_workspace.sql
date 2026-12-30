-- Additive workspace upgrade. Apply only to the NirmaanSetu database after RC migration.
create table public.workspace_turns (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
 request text not null check(char_length(request) between 1 and 1500),
 summary text not null check(char_length(summary) between 1 and 500),
 questions jsonb not null default '[]'::jsonb check(jsonb_typeof(questions)='array' and jsonb_array_length(questions)<=6),
 created_at timestamptz not null default now()
);
create index workspace_turns_owner_time on public.workspace_turns(owner_id,created_at desc,id);
alter table public.workspace_turns enable row level security;
create policy owner_read_turns on public.workspace_turns for select to authenticated using((select auth.uid())=owner_id);
revoke all on public.workspace_turns from public,anon,authenticated;
grant select on public.workspace_turns to authenticated;
grant select,insert,delete on public.workspace_turns to service_role;
create function public.append_workspace_turn(p_user uuid,p_request text,p_summary text,p_questions jsonb) returns uuid
language plpgsql security invoker set search_path='' as $$
declare v_id uuid;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_user::text,8));
 insert into public.workspace_turns(owner_id,request,summary,questions) values(p_user,p_request,p_summary,p_questions) returning id into v_id;
 delete from public.workspace_turns where owner_id=p_user and id in (
  select id from public.workspace_turns where owner_id=p_user order by created_at desc,id desc offset 50
 );
 return v_id;
end $$;
revoke all on function public.append_workspace_turn(uuid,text,text,jsonb) from public,anon,authenticated;
grant execute on function public.append_workspace_turn(uuid,text,text,jsonb) to service_role;

create table public.customer_enquiries (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
 slug text not null, name text not null check(char_length(name) between 1 and 100),
 contact text not null check(char_length(contact) between 3 and 160),
 message text not null check(char_length(message) between 5 and 1000),
 status text not null default 'new' check(status in ('new','read','resolved')),
 created_at timestamptz not null default now()
);
create index customer_enquiries_owner_time on public.customer_enquiries(owner_id,created_at desc);
create index customer_enquiries_time on public.customer_enquiries(created_at);
alter table public.customer_enquiries enable row level security;
create policy owner_read_enquiries on public.customer_enquiries for select to authenticated using((select auth.uid())=owner_id);
revoke all on public.customer_enquiries from public,anon,authenticated;
grant select on public.customer_enquiries to authenticated;
grant select,insert,update,delete on public.customer_enquiries to service_role;

-- Anonymous customers can post only to approved, opted-in published shops through service API.
-- No plain IP is retained. A bounded per-subject minute, per-shop day, and platform day cap.
create function public.record_customer_enquiry(p_slug text,p_name text,p_contact text,p_message text,p_subject text) returns boolean
language plpgsql security invoker set search_path='' as $$
declare v_owner uuid; v_count int;
begin
 if p_subject !~ '^[a-f0-9]{64}$' or char_length(p_name) not between 1 and 100 or char_length(p_contact) not between 3 and 160 or char_length(p_message) not between 5 and 1000 then return false;end if;
 select s.owner_id into v_owner from public.published_storefronts p join public.storefronts s using(slug) where p.slug=p_slug and p.content->'contactForm'='true'::jsonb;
 if v_owner is null then return false;end if;
 perform pg_advisory_xact_lock(hashtextextended('nirmaan-enquiry-global',0));
 if (select count(*) from public.customer_enquiries where created_at>=date_trunc('day',now()))>=1000 then return false;end if;
 if (select count(*) from public.customer_enquiries where owner_id=v_owner and created_at>=date_trunc('day',now()))>=30 then return false;end if;
 insert into public.analytics_throttle(subject,window_start,events) values(p_subject,date_trunc('minute',now()),1)
 on conflict(subject,window_start) do update set events=public.analytics_throttle.events+1 where public.analytics_throttle.events<3 returning events into v_count;
 if v_count is null then return false;end if;
 insert into public.customer_enquiries(owner_id,slug,name,contact,message) values(v_owner,p_slug,p_name,p_contact,p_message);
 return true;
end $$;
revoke all on function public.record_customer_enquiry(text,text,text,text,text) from public,anon,authenticated;
grant execute on function public.record_customer_enquiry(text,text,text,text,text) to service_role;

-- Validate gallery ownership even if an older save endpoint is used; no external image URLs.
create function public.validate_gallery_assets() returns trigger language plpgsql security invoker set search_path='' as $$
declare v_owner uuid; v_store jsonb; v_image text;
begin
 if tg_table_name='storefronts' then v_owner:=new.owner_id; v_store:=new.draft;
 else select owner_id into v_owner from public.storefronts where slug=new.slug;v_store:=new.content;end if;
 if v_store ? 'gallery' then
  if jsonb_typeof(v_store->'gallery')<>'array' or jsonb_array_length(v_store->'gallery')>8 then raise exception 'Invalid gallery';end if;
  for v_image in select g->>'image' from jsonb_array_elements(v_store->'gallery') g loop
   if v_image is null or v_image not like 'asset:%' or not exists(select 1 from public.media_assets where path=substring(v_image from 7) and owner_id=v_owner and status='ready') then raise exception 'Invalid or unowned gallery image';end if;
  end loop;
 end if;
 return new;
end $$;
revoke all on function public.validate_gallery_assets() from public,anon,authenticated;
create trigger validate_draft_gallery before insert or update of draft on public.storefronts for each row execute function public.validate_gallery_assets();
create trigger validate_published_gallery before insert or update of content on public.published_storefronts for each row execute function public.validate_gallery_assets();

create function public.save_store_v4(p_user uuid,p_slug text,p_data jsonb,p_publish boolean,p_expected timestamptz) returns jsonb language sql security invoker set search_path='' as $$
 select public.save_store_v3(p_user,p_slug,p_data,p_publish,p_expected)
$$;
revoke all on function public.save_store_v4(uuid,text,jsonb,boolean,timestamptz) from public,anon,authenticated;
grant execute on function public.save_store_v4(uuid,text,jsonb,boolean,timestamptz) to service_role;

-- Duplicate transport retries must not reserve a second credit or invoke the provider twice.
alter table public.ai_credits add column request_key uuid;
create unique index ai_credits_owner_request_key on public.ai_credits(owner_id,request_key) where request_key is not null;
create function public.reserve_ai_credit_v3(p_user uuid,p_kind text,p_global_daily integer,p_request uuid) returns bigint
language plpgsql security invoker set search_path='' as $$
declare v_id bigint;
begin
 if p_request is null then return null;end if;
 perform pg_advisory_xact_lock(hashtextextended('nirmaan-ai-global',0));
 perform pg_advisory_xact_lock(hashtextextended(p_user::text,1));
 if exists(select 1 from public.ai_credits where owner_id=p_user and request_key=p_request) then return -1;end if;
 v_id:=public.reserve_ai_credit_v2(p_user,p_kind,p_global_daily);
 if v_id is not null then update public.ai_credits set request_key=p_request where id=v_id;end if;
 return v_id;
end $$;
revoke all on function public.reserve_ai_credit_v3(uuid,text,integer,uuid) from public,anon,authenticated;
grant execute on function public.reserve_ai_credit_v3(uuid,text,integer,uuid) to service_role;

-- No provider calls, no credentials returned. Versioned readiness probe.
create function public.workspace_schema_ready() returns boolean language sql stable security invoker set search_path='' as $$
 select to_regprocedure('public.save_store_v4(uuid,text,jsonb,boolean,timestamp with time zone)') is not null
 and to_regprocedure('public.reserve_ai_credit_v3(uuid,text,integer,uuid)') is not null
 and to_regclass('public.workspace_turns') is not null and to_regclass('public.customer_enquiries') is not null
 and exists(select 1 from pg_catalog.pg_trigger where tgname='validate_published_gallery' and not tgisinternal and tgenabled<>'D')
$$;
revoke all on function public.workspace_schema_ready() from public,anon,authenticated;
grant execute on function public.workspace_schema_ready() to service_role;
