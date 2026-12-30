/** Only call with verified JWT claims from Supabase Auth, never unverified browser input. */
export function recentlyAuthenticated(amr:unknown,now=Math.floor(Date.now()/1000),maxAge=600):boolean{
 if(!Array.isArray(amr))return false;
 return amr.some(value=>{
  if(!value||typeof value!=='object')return false;
  const {method,timestamp}=value as {method?:unknown;timestamp?:unknown};
  return typeof method==='string'&&['password','oauth','otp','totp','sso/saml','webauthn','recovery','magiclink'].includes(method)
   &&typeof timestamp==='number'&&Number.isFinite(timestamp)&&timestamp<=now+30&&timestamp>=now-maxAge;
 });
}
