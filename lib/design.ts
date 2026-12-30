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
