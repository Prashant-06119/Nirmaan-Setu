/** No provider calls, no writes, no secret values printed. Run after starting/deploying NirmaanSetu. */
import {existsSync} from 'node:fs';
if(existsSync('.env.local'))process.loadEnvFile('.env.local');
const base=process.argv[2]||process.env.TEST_APP_URL||'http://localhost:3000';
const target=new URL(base);
if(target.username||target.password||!['http:','https:'].includes(target.protocol))throw Error('Use a valid application URL.');
const env=process.env;
if(env.NEXT_PUBLIC_SUPABASE_URL?.includes('npqlddvudjkeyacjxpyw'))throw Error('Yuktam project detected. STOP: use a dedicated NirmaanSetu project.');
const checks=[
 ['Supabase project URL',!!env.NEXT_PUBLIC_SUPABASE_URL],['Supabase publishable key',!!env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY],
 ['Supabase server-only key',!!env.SUPABASE_SERVICE_ROLE_KEY],
 ['Groq generation key',!!(env.GROQ_API_KEY||env.LLM_API_KEY)],
 ['Groq speech key',!!(env.GROQ_API_KEY||env.STT_API_KEY)],
 ['Analytics hash secret (32+ characters)',(env.ANALYTICS_HASH_SECRET?.length||0)>=32],
];
console.log('Local environment checks (presence only):');
for(const [name,ok] of checks)console.log((ok?'OK     ':'MISSING')+' '+name);
try{
 const response=await fetch(new URL('/api/health',target),{signal:AbortSignal.timeout(15000),cache:'no-store'});
 if(!response.ok)throw Error('Health endpoint HTTP '+response.status);
 const health=await response.json();
 const required=['databaseConfigured','database','releaseSchema','workspaceSchema','platformSchema','ai','speech','analytics'];
 console.log('Target app health (database probes and provider configuration only):');
 for(const key of required) console.log((health[key]?'OK     ':'MISSING')+' '+key);
 console.log('Billing test configuration: '+(health.billing?'present':'not enabled'));
 if(!required.every(key=>health[key]===true))process.exitCode=1;
 console.log('This is not a live AI/auth/payment acceptance test. Run npm run test:live only against the dedicated test project.');
}catch{console.error('Health endpoint unavailable. Check URL and server.');process.exitCode=1;}
