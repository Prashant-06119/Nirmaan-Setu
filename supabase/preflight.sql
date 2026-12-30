-- READ ONLY. Run in NirmaanSetu's SQL Editor, never Yuktam's.
-- All expected values should be true. A missing object yields false, not an opaque NULL.
with expected(name) as (values
 ('subscriptions'),('storefronts'),('storefront_versions'),('published_storefronts'),('analytics_events'),
 ('ai_credits'),('media_assets'),('audit_events'),('analytics_throttle'),('payment_events'),('support_requests'))
select 'table / RLS: '||e.name as check_name,coalesce(c.relrowsecurity,false) as pass
from expected e left join pg_namespace n on n.nspname='public'
left join pg_class c on c.relnamespace=n.oid and c.relname=e.name and c.relkind='r'
union all
select 'RPC / service-only: '||name,
 coalesce(has_function_privilege('service_role',p.oid,'EXECUTE') and
 not has_function_privilege('anon',p.oid,'EXECUTE') and
 not has_function_privilege('authenticated',p.oid,'EXECUTE'),false)
from (values
 ('save_store_v2(uuid,text,jsonb,boolean,timestamp with time zone)'),
 ('save_store_v3(uuid,text,jsonb,boolean,timestamp with time zone)'),
 ('reserve_ai_credit_v2(uuid,text,integer)'),
 ('reserve_media_asset(uuid,text,integer)'),
 ('record_shop_event(text,text,text,text)'),
 ('owner_analytics_summary(uuid)'),
 ('owner_analytics_period(uuid,integer)'),
 ('apply_subscription_event(text,text,text,text,timestamp with time zone)')) f(name)
left join pg_proc p on p.oid=to_regprocedure('public.'||f.name)
union all
select 'RC trigger: '||name,exists(select 1 from pg_trigger t join pg_class c on c.oid=t.tgrelid
 join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and t.tgname=checks.name and not t.tgisinternal and t.tgenabled<>'D')
from (values ('validate_draft_brand'),('validate_published_brand'),('restore_brand_on_subscription_change')) checks(name)
union all
select 'Storage: private product bucket',exists(select 1 from storage.buckets where id='nirmaan-product-media' and public=false and file_size_limit=2000000)
order by check_name;
