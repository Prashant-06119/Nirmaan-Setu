import {createHmac,timingSafeEqual} from 'node:crypto';
export function verifyWebhook(raw:string|Buffer,signature:string,secret:string|undefined){if(!secret||!/^[a-f0-9]{64}$/i.test(signature))return false;return timingSafeEqual(createHmac('sha256',secret).update(raw).digest(),Buffer.from(signature,'hex'))}
