/** Original, bounded design system — never execute AI-provided markup or CSS. */
export const presets=[
 {id:'heritage',name:'Heritage boutique',category:'Fashion',theme:'gold',layout:'boutique',font:'editorial'},
 {id:'atelier',name:'Modern atelier',category:'Fashion',theme:'indigo',layout:'studio',font:'modern'},
 {id:'espresso',name:'Espresso house',category:'Food & Café',theme:'terracotta',layout:'studio',font:'editorial'},
 {id:'bistro',name:'Neighbourhood bistro',category:'Food & Café',theme:'forest',layout:'market',font:'warm'},
 {id:'patisserie',name:'Patisserie',category:'Food & Café',theme:'gold',layout:'boutique',font:'editorial'},
 {id:'fresh',name:'Fresh market',category:'Grocery',theme:'forest',layout:'market',font:'modern'},
 {id:'pantry',name:'Everyday pantry',category:'Grocery',theme:'terracotta',layout:'market',font:'warm'},
 {id:'heirloom',name:'Heirloom jewellery',category:'Jewellery',theme:'gold',layout:'studio',font:'editorial'},
 {id:'minimal-jewel',name:'Minimal jewellery',category:'Jewellery',theme:'indigo',layout:'boutique',font:'modern'},
 {id:'tech',name:'Tech showroom',category:'Electronics',theme:'indigo',layout:'market',font:'modern'},
 {id:'precision',name:'Precision electronics',category:'Electronics',theme:'forest',layout:'studio',font:'modern'},
 {id:'living',name:'Modern living',category:'Furniture',theme:'forest',layout:'boutique',font:'editorial'},
 {id:'craft',name:'Crafted interiors',category:'Furniture',theme:'terracotta',layout:'studio',font:'warm'},
 {id:'spa',name:'Quiet luxury salon',category:'Beauty',theme:'gold',layout:'studio',font:'editorial'},
 {id:'salon',name:'Everyday beauty',category:'Beauty',theme:'terracotta',layout:'service',font:'warm'},
 {id:'consult',name:'Professional practice',category:'Services',theme:'indigo',layout:'service',font:'modern'},
 {id:'local',name:'Local specialist',category:'Services',theme:'forest',layout:'service',font:'warm'},
 {id:'essential',name:'Everyday essentials',category:'Other',theme:'indigo',layout:'market',font:'modern'},
] as const;
export const presetIds=presets.map(p=>p.id) as [typeof presets[number]['id'],...typeof presets[number]['id'][]];
export const fonts=['modern','editorial','warm'] as const;
export const blockKeys=['products','about','contact','gallery','faq','testimonials'] as const;
export type BlockKey=typeof blockKeys[number];
export const blockNames:Record<BlockKey,string>={products:'Catalogue / menu',about:'About',contact:'Contact',gallery:'Photo gallery',faq:'Frequently asked questions',testimonials:'Customer testimonials'};
export function moveBlock<T>(list:readonly T[],from:number,to:number):T[]{if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||to<0||from>=list.length||to>=list.length)return [...list];const next=[...list];const [item]=next.splice(from,1);next.splice(to,0,item);return next;}

// Composable visual vocabulary. All values map to owned components/static CSS;
// no free-form markup, remote URLs, CSS, or arbitrary asset paths from the model.
export const compositionOptions={
 palette:['coffee','cream','ink','olive','emerald','sand','rose','midnight','cobalt','clay'],
 hero:['split','cinematic','editorial','centered','showcase','offset','poster','framed','reverse','minimal'],
 catalogue:['grid','menu','editorial','list','mosaic'],
 story:['editorial','split','centered','panel'],
 contact:['split','card','band'],
 navStyle:['classic','centered','compact'],
 corners:['sharp','soft','round'],
 motion:['quiet','none'],
 visual:['none','coffee','bakery','fashion','jewellery','electronics','grocery','furniture','beauty','services'],
} as const;
export type CompositionKey=keyof typeof compositionOptions;
export type Composition={ [K in CompositionKey]: typeof compositionOptions[K][number] };
export const compositionLabels:Record<CompositionKey,string>={palette:'Colour palette',hero:'Hero composition',catalogue:'Catalogue layout',story:'About section',contact:'Contact layout',navStyle:'Navigation',corners:'Corner style',motion:'Motion',visual:'Illustrative hero imagery'};
export const palettes:Record<Composition['palette'],{bg:string;text:string;accent:string;soft:string;onAccent:string}>={
 coffee:{bg:'#f6efe4',text:'#2b1b15',accent:'#663c29',soft:'#e9d8c3',onAccent:'#fff8ed'},
 cream:{bg:'#fffaf0',text:'#3d2a20',accent:'#83532d',soft:'#f0e5d1',onAccent:'#fffaf0'},
 ink:{bg:'#f5f4ef',text:'#171a19',accent:'#222825',soft:'#e5e4dd',onAccent:'#fff'},
 olive:{bg:'#f6f6ec',text:'#263425',accent:'#435a37',soft:'#e2e6d4',onAccent:'#fff'},
 emerald:{bg:'#f6f2e6',text:'#18352e',accent:'#174f43',soft:'#e1e7d8',onAccent:'#fff'},
 sand:{bg:'#f7f3eb',text:'#493e30',accent:'#70583f',soft:'#eae1d3',onAccent:'#fff'},
 rose:{bg:'#fff5f2',text:'#482f36',accent:'#874c60',soft:'#f1dce1',onAccent:'#fff'},
 midnight:{bg:'#121b29',text:'#eef2fa',accent:'#b4c9f0',soft:'#24334a',onAccent:'#102033'},
 cobalt:{bg:'#f3f6ff',text:'#172d4f',accent:'#274f9e',soft:'#dbe5fb',onAccent:'#fff'},
 clay:{bg:'#fff5eb',text:'#4b2922',accent:'#9b4734',soft:'#f3dacb',onAccent:'#fff'},
};
export const defaultComposition:Composition={palette:'cream',hero:'split',catalogue:'grid',story:'editorial',contact:'split',navStyle:'classic',corners:'soft',motion:'quiet',visual:'none'};
const profiles:Record<string,Partial<Composition>>={
 heritage:{palette:'cream',hero:'editorial',catalogue:'editorial',story:'split',visual:'fashion',corners:'sharp'},
 atelier:{palette:'ink',hero:'offset',catalogue:'mosaic',story:'editorial',visual:'fashion',corners:'sharp'},
 espresso:{palette:'coffee',hero:'cinematic',catalogue:'menu',story:'split',contact:'band',visual:'coffee',corners:'sharp'},
 bistro:{palette:'olive',hero:'reverse',catalogue:'menu',story:'panel',visual:'coffee'},
 patisserie:{palette:'cream',hero:'editorial',catalogue:'mosaic',story:'centered',visual:'bakery',corners:'soft',navStyle:'centered'},
 fresh:{palette:'olive',hero:'showcase',catalogue:'grid',story:'panel',visual:'grocery',corners:'round'},
 pantry:{palette:'clay',hero:'framed',catalogue:'list',story:'split',visual:'grocery'},
 heirloom:{palette:'emerald',hero:'cinematic',catalogue:'editorial',story:'centered',visual:'jewellery',corners:'sharp',navStyle:'centered'},
 'minimal-jewel':{palette:'ink',hero:'poster',catalogue:'mosaic',story:'editorial',visual:'jewellery',corners:'sharp'},
 tech:{palette:'midnight',hero:'showcase',catalogue:'grid',story:'panel',visual:'electronics',corners:'soft'},
 precision:{palette:'cobalt',hero:'reverse',catalogue:'list',story:'split',visual:'electronics',navStyle:'compact'},
 living:{palette:'sand',hero:'offset',catalogue:'editorial',story:'split',visual:'furniture',corners:'sharp'},
 craft:{palette:'clay',hero:'framed',catalogue:'mosaic',story:'editorial',visual:'furniture'},
 spa:{palette:'rose',hero:'poster',catalogue:'list',story:'centered',visual:'beauty',corners:'round'},
 salon:{palette:'sand',hero:'split',catalogue:'list',story:'panel',visual:'beauty'},
 consult:{palette:'cobalt',hero:'minimal',catalogue:'list',story:'editorial',visual:'none',contact:'card',navStyle:'compact'},
 local:{palette:'olive',hero:'centered',catalogue:'list',story:'panel',visual:'services',contact:'card'},
 essential:{palette:'ink',hero:'split',catalogue:'grid',story:'editorial',visual:'none'},
};
export function compositionForPreset(id:string):Composition{return {...defaultComposition,...profiles[id]};}
export function presetForCategory(category:string){return presets.find(p=>p.category===category)?.id||'essential';}
export function resolveComposition(appearance:{preset?:string;composition?:'v2'}&Partial<Composition>):Composition{
 const base=compositionForPreset(appearance.preset||'essential');
 for(const key of Object.keys(compositionOptions) as CompositionKey[]){
  const value=appearance[key];
  if(value && (compositionOptions[key] as readonly string[]).includes(value))Object.assign(base,{[key]:value});
 }
 return base;
}
export const moodImage=(visual:Composition['visual'])=>visual==='none'?'':'/storefront-mood/'+visual+'.webp';
export const moodAlt:Record<Exclude<Composition['visual'],'none'>,string>={coffee:'Illustrative espresso and coffee beans',bakery:'Illustrative artisan pastries',fashion:'Illustrative clothing collection',jewellery:'Illustrative jewellery arrangement',electronics:'Illustrative electronics',grocery:'Illustrative fresh produce',furniture:'Illustrative living room',beauty:'Illustrative spa products',services:'Illustrative workspace'};
