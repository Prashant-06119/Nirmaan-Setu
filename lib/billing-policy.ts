/** Provider lifecycle policy. A pending/unknown subscription must never grant entitlement or be duplicated. */
export const terminalSubscription=(status:string)=>['cancelled','completed','expired'].includes(status);
export const subscriptionId=(value:unknown):value is string=>typeof value==='string'&&/^sub_[A-Za-z0-9]+$/.test(value);
export const safeCheckoutUrl=(value:unknown):value is string=>{
 if(typeof value!=='string')return false;
 try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&['rzp.io','razorpay.com','pages.razorpay.com'].includes(u.hostname)&&u.pathname.length>1}catch{return false}
};
