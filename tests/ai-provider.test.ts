import { test } from 'node:test';
import assert from 'node:assert/strict';
import { exampleStore } from '../lib/schema.ts';
import { understand, transcribe } from '../lib/ai.ts';

const proposal = { business: {}, additions: [], updates: [], removals: [], summary: 'No changes', questions: [] };
const input = { transcript: 'Keep the store as it is', current: exampleStore, language: 'English', history: [] };
test('generation uses provider and rejects incomplete completion', async () => { const keys = ['LLM_API_KEY','LLM_BASE_URL','LLM_MODEL'] as const; const old = keys.map(k => process.env[k]); const original = globalThis.fetch; process.env.LLM_API_KEY = 'fake'; process.env.LLM_BASE_URL = 'https://provider.test/v1'; process.env.LLM_MODEL = 'unit-model'; let finish = 'stop'; globalThis.fetch = async (url, init) => { assert.equal(String(url), 'https://provider.test/v1/chat/completions'); assert.equal(init?.redirect, 'error'); const body = JSON.parse(String(init?.body)); assert.equal(body.model, 'unit-model'); assert.equal(JSON.parse(body.messages[1].content).transcript, input.transcript); return Response.json({ choices: [{ message: { content: JSON.stringify(proposal) }, finish_reason: finish }] }); }; try { assert.equal((await understand(input)).summary, 'No changes'); finish = 'length'; await assert.rejects(understand(input), /incomplete/i); } finally { globalThis.fetch = original; keys.forEach((k, i) => { if (old[i] === undefined) delete process.env[k]; else process.env[k] = old[i]; }); } });
test('transcription sends valid audio and rejects invalid files', async () => { const keys = ['STT_API_KEY','STT_BASE_URL','STT_MODEL'] as const; const old = keys.map(k => process.env[k]); const original = globalThis.fetch; process.env.STT_API_KEY = 'fake'; process.env.STT_BASE_URL = 'https://provider.test/v1'; process.env.STT_MODEL = 'unit-stt'; let calls = 0; globalThis.fetch = async (url, init) => { calls++; assert.equal(String(url), 'https://provider.test/v1/audio/transcriptions'); assert.equal(init?.redirect, 'error'); assert.ok(init?.body instanceof FormData); assert.equal(init.body.get('model'), 'unit-stt'); assert.equal(init.body.get('language'), 'en'); assert.ok(init.body.get('file') instanceof File); return Response.json({ text: ' Hello ' }); }; try { assert.equal(await transcribe(new File(['audio'], 'sample.webm', { type: 'audio/webm' }), 'English'), 'Hello'); await assert.rejects(transcribe(new File(['x'], 'bad.txt', { type: 'text/plain' }), 'English'), /Upload supported/i); assert.equal(calls, 1); } finally { globalThis.fetch = original; keys.forEach((k, i) => { if (old[i] === undefined) delete process.env[k]; else process.env[k] = old[i]; }); } });

import {blankStore} from '../lib/schema.ts';
import {groqProposalFormat,parseProviderProposal,wireProposalSchema} from '../lib/ai-contract.ts';
const blankBusiness=Object.fromEntries(Object.keys(wireProposalSchema.shape.business.shape).map(k=>[k,null]));
const blankAppearance=Object.fromEntries(Object.keys(wireProposalSchema.shape.business.shape.appearance.unwrap().shape).map(k=>[k,null]));
const wire={business:{...blankBusiness,name:'The Roasted Bean',category:'Food & Café',location:'Bengaluru',opening:'8 AM – 10 PM',theme:'terracotta',layout:'studio',appearance:{...blankAppearance,preset:'espresso',font:'editorial',navigation:null,density:null,composition:'v2',palette:'coffee',hero:'cinematic',catalogue:'menu',visual:'coffee'}},additions:[{name:'Cappuccino',description:'',category:'Coffee',price:149,available:true,featured:true}],updates:[],removals:[],summary:'Created café proposal',questions:['What is the contact number?']};
test('strict schema requires every field and permits nullable unchanged values; café facts remain exact',()=>{
 const fmt=groqProposalFormat();assert.equal(fmt.type,'json_schema');assert.equal(fmt.json_schema.strict,true);
 function visit(value:unknown){if(!value||typeof value!=='object')return;if(Array.isArray(value)){value.forEach(visit);return;}const node=value as Record<string,unknown>;if(node.type==='object'){assert.equal(node.additionalProperties,false);assert.deepEqual(new Set(node.required as string[]),new Set(Object.keys(node.properties as object)));}Object.values(node).forEach(visit);}
 visit(fmt.json_schema.schema);
 const result=parseProviderProposal(JSON.stringify(wire),blankStore,true);assert.equal(result.store.name,'The Roasted Bean');assert.equal(result.store.products[0].price,149);assert.equal(result.store.phone,'');assert.equal(result.store.appearance?.preset,'espresso');
});
test('JSON-mode compatibility repairs only lossless shape differences, with no fabricated price or protected data edit',()=>{
 const raw={business:{name:'The Roasted Bean',category:'Food & Cafe',phone:null},additions:[{name:'Cappuccino',price:'₹149'},{name:'Espresso'}]};
 const r=parseProviderProposal(JSON.stringify(raw),blankStore,false);
 assert.equal(r.store.category,'Food & Café');assert.equal(r.store.products[0].price,149);assert.equal(r.store.products[1].price,null);
 for(const business of [{brandHidden:true},{brandHidden:null},{owner_id:'someone-else'}])assert.throws(()=>parseProviderProposal(JSON.stringify({business}),exampleStore,false));
 assert.throws(()=>parseProviderProposal(JSON.stringify({additions:[{name:'Bad',price:'100–200'}]}),blankStore,false));
 assert.throws(()=>parseProviderProposal(JSON.stringify({updates:[{id:'shirt',changes:{image:'https://bad.example'}}]}),exampleStore,false));
});
test('strict price update preserves unrelated fields, supports clearing unknown price, rejects ambiguity and unknown IDs',()=>{
 const current={...exampleStore,appearance:{preset:'atelier' as const,navigation:'pages' as const,density:'compact' as const}};
 const changes={name:null,description:null,category:null,price:null,setPrice:true,available:null,featured:null};
 const p={business:{...blankBusiness,appearance:{...blankAppearance,preset:null,font:'warm',navigation:null,density:null}},additions:[],updates:[{id:'shirt',changes}],removals:[],summary:'Price removed',questions:[]};
 const r=parseProviderProposal(JSON.stringify(p),current,true);
 assert.equal(r.store.products[1].price,null);assert.deepEqual(r.store.products[0],current.products[0]);assert.equal(r.store.appearance?.navigation,'pages');assert.equal(r.store.appearance?.font,'warm');
 assert.throws(()=>parseProviderProposal(JSON.stringify({...p,updates:[{id:'shirt',changes:{...changes,price:399,setPrice:false}}]}),current,true));
 assert.throws(()=>parseProviderProposal(JSON.stringify({...p,updates:[{id:'unknown',changes}]}),current,true));
});
async function withProvider(run:()=>Promise<void>){
 const keys=['LLM_API_KEY','LLM_BASE_URL','LLM_MODEL','LLM_FALLBACK_MODEL'] as const,old=keys.map(k=>process.env[k]),original=globalThis.fetch;
 Object.assign(process.env,{LLM_API_KEY:'test-only',LLM_BASE_URL:'https://api.groq.com/openai/v1',LLM_MODEL:'openai/gpt-oss-20b'});delete process.env.LLM_FALLBACK_MODEL;
 try{await run()}finally{globalThis.fetch=original;keys.forEach((k,i)=>{if(old[i]===undefined)delete process.env[k];else process.env[k]=old[i];})}
}
const completion=(content:unknown,finish_reason='stop')=>Response.json({choices:[{message:{content:typeof content==='string'?content:JSON.stringify(content)},finish_reason}],usage:{prompt_tokens:12,completion_tokens:9}});
test('Groq strict request repairs invalid response once and aggregates tokens',async()=>withProvider(async()=>{
 let calls=0;globalThis.fetch=async(_,init)=>{
  calls++;const body=JSON.parse(String(init?.body));assert.equal(body.response_format.type,'json_schema');assert.equal(body.response_format.json_schema.strict,true);
  if(calls===1)return completion({...wire,business:{...wire.business,category:'Cafe'}});
  assert.match(body.messages[0].content,/failed validation/);return completion(wire);
 };
 const r=await understand({current:blankStore,transcript:'The Roasted Bean, Cappuccino ₹149, Bengaluru',language:'Hinglish'});
 assert.equal(calls,2);assert.equal(r.store.products[0].price,149);assert.deepEqual(r.usage,{input:24,output:18});
}));
test('unsupported constrained format gets one compatibility attempt, not an unbounded retry',async()=>withProvider(async()=>{
 let calls=0;globalThis.fetch=async(_,init)=>{
  calls++;const body=JSON.parse(String(init?.body));if(calls===1){assert.equal(body.response_format.type,'json_schema');return Response.json({error:{code:'invalid_json_schema',message:'response_format not supported'}},{status:400});}
  assert.equal(body.response_format.type,'json_object');return completion({business:{name:'The Roasted Bean'},additions:[{name:'Espresso',price:99}],summary:'Cafe',questions:[]});
 };
 assert.equal((await understand({current:blankStore,transcript:'test cafe',language:'English'})).store.products[0].price,99);assert.equal(calls,2);
}));
test('rate limit does not trigger retry or paid fallback',async()=>withProvider(async()=>{
 let calls=0;globalThis.fetch=async()=>{calls++;return Response.json({error:{code:'rate_limit'}},{status:429})};
 await assert.rejects(understand(input),/quota or rate limit/);assert.equal(calls,1);
}));
test('unrepairable invalid responses stop after two attempts and never mutate input',async()=>withProvider(async()=>{
 let calls=0;const before=JSON.stringify(input.current);globalThis.fetch=async()=>{calls++;return completion({business:{brandHidden:true}})};
 await assert.rejects(understand(input),/invalid proposal/);assert.equal(calls,2);assert.equal(JSON.stringify(input.current),before);
}));

test('real provider response adapter preserves requested composition and requires no extra inference call',async()=>withProvider(async()=>{
 let calls=0;globalThis.fetch=async(_,init)=>{
  calls++;const body=JSON.parse(String(init?.body));const context=JSON.parse(body.messages[1].content);
  assert.ok(context.designVocabulary.hero.includes('cinematic'));assert.match(body.messages[0].content,/distinctive concise headline/);
  return completion({...wire,business:{...wire.business,headline:'A moment worth brewing.',description:'Espresso and cappuccino in Bengaluru.',appearance:{...blankAppearance,preset:'espresso',font:'editorial',composition:'v2',palette:'coffee',hero:'reverse',catalogue:'menu',visual:'coffee'}}});
 };
 const r=await understand({current:blankStore,transcript:'The Roasted Bean café',language:'English'});
 assert.equal(calls,1);assert.equal(r.store.appearance?.composition,'v2');assert.equal(r.store.appearance?.hero,'reverse');assert.equal(r.store.headline,'A moment worth brewing.');assert.equal(r.store.products[0].price,149);
}));
