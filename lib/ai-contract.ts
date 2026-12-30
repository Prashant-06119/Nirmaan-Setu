import {z} from 'zod';
import {storeSchema,productSchema,categories,languages,type Store} from './schema.ts';
import {presetIds,blockKeys,compositionOptions} from './design.ts';

const productFields=productSchema.omit({id:true,image:true,hidden:true});
export const proposalSchema=z.object({
 business:storeSchema.omit({products:true,instagram:true,facebook:true,logo:true,brandHidden:true,gallery:true,testimonials:true,contactForm:true}).partial().strict(),
 additions:z.array(productFields.strict()).max(30),
 updates:z.array(z.object({id:productSchema.shape.id,changes:productFields.partial().strict()}).strict()).max(50),
 removals:z.array(productSchema.shape.id).max(50),
 summary:z.string().trim().min(1).max(500),
 questions:z.array(z.string().max(200)).max(6)
}).strict();
export function applyProposal(current:Store,raw:unknown,makeId=()=>crypto.randomUUID()){
 const p=proposalSchema.parse(raw);
 const ids=new Set(current.products.map(x=>x.id)),changed=new Set<string>();
 for(const id of [...p.removals,...p.updates.map(x=>x.id)]){
   if(!ids.has(id)||changed.has(id))throw Error('AI requested an unknown or conflicting product change.');
   changed.add(id);
 }
 const products=current.products.filter(x=>!p.removals.includes(x.id)).map(x=>({...x,...p.updates.find(u=>u.id===x.id)?.changes}));
 for(const item of p.additions)products.push({...item,id:makeId(),image:''});
 const store=storeSchema.parse({...current,...p.business,...(p.business.appearance?{appearance:{...current.appearance,...p.business.appearance}}:{}),...(p.business.seo?{seo:{...current.seo,...p.business.seo}}:{}),products});
 return {store,summary:p.summary,questions:p.questions};
}
export function compactContext(store:Store,transcript:string){
 const {products,logo,brandHidden,instagram,facebook,gallery,testimonials,contactForm,...business}=store;
 const words=transcript.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(w=>w.length>=2);
 const matches=products.filter(p=>words.some(w=>p.name.toLowerCase().includes(w)));
 const candidates=[...new Map([...matches,...products].map(p=>[p.id,p])).values()].slice(0,40);
 return {business,productCount:products.length,catalogue:candidates.map(({id,name,category,price,available,featured,description})=>({id,name,category,price,available,featured,description:description.slice(0,140)})),catalogueIsPartial:candidates.length<products.length};
}

export const followUpSchema=z.array(z.object({request:z.string().trim().min(1).max(1500),questions:z.array(z.string().trim().min(1).max(200)).max(6)}).strict()).max(3);

/**
 * Groq strict Structured Outputs requires every object property to be required.
 * Nullable values mean no change; price uses setPrice to distinguish clearing vs preserving.
 * This transport schema is deliberately separate from the canonical, stricter app patch.
 */
const nullableText=z.string().nullable();
const nullablePrice=z.number().nullable();
const requiredAppearance=z.object({
 preset:z.enum(presetIds).nullable(),font:z.enum(['modern','editorial','warm']).nullable(),
 navigation:z.enum(['sections','pages']).nullable(),density:z.enum(['spacious','compact']).nullable(),
 composition:z.literal('v2').nullable(),palette:z.enum(compositionOptions.palette).nullable(),hero:z.enum(compositionOptions.hero).nullable(),
 catalogue:z.enum(compositionOptions.catalogue).nullable(),story:z.enum(compositionOptions.story).nullable(),
 contact:z.enum(compositionOptions.contact).nullable(),navStyle:z.enum(compositionOptions.navStyle).nullable(),
 corners:z.enum(compositionOptions.corners).nullable(),motion:z.enum(compositionOptions.motion).nullable(),visual:z.enum(compositionOptions.visual).nullable()
}).strict();
const wireBusiness=z.object({
 name:nullableText,category:z.enum(categories).nullable(),description:nullableText,headline:nullableText,
 location:nullableText,address:nullableText,opening:nullableText,holiday:nullableText,phone:nullableText,whatsapp:nullableText,
 language:z.enum(languages).nullable(),theme:z.enum(['terracotta','forest','indigo','gold']).nullable(),
 layout:z.enum(['boutique','market','studio','service']).nullable(),offer:nullableText,
 appearance:requiredAppearance.nullable(),
 sections:z.array(z.enum(['products','about','contact'])).nullable(),
 sectionOrder:z.array(z.enum(blockKeys)).nullable(),
 faq:z.array(z.object({question:z.string(),answer:z.string()}).strict()).nullable(),
 seo:z.object({title:nullableText,description:nullableText}).strict().nullable()
}).strict();
const wireProduct=z.object({name:z.string(),description:z.string(),category:z.string(),price:nullablePrice,available:z.boolean(),featured:z.boolean()}).strict();
const wireChanges=z.object({name:nullableText,description:nullableText,category:nullableText,price:nullablePrice,setPrice:z.boolean(),available:z.boolean().nullable(),featured:z.boolean().nullable()}).strict();
export const wireProposalSchema=z.object({
 business:wireBusiness,additions:z.array(wireProduct),updates:z.array(z.object({id:z.string(),changes:wireChanges}).strict()),
 removals:z.array(z.string()),summary:z.string(),questions:z.array(z.string())
}).strict();
export function groqProposalFormat(){
 const {$schema:_,...schema}=z.toJSONSchema(wireProposalSchema,{target:'draft-7'});
 return {type:'json_schema',json_schema:{name:'nirmaan_storefront_patch',strict:true,schema}};
}
const nonNull=(value:Record<string,unknown>)=>Object.fromEntries(Object.entries(value).filter(([,v])=>v!==null));
export function decodeWireProposal(raw:unknown,current:Store){
 const p=wireProposalSchema.parse(raw),business=nonNull(p.business);
 if(p.business.appearance!==null)business.appearance={...current.appearance,...nonNull(p.business.appearance)};
 if(p.business.seo!==null)business.seo={title:current.seo?.title||'',description:current.seo?.description||'',...nonNull(p.business.seo)};
 return {...p,business,updates:p.updates.map(({id,changes})=>{
  const {setPrice,price,...fields}=changes;
  if(!setPrice&&price!==null)throw Error('AI requested an ambiguous price change.');
  return {id,changes:{...nonNull(fields),...(setPrice?{price}:{})}};
 })};
}
const record=(value:unknown):value is Record<string,unknown>=>!!value&&typeof value==='object'&&!Array.isArray(value);
function numericPrice(value:unknown){
 // Only lossless decimal conversion. Never guess a number from a range, offer, or malformed string.
 if(typeof value==='string'&&/^\s*(?:₹\s*|INR\s*)?\d+(?:\.\d{1,2})?\s*$/i.test(value))return Number(value.replace(/₹|INR/gi,'').trim());
 return value;
}
function normalizeProduct(value:unknown,addition:boolean){
 if(!record(value))return value;
 const product:Record<string,unknown>={...(addition?{description:'',category:'',price:null,available:true,featured:false}:{}),...value};
 if('price' in product)product.price=numericPrice(product.price);
 return product;
}
/** Narrow compatibility adapter for JSON-mode providers. Never strips unknown/protected fields or repairs malformed syntax. */
export function normalizeJsonProposal(raw:unknown,current:Store){
 if(!record(raw))return raw;
 if(!['business','additions','updates','removals'].some(key=>Object.hasOwn(raw,key)))return raw;
 const p:Record<string,unknown>={business:{},additions:[],updates:[],removals:[],summary:'Proposal ready for your review.',questions:[],...raw};
 if(record(p.business)){
  const business=Object.fromEntries(Object.entries(p.business).filter(([k,v])=>v!==null||!Object.hasOwn(proposalSchema.shape.business.shape,k)));
  if(business.category==='Food & Cafe'||business.category==='Food and Café'||business.category==='Food and Cafe')business.category='Food & Café';
  if(record(business.appearance))business.appearance={...current.appearance,...nonNull(business.appearance)};
  if(record(business.seo))business.seo={title:current.seo?.title||'',description:current.seo?.description||'',...nonNull(business.seo)};
  p.business=business;
 }
 if(Array.isArray(p.additions))p.additions=p.additions.map(value=>normalizeProduct(value,true));
 if(Array.isArray(p.updates))p.updates=p.updates.map(value=>record(value)?{...value,changes:normalizeProduct(value.changes,false)}:value);
 return p;
}
export function parseProviderProposal(raw:string,current:Store,strict:boolean){
 const trimmed=raw.trim();
 const json=trimmed.match(/^```(?:json)?\s*([\s\S]+?)\s*```$/i)?.[1]??trimmed;
 const parsed:unknown=JSON.parse(json);
 return applyProposal(current,strict?decodeWireProposal(parsed,current):normalizeJsonProposal(parsed,current));
}
