import {z} from 'zod';
import {storeSchema,productSchema,type Store} from './schema.ts';

const productFields=productSchema.omit({id:true,image:true,hidden:true});
export const proposalSchema=z.object({
 business:storeSchema.omit({products:true,instagram:true,facebook:true,logo:true,brandHidden:true}).partial().strict(),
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
 const store=storeSchema.parse({...current,...p.business,products});
 return {store,summary:p.summary,questions:p.questions};
}
export function compactContext(store:Store,transcript:string){
 const {products,logo,brandHidden,instagram,facebook,...business}=store;
 const words=transcript.normalize('NFC').toLowerCase().split(/[^\p{L}\p{M}\p{N}]+/u).filter(w=>w.length>1);
 const matches=products.filter(p=>{const name=p.name.normalize('NFC').toLowerCase(),tokens=name.split(/[^\p{L}\p{M}\p{N}]+/u);return words.some(w=>w.length>2?name.includes(w):tokens.includes(w));});
 const candidates=[...new Map([...matches,...products].map(p=>[p.id,p])).values()].slice(0,40);
 return {business,productCount:products.length,catalogue:candidates.map(({id,name,category,price,available,featured,description})=>({id,name,category,price,available,featured,description:description.slice(0,140)})),catalogueIsPartial:candidates.length<products.length};
}

export const followUpSchema=z.array(z.object({request:z.string().trim().min(1).max(1500),questions:z.array(z.string().trim().min(1).max(200)).max(6)}).strict()).max(3);
