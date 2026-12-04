import {revalidateTag} from 'next/cache';
import {currentStaff,audit} from '@/lib/auth';
import {admin,adminReady,userErrors} from '@/lib/shopify-admin';
import {kv} from '@/lib/kv';
import {stats} from '@/lib/analytics';
import {rewriteHtml,cleanTitle,seoTitle,seoDescription} from '@/lib/seo-rewrite';
/* Owner-only bulk SEO tool for product copy. op=scan|backup|apply, paged 25 at a time with `after`. */
export const maxDuration=60;
const OLD=/replica[\s-]?plants|artificial\s+plants\s+(?:shop|ltd|limited|company)|(?:at|from|with|by|choose|contact|call)\s+(?:the\s+)?artificial\s+plants|replicaplants|artificialplants\.co|theartificialplantsshop/i;
const Q=`query($a:String){products(first:25,after:$a,sortKey:ID){pageInfo{hasNextPage endCursor} nodes{id handle title productType tags descriptionHtml seo{title description}}}}`;
export async function POST(req:Request){
 const u=await currentStaff();const o=req.headers.get('origin');
 if(!u||u.role!=='owner'||(o&&new URL(o).host!==new URL(req.url).host)||!adminReady)return Response.json({error:'Not allowed'},{status:403});
 const b=await req.json().catch(()=>({}));
 if(b.op==='shopRedirect'){try{
  const MARK='<!-- replica-landscapes-redirect -->';
  const snippet=MARK+`\n{%- unless request.design_mode or request.page_type == 'password' -%}\n<script>(function(){var p=location.pathname;if(/^\\/(checkouts?|orders|account|apps|tools|policies|services|cdn|gift_cards)(\\/|$)/.test(p))return;var m=p.match(/^\\/(products|collections)\\/([^\\/?#]+)/);var to='https://www.replicalandscapes.com'+(m?'/'+m[1]+'/'+m[2]:p.indexOf('/cart')===0?'/cart':'/');location.replace(to);})();</script>\n{%- endunless -%}\n`;
  const t=await admin<any>(`{themes(first:5,roles:[MAIN]){nodes{id name files(filenames:["layout/theme.liquid"]){nodes{filename body{... on OnlineStoreThemeFileBodyText{content}}}}}}}`);
  const th=t.themes.nodes[0];if(!th)return Response.json({error:'No live theme'},{status:400});
  const src:string=th.files.nodes[0]?.body?.content||'';
  if(!b.apply)return Response.json({theme:th.name,hasFile:!!src,already:src.includes(MARK),len:src.length});
  if(src.includes(MARK))return Response.json({theme:th.name,already:true});
  const i=src.search(/<head[^>]*>/i);if(i<0)return Response.json({error:'No <head> in theme.liquid'},{status:400});
  const at=src.indexOf('>',i)+1;const out=src.slice(0,at)+'\n'+snippet+src.slice(at);
  const r=await admin<any>(`mutation($id:ID!,$f:[OnlineStoreThemeFilesUpsertFileInput!]!){themeFilesUpsert(themeId:$id,files:$f){upsertedThemeFiles{filename} userErrors{field message}}}`,{id:th.id,f:[{filename:'layout/theme.liquid',body:{type:'TEXT',value:out}}]});
  userErrors(r.themeFilesUpsert);await audit(u.email,'Added redirect from Shopify storefront to website');
  return Response.json({theme:th.name,done:true,files:r.themeFilesUpsert.upsertedThemeFiles});}catch(e){return Response.json({error:String((e as Error).message).slice(0,400)},{status:400});}}
 if(b.op==='stats')return Response.json(await stats(Math.min(Math.max(Number(b.days)||30,1),120)));
 const d=await admin<any>(Q,{a:b.after||null});const ps=d.products.nodes;const next=d.products.pageInfo.hasNextPage?d.products.pageInfo.endCursor:null;
 if(b.op==='emailSwap'){const EM=/\b(?:worldwide\.sales|nsales|sales|sale|slaes|info|hello)@(?:replicaplants|artificialplants)\.co\.uk/gi;let changed=0;
  for(const p of ps){const d=p.descriptionHtml||'';if(!EM.test(d)){EM.lastIndex=0;continue;}EM.lastIndex=0;const nd=d.replace(EM,'info@replicalandscapes.com');
   if(!b.dry){const r=await admin<any>(`mutation($p:ProductUpdateInput!){productUpdate(product:$p){userErrors{field message}}}`,{p:{id:p.id,descriptionHtml:nd}});userErrors(r.productUpdate);}changed++;}
  if(!b.dry&&changed)revalidateTag('shopify','max');return Response.json({n:ps.length,next,changed});}
 if(b.op==='scan'){const hits=ps.flatMap((p:any)=>{const all=[p.title,p.descriptionHtml,p.seo?.title,p.seo?.description].join(' \n ');const m=all.match(new RegExp(OLD.source,'gi'));return m?[{h:p.handle,m:[...new Set(m)].slice(0,4),ctx:(all.replace(/<[^>]+>/g,' ').match(new RegExp('.{0,60}('+OLD.source+').{0,60}','i'))||[''])[0]}]:[];});
  return Response.json({n:ps.length,next,hits,noSeo:ps.filter((p:any)=>!p.seo?.description).length});}
 if(b.op==='backup'){const tag=String(b.tag||'x').replace(/\W/g,'').slice(0,20);for(const p of ps)await kv('HSET','seo-backup:'+tag,p.id,JSON.stringify({t:p.title,d:p.descriptionHtml,s:p.seo}));return Response.json({n:ps.length,next});}
 if(b.op==='apply'){const out:any[]=[];let changed=0;
  for(const p of ps){const tags=(p.tags||[]).map((t:string)=>t.toLowerCase());
   const title=cleanTitle(p.title);const html=rewriteHtml(p.descriptionHtml||'');
   const st=seoTitle(title),sd=seoDescription(title,html,{outdoor:tags.some((t:string)=>/outdoor|uv/.test(t))||/outdoor|uv/i.test(p.title),fire:tags.some((t:string)=>/fire|flame/.test(t))||/flame|fire/i.test(p.title),priceOnRequest:tags.includes('price on request')});
   const diff=title!==p.title||html!==(p.descriptionHtml||'')||st!==p.seo?.title||sd!==p.seo?.description;
   if(out.length<4)out.push({h:p.handle,title:title!==p.title?title:undefined,st,sd,descChanged:html!==(p.descriptionHtml||'')});
   if(diff&&!b.dry){const r=await admin<any>(`mutation($p:ProductUpdateInput!){productUpdate(product:$p){userErrors{field message}}}`,{p:{id:p.id,title,descriptionHtml:html,seo:{title:st,description:sd}}});userErrors(r.productUpdate);changed++;}}
  if(!b.dry&&changed){revalidateTag('shopify','max');if(!b.after)await audit(u.email,'Bulk SEO update of product copy');}
  return Response.json({n:ps.length,next,changed,sample:out});}
 return Response.json({error:'Unknown op'},{status:400});}
