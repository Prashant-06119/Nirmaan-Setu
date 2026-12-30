'use client';
import {useState} from 'react';
export default function EnquiryForm({slug,preview,demo}:{slug?:string;preview?:boolean;demo?:boolean}){
 const [name,setName]=useState(''),[contact,setContact]=useState(''),[message,setMessage]=useState(''),[consent,setConsent]=useState(false),[website,setWebsite]=useState(''),[busy,setBusy]=useState(false),[status,setStatus]=useState('');
 const disabled=!!preview||!!demo||!slug;
 return <form className="shop-enquiry" onSubmit={async e=>{e.preventDefault();if(disabled||busy||!consent)return;setBusy(true);setStatus('');try{
  const response=await fetch('/api/enquiries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({slug,name,contact,message,consent,website})});
  const result=await response.json();if(!response.ok)throw Error(result.error||'Unable to send enquiry.');setStatus('Enquiry sent to the business.');setName('');setContact('');setMessage('');setConsent(false);
 }catch(e){setStatus(e instanceof Error?e.message:'Could not send enquiry.')}finally{setBusy(false)}}}>
  <h3>Send an enquiry</h3>{disabled&&<small>Preview only · available after publishing</small>}
  <label>Your name<input required disabled={disabled} maxLength={100} value={name} onChange={e=>setName(e.target.value)}/></label>
  <label>Phone or email<input required disabled={disabled} maxLength={160} value={contact} onChange={e=>setContact(e.target.value)}/></label>
  <label>Message<textarea required disabled={disabled} minLength={5} maxLength={1000} value={message} onChange={e=>setMessage(e.target.value)}/></label>
  <div hidden><label>Leave blank<input name="website" tabIndex={-1} autoComplete="off" value={website} onChange={e=>setWebsite(e.target.value)}/></label></div>
  <label className="consent"><input type="checkbox" checked={consent} disabled={disabled} onChange={e=>setConsent(e.target.checked)}/> Share my contact details and message with this business to respond.</label>
  <button type="submit" className="shop-button" disabled={disabled||busy||!consent}>{busy?'Sending…':'Send enquiry'}</button>
  {status&&<p role="status">{status}</p>}
 </form>
}
