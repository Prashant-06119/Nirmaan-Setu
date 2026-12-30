import {compositionLabels} from './design.ts';
import type {Store} from './schema';
/** A bounded, human-readable audit of the actual proposed changes, not the model's summary. */
export type Change={label:string;before:string;after:string};
const labels:Record<string,string>={name:'Business name',headline:'Headline',location:'Location',address:'Address',opening:'Opening hours',holiday:'Holiday',phone:'Phone',whatsapp:'WhatsApp',offer:'Offer',description:'Description',category:'Category',language:'Language',theme:'Palette',layout:'Layout',sections:'Section order',sectionOrder:'Expanded section order',appearance:'Typography & layout',seo:'Search preview',faq:'FAQ',name_product:'Product name',price:'Price',available:'Availability',featured:'Featured',image:'Image'};
function display(k:string,v:unknown):string{
 if(k==='price')return v===null?'Ask for price':'₹'+v;
 if(v===null||v===undefined||v==='')return 'Not provided';
 if(typeof v==='boolean')return v?'Yes':'No';
 return typeof v==='object'?JSON.stringify(v):String(v);
}
export function describeChanges(before:Store,after:Store):Change[]{
 const result:Change[]=[];
 for(const key of Object.keys(labels) as (keyof Store)[]){
  if(!(key in before)&&!(key in after)||key==='products'||JSON.stringify(before[key])===JSON.stringify(after[key]))continue;
  if(key==='appearance'){
   const fields={composition:'Design engine',preset:'Design direction',font:'Typography',density:'Spacing',navigation:'Navigation mode',...compositionLabels};
   for(const [field,label] of Object.entries(fields)){
    const a=before.appearance?.[field as keyof NonNullable<Store['appearance']>],b=after.appearance?.[field as keyof NonNullable<Store['appearance']>];
    if(a!==b)result.push({label,before:display(field,a),after:display(field,b)});
   }
   continue;
  }
  result.push({label:labels[key],before:display(key,before[key]),after:display(key,after[key])});
 }
 const old=new Map(before.products.map(p=>[p.id,p])),next=new Map(after.products.map(p=>[p.id,p]));
 for(const p of before.products)if(!next.has(p.id))result.push({label:'Remove product',before:p.name,after:'Removed'});
 for(const p of after.products){
  const previous=old.get(p.id);
  if(!previous){result.push({label:'Add product',before:'Not in catalogue',after:p.name+' · '+display('price',p.price)});continue}
  for(const key of ['name','description','category','price','available','featured'] as const)
   if(previous[key]!==p[key])result.push({label:previous.name+' · '+(labels[key]||key),before:display(key,previous[key]),after:display(key,p[key])});
 }
 return result;
}
