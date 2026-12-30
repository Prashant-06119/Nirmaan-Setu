-- NirmaanSetu RC; apply only after the two existing migrations, on its own project.
-- Brand/logo fields are optional JSON properties; legacy storefront data remains valid.
create function public.validate_store_brand() returns trigger
language plpgsql security invoker set search_path='' as $$
declare v_logo text; v_plan text; v_owner uuid; v_data jsonb;
begin
 if tg_table_name='storefronts' then
  v_owner:=new.owner_id; v_data:=new.draft;
 else
  select owner_id into v_owner from public.storefronts where slug=new.slug;
  -- Project only visible products into the anonymous-readable public snapshot.
  if jsonb_typeof(new.content->'products')='array' then
   new.content:=jsonb_set(new.content,'{products}',coalesce((
    select jsonb_agg(x.value order by x.ordinality)
    from jsonb_array_elements(new.content->'products') with ordinality x(value,ordinality)
    where x.value->'hidden' is distinct from 'true'::jsonb
   ),'[]'::jsonb));
  end if;
  v_data:=new.content;
 end if;
 v_logo:=v_data->>'logo';
 if coalesce(v_logo,'')<>'' then
  if v_logo not like 'asset:%' or not exists(
   select 1 from public.media_assets where path=substring(v_logo from 7) and owner_id=v_owner and status='ready'
  ) then raise exception 'Invalid or unowned business logo'; end if;
 end if;
 if v_data->'brandHidden'='true'::jsonb then
  select plan into v_plan from public.subscriptions where owner_id=v_owner and status='active' for share;
  if v_plan is distinct from 'business' then raise exception 'Business plan required to remove branding'; end if;
 end if;
 return new;
end $$;
revoke all on function public.validate_store_brand() from public,anon,authenticated;
create trigger validate_draft_brand before insert or update of draft on public.storefronts
 for each row execute function public.validate_store_brand();
create trigger validate_published_brand before insert or update of content on public.published_storefronts
 for each row execute function public.validate_store_brand();

-- On entitlement loss, restore platform attribution on the public snapshot only.
-- The owner's other published fields and private draft remain unchanged.
create function public.restore_public_brand() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
 if tg_op='DELETE' then
  update public.published_storefronts p set content=jsonb_set(p.content,'{brandHidden}','false'::jsonb)
  from public.storefronts s where s.slug=p.slug and s.owner_id=old.owner_id and p.content->'brandHidden'='true'::jsonb;
  return old;
 end if;
 if new.plan<>'business' or new.status<>'active' then
  update public.published_storefronts p set content=jsonb_set(p.content,'{brandHidden}','false'::jsonb)
  from public.storefronts s where s.slug=p.slug and s.owner_id=new.owner_id and p.content->'brandHidden'='true'::jsonb;
 end if;
 return new;
end $$;
revoke all on function public.restore_public_brand() from public,anon,authenticated;
create trigger restore_brand_on_subscription_change after update of plan,status or delete on public.subscriptions
 for each row execute function public.restore_public_brand();

-- Count actual recorded activity, with a bounded selectable interval.
create function public.owner_analytics_period(p_user uuid,p_days integer) returns jsonb
language sql stable security invoker set search_path='' as $$
 select coalesce(jsonb_object_agg(kind,n),'{}'::jsonb) from (
  select kind,count(*) n from public.analytics_events
  where owner_id=p_user and p_days in (7,30) and created_at>=now()-make_interval(days=>p_days)
  group by kind
 ) a
$$;
revoke all on function public.owner_analytics_period(uuid,integer) from public,anon,authenticated;
grant execute on function public.owner_analytics_period(uuid,integer) to service_role;

-- A versioned mutation entry point prevents the RC API from using an old DB
-- that lacks visibility, logo ownership and branding triggers.
create function public.save_store_v3(p_user uuid,p_slug text,p_data jsonb,p_publish boolean,p_expected timestamptz) returns jsonb
language sql security invoker set search_path='' as $$
 select public.save_store_v2(p_user,p_slug,p_data,p_publish,p_expected)
$$;
revoke all on function public.save_store_v3(uuid,text,jsonb,boolean,timestamptz) from public,anon,authenticated;
grant execute on function public.save_store_v3(uuid,text,jsonb,boolean,timestamptz) to service_role;
