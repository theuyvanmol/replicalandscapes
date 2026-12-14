import {NextResponse,type NextRequest} from 'next/server';
/* Runs before every page request.
   1. Visits from China are refused (the site only sells in the UK; this traffic is bots and scrapers).
   2. Probes for other platforms' admin files (WordPress, .env, .git...) are refused straight away.
   3. The team area (/admin and its data) only opens from the countries the team works in
      (UK and Thailand; set ADMIN_COUNTRIES in Vercel to change, e.g. "GB,TH,ES").
   4. Changes sent to the site's data endpoints must come from the site itself (blocks cross-site forgery).
   5. The team area and data endpoints are never indexed by search engines. */
const BLOCKED_COUNTRIES=new Set(['CN']);
const ADMIN_COUNTRIES=new Set((process.env.ADMIN_COUNTRIES||'GB,TH').split(',').map(s=>s.trim().toUpperCase()).filter(Boolean));
const PROBES=/^\/(wp-admin|wp-login\.php|wp-content|wp-includes|xmlrpc\.php|\.env|\.git|\.aws|\.ssh|phpmyadmin|pma|admin\.php|config\.php|vendor\/phpunit|cgi-bin|server-status|actuator|\.DS_Store)/i;
const CROSS_OK=/^\/api\/(webhooks\/|unsubscribe)/;
const deny=(msg:string,status=403)=>new NextResponse(msg,{status,headers:{'Cache-Control':'no-store','Content-Type':'text/plain; charset=utf-8','X-Robots-Tag':'noindex, nofollow'}});
export function proxy(req:NextRequest){
 const p=req.nextUrl.pathname;
 if(PROBES.test(p))return deny('Not found',404);
 if(p.startsWith('/api/webhooks/'))return NextResponse.next();
 const cc=req.headers.get('x-vercel-ip-country')||'';
 if(BLOCKED_COUNTRIES.has(cc))return deny('This website is not available in your region.');
 const team=p==='/admin'||p.startsWith('/admin/')||p.startsWith('/api/admin/');
 if(team&&cc&&!ADMIN_COUNTRIES.has(cc))return deny('Not available.');
 if(p.startsWith('/api/')&&!['GET','HEAD','OPTIONS'].includes(req.method)&&!CROSS_OK.test(p)){
  const o=req.headers.get('origin');const site=req.headers.get('sec-fetch-site');
  if((o&&new URL(o).host!==req.nextUrl.host)||site==='cross-site')return deny('Cross-site request refused.');
 }
 const res=NextResponse.next();
 if(team||p.startsWith('/api/'))res.headers.set('X-Robots-Tag','noindex, nofollow');
 return res;
}
export const config={matcher:['/((?!_next/static|_next/image|.*\\.(?:png|jpe?g|webp|avif|gif|svg|ico|css|js|map|woff2?|ttf|glb|gltf|mp4|webm|txt|xml|pdf)$).*)']};
