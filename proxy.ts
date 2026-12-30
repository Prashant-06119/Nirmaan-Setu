import {NextRequest,NextResponse} from 'next/server';
import {publicClient} from '@/lib/supabase';
import {validDomain} from '@/lib/domain-policy';
export async function proxy(req:NextRequest){
 const host=(req.headers.get('host')||req.nextUrl.hostname).split(':')[0].toLowerCase();
 const appHost=(()=>{try{return new URL(process.env.NEXT_PUBLIC_APP_URL||'http://localhost:3000').hostname}catch{return ''}})();
 if(host===appHost||host==='localhost'||host==='127.0.0.1'||host.endsWith('.vercel.app')||!validDomain(host))return NextResponse.next();
 const client=publicClient();if(!client)return new NextResponse('Storefront unavailable',{status:503});
 const {data,error}=await client.rpc('resolve_storefront_domain',{p_hostname:host}).abortSignal(AbortSignal.timeout(3000));
 if(error||typeof data!=='string'||!/^[a-z0-9-]{1,80}$/.test(data))return new NextResponse('Storefront unavailable',{status:404});
 const path=req.nextUrl.pathname;const base='/shop/'+data;
 if(path===base||path.startsWith(base+'/'))return NextResponse.next();
 if(path==='/'||['/products','/about','/contact'].includes(path)){const url=req.nextUrl.clone();url.pathname=base+(path==='/'?'':path);return NextResponse.rewrite(url)}
 return new NextResponse('Storefront not found',{status:404});
}
export const config={matcher:['/','/products','/about','/contact','/shop/:path*']};
