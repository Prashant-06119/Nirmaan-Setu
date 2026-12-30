'use client';
import {useRef,useState,useEffect} from 'react';
import {Mic,Square,Pause,Play,Upload,AudioLines} from 'lucide-react';

const maxBytes=3_750_000;
export default function Recorder({onTranscribe,busy,canTranscribe=false}:{onTranscribe:(file:File)=>Promise<void>;busy:boolean;canTranscribe?:boolean}){
 const [state,setState]=useState<'idle'|'starting'|'recording'|'paused'|'ready'>('idle'),[seconds,setSeconds]=useState(0),[file,setFile]=useState<File|null>(null),[url,setUrl]=useState(''),[message,setMessage]=useState(''),[consent,setConsent]=useState(false),[auto,setAuto]=useState(false),[level,setLevel]=useState(0);
 const recorder=useRef<MediaRecorder|null>(null),stream=useRef<MediaStream|null>(null),chunks=useRef<Blob[]>([]),audioCtx=useRef<AudioContext|null>(null),frame=useRef<number|null>(null),mounted=useRef(false),bytes=useRef(0),autoRef=useRef(false),consentRef=useRef(false),canRef=useRef(canTranscribe),transcribeRef=useRef(onTranscribe);
 autoRef.current=auto;consentRef.current=consent;canRef.current=canTranscribe;transcribeRef.current=onTranscribe;
 const active=state==='recording'||state==='paused'||state==='starting';
 function cleanup(){
  if(frame.current!==null)cancelAnimationFrame(frame.current);frame.current=null;
  if(audioCtx.current){void audioCtx.current.close().catch(()=>{});audioCtx.current=null}
  stream.current?.getTracks().forEach(t=>t.stop());stream.current=null;
 }
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;if(recorder.current&&recorder.current.state!=='inactive'){recorder.current.onstop=null;recorder.current.stop()}cleanup()}},[]);
 useEffect(()=>{if(state!=='recording')return;const timer=setInterval(()=>setSeconds(s=>s+1),1000);return()=>clearInterval(timer)},[state]);
 useEffect(()=>{if(seconds>=120&&recorder.current?.state!=='inactive')recorder.current?.stop()},[seconds]);
 useEffect(()=>{if(!file){setUrl('');return}const u=URL.createObjectURL(file);setUrl(u);return()=>URL.revokeObjectURL(u)},[file]);
 async function start(){
  if(!consent){setMessage('Please consent to audio processing first.');return}
  if(active)return;
  setState('starting');setMessage('');setSeconds(0);setFile(null);setLevel(0);
  try{
   if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==='undefined')throw Error('Recording is not supported here. Upload audio or type.');
   const media=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
   if(!mounted.current){media.getTracks().forEach(t=>t.stop());return}
   stream.current=media;
   const choices=['audio/webm;codecs=opus','audio/mp4','audio/ogg;codecs=opus','audio/webm'];
   const mime=choices.find(x=>MediaRecorder.isTypeSupported(x));
   const r=new MediaRecorder(media,{audioBitsPerSecond:64000,...(mime?{mimeType:mime}:{})});recorder.current=r;chunks.current=[];bytes.current=0;
   r.ondataavailable=e=>{if(e.data.size){bytes.current+=e.data.size;chunks.current.push(e.data);if(bytes.current>=maxBytes&&r.state!=='inactive')r.stop()}};
   r.onerror=()=>{cleanup();if(mounted.current){setMessage('Recording failed. Try uploading an audio file.');setState('idle')}};
   r.onstop=()=>{
    cleanup();if(!mounted.current)return;
    const type=r.mimeType||'audio/webm',blob=new Blob(chunks.current,{type});chunks.current=[];setLevel(0);
    if(!blob.size||blob.size>maxBytes){setMessage('Recording is empty or exceeds 3.75 MB. Record a shorter clip.');setState('idle');return}
    const next=new File([blob],'recording.'+(type.includes('mp4')?'m4a':type.includes('ogg')?'ogg':'webm'),{type});
    setFile(next);setState('ready');
    if(autoRef.current&&consentRef.current&&canRef.current)void transcribeRef.current(next);
   };
   // The meter is actual local microphone amplitude, not a fake live transcript.
   try{
    const ctx=new AudioContext();audioCtx.current=ctx;const analyser=ctx.createAnalyser();analyser.fftSize=256;ctx.createMediaStreamSource(media).connect(analyser);
    const data=new Uint8Array(analyser.fftSize);let last=0;
    const meter=(time:number)=>{if(!mounted.current||!stream.current)return;if(time-last>100){analyser.getByteTimeDomainData(data);const rms=Math.sqrt(data.reduce((sum,v)=>sum+((v-128)/128)**2,0)/data.length);setLevel(Math.min(1,rms*5));last=time}frame.current=requestAnimationFrame(meter)};
    frame.current=requestAnimationFrame(meter);
   }catch{/* Recorder still works without the meter. */}
   r.start(1000);setState('recording');
  }catch(e){cleanup();if(mounted.current){setMessage(e instanceof Error?e.message:'Microphone unavailable. Upload audio or type.');setState('idle')}}
 }
 return <div className="recorder">
  <label className="consent"><input type="checkbox" checked={consent} disabled={active||busy} onChange={e=>setConsent(e.target.checked)}/> I consent to sending audio to the configured transcription provider.</label>
  {canTranscribe&&<label className="consent"><input type="checkbox" checked={auto} disabled={active||busy||!consent} onChange={e=>setAuto(e.target.checked)}/> Transcribe automatically when I stop recording</label>}
  <div className="record-center">
   <button className={'mic-button '+(state==='recording'?'recording':'')} aria-label={state==='recording'||state==='paused'?'Stop recording':'Start recording'} disabled={busy||state==='starting'} onClick={()=>state==='recording'||state==='paused'?recorder.current?.stop():start()}>{state==='recording'||state==='paused'?<Square size={25}/>:<Mic size={30}/>}</button>
   <div className="audio-meter" role="meter" aria-label="Local microphone level" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(level*100)}><i style={{width:Math.round(level*100)+'%'}}/></div>
   <strong>{state==='recording'||state==='paused'?Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'):state==='starting'?'Opening microphone…':state==='ready'?'Recording ready':'Tap to record'}</strong>
   <small>Up to 2 minutes · local sound meter · transcript after provider response</small>
  </div>
  {(state==='recording'||state==='paused')&&<button className="button outline small" onClick={()=>{const r=recorder.current;if(!r)return;if(state==='recording'&&r.state==='recording'){r.pause();setState('paused')}else if(state==='paused'&&r.state==='paused'){r.resume();setState('recording')}}}>{state==='recording'?<Pause size={15}/>:<Play size={15}/>} {state==='recording'?'Pause':'Resume'}</button>}
  {url&&<audio controls src={url}/>}
  <label className="upload-button"><Upload size={16}/> Upload audio<input aria-label="Upload audio" type="file" disabled={active||busy} accept="audio/*,video/webm,.weba,.webm" onChange={e=>{const f=e.target.files?.[0];e.target.value='';if(f){if(f.size>maxBytes){setMessage('Maximum file size is 3.75 MB.');return}setFile(f);setState('ready');setMessage('')}}}/></label>
  {file&&<button className="button dark-button small" disabled={!consent||busy} onClick={()=>onTranscribe(file)}><AudioLines size={17}/> {busy?'Transcribing…':'Transcribe audio'}</button>}
  {message&&<p role="alert" className="notice">{message}</p>}
 </div>
}
