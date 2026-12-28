'use client';
import {useEffect,useState} from 'react';
import {assetPath,bucket,safeImage} from '@/lib/schema';
import {browserClient} from '@/lib/supabase';
import {Package} from 'lucide-react';
export default function ProductImage({image,alt,slug,preview=false,placeholder=true}:{image:string;alt:string;slug?:string;preview?:boolean;placeholder?:boolean}){
 const path=assetPath(image),[privateUrl,setPrivateUrl]=useState<{path:string;url:string}|null>(null),[failed,setFailed]=useState('');
 useEffect(()=>{if(!path||!preview)return;let active=true;const client=browserClient();if(!client)return;client.storage.from(bucket).createSignedUrl(path,3600).then(({data})=>{if(active&&data?.signedUrl)setPrivateUrl({path,url:data.signedUrl})});return()=>{active=false}},[path,preview]);
 const url=path?(preview?(privateUrl?.path===path?privateUrl.url:''):slug?'/api/media/'+slug+'/'+path:''):safeImage(image);
 return url&&failed!==url?<img src={url} alt={alt} loading="lazy" onError={()=>setFailed(url)}/>:placeholder?<Package size={36}/>:null;
}
