import {billingConfigured} from '@/lib/billing';
import {aiConfig} from '@/lib/ai';
import {adminClient} from '@/lib/server';
export const dynamic='force-dynamic';
export async function GET(){
 const configured=!!(process.env.NEXT_PUBLIC_SUPABASE_URL&&process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY&&process.env.SUPABASE_SERVICE_ROLE_KEY);
 let database=false,releaseSchema=false,workspaceSchema=false,platformSchema=false;
 if(configured){try{const db=adminClient();const results=await Promise.all(['storefronts','subscriptions','ai_credits','media_assets','published_storefronts','storefront_versions','analytics_events','audit_events','support_requests','payment_events'].map(table=>db.from(table).select('*',{head:true}).limit(1).abortSignal(AbortSignal.timeout(5000))));database=results.every(r=>!r.error);if(database){const check=await db.rpc('owner_analytics_period',{p_user:'00000000-0000-0000-0000-000000000000',p_days:7}).abortSignal(AbortSignal.timeout(5000));releaseSchema=!check.error;if(releaseSchema){const advanced=await db.rpc('workspace_schema_ready').abortSignal(AbortSignal.timeout(5000));workspaceSchema=advanced.data===true&&!advanced.error;if(workspaceSchema){const platform=await db.rpc('platform_schema_ready').abortSignal(AbortSignal.timeout(5000));platformSchema=platform.data===true&&!platform.error}}}}catch{}}
 return Response.json({status:database&&releaseSchema&&workspaceSchema&&platformSchema?'ok':'degraded',database,releaseSchema,workspaceSchema,platformSchema,databaseConfigured:configured,ai:!!aiConfig('generate').key,speech:!!aiConfig('transcribe').key,analytics:database&&(process.env.ANALYTICS_HASH_SECRET?.length||0)>=32,billing:billingConfigured(),providerVerification:'configuration-only'},{headers:{'Cache-Control':'no-store'}});
}
