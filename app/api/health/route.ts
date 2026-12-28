import {billingConfigured} from '@/lib/billing';
import {aiConfig} from '@/lib/ai';
export function GET(){return Response.json({status:'ok',database:!!(process.env.NEXT_PUBLIC_SUPABASE_URL&&process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY&&process.env.SUPABASE_SERVICE_ROLE_KEY),ai:!!aiConfig('generate').key,speech:!!aiConfig('transcribe').key,analytics:!!process.env.SUPABASE_SERVICE_ROLE_KEY,billing:billingConfigured()},{headers:{'Cache-Control':'no-store'}})}
