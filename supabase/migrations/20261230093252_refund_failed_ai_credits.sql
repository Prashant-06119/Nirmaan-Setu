-- Provider failures stay in the audit trail and count towards global daily and per-minute attempt limits.
-- Only reserved/succeeded requests consume a monthly entitlement; old and new callers share this rule.
create or replace function public.reserve_ai_credit_v2(p_user uuid,p_kind text,p_global_daily integer)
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
 select count(*) into v_count from public.ai_credits where owner_id=p_user and created_at>=date_trunc('month',now()) and status in ('reserved','succeeded');
 if v_count>=v_limit then return null;end if;
 insert into public.ai_credits(owner_id,kind) values(p_user,p_kind) returning id into v_id;
 return v_id;
end $$;
revoke all on function public.reserve_ai_credit_v2(uuid,text,integer) from public,anon,authenticated;
grant execute on function public.reserve_ai_credit_v2(uuid,text,integer) to service_role;

create or replace function public.reserve_ai_credit(p_user uuid,p_kind text) returns boolean
language plpgsql security invoker set search_path = '' as $$
declare v_plan text; v_count int; v_limit int;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_user::text,1));
 select plan into v_plan from public.subscriptions where owner_id=p_user and status='active';
 v_limit:=case v_plan when 'starter' then 40 when 'business' then 120 else 5 end;
 select count(*) into v_count from public.ai_credits where owner_id=p_user and created_at>=date_trunc('month',now()) and status in ('reserved','succeeded');
 if v_count>=v_limit then return false;end if;
 insert into public.ai_credits(owner_id,kind) values(p_user,p_kind);return true;
end $$;
revoke all on function public.reserve_ai_credit(uuid,text) from public,anon,authenticated;
grant execute on function public.reserve_ai_credit(uuid,text) to service_role;

