'use client';
import {useState} from 'react';
import ProductImage from './ProductImage';
import type {Store} from '@/lib/schema';
export type Turn={id:string;request:string;summary:string;questions:string[];created_at:string};
export type Enquiry={id:string;name:string;contact:string;message:string;status:'new'|'read'|'resolved';created_at:string};
export type Media={id:string;path:string;bytes:number;created_at:string};
export type Usage={id:number;kind:string;status:string;model?:string;input_tokens:number;output_tokens:number;created_at:string};
export type WorkspaceData={turns:Turn[];enquiries:Enquiry[];media:Media[];usage:Usage[]};
export const emptyWorkspace:WorkspaceData={turns:[],enquiries:[],media:[],usage:[]};
export function Conversation({turns,available,clear,disabled}:{turns:Turn[];available:boolean;clear:()=>void;disabled:boolean}){
 return <details className="designer-card" open={turns.length>0}><summary>Storefront conversation history ({turns.length})</summary>
  <p className="muted">Up to 50 saved proposals. A proposal in history is not proof that it was applied or published.</p>
  {!available?<p className="muted">History unavailable or not connected.</p>:turns.length===0?<p>No saved messages yet.</p>:<div className="chat-history" aria-label="Conversation history">{[...turns].reverse().map(t=><article key={t.id}><div className="chat-user"><small>You · {new Date(t.created_at).toLocaleString()}</small><p>{t.request}</p></div><div className="chat-assistant"><small>Nirmaan AI · proposal</small><p>{t.summary}</p>{t.questions?.map((q,i)=><p key={i}>• {q}</p>)}</div></article>)}</div>}
  <button type="button" className="button outline small" disabled={disabled||!turns.length} onClick={clear}>Clear saved conversation</button>
 </details>
}
export function Inbox({enquiries,available,busy,onStatus,onDelete}:{enquiries:Enquiry[];available:boolean;busy:boolean;onStatus:(id:string,status:Enquiry['status'])=>void;onDelete:(id:string)=>void}){
 const [filter,setFilter]=useState<'all'|Enquiry['status']>('all');const visible=enquiries.filter(e=>filter==='all'||e.status===filter);
 return <div className="panel"><h2>Customer enquiries</h2><p className="muted">Messages submitted through your enabled public contact form. These are enquiries, not sales or orders.</p>
  {!available?<p role="status">Connect the advanced cloud schema to receive customer enquiries.</p>:<><div className="inline-actions">{(['all','new','read','resolved'] as const).map(f=><button key={f} className={'button small '+(filter===f?'primary':'outline')} onClick={()=>setFilter(f)}>{f}</button>)}</div>
  {visible.length===0?<p>No enquiries in this view.</p>:visible.map(e=><article className="enquiry-card" key={e.id}><div className="panel-row"><strong>{e.name}</strong><span className={'status-pill '+(e.status==='new'?'live':'')}>{e.status}</span></div><small>{new Date(e.created_at).toLocaleString()}</small><p className="enquiry-contact">{e.contact}</p><p>{e.message}</p><div className="inline-actions"><select aria-label={'Change enquiry status for '+e.name} value={e.status} disabled={busy} onChange={x=>onStatus(e.id,x.target.value as Enquiry['status'])}><option value="new">New</option><option value="read">Read</option><option value="resolved">Resolved</option></select><button className="button outline small danger" disabled={busy} onClick={()=>{if(window.confirm('Permanently delete this customer enquiry?'))onDelete(e.id)}}>Delete enquiry</button></div></article>)}</>}
 </div>
}
export function MediaLibrary({media,store,available,busy,onReuse,onUpload}:{media:Media[];store:Store;available:boolean;busy:boolean;onReuse:(asset:string,target:string)=>void;onUpload:(file:File)=>void}){
 const [target,setTarget]=useState('__logo__');
 return <div className="panel"><h2>Media library</h2><p className="muted">Reuse your private uploaded business photos without another upload. A photo is public only when referenced by an approved published storefront.</p>
 {!available?<p>Sign in and connect your cloud workspace to use the media library.</p>:<><div className="panel-row"><label>Reuse photo as<select value={target} onChange={e=>setTarget(e.target.value)}><option value="__logo__">Business logo</option><option value="__gallery__">Gallery photo</option>{store.products.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label><label className="upload-button">Upload to library<input aria-label="Upload to media library" type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e=>{const f=e.target.files?.[0];e.target.value='';if(f)onUpload(f)}}/></label></div>
  {media.length===0?<p>No uploaded media yet.</p>:<div className="media-library-grid">{media.map(m=><article key={m.id}><ProductImage image={'asset:'+m.path} alt="Your uploaded media" preview/><small>{Math.ceil(m.bytes/1024)} KB · {new Date(m.created_at).toLocaleDateString()}</small><button className="button outline small" disabled={busy} onClick={()=>onReuse('asset:'+m.path,target)}>Use in draft</button></article>)}</div>}</>}
 </div>
}
export function UsageLog({usage,available}:{usage:Usage[];available:boolean}){
 return <div className="panel"><h2>AI activity</h2><p className="muted">Recent actual requests and provider-reported text token counts. Failed requests also consume quota; speech tokens may not be reported.</p>{!available?<p>Cloud activity unavailable.</p>:!usage.length?<p>No AI requests recorded.</p>:usage.map(u=><div className="usage-row" key={u.id}><div><strong>{u.kind==='transcribe'?'Speech transcription':'Website proposal'}</strong><small>{u.model||'Model not reported'} · {new Date(u.created_at).toLocaleString()}</small></div><span>{u.input_tokens+u.output_tokens} tokens</span><span className="status-pill">{u.status}</span></div>)}</div>
}
