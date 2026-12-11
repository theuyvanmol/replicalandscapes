import {NextResponse,type NextRequest} from 'next/server';
/* Runs before every page request.
   1. Visits from China are refused (the site only sells in the UK; this traffic is bots and scrapers).
   2. Requests probing for other platforms' admin files (WordPress, .env, .git...) are refused straight away. */
const BLOCKED_COUNTRIES=new Set(['CN']);
const PROBES=/^\/(wp-admin|wp-login\.php|wp-content|wp-includes|xmlrpc\.php|\.env|\.git|\.aws|\.ssh|phpmyadmin|pma|admin\.php|config\.php|vendor\/phpunit|cgi-bin|server-status|actuator|\.DS_Store)/i;
export function proxy(req:NextRequest){
 const p=req.nextUrl.pathname;
 if(PROBES.test(p))return new NextResponse('Not found',{status:404,headers:{'Cache-Control':'no-store'}});
 if(p.startsWith('/api/webhooks/'))return NextResponse.next();
 const cc=req.headers.get('x-vercel-ip-country')||'';
 if(BLOCKED_COUNTRIES.has(cc))return new NextResponse('This website is not available in your region.',{status:403,headers:{'Cache-Control':'no-store','Content-Type':'text/plain; charset=utf-8'}});
 return NextResponse.next();
}
export const config={matcher:['/((?!_next/static|_next/image|.*\\.(?:png|jpe?g|webp|avif|gif|svg|ico|css|js|map|woff2?|ttf|glb|gltf|mp4|webm|txt|xml|pdf)$).*)']};
