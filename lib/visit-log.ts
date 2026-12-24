/* Visit log for the holding page: who tried to open the site while it was paused, and from where.
   Also records team sign-ins (so you can see if someone goes into the backend instead).
   No IP addresses are stored: each visitor gets a short one-way code so repeat visits can be grouped. */
const url=process.env.KV_REST_API_URL||process.env.UPSTASH_REDIS_REST_URL;
const token=process.env.KV_REST_API_TOKEN||process.env.UPSTASH_REDIS_REST_TOKEN;
export const VISIT_KEY='hold:log';
export type Visit={t:string;k:'view'|'signin';p:string;c:string;ci:string;rg:string;ref:string;dev:string;bot:boolean;v:string;who?:string;la?:number;lo?:number;ga?:string;live?:boolean};
import {screen} from './bots';
function device(ua:string){
 const os=/iphone/i.test(ua)?'iPhone':/ipad/i.test(ua)?'iPad':/android/i.test(ua)?'Android':/mac os/i.test(ua)?'Mac':/windows/i.test(ua)?'Windows':/linux/i.test(ua)?'Linux':'Other';
 const br=/edg\//i.test(ua)?'Edge':/chrome|crios/i.test(ua)?'Chrome':/firefox|fxios/i.test(ua)?'Firefox':/safari/i.test(ua)?'Safari':'Other';
 return os+' · '+br;
}
async function code(s:string){const d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s+'|'+(process.env.SESSION_SECRET||token||'rl')));return [...new Uint8Array(d)].slice(0,4).map(b=>b.toString(16).padStart(2,'0')).join('');}
/* Google Analytics browser ID from the _ga cookie (GA1.1.<id>.<time>): the same browser keeps it across networks and towns. */
const gaId=(c:string)=>{const m=c.match(/(?:^|;\s*)_ga=GA\d\.\d\.(\d+\.\d+)/);return m?m[1]:undefined;};
const dec=(s:string)=>{try{return decodeURIComponent(s)}catch{return s}};
export async function logVisit(h:Headers,k:Visit['k'],p:string,who?:string,live?:boolean){
 if(!url||!token)return;
 try{
  const ua=h.get('user-agent')||'';const ip=(h.get('x-forwarded-for')||'').split(',')[0].trim()||h.get('x-real-ip')||'';
  let ref='';try{const r=h.get('referer');if(r)ref=new URL(r).host}catch{}
  const e:Visit={t:new Date().toISOString(),k,p:p.slice(0,120),c:h.get('x-vercel-ip-country')||'',ci:dec(h.get('x-vercel-ip-city')||''),rg:h.get('x-vercel-ip-country-region')||'',ref,dev:device(ua),bot:screen(h,dec(h.get('x-vercel-ip-city')||'')).bot||device(ua)==='Other · Other',v:await code(ip+ua),la:Number(h.get('x-vercel-ip-latitude'))||undefined,lo:Number(h.get('x-vercel-ip-longitude'))||undefined,ga:gaId(h.get('cookie')||''),...(who?{who}:{}),...(live?{live:true}:{})};
  await fetch(url+'/pipeline',{method:'POST',headers:{Authorization:'Bearer '+token,'content-type':'application/json'},body:JSON.stringify([['LPUSH',VISIT_KEY,JSON.stringify(e)],['LTRIM',VISIT_KEY,0,4999]]),cache:'no-store'});
 }catch{}
}
/** Count refused bots per day and reason (shown on the visits page). */
export async function countBlocked(why:string){
 if(!url||!token)return;const k='bots:'+new Date().toISOString().slice(0,10);
 try{await fetch(url+'/pipeline',{method:'POST',headers:{Authorization:'Bearer '+token,'content-type':'application/json'},body:JSON.stringify([['HINCRBY',k,why,1],['EXPIRE',k,60*86400]]),cache:'no-store'});}catch{}
}
