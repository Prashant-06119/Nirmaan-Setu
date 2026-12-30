'use client';
import {ArrowRight,Clock,MapPin} from 'lucide-react';
import {assetPath,safeImage,orderedSections,type Store} from '@/lib/schema';
import {moodAlt,moodImage,type Composition} from '@/lib/design';
import ProductImage from './ProductImage';

export function ComposedHero({store,design,slug,preview,cta,label}:{store:Store;design:Composition;slug?:string;preview:boolean;cta:string;label:string}){
 const uploaded=orderedSections(store).includes('gallery')?store.gallery?.find(g=>!!(assetPath(g.image)||safeImage(g.image))):undefined;
 const product=store.products.find(p=>!p.hidden&&p.featured&&(assetPath(p.image)||safeImage(p.image)))||store.products.find(p=>!p.hidden&&(assetPath(p.image)||safeImage(p.image)));
 const image=uploaded?{ref:uploaded.image,alt:uploaded.caption||store.name}:product?{ref:product.image,alt:product.name}:null;
 const mood=!image&&design.visual!=='none'?design.visual:null;
 const hasImage=!!(image||mood);
 const showImage=hasImage&&design.hero!=='minimal';
 return <section className={'compose-hero hero-'+design.hero+(showImage?' has-media':' no-media')}>
  <div className="compose-hero-copy">
   <div className="compose-eyebrow">{store.category}</div>
   <h1>{store.headline||store.name||'Your business story starts here.'}</h1>
   {store.description&&<p>{store.description}</p>}
   <a className="shop-button" href={cta}>{label}<ArrowRight size={17}/></a>
   {(store.opening||store.location)&&<div className="compose-hero-meta">{store.opening&&<span><Clock size={14}/>{store.opening}</span>}{store.location&&<span><MapPin size={14}/>{store.location}</span>}</div>}
  </div>
  {showImage&&<figure className="compose-hero-media">
   {image?<ProductImage image={image.ref} alt={image.alt} slug={slug} preview={preview}/>:mood&&<><img src={moodImage(mood)} alt={moodAlt[mood]} fetchPriority="high" decoding="async"/><figcaption>Illustrative imagery</figcaption></>}
  </figure>}
 </section>
}
