import {z} from 'zod';
import {presetIds,fonts,blockKeys,presets,compositionOptions,compositionForPreset,presetForCategory,type BlockKey} from './design.ts';
export const categories=['Fashion','Grocery','Jewellery','Electronics','Food & Café','Furniture','Beauty','Services','Other'] as const;
export const languages=['English','Hindi','Hinglish','Kannada','Tamil','Telugu','Marathi','Gujarati','Bengali','Malayalam','Punjabi'] as const;
const short=z.string().trim().max(160);
const phone=z.string().trim().regex(/^$|^\+?[0-9 ()-]{8,20}$/).refine(x=>!x||x.replace(/\D/g,'').length>=8&&x.replace(/\D/g,'').length<=15);
export const assetPattern=/^asset:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.webp$/;
export const bucket='nirmaan-product-media';
export const assetPath=(value:string)=>assetPattern.test(value)?value.slice(6):null;
export const productSchema=z.object({id:z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/),name:short.min(1),description:z.string().max(600),category:short,price:z.number().finite().min(0).max(10000000).nullable(),available:z.boolean(),featured:z.boolean(),hidden:z.boolean().optional(),image:z.string().max(350000).refine(x=>x===''||/^data:image\/(jpeg|webp|png);base64,[a-zA-Z0-9+/=]+$/.test(x)||x==='/boutique.png'||assetPattern.test(x))});
const socialLink=(hosts:string[])=>z.string().trim().max(300).refine(value=>{
 if(!value)return true;
 try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&hosts.includes(u.hostname.toLowerCase())&&u.pathname.length>1}catch{return false}
});
const optionalAsset=z.string().max(350000).refine(x=>assetPattern.test(x)||/^data:image\/(jpeg|webp|png);base64,[a-zA-Z0-9+/=]+$/.test(x));
export const galleryItem=z.object({image:optionalAsset,caption:z.string().trim().max(160)});
export const faqItem=z.object({question:z.string().trim().min(1).max(160),answer:z.string().trim().min(1).max(700)});
export const testimonialItem=z.object({name:z.string().trim().min(1).max(100),quote:z.string().trim().min(1).max(500)});
export const compositionShape={
 composition:z.literal('v2').optional(),
 palette:z.enum(compositionOptions.palette).optional(),hero:z.enum(compositionOptions.hero).optional(),
 catalogue:z.enum(compositionOptions.catalogue).optional(),story:z.enum(compositionOptions.story).optional(),
 contact:z.enum(compositionOptions.contact).optional(),navStyle:z.enum(compositionOptions.navStyle).optional(),
 corners:z.enum(compositionOptions.corners).optional(),motion:z.enum(compositionOptions.motion).optional(),
 visual:z.enum(compositionOptions.visual).optional()
};
export const appearanceSchema=z.object({...compositionShape,preset:z.enum(presetIds).optional(),font:z.enum(fonts).optional(),navigation:z.enum(['sections','pages']).optional(),density:z.enum(['spacious','compact']).optional()}).strict();
export const sectionOrderSchema=z.array(z.enum(blockKeys)).min(3).max(6).refine(x=>new Set(x).size===x.length&&['products','about','contact'].every(k=>x.includes(k as BlockKey)));
export const seoSchema=z.object({title:z.string().trim().max(70),description:z.string().trim().max(170)}).strict();
export const storeSchema=z.object({name:short,category:z.enum(categories),description:z.string().max(1200),headline:short,location:short,address:z.string().max(300),opening:short,holiday:short,phone,whatsapp:phone,language:z.enum(languages),theme:z.enum(['terracotta','forest','indigo','gold']),layout:z.enum(['boutique','market','studio','service']),offer:short,instagram:socialLink(['instagram.com','www.instagram.com']).optional(),facebook:socialLink(['facebook.com','www.facebook.com','m.facebook.com']).optional(),logo:z.string().max(350000).refine(x=>x===''||assetPattern.test(x)||/^data:image\/(jpeg|webp|png);base64,[a-zA-Z0-9+/=]+$/.test(x)).optional(),brandHidden:z.boolean().optional(),appearance:appearanceSchema.optional(),sectionOrder:sectionOrderSchema.optional(),gallery:z.array(galleryItem).max(8).optional(),faq:z.array(faqItem).max(8).optional(),testimonials:z.array(testimonialItem).max(6).optional(),seo:seoSchema.optional(),contactForm:z.boolean().optional(),products:z.array(productSchema).max(200).refine(x=>new Set(x.map(y=>y.id)).size===x.length,'Duplicate product identifiers'),sections:z.array(z.enum(['products','about','contact'])).length(3).refine(x=>new Set(x).size===3)});
export type Store=z.infer<typeof storeSchema>;export type Product=z.infer<typeof productSchema>;
export const blankStore:Store={name:'',category:'Fashion',description:'',headline:'',location:'',address:'',opening:'',holiday:'',phone:'',whatsapp:'',language:'English',theme:'terracotta',layout:'boutique',offer:'',products:[],sections:['products','about','contact']};
export const exampleStore:Store={...blankStore,name:'Sharma Fashion',category:'Fashion',headline:'Everyday classics, made for you.',description:'Discover thoughtfully selected cotton clothing, timeless kurtas and easy everyday essentials at our neighbourhood boutique.',location:'Bengaluru',address:'',opening:'10 AM – 9 PM',holiday:'Sunday closed',theme:'forest',appearance:{composition:'v2',preset:'heritage',font:'editorial',...compositionForPreset('heritage')},products:[{id:'kurta',name:'Cotton Kurta',description:'Soft cotton, relaxed everyday fit.',category:'Kurtas',price:799,available:true,featured:true,image:''},{id:'shirt',name:'Classic Shirt',description:'A versatile wardrobe essential.',category:'Shirts',price:499,available:true,featured:true,image:''},{id:'jeans',name:'Everyday Denim',description:'Comfortable everyday denim.',category:'Jeans',price:999,available:true,featured:false,image:''}]};
export const plans={free:{name:'Free',price:0,products:10,credits:5},starter:{name:'Starter',price:199,products:50,credits:40},business:{name:'Business',price:499,products:200,credits:120}} as const;
export type Plan=keyof typeof plans;
export function missing(s:Store){const a:string[]=[];if(!s.name)a.push('What is your business name?');if(!s.location&&!s.address)a.push('Where is your business located?');if(!s.phone&&!s.whatsapp)a.push('What phone or WhatsApp number should customers use?');if(!s.opening)a.push('What are your business hours?');return a;}
export function slugify(s:string){return s.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,48)||'shop';}
export function whatsappLink(s:Store,p?:Product,link?:string){const digits=s.whatsapp.replace(/\D/g,'');if(!digits)return null;const number=digits.length===10?'91'+digits:digits;return 'https://wa.me/'+number+'?text='+encodeURIComponent('Hello '+s.name+'! '+(p?'I would like to enquire about '+p.name+(p.price!==null?' (₹'+p.price+')':'')+'.':'I would like to enquire about your business.')+(link?' '+link:''));}
export function priceLabel(p:Product){return p.price===null?'Ask for price':new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2}).format(p.price);}
export function safeImage(x:string){return x.startsWith('data:image/')||x==='/boutique.png'?x:''}

/** Illustrative café, never seeded into signed-in accounts or represented as live customer data. */
export const exampleCafe:Store={...blankStore,name:'Bean & Bloom Café',category:'Food & Café',headline:'Good coffee. A little moment for yourself.',description:'A neighbourhood café with espresso classics, comforting bites and a welcoming place to pause.',location:'Bengaluru · sample location',opening:'9 AM – 8 PM · sample hours',theme:'terracotta',layout:'studio',appearance:{composition:'v2',preset:'espresso',font:'editorial',...compositionForPreset('espresso')},products:[
 {id:'espresso',name:'Espresso',description:'A bold, smooth shot of coffee.',category:'Coffee',price:90,available:true,featured:true,image:''},
 {id:'cappuccino',name:'Cappuccino',description:'Espresso with steamed milk and a soft layer of foam.',category:'Coffee',price:140,available:true,featured:true,image:''},
 {id:'cold-coffee',name:'Cold Coffee',description:'Chilled coffee served over ice.',category:'Cold drinks',price:170,available:true,featured:false,image:''},
 {id:'croissant',name:'Butter Croissant',description:'Flaky, golden pastry.',category:'Bites',price:120,available:true,featured:false,image:''}
]};

export function orderedSections(s:Store):BlockKey[]{return s.sectionOrder||s.sections;}
export function applyDesignPreset(store:Store,id:string):Store{const p=presets.find(p=>p.id===id);return p?{...store,layout:p.layout,theme:p.theme,appearance:{...store.appearance,preset:p.id,font:p.font,composition:'v2',...compositionForPreset(p.id)}}:store;}
// New AI proposals gain a safe visual composition even if a valid provider
// response omits optional visual choices. Existing drafts never migrate silently.
export function finishNewDesign(current:Store,proposed:Store):Store{
 if(current.name||!proposed.name)return proposed;
 const id=proposed.appearance?.preset||presetForCategory(proposed.category);
 const preset=presets.find(p=>p.id===id);
 const order=orderedSections(proposed);
 const sectionOrder=proposed.faq?.length&&!order.includes('faq')?[...order,'faq' as const]:proposed.sectionOrder;
 return {...proposed,...(sectionOrder?{sectionOrder}:{}),appearance:{...compositionForPreset(id),preset:id,font:preset?.font||'modern',...proposed.appearance,composition:'v2'}};
}
export function qualityChecks(s:Store){
 const required=missing(s);
 const recommendations:string[]=[];
 if(!s.headline)recommendations.push('Add a clear headline.');
 if(!s.description)recommendations.push('Write an introduction based on your business.');
 if(!s.products.some(p=>!p.hidden))recommendations.push('Add at least one visible product or service.');
 if(!s.products.some(p=>!p.hidden&&p.image)&&!s.gallery?.length)recommendations.push('Add business photos you own.');
 if(s.products.some(p=>!p.hidden&&p.price===null))recommendations.push('Confirm prices or leave them explicitly on enquiry.');
 if(!s.seo?.title||!s.seo?.description)recommendations.push('Review search title and description.');
 return {ready:required.length===0,required,recommendations};
}
