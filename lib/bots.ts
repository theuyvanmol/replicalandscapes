/* Bot screening, used by proxy.ts (to refuse) and the visit log (to label).
   ALLOWED: search engines and AI search assistants we want to be found in, plus link previews
   (WhatsApp, iMessage, Facebook, LinkedIn, Slack...), so rankings and shared links keep working.
   REFUSED: SEO/marketing crawlers, scrapers, data-harvesting AI crawlers, scripts and headless browsers,
   and "browsers" that don't behave like a real browser. */
export const GOOD_BOT=/googlebot|google-inspectiontool|googleother|adsbot-google|mediapartners-google|storebot-google|google-site-verification|bingbot|bingpreview|msnbot|adidxbot|duckduckbot|applebot|yandexbot|gptbot|oai-searchbot|chatgpt-user|claudebot|claude-searchbot|claude-user|perplexitybot|perplexity-user|facebookexternalhit|facebookcatalog|meta-externalfetcher|whatsapp|twitterbot|linkedinbot|slackbot|discordbot|telegrambot|pinterestbot|skypeuripreview|iframely|embedly|vercel-screenshot|vercelbot|shopify/i;
const BAD_BOT=/ahrefs|semrush|mj12bot|majestic|dotbot|rogerbot|moz\.com|blexbot|serpstat|dataforseo|seokicks|seznambot|barkrowler|petalbot|bytespider|ccbot|amazonbot|meta-externalagent|diffbot|omgili|imagesift|timpibot|velenpublic|turnitin|awario|brandwatch|mediatoolkit|sistrix|screaming frog|sitebulb|netcraft|censys|zgrab|masscan|nmap|nuclei|sqlmap|nikto|httpx|expanse|internet-measurement|paloalto|leakix|bitsight|securitytrails|wpscan|seekport|yisou|sogou|baiduspider|360spider|coccoc|mail\.ru|yeti|naver|qwant|ia_archiver|archive\.org_bot|heritrix|crawler|spider|scraper|scrapy|python|curl|wget|go-http|java\/|okhttp|libwww|perl|ruby|php\/|node-fetch|axios|undici|aiohttp|httpclient|postman|insomnia|headless|phantomjs|puppeteer|playwright|selenium|lighthouse|pagespeed|gtmetrix|pingdom|uptimerobot|statuscake|site24x7|monitor|checker|validator|feedfetcher|^mozilla\/5\.0$/i;
/* Towns that are big server farms rather than places people browse from. */
export const DATACENTRE_TOWN=/^(boydton|gravelines|roubaix|council bluffs|the dalles|ashburn|quincy|moses lake|santa clara|north charleston|st\.? ghislain|saint-ghislain|eemshaven|middenmeer|dronten|lulea|luleå|hamina|fredericia|odense|prineville|forest city|altoona|papillion|new albany|boardman|hillsboro|reno|coffeyville|mayes county|pryor)$/i;
export type Verdict={bot:boolean;block:boolean;why:string};
export function screen(h:Headers,city=''):Verdict{
 const ua=h.get('user-agent')||'';
 if(GOOD_BOT.test(ua))return {bot:true,block:false,why:'search engine / link preview'};
 if(!ua||ua.length<20)return {bot:true,block:true,why:'no browser name'};
 if(BAD_BOT.test(ua))return {bot:true,block:true,why:'known crawler or script'};
 const looksBrowser=/mozilla\/5\.0/i.test(ua);
 // Every real browser names its system (Windows, Mac, iPhone, Android, Linux, ChromeOS). Bots often don't.
 if(!/windows|macintosh|mac os|iphone|ipad|android|linux|cros|x11/i.test(ua))return {bot:true,block:true,why:'no device'};
 // Real browsers always send these; scrapers pretending to be Chrome/Safari usually forget.
 if(looksBrowser&&!h.get('accept-language'))return {bot:true,block:true,why:'fake browser (no language)'};
 if(looksBrowser&&/chrome\//i.test(ua)&&!h.get('sec-fetch-mode')&&!/edg|opr|samsung/i.test(ua))return {bot:true,block:true,why:'fake Chrome'};
 if(DATACENTRE_TOWN.test(city.trim()))return {bot:true,block:true,why:'server farm'};
 return {bot:false,block:false,why:''};
}
