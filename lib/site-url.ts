/** Use the configured canonical domain, or Vercel's production hostname. */
export function siteUrl(env:Record<string,string|undefined>=process.env):string {
 const candidates=[env.NEXT_PUBLIC_APP_URL,env.VERCEL_PROJECT_PRODUCTION_URL&&`https://${env.VERCEL_PROJECT_PRODUCTION_URL}`,env.VERCEL_URL&&`https://${env.VERCEL_URL}`];
 for(const candidate of candidates){if(!candidate)continue;try{const url=new URL(candidate);if(!['http:','https:'].includes(url.protocol)||url.username||url.password)continue;if(env.VERCEL==='1'&&['localhost','127.0.0.1','[::1]'].includes(url.hostname))continue;return url.origin}catch{}}
 if(env.VERCEL==='1')throw Error('Configure the production application URL.');
 return 'http://localhost:3000';
}
