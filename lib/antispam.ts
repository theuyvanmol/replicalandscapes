import 'server-only';
import {createHmac,createHash,timingSafeEqual} from 'node:crypto';
import {kv,kvReady} from '@/lib/kv';
/* Contact form spam protection, invisible to real customers:
   1. a signed time token rendered with the form: bots that post straight to the form, or submit within
      3 seconds of loading it, are rejected;
   2. a "human" flag set by the browser only after someone types or taps in the form;
   3. content checks for the spam this site actually receives (money/crypto scams with links,
      "contact form" marketing pitches, gibberish, shouting);
   4. duplicates of the same message from the same address within a day are dropped.
   Blocked messages are kept (last 100) so staff can restore anything caught by mistake. */
const key=()=>'rl-form:'+(process.env.SESSION_SECRET||process.env.KV_REST_API_TOKEN||'dev');
const sign=(s:string)=>createHmac('sha256',key()).update(s).digest('base64url').slice(0,22);
export const formToken=()=>{const t=String(Date.now());return t+'.'+sign(t);};
export function tokenProblem(tok:string){const [t,s]=(tok||'').split('.');if(!t||!s)return 'no-token';
 const a=Buffer.from(sign(t)),b=Buffer.from(s);if(a.length!==b.length||!timingSafeEqual(a,b))return 'bad-token';
 const age=Date.now()-Number(t);if(age<3000)return 'too-fast';if(age>1000*60*60*24)return 'expired';return null;}
const LINK=/(https?:\/\/|www\.|\bt\.me\/|telegra\.ph|bit\.ly|tinyurl|\b[a-z0-9-]+\.(ru|xyz|top|click|link|biz|online|site|icu|cn|su)\b)/gi;
const MONEY=/\b(crypto|bitcoin|btc|usdt|casino|betting|forex|binary options|investment opportunit|passive income|earn \$|\$\s?[\d,.]{5,}|per month|viagra|cialis|loan offer|airdrop|nft)\b/i;
const PITCH=/(contact form|this (message|note|email) (came|arrived|was sent) (through|via)|if i were a (real |potential )?customer|reaching out (through|via) your|seo (services|agency|expert)|backlinks?|guest post|rank (your|on) (site|website|google|first page)|web ?design services|lead generation|marketing agency|increase (your )?(traffic|sales|leads)|whatsapp me|telegram me)/i;
export function contentProblem(name:string,email:string,message:string){
 const links=(message.match(LINK)||[]).filter(l=>!/replicalandscapes/i.test(l));
 const own=(message.match(/https?:\/\/(www\.)?replicalandscapes\.com\S*/gi)||[]).length;
 if(links.length-own>0&&!/replicalandscapes/i.test(message))return 'link';
 if(MONEY.test(message)||MONEY.test(name))return 'money';
 if(PITCH.test(message))return 'pitch';
 if(new RegExp(LINK.source,'i').test(name)||/https?:|www\./i.test(name))return 'name-link';
 const letters=message.replace(/[^A-Za-z]/g,'');if(letters.length>25&&letters.replace(/[^A-Z]/g,'').length/letters.length>0.7)return 'shouting';
 const words=message.split(/\s+/).filter(w=>/^[a-z]{14,}$/i.test(w));
 if(words.some(w=>(w.match(/[aeiouy]/gi)||[]).length/w.length<0.22||/[bcdfghjklmnpqrstvwxz]{6,}/i.test(w)))return 'gibberish';
 if((message.match(/[Ѐ-ӿ一-鿿؀-ۿ]/g)||[]).length>8)return 'script';
 if(message.replace(/\s/g,'').length<4)return 'empty';
 return null;}
export async function isDuplicate(email:string,message:string){if(!kvReady)return false;
 const h=createHash('sha1').update(email.toLowerCase()+'|'+message.trim().toLowerCase()).digest('hex');
 const r=await kv<string|null>('SET','enq-dup:'+h,'1','NX','EX',86400).catch(()=>'OK');return r!=='OK';}
export type Blocked={at:string;reason:string;name:string;email:string;phone:string;topic:string;message:string};
export async function logBlocked(b:Blocked){if(!kvReady)return;await kv('LPUSH','enquiries:spam',JSON.stringify(b));await kv('LTRIM','enquiries:spam',0,99);await kv('INCR','enquiries:spam:count');}
export async function listBlocked(){if(!kvReady)return {items:[] as Blocked[],count:0};
 const [raw,count]=await Promise.all([kv<string[]>('LRANGE','enquiries:spam',0,99),kv<string|null>('GET','enquiries:spam:count')]);
 return {items:(raw||[]).map(s=>{try{return JSON.parse(s) as Blocked}catch{return null}}).filter(Boolean) as Blocked[],count:Number(count||0)};}
export async function takeBlocked(i:number){if(!kvReady)return null;const raw=await kv<string|null>('LINDEX','enquiries:spam',i);if(!raw)return null;
 await kv('LSET','enquiries:spam',i,'__x');await kv('LREM','enquiries:spam',1,'__x');try{return JSON.parse(raw) as Blocked}catch{return null}}
