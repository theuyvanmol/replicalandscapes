/* Visit log for the holding page: who tried to open the site while it was paused, and from where.
   Also records team sign-ins (so you can see if someone goes into the backend instead).
   No IP addresses are stored: each visitor gets a short one-way code so repeat visits can be grouped. */
const url=process.env.KV_REST_API_URL||process.env.UPSTASH_REDIS_REST_URL;
const token=process.env.KV_REST_API_TOKEN||process.env.UPSTASH_REDIS_REST_TOKEN;
export const VISIT_KEY='hold:log';
export type Visit={t:string;k:'view'|'signin';p:string;c:string;ci:string;rg:string;ref:string;dev:string;bot:boolean;v:string;who?:string;la?:number;lo?:number};
const BOT=/bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|slack|discord|curl|wget|python|go-http|axios|node-fetch|headless|lighthouse|monitor|uptime|vercel|semrush|ahrefs|bing|yandex|baidu|petal|gptbot|claude|scrapy/i;
function device(ua:string){
 const os=/iphone/i.test(ua)?'iPhone':/ipad/i.test(ua)?'iPad':/android/i.test(ua)?'Android':/mac os/i.test(ua)?'Mac':/windows/i.test(ua)?'Windows':/linux/i.test(ua)?'Linux':'Other';
 const br=/edg\//i.test(ua)?'Edge':/chrome|crios/i.test(ua)?'Chrome':/firefox|fxios/i.test(ua)?'Firefox':/safari/i.test(ua)?'Safari':'Other';
 return os+' · '+br;
}
async function code(s:string){const d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s+'|'+(process.env.SESSION_SECRET||token||'rl')));return [...new Uint8Array(d)].slice(0,4).map(b=>b.toString(16).padStart(2,'0')).join('');}
const dec=(s:string)=>{try{return decodeURIComponent(s)}catch{return s}};
export async function logVisit(h:Headers,k:Visit['k'],p:string,who?:string){
 if(!url||!token)return;
 try{
  const ua=h.get('user-agent')||'';const ip=(h.get('x-forwarded-for')||'').split(',')[0].trim()||h.get('x-real-ip')||'';
  let ref='';try{const r=h.get('referer');if(r)ref=new URL(r).host}catch{}
  const e:Visit={t:new Date().toISOString(),k,p:p.slice(0,120),c:h.get('x-vercel-ip-country')||'',ci:dec(h.get('x-vercel-ip-city')||''),rg:h.get('x-vercel-ip-country-region')||'',ref,dev:device(ua),bot:!ua||BOT.test(ua),v:await code(ip+ua),la:Number(h.get('x-vercel-ip-latitude'))||undefined,lo:Number(h.get('x-vercel-ip-longitude'))||undefined,...(who?{who}:{})};
  await fetch(url+'/pipeline',{method:'POST',headers:{Authorization:'Bearer '+token,'content-type':'application/json'},body:JSON.stringify([['LPUSH',VISIT_KEY,JSON.stringify(e)],['LTRIM',VISIT_KEY,0,4999]]),cache:'no-store'});
 }catch{}
}
