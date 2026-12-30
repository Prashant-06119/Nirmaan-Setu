'use client';
import {useState} from 'react';
import {ArrowDown,ArrowUp,GripVertical,Plus,Trash2,Check,ImagePlus} from 'lucide-react';
import {presets,fonts,moveBlock,blockNames,blockKeys,compositionOptions,compositionLabels,compositionForPreset,resolveComposition,palettes,moodImage,type CompositionKey,type BlockKey} from '@/lib/design';
import {applyDesignPreset,orderedSections,qualityChecks,type Store} from '@/lib/schema';
import ProductImage from './ProductImage';
export default function StudioDesigner({store,onChange,onImage,busy}:{store:Store;onChange:(s:Store)=>void;onImage:(f:File)=>void;busy:boolean}){
 const [drag,setDrag]=useState<number|null>(null);
 const order=orderedSections(store),checks=qualityChecks(store),design=resolveComposition(store.appearance||{});
 const update=(patch:Partial<Store>)=>onChange({...store,...patch});
 const appearance=(patch:NonNullable<Store['appearance']>)=>update({appearance:{...store.appearance,...patch}});
 const addBlock=(key:BlockKey)=>{if(!order.includes(key))update({sectionOrder:[...order,key]})};
 return <div className="studio-designer">
  <details open className="designer-card"><summary>Design collection · {presets.length} curated presets</summary>
   <p className="muted">Apply a layout and type system without changing your business facts.</p>
   <div className="preset-grid">{presets.map(p=><button type="button" key={p.id} className={'preset-tile '+(store.appearance?.preset===p.id?'chosen':'')} onClick={()=>onChange(applyDesignPreset(store,p.id))} aria-pressed={store.appearance?.preset===p.id}>
    <div className={'preset-art theme-'+p.theme+' style-'+p.layout} style={{background:palettes[compositionForPreset(p.id).palette].soft}}>{compositionForPreset(p.id).visual!=='none'?<img src={moodImage(compositionForPreset(p.id).visual)} alt="" loading="lazy"/>:<><i/><b/><span/><span/><span/></>}</div><strong>{p.name}</strong><small>{p.category}</small>
   </button>)}</div>
   <div className="detail-form"><label>Typography<select value={store.appearance?.font||'modern'} onChange={e=>appearance({font:e.target.value as typeof fonts[number]})}>{fonts.map(f=><option key={f} value={f}>{f}</option>)}</select></label><label>Content spacing<select value={store.appearance?.density||'spacious'} onChange={e=>appearance({density:e.target.value as 'spacious'|'compact'})}><option value="spacious">Spacious</option><option value="compact">Compact</option></select></label><label>Website navigation<select value={store.appearance?.navigation||'sections'} onChange={e=>appearance({navigation:e.target.value as 'sections'|'pages'})}><option value="sections">One-page sections</option><option value="pages">Separate catalogue, about and contact pages</option></select></label></div>
  </details>
  <details className="designer-card" open><summary>Custom composition</summary>
   <p className="muted">Mix and match layouts without spending an AI credit. Uploaded gallery or product photos take priority over illustrative imagery.</p>
   {store.appearance?.composition!=='v2'&&<button type="button" className="button outline small" onClick={()=>onChange(applyDesignPreset(store,store.appearance?.preset||presets.find(p=>p.category===store.category)?.id||'essential'))}>Upgrade this design</button>}
   <div className="composition-swatches" aria-label="Colour palette">{compositionOptions.palette.map(p=><button type="button" key={p} aria-label={p+' composition palette'} aria-pressed={store.appearance?.composition==='v2'&&design.palette===p} onClick={()=>appearance({composition:'v2',palette:p})}><span style={{background:palettes[p].bg,color:palettes[p].text,borderColor:palettes[p].accent}}>Aa</span><i style={{background:palettes[p].accent}}/><small>{p}</small></button>)}</div>
   <div className="detail-form">{(Object.keys(compositionOptions) as CompositionKey[]).filter(k=>k!=='palette').map(key=><label key={key}>{compositionLabels[key]}<select value={design[key]} onChange={e=>appearance({composition:'v2',[key]:e.target.value} as NonNullable<Store['appearance']>)}>{compositionOptions[key].map(value=><option value={value} key={value}>{value==='none'?'None':value.charAt(0).toUpperCase()+value.slice(1)}</option>)}</select></label>)}</div>
   <p className="muted">Illustrative hero images are generated category artwork, not photos of your shop or products. Choose None to remove them.</p>
  </details>
  <details className="designer-card" open><summary>Section editor</summary><p className="muted">Drag sections or use the arrow buttons. Essentials stay available.</p>
   {order.map((key,index)=><div className="section-sort" key={key} draggable onDragStart={()=>setDrag(index)} onDragEnd={()=>setDrag(null)} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();if(drag!==null)update({sectionOrder:moveBlock(order,drag,index)});setDrag(null)}}>
    <GripVertical size={17}/><strong>{blockNames[key]}</strong><button type="button" aria-label={'Move '+blockNames[key]+' up'} disabled={index===0} onClick={()=>update({sectionOrder:moveBlock(order,index,index-1)})}><ArrowUp size={16}/></button><button type="button" aria-label={'Move '+blockNames[key]+' down'} disabled={index===order.length-1} onClick={()=>update({sectionOrder:moveBlock(order,index,index+1)})}><ArrowDown size={16}/></button>{!['products','about','contact'].includes(key)&&<button type="button" aria-label={'Hide '+blockNames[key]} onClick={()=>update({sectionOrder:order.filter(x=>x!==key)})}><Trash2 size={16}/></button>}
   </div>)}
   <div className="inline-actions">{blockKeys.filter(x=>!order.includes(x)).map(key=><button type="button" key={key} className="button outline small" onClick={()=>addBlock(key)}><Plus size={14}/>{blockNames[key]}</button>)}</div>
  </details>
  <details className="designer-card"><summary>Photo gallery ({store.gallery?.length||0}/8)</summary>
   <p className="muted">Only approved, uploaded photos become public. Add the gallery section to display them.</p>
   <button type="button" className="button outline small" disabled={order.includes('gallery')} onClick={()=>addBlock('gallery')}>Add gallery section</button>
   <div className="designer-gallery">{(store.gallery||[]).map((g,i)=><div key={i}><ProductImage image={g.image} alt={g.caption||'Gallery photo'} preview/><label>Caption<input value={g.caption} maxLength={160} onChange={e=>update({gallery:store.gallery!.map((x,j)=>i===j?{...x,caption:e.target.value}:x)})}/></label><button type="button" className="text-button danger" onClick={()=>update({gallery:store.gallery!.filter((_,j)=>j!==i)})}>Remove</button></div>)}</div>
   <label className="upload-button"><ImagePlus size={16}/> Upload gallery photo<input aria-label="Upload gallery photo" type="file" disabled={busy||(store.gallery?.length||0)>=8} accept="image/jpeg,image/png,image/webp" onChange={e=>{const f=e.target.files?.[0];e.target.value='';if(f)onImage(f)}}/></label>
  </details>
  <details className="designer-card"><summary>FAQs and testimonials</summary>
   <p className="muted">Only authentic business answers and genuine customer quotes with permission.</p>
   {(store.faq||[]).map((f,i)=><div className="repeat-editor" key={'f'+i}><label>Question<input value={f.question} maxLength={160} onChange={e=>update({faq:store.faq!.map((x,j)=>i===j?{...x,question:e.target.value}:x)})}/></label><label>Answer<textarea value={f.answer} maxLength={700} onChange={e=>update({faq:store.faq!.map((x,j)=>i===j?{...x,answer:e.target.value}:x)})}/></label><button type="button" className="text-button danger" onClick={()=>update({faq:store.faq!.filter((_,j)=>i!==j)})}>Remove FAQ</button></div>)}
   <button type="button" className="button outline small" disabled={(store.faq?.length||0)>=8} onClick={()=>update({faq:[...(store.faq||[]),{question:'',answer:''}],sectionOrder:order.includes('faq')?order:[...order,'faq']})}>Add FAQ</button>
   {(store.testimonials||[]).map((f,i)=><div className="repeat-editor" key={'t'+i}><label>Customer display name<input value={f.name} maxLength={100} onChange={e=>update({testimonials:store.testimonials!.map((x,j)=>i===j?{...x,name:e.target.value}:x)})}/></label><label>Actual customer quote<textarea value={f.quote} maxLength={500} onChange={e=>update({testimonials:store.testimonials!.map((x,j)=>i===j?{...x,quote:e.target.value}:x)})}/></label><button type="button" className="text-button danger" onClick={()=>update({testimonials:store.testimonials!.filter((_,j)=>i!==j)})}>Remove testimonial</button></div>)}
   <button type="button" className="button outline small" disabled={(store.testimonials?.length||0)>=6} onClick={()=>update({testimonials:[...(store.testimonials||[]),{name:'',quote:''}],sectionOrder:order.includes('testimonials')?order:[...order,'testimonials']})}>Add testimonial</button>
  </details>
  <details className="designer-card"><summary>SEO and customer enquiries</summary><label>Search title<input value={store.seo?.title||''} maxLength={70} onChange={e=>update({seo:{title:e.target.value,description:store.seo?.description||''}})}/></label><label>Meta description<textarea value={store.seo?.description||''} maxLength={170} onChange={e=>update({seo:{title:store.seo?.title||'',description:e.target.value}})}/></label>
   <div className="search-preview"><small>Search result preview · not a Google ranking</small><strong>{store.seo?.title||store.name||'Your business'}</strong><p>{store.seo?.description||store.description||'Your business description'}</p></div>
   <label className="consent"><input type="checkbox" checked={!!store.contactForm} onChange={e=>update({contactForm:e.target.checked})}/> Enable customer enquiry form (published only)</label>
  </details>
  <div className="designer-card"><strong>Publish readiness</strong>{checks.ready?<p className="quality-ok"><Check size={16}/> Required business fields present</p>:checks.required.map(x=><p key={x}>{x}</p>)}{checks.recommendations.map(x=><p className="muted" key={x}>{x}</p>)}</div>
 </div>
}
