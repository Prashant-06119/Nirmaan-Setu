/**
 * Opt-in real integration test, for a dedicated NirmaanSetu Supabase test project only.
 * Starts no payments. Creates two synthetic accounts, consumes a few AI attempts, then cleans up.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import {createClient} from '@supabase/supabase-js';
import {blankStore,type Store} from '../lib/schema.ts';
const url=process.env.NEXT_PUBLIC_SUPABASE_URL,service=process.env.SUPABASE_SERVICE_ROLE_KEY,publishable=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const base=(process.env.TEST_APP_URL||'http://localhost:3000').replace(/\/$/,'');
assert.equal(process.env.NIRMAAN_LIVE_TEST,'1','Set NIRMAAN_LIVE_TEST=1 only for a new dedicated test project.');
assert.ok(url&&service&&publishable,'Supabase URL and both keys required.');
assert.ok(!url.includes('npqlddvudjkeyacjxpyw'),'Yuktam is explicitly excluded.');
assert.equal(process.env.TEST_SUPABASE_URL_MATCH,url,'Confirm exact dedicated test URL; never point to Yuktam.');
assert.ok(process.env.GROQ_API_KEY||process.env.LLM_API_KEY,'Real AI key required.');
const audioPath=process.env.TEST_AUDIO_FILE;
assert.ok(audioPath&&fs.existsSync(audioPath),'Set TEST_AUDIO_FILE to a short synthetic business description recording (WebM, MP3, WAV etc).');
const admin=createClient(url!,service!,{auth:{persistSession:false,autoRefreshToken:false}});
const actors:{id:string;token?:string}[]=[];
const client=()=>createClient(url!,publishable!,{auth:{persistSession:false,autoRefreshToken:false}});
async function actor(){
 const email='nirmaan-test-'+crypto.randomUUID()+'@example.com',password=crypto.randomUUID()+'9a!A';
 const created=await admin.auth.admin.createUser({email,password,email_confirm:true});assert.ok(created.data.user&&!created.error,'Test user creation failed');const a:{id:string;token?:string}={id:created.data.user.id};actors.push(a);
 const c=client();const signed=await c.auth.signInWithPassword({email,password});assert.ok(signed.data.session&&!signed.error,'Test user sign-in failed');a.token=signed.data.session.access_token;return {a,c};
}
async function call(endpoint:string,token:string|undefined,body?:object|FormData,extra:Record<string,string>={}){
 const r=await fetch(base+endpoint,{method:body?'POST':'GET',headers:{...extra,...(token?{Authorization:'Bearer '+token}:{}),...(body&&!(body instanceof FormData)?{'Content-Type':'application/json'}:{})},body:body?(body instanceof FormData?body:JSON.stringify(body)):undefined});const j=await r.json();if(!r.ok)throw Error(endpoint+' returned '+r.status+': '+j.error);return j;
}
try{
 const health=await call('/api/health',undefined);assert.ok(health.ai&&health.speech&&health.database&&health.releaseSchema&&health.workspaceSchema&&health.platformSchema&&health.analytics,'Server is not configured with live credentials.');
 const one=await actor(),two=await actor(),token=one.a.token;
 const original=await call('/api/store',token);assert.equal(original.store,null);
 const speech=new FormData(),name=path.basename(audioPath!);
 const mime:Record<string,string>={'.weba':'audio/webm','.webm':'audio/webm','.m4a':'audio/mp4','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg','.flac':'audio/flac','.aac':'audio/aac','.mp4':'audio/mp4'};
 speech.append('audio',new File([new Uint8Array(fs.readFileSync(audioPath!))],name,{type:mime[path.extname(name)]||'audio/mpeg'}));speech.append('language','Hinglish');
 const transcript=await call('/api/ai',token,speech);assert.ok(transcript.text?.trim(),'No real speech output');console.log('PASS real speech transcription (not an accuracy benchmark)');
 // The first proposal comes from the actual transcript, not a separate hard-coded description.
 const first=await call('/api/ai',token,{current:blankStore,language:'Hinglish',transcript:transcript.text,remember:true});
 assert.ok(first.store&&Array.isArray(first.questions),'Transcript-to-store proposal missing');
 const correction='The synthetic test shop is Nirmaan QA Café in Bengaluru, open 10am to 8pm. The menu includes Cappuccino for 140 rupees and Cold Coffee for 170 rupees. Use terracotta palette and English website. Keep these exact prices.';
 const generated=await call('/api/ai',token,{current:first.store,language:'Hinglish',transcript:correction,history:[{request:transcript.text.slice(0,1500),questions:first.questions}]});
 const result=generated.store as Store;assert.ok(result.name&&result.products.length>=2,'AI did not extract synthetic catalogue');assert.ok(result.products.some(p=>p.price===140),'AI did not preserve specified price');console.log('PASS transcript-to-store and real follow-up proposal with factual price');
 const product=result.products.find(p=>p.price===140)!;
 // The synthetic QA contact is never a live customer contact. Store is briefly public only on the test project.
 const store:Store={...result,name:'Nirmaan QA Synthetic Shop',location:'Bengaluru',opening:'10 AM – 8 PM',phone:'0000000000',contactForm:true,appearance:{...result.appearance,navigation:'pages'},sectionOrder:['products','about','contact','gallery']};
 const image=new FormData();image.append('image',new File([new Uint8Array(await sharp({create:{width:32,height:32,channels:3,background:'#e8a54b'}}).png().toBuffer())],'test.png',{type:'image/png'}));
 const media=await call('/api/media',token,image);assert.ok(media.image.startsWith('asset:'));store.logo=media.image;store.gallery=[{image:media.image,caption:'Synthetic image'}];store.products=store.products.map(p=>p.id===product.id?{...p,image:media.image}:p);
 const save=await call('/api/store',token,{action:'save',store,expectedUpdatedAt:null});
 assert.equal((await fetch(base+'/shop/'+save.slug)).status,404);
 assert.equal((await two.c.from('storefronts').select('slug').eq('slug',save.slug)).data?.length,0);
 const forbidden=await fetch(base+'/api/store',{method:'POST',headers:{Authorization:'Bearer '+two.a.token,'Content-Type':'application/json'},body:JSON.stringify({action:'save',store,expectedUpdatedAt:null})});assert.equal(forbidden.status,400);
 const publish=await call('/api/store',token,{action:'publish',store,expectedUpdatedAt:save.updatedAt});assert.equal(publish.slug,save.slug);
 const publicPage=await fetch(base+'/shop/'+save.slug);assert.equal(publicPage.status,200);assert.ok((await publicPage.text()).includes('Nirmaan QA Synthetic Shop'));assert.equal((await fetch(base+'/api/media/'+save.slug+'/'+media.image.slice(6))).status,200);
 const subpage=await fetch(base+'/shop/'+save.slug+'/products');assert.equal(subpage.status,200);
 await call('/api/enquiries',undefined,{slug:save.slug,name:'Synthetic customer',contact:'qa@example.com',message:'Synthetic enquiry for testing only',consent:true,website:''});
 const workspace=await call('/api/workspace',token);assert.ok(workspace.turns.length>=1);assert.ok(workspace.enquiries.some((e:{name:string})=>e.name==='Synthetic customer'));assert.ok(workspace.media.length>=1);
 const otherWorkspace=await call('/api/workspace',two.a.token);assert.equal(otherWorkspace.enquiries.length,0);assert.equal(otherWorkspace.turns.length,0);
 const enquiry=workspace.enquiries[0];await call('/api/workspace',token,{action:'enquiry-status',id:enquiry.id,status:'resolved'});
 assert.equal((await call('/api/workspace',token)).enquiries[0].status,'resolved');
 console.log('PASS hosted multi-page storefront, approved gallery media, private conversation and owner-only enquiry inbox');
 await call('/api/analytics',undefined,{slug:save.slug,kind:'product',product_id:product.id});assert.equal((await call('/api/store?period=7',token)).metrics.product,1);
 const update=await call('/api/ai',token,{current:store,language:'English',transcript:'Change ONLY the '+product.name+' price to 149 rupees.'});assert.equal(update.store.products.find((p:{id:string})=>p.id===product.id)?.price,149);assert.equal(update.store.products.find((p:{id:string})=>p.id===product.id)?.image,media.image);
 const edit=await call('/api/store',token,{action:'save',store:update.store,expectedUpdatedAt:publish.updatedAt});const old=await one.c.from('published_storefronts').select('content').eq('slug',save.slug).single();assert.equal(old.data?.content.products.find((p:{id:string})=>p.id===product.id).price,140);
 await call('/api/store',token,{action:'publish',store:update.store,expectedUpdatedAt:edit.updatedAt});const latest=await call('/api/store',token);assert.ok(latest.versions.length>=2);console.log('PASS private draft, public publish, actual Storage, cross-tenant denial, analytics and real AI edit');
 await call('/api/store',token,{action:'unpublish'});assert.equal((await fetch(base+'/shop/'+save.slug)).status,404);assert.equal((await fetch(base+'/api/media/'+save.slug+'/'+media.image.slice(6))).status,404);
 console.log('PASS unpublish access revocation.');
 const second=await call('/api/store',token,{action:'create-site',store:{...blankStore,name:'Nirmaan QA Second Store'},expectedUpdatedAt:null});
 const secondHeader={'x-storefront-id':second.id};
 const primary=await call('/api/store',token);assert.equal(primary.store.id,save.id);assert.equal(primary.sites.length,2);
 const selected=await call('/api/store',token,undefined,secondHeader);assert.equal(selected.store.id,second.id);assert.equal(selected.versions.length,1);assert.equal(selected.metrics.product,0);
 assert.equal((await call('/api/workspace',token,undefined,secondHeader)).turns.length,0);
 const denied=await fetch(base+'/api/store',{headers:{Authorization:'Bearer '+two.a.token,...secondHeader}});assert.equal(denied.status,404);
 const overflow=await fetch(base+'/api/store',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({action:'create-site',store:{...blankStore,name:'Nirmaan QA Overflow'},expectedUpdatedAt:null})});assert.equal(overflow.status,403);
 const own=await call('/api/store',two.a.token,{action:'save',store:{...blankStore,name:'Nirmaan QA Background Café'},expectedUpdatedAt:null});
 const jobHeaders={'x-storefront-id':own.id,'x-request-id':crypto.randomUUID()};
 const queued=await call('/api/ai/jobs',two.a.token,{transcript:'Add Cappuccino priced at 140 rupees. Keep the current business name.',language:'English',baseRevision:own.updatedAt},jobHeaders);
 assert.ok(queued.id);
 let job:any;
 for(let i=0;i<32;i++){job=(await call('/api/ai/jobs?id='+queued.id,two.a.token,undefined,jobHeaders)).job;if(['succeeded','failed'].includes(job.state))break;await new Promise(r=>setTimeout(r,2000));}
 assert.equal(job?.state,'succeeded','Real background generation did not finish successfully');assert.ok(job.result.store.products.some((p:{price:number})=>p.price===140));
 const unchanged=await call('/api/store',two.a.token,undefined,jobHeaders);assert.equal(unchanged.store.updated_at,own.updatedAt);assert.equal(unchanged.store.draft.products.length,0);
 assert.equal((await fetch(base+'/api/ai/jobs?id='+queued.id,{headers:{Authorization:'Bearer '+token,'x-storefront-id':second.id}})).status,404);
 console.log('PASS real background job, account-level shop limit, store-scoped data and cross-tenant job isolation.');
 console.log('Live Razorpay, custom domain DNS/TLS, email delivery and regional speech accuracy remain separate tests.');
}finally{
 for(const actor of actors){try{if(actor.token){await call('/api/store',actor.token,{action:'delete-account',confirmation:'DELETE'});continue}await admin.auth.admin.deleteUser(actor.id)}catch(e){console.error('Test cleanup needs attention for synthetic user '+actor.id);process.exitCode=1;}}
}
