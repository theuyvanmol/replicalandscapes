import {NextResponse,type NextRequest,type NextFetchEvent} from 'next/server';
import {HOLDING_HTML} from './lib/holding-page';
import {logVisit,countBlocked} from './lib/visit-log';
import {screen,GOOD_BOT} from './lib/bots';
import {watchedId,WATCH_UNTIL} from './lib/watch';
/* Runs before every page request.
   1. Visits from China are refused (the site only sells in the UK; this traffic is bots and scrapers).
   2. Probes for other platforms' admin files (WordPress, .env, .git...) are refused straight away.
   3. The team area (/admin and its data) only opens from the countries the team works in
      (UK and Thailand; set ADMIN_COUNTRIES in Vercel to change, e.g. "GB,TH,ES").
   4. Changes sent to the site's data endpoints must come from the site itself (blocks cross-site forgery).
   5. The team area and data endpoints are never indexed by search engines.
   6. Bots: scrapers, SEO crawlers, scripts, fake browsers and server farms are refused (lib/bots.ts).
      Google, Bing, AI search assistants and link previews are still let in so rankings and shared links work.
   7. Holding page: while on, every public page shows the 'back shortly' page
      (status 503 so Google treats it as temporary). The team area, data endpoints and webhooks keep working.
      To bring the site back: add SITE_HOLD=off in Vercel and redeploy (or change the default below to 'off'). */
const HOLD_COUNTRIES=(process.env.HOLD_COUNTRIES||'GB,TH,IE').split(',').map(x=>x.trim().toUpperCase());
const HOLD=(process.env.SITE_HOLD||'off').toLowerCase()==='on'; // Holding page OFF (site live). To pause again: SITE_HOLD=on in Vercel, or change 'off' to 'on' here.
const BLOCKED_COUNTRIES=new Set(['CN']);
const ADMIN_COUNTRIES=new Set((process.env.ADMIN_COUNTRIES||'GB,TH').split(',').map(s=>s.trim().toUpperCase()).filter(Boolean));
const PROBES=/^\/(wp-admin|wp-login\.php|wp-content|wp-includes|xmlrpc\.php|\.env|\.git|\.aws|\.ssh|phpmyadmin|pma|admin\.php|config\.php|vendor\/phpunit|cgi-bin|server-status|actuator|\.DS_Store)/i;
const CROSS_OK=/^\/api\/(webhooks\/|unsubscribe)/;
const deny=(msg:string,status=403)=>new NextResponse(msg,{status,headers:{'Cache-Control':'no-store','Content-Type':'text/plain; charset=utf-8','X-Robots-Tag':'noindex, nofollow'}});
export function proxy(req:NextRequest,ev:NextFetchEvent){
 const p=req.nextUrl.pathname;
 if(PROBES.test(p))return deny('Not found',404);
 if(p.startsWith('/api/webhooks/'))return NextResponse.next();
 const cc=req.headers.get('x-vercel-ip-country')||'';
 if(BLOCKED_COUNTRIES.has(cc))return deny('This website is not available in your region.');
 if(!CROSS_OK.test(p)){
  let city='';try{city=decodeURIComponent(req.headers.get('x-vercel-ip-city')||'')}catch{}
  const b=screen(req.headers,city);
  if(b.block){ev.waitUntil(countBlocked(b.why));return deny('Automated access is not allowed.');}
 }
 const team=p==='/admin'||p.startsWith('/admin/')||p.startsWith('/api/admin/');
 if(team&&cc&&!ADMIN_COUNTRIES.has(cc))return deny('Not available.');
 if(p.startsWith('/api/')&&!['GET','HEAD','OPTIONS'].includes(req.method)&&!CROSS_OK.test(p)){
  const o=req.headers.get('origin');const site=req.headers.get('sec-fetch-site');
  if((o&&new URL(o).host!==req.nextUrl.host)||site==='cross-site')return deny('Cross-site request refused.');
 }
 if(HOLD&&!team&&!p.startsWith('/api/')){
  /* While paused: desktop Linux 'Chrome' visitors are almost all scrapers on rotating proxies
     (one product page each, a different country every time). Real shoppers rarely use desktop Linux. */
  const ua=req.headers.get('user-agent')||'';
  /* While paused, only the UK (customers) and Thailand (our team) are let in; search engines were already
     let through above. Everyone else is a scraper on rotating proxies (one product page, new country each time). */
  const cc=req.headers.get('x-vercel-ip-country')||'';
  if(cc&&!HOLD_COUNTRIES.includes(cc)&&!GOOD_BOT.test(ua)){ev.waitUntil(countBlocked('outside UK (paused)'));return deny('This website is temporarily unavailable.');}
  if(/linux|x11/i.test(ua)&&!/android|cros/i.test(ua)){ev.waitUntil(countBlocked('Linux scraper'));return deny('Automated access is not allowed.');}
  if(req.method==='GET'&&!req.headers.get('next-router-prefetch')&&req.headers.get('purpose')!=='prefetch')ev.waitUntil(logVisit(req.headers,'view',p));
  return new NextResponse(HOLDING_HTML,{status:503,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Retry-After':'86400','X-Robots-Tag':'noindex'}});
 }
 /* Site live: log only watched browsers (see lib/watch.ts), until WATCH_UNTIL. */
 if(!HOLD&&!team&&!p.startsWith('/api/')&&req.method==='GET'&&!req.headers.get('next-router-prefetch')&&Date.now()<Date.parse(WATCH_UNTIL)&&watchedId(req.headers.get('cookie')||''))ev.waitUntil(logVisit(req.headers,'view',p,undefined,true));
 const res=NextResponse.next();
 if(team||p.startsWith('/api/'))res.headers.set('X-Robots-Tag','noindex, nofollow');
 return res;
}
export const config={matcher:['/((?!_next/static|_next/image|.*\\.(?:png|jpe?g|webp|avif|gif|svg|ico|css|js|map|woff2?|ttf|glb|gltf|mp4|webm|txt|xml|pdf)$).*)']};
