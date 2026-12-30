import {storeSchema,orderedSections,priceLabel,whatsappLink,assetPath,safeImage,type Store} from './schema.ts';
import {resolveComposition,palettes,moodImage} from './design.ts';
const escape=(value:unknown)=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const dataImage=(value:string)=>/^data:image\/(jpeg|png|webp);base64,[a-zA-Z0-9+/=]+$/.test(value);
const colors={terracotta:['#fff8ed','#9e412c'],forest:['#f2f6ef','#265c45'],indigo:['#f3f5ff','#394b8c'],gold:['#fff9e8','#786020']};
export function exportAssetRefs(input:Store){
 const s=storeSchema.parse(input),order=orderedSections(s);
 return [...new Set([s.logo||'',...s.products.filter(p=>!p.hidden).map(p=>p.image),...(order.includes('gallery')?(s.gallery||[]).map(g=>g.image):[])].filter(x=>!!assetPath(x)))];
}
export function exportMoodRef(input:Store){
 const s=storeSchema.parse(input);if(s.appearance?.composition!=='v2')return '';
 const design=resolveComposition(s.appearance);
 if(design.hero==='minimal'||design.visual==='none'||s.products.some(p=>!p.hidden&&(assetPath(p.image)||safeImage(p.image)))||orderedSections(s).includes('gallery')&&s.gallery?.some(g=>assetPath(g.image)||safeImage(g.image)))return '';
 return moodImage(design.visual);
}
/** Portable one-page snapshot, no script, tracking, private URLs or executable model output. */
export function exportHtml(input:Store,images:ReadonlyMap<string,string>=new Map(),demo=false){
 const s=storeSchema.parse(input),d=s.appearance?.composition==='v2'?resolveComposition(s.appearance):null,palette=d?palettes[d.palette]:null,[bg,accent]=palette?[palette.bg,palette.accent]:colors[s.theme],e=escape;
 const text=palette?.text||'#202623',soft=palette?.soft||'#ffffff',onAccent=palette?.onAccent||'#fff';
 const photo=(ref:string,alt:string)=>{const img=images.get(ref)||ref;return dataImage(img)?'<img src="'+e(img)+'" alt="'+e(alt)+'" loading="lazy">':''};
 const link=(url:string|null|undefined,text:string)=>url?'<a href="'+e(url)+'" rel="noopener noreferrer">'+e(text)+'</a>':'';
 const body={
  products:'<section id="products"><h2>'+e(s.category==='Food & Café'?'Our menu':'Products & services')+'</h2><div class="grid">'+s.products.filter(p=>!p.hidden).map(p=>'<article>'+photo(p.image,p.name)+'<h3>'+e(p.name)+'</h3><strong>'+e(priceLabel(p))+'</strong><p>'+e(p.description)+'</p><p>'+e(p.available?'Available':'Unavailable')+'</p>'+link(whatsappLink(s,p),'Enquire on WhatsApp')+'</article>').join('')+'</div></section>',
  about:'<section id="about"><h2>About '+e(s.name)+'</h2><p>'+e(s.description)+'</p></section>',
  contact:'<section id="contact"><h2>Contact</h2><p>'+e([s.address,s.location].filter(Boolean).join(', '))+'</p><p>'+e([s.opening,s.holiday].filter(Boolean).join(' · '))+'</p><div class="actions">'+link(s.phone?'tel:'+s.phone.replace(/[^+0-9]/g,''):'','Call '+s.phone)+link(whatsappLink(s),'WhatsApp')+link(s.instagram,'Instagram')+link(s.facebook,'Facebook')+'</div></section>',
  gallery:s.gallery?.length?'<section id="gallery"><h2>Gallery</h2><div class="grid">'+s.gallery.map(g=>'<figure>'+photo(g.image,g.caption||s.name)+'<figcaption>'+e(g.caption)+'</figcaption></figure>').join('')+'</div></section>':'',
  faq:s.faq?.length?'<section id="faq"><h2>Frequently asked questions</h2>'+s.faq.map(f=>'<details><summary>'+e(f.question)+'</summary><p>'+e(f.answer)+'</p></details>').join('')+'</section>':'',
  testimonials:s.testimonials?.length?'<section id="testimonials"><h2>Customer testimonials</h2>'+s.testimonials.map(t=>'<blockquote>'+e(t.quote)+'<footer>'+e(t.name)+'</footer></blockquote>').join('')+'</section>':'',
 };
 const font=s.appearance?.font==='editorial'?'Georgia, serif':s.appearance?.font==='warm'?'Trebuchet MS, Arial, sans-serif':'Arial, sans-serif';
 const heading=s.seo?.title||s.name||'My business';
 const heroProduct=s.products.find(p=>!p.hidden&&p.featured&&(safeImage(p.image)||assetPath(p.image)))||s.products.find(p=>!p.hidden&&(safeImage(p.image)||assetPath(p.image)));
 const heroGallery=orderedSections(s).includes('gallery')?s.gallery?.find(g=>safeImage(g.image)||assetPath(g.image)):undefined;
 const mood=exportMoodRef(s),heroPhoto=d&&d.hero!=='minimal'?(heroGallery?photo(heroGallery.image,heroGallery.caption||s.name):heroProduct?photo(heroProduct.image,heroProduct.name):mood?photo(mood,'Illustrative category imagery'):''):'';
 const hero='<section class="export-hero '+(heroPhoto?'has-image':'')+'"><div><small>'+e(s.category)+'</small><h1>'+e(s.headline||s.name)+'</h1><p>'+e(s.offer)+'</p><p>'+e(s.description)+'</p><a class="cta" href="#products">Explore '+e(s.category==='Food & Café'?'menu':'catalogue')+'</a></div>'+(heroPhoto?'<figure>'+heroPhoto+(mood?'<figcaption>Illustrative imagery</figcaption>':'')+'</figure>':'')+'</section>';
 const compositionCSS=d?'body{color:'+text+'}a{color:'+accent+'}.export-hero{padding:clamp(24px,5vw,70px);background:'+soft+';border:0;display:grid;gap:24px;align-items:center}.export-hero.has-image{grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr))}.export-hero figure{padding:0;background:transparent}.export-hero img{width:100%;aspect-ratio:4/3;object-fit:cover}.export-hero small{font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.14em}.cta{background:'+accent+';color:'+onAccent+';display:inline-block;padding:12px 18px;border-radius:3px;text-decoration:none}.grid{grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr))}article,figure{background:'+soft+';color:'+text+';border-radius:'+(d.corners==='sharp'?'0':d.corners==='round'?'20px':'10px')+'}'+(d.catalogue==='menu'||d.catalogue==='list'?'.grid{grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr))}article{background:transparent;border-bottom:1px solid '+accent+';border-radius:0}':''):'';

 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; base-uri \'none\'; form-action \'none\'"><meta name="description" content="'+e(s.seo?.description||s.description)+'"><title>'+e(heading)+'</title><style>*{box-sizing:border-box}body{font-family:'+font+';margin:0;background:'+bg+';color:#202623;line-height:1.6}header,main,footer{max-width:1080px;margin:auto;padding:24px}header{display:flex;align-items:center;gap:18px;flex-wrap:wrap}header img{width:62px;height:62px;object-fit:contain}nav,.actions{display:flex;gap:16px;flex-wrap:wrap}a{color:'+accent+'}h1{font-size:clamp(32px,7vw,70px);line-height:1.1}h2{font-size:clamp(24px,4vw,36px)}section{padding:24px 0;border-top:1px solid #bcbcb7}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr));gap:17px}article,figure{background:#fff;padding:15px;border-radius:12px;margin:0;overflow-wrap:anywhere}img{max-width:100%;height:auto;border-radius:6px}summary{cursor:pointer}p{overflow-wrap:anywhere}blockquote{border-left:4px solid '+accent+';padding:8px 18px;margin-left:0}footer{font-size:13px;color:inherit}'+compositionCSS+'</style></head><body><header>'+photo(s.logo||'',s.name)+'<strong>'+e(s.name)+'</strong><nav><a href="#products">Products</a><a href="#about">About</a><a href="#contact">Contact</a></nav></header><main>'+(demo?'<p><strong>Illustrative demonstration — not a real business listing.</strong></p>':'')+(d?hero:'<h1>'+e(s.headline||s.name)+'</h1><p>'+e(s.offer)+'</p><p>'+e(s.description)+'</p>')+orderedSections(s).map(k=>body[k]).join('')+'</main><footer>Static catalogue snapshot. '+(s.contactForm?'Use the listed contact channels; hosted enquiries are not part of this export. ':'')+'Created with NirmaanSetu.</footer></body></html>';
}
