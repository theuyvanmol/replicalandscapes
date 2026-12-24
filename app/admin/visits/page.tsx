import AdminShell from '@/components/AdminShell';import {requireStaff} from '@/lib/auth';import {kv,kvReady} from '@/lib/kv';import {VISIT_KEY,type Visit} from '@/lib/visit-log';import {WATCH,WATCH_UNTIL} from '@/lib/watch';
export const metadata={title:'Visits while paused · Admin',robots:{index:false,follow:false}};export const dynamic='force-dynamic';
const COUNTRY:Record<string,string>={GB:'UK',TH:'Thailand',US:'USA',IE:'Ireland',FR:'France',DE:'Germany',NL:'Netherlands',ES:'Spain',IN:'India',SG:'Singapore',CA:'Canada',AU:'Australia'};
const when=(t:string)=>new Date(t).toLocaleString('en-GB',{timeZone:'Europe/London',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const ago=(t:string)=>{const m=Math.round((Date.now()-+new Date(t))/60000);return m<1?'just now':m<60?m+' min ago':m<1440?Math.round(m/60)+' hr ago':Math.round(m/1440)+' days ago';};
/* Distance (km) from Ash Tree Farm East, Heddon-on-the-Wall NE15 0HE. Locations come from the visitor's internet connection: town-level, not exact. */
const HOME={la:54.997,lo:-1.797};
/* Browser IDs to flag (from Google Analytics → Explore → User explorer). */

const km=(la?:number,lo?:number)=>{if(la==null||lo==null||!isFinite(la)||!isFinite(lo))return null;const R=6371,r=Math.PI/180,dLa=(la-HOME.la)*r,dLo=(lo-HOME.lo)*r;const a=Math.sin(dLa/2)**2+Math.cos(HOME.la*r)*Math.cos(la*r)*Math.sin(dLo/2)**2;return Math.round(2*R*Math.asin(Math.sqrt(a)));};
const NE=/newcastle|gateshead|heddon|hexham|prudhoe|wylam|ponteland|blaydon|ryton|throckley|whickham|corbridge|cramlington|sunderland|durham|morpeth|shields|tynemouth|wallsend|consett|stanley/i;
const near=(city:string,d:number|null)=>(d!=null&&d<=30)||NE.test(city);
const place=(v:Visit)=>[v.ci,COUNTRY[v.c]||v.c].filter(Boolean).join(', ')||'Unknown';
export default async function Visits({searchParams}:{searchParams:Promise<{all?:string;bots?:string}>}){
 const u=await requireStaff(['owner','admin']);const {all,bots}=await searchParams;
 const raw=kvReady?((await kv<string[]>('LRANGE',VISIT_KEY,0,4999))||[]):[];
 const items=raw.map(s=>{try{return JSON.parse(s) as Visit}catch{return null}}).filter(Boolean) as Visit[];
 // Extra bot signs: the same device hitting the same page twice within 3 seconds (uptime checkers), or no recognisable device.
 items.forEach((v,i)=>{if(v.k!=='view'||v.bot)return;const t=+new Date(v.t);if(v.dev==='Other · Other'||/(^|\.)replicalandscapes\.com$/.test(v.ref)||items.some((w,j)=>j!==i&&w.v===v.v&&w.p===v.p&&Math.abs(+new Date(w.t)-t)<3000))v.bot=true;});
 const days=Array.from({length:7},(_,i)=>'bots:'+new Date(Date.now()-i*864e5).toISOString().slice(0,10));
 const blockedRaw=kvReady?await Promise.all(days.map(k=>kv<string[]>('HGETALL',k).catch(()=>[]))):[];
 const blockedBy=new Map<string,number>();blockedRaw.forEach(a=>{for(let i=0;a&&i<a.length;i+=2)blockedBy.set(a[i],(blockedBy.get(a[i])||0)+Number(a[i+1]))});
 const blockedTotal=[...blockedBy.values()].reduce((a,b)=>a+b,0);
 const signins=items.filter(v=>v.k==='signin');
 const watched=items.filter(v=>v.k==='view'&&v.ga&&WATCH[v.ga]);
 // A "visit" = page views from the same browser with less than 30 minutes between them.
 const sessions:Visit[][]=[];[...watched].reverse().forEach(v=>{const last=sessions[sessions.length-1];if(last&&+new Date(v.t)-+new Date(last[last.length-1].t)<30*60e3)last.push(v);else sessions.push([v]);});sessions.reverse();
 const lp=kvReady?((await kv<string[]>('HGETALL','livepage'))||[]):[];const week=Date.now()-7*864e5;
 const earlier:{t:number;p:string;c:string;city:string;d:number|null}[]=[];
 for(let i=0;i<lp.length;i+=2){const [p,c,ts,la,lo,ci]=String(lp[i+1]).split('|');const t=Number(ts);if(!t||t<week)continue;earlier.push({t,p,c,city:ci||'',d:km(la?Number(la):undefined,lo?Number(lo):undefined)});}
 earlier.sort((a,b)=>b.t-a.t);
 const nearEarlier=earlier.filter(e=>e.c==='GB'&&near(e.city,e.d));
 const nearHold=items.filter(v=>v.k==='view'&&((!v.bot&&v.c==='GB'&&near(v.ci,km(v.la,v.lo)))||(v.ga&&WATCH[v.ga])));
 const views=items.filter(v=>v.k==='view'&&(bots||!v.bot)&&(all||v.c!=='TH'));
 const botCount=items.filter(v=>v.k==='view'&&v.bot).length;
 const uniq=new Set(views.map(v=>v.v)).size;const uk=views.filter(v=>v.c==='GB').length;
 const per=new Map<string,number>();views.forEach(v=>per.set(v.v,(per.get(v.v)||0)+1));
 const towns=[...views.reduce((m,v)=>m.set(place(v),(m.get(place(v))||0)+1),new Map<string,number>())].sort((a,b)=>b[1]-a[1]).slice(0,10);
 const link=(a:boolean,b:boolean)=>'/admin/visits?'+[a&&'all=1',b&&'bots=1'].filter(Boolean).join('&');
 return <AdminShell user={u} active="/admin/visits" eyebrow="While the website is paused" title="Visits to the holding page">
  <p style={{margin:'-6px 0 18px',color:'#22382cb3',fontSize:14}}>Every time someone tries to open the website, it’s listed here. Times are UK time. {all?<a href={link(false,!!bots)}>Hide Thailand (our team)</a>:<a href={link(true,!!bots)}>Include Thailand (our team)</a>} · {bots?<a href={link(!!all,false)}>Hide bots</a>:<a href={link(!!all,true)}>Show bots ({botCount})</a>}</p>
  <div className="adm-stats" style={{gridTemplateColumns:"repeat(auto-fit,minmax(150px,1fr))"}}>
   <div className="adm-stat"><small>Visits</small><b>{views.length}</b><span>people, not bots</span></div>
   <div className="adm-stat"><small>Different visitors</small><b>{uniq}</b><span>grouped by device</span></div>
   <div className="adm-stat"><small>From the UK</small><b>{uk}</b><span>{views.length?Math.round(uk/views.length*100):0}% of visits</span></div>
   <div className="adm-stat"><small>Bots blocked</small><b>{blockedTotal}</b><span>last 7 days{blockedBy.size?' · most: '+[...blockedBy].sort((a,b)=>b[1]-a[1])[0][0]:''}</span></div>
   <div className="adm-stat"><small>Last visit</small><b style={{fontSize:22}}>{views[0]?ago(views[0].t):'None yet'}</b><span>{views[0]?place(views[0]):''}</span></div>
  </div>
  <div className="adm-cols">
   <section className="adm-card"><h2>Where from</h2>{towns.length?<ul style={{listStyle:'none',padding:0,margin:0,display:'grid',gap:8}}>{towns.map(([t,n])=><li key={t} style={{display:'flex',justifyContent:'space-between',borderBottom:'1px solid var(--line)',paddingBottom:6}}><span>{t}</span><b>{n}</b></li>)}</ul>:<p>No visits yet.</p>}</section>
   <section className="adm-card"><h2>Team sign-ins</h2><p style={{fontSize:13,color:'#22382cb3',margin:0}}>The team area is still open, so this shows if anyone goes in there instead.</p>{signins.length?<ul style={{listStyle:'none',padding:0,margin:0,display:'grid',gap:8}}>{signins.slice(0,15).map((v,i)=><li key={i} style={{display:'flex',justifyContent:'space-between',gap:10,borderBottom:'1px solid var(--line)',paddingBottom:6}}><span><b>{v.who}</b> · {place(v)}</span><span>{when(v.t)}</span></li>)}</ul>:<p>No sign-ins since the page went up.</p>}</section>
  </div>
  <section className="adm-card" style={{marginTop:18,border:'2px solid #9a3b2e'}}><h2>Charlie’s visits</h2>
   <p style={{fontSize:13,color:'#22382cb3',margin:'0 0 10px'}}>Every time his browser ({Object.keys(WATCH).join(', ')}) opens the site, on any network. Tracked until {new Date(WATCH_UNTIL).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})}. A visit = pages opened with less than 30 minutes between them. Only works while he uses the same browser and hasn’t cleared it.</p>
   <div style={{display:'flex',gap:28,marginBottom:12}}><div><small>Visits</small><div style={{fontSize:28,fontFamily:'Georgia,serif'}}>{sessions.length}</div></div><div><small>Pages opened</small><div style={{fontSize:28,fontFamily:'Georgia,serif'}}>{watched.length}</div></div><div><small>Last seen</small><div style={{fontSize:20,fontFamily:'Georgia,serif'}}>{watched[0]?ago(watched[0].t)+' · '+place(watched[0]):'—'}</div></div></div>
   {sessions.length?<table style={{width:'100%',borderCollapse:'collapse',fontSize:13}}><thead><tr style={{textAlign:'left'}}>{['Visit started (UK)','Where','Site was','Pages','Time on site'].map(h=><th key={h} style={{padding:'8px 10px',borderBottom:'1px solid var(--line)',fontWeight:600}}>{h}</th>)}</tr></thead><tbody>
    {sessions.map((g,i)=>{const a=g[0],b=g[g.length-1];const mins=Math.round((+new Date(b.t)-+new Date(a.t))/60000);return <tr key={i}>{[when(a.t),place(a),a.live?'Live':'Paused (holding page)',g.map(x=>x.p).join(', '),g.length>1?(mins<1?'under a minute':mins+' min'):'one page'].map((c,j)=><td key={j} style={{padding:'8px 10px',borderBottom:'1px solid var(--line)',verticalAlign:'top'}}>{c}</td>)}</tr>})}
   </tbody></table>:<p>No visits yet.</p>}
  </section>
  <section className="adm-card" style={{marginTop:18,border:'1px solid #667a4d'}}><h2>Near Heddon-on-the-Wall / Newcastle (last 7 days)</h2>
   <p style={{fontSize:13,color:'#22382cb3',margin:0}}>Visitors whose connection places them within about 30 km of Ash Tree Farm East (NE15 0HE) or in a Tyneside town. Internet locations are town-level: someone at the farm usually shows as “Newcastle upon Tyne” or a nearby town, and phones on mobile data can show a bigger city.</p>
   {nearHold.length+nearEarlier.length?<table style={{width:'100%',borderCollapse:'collapse',fontSize:13}}><thead><tr style={{textAlign:'left'}}>{['When (UK)','Town','Distance','Page','Seen on'].map(h=><th key={h} style={{padding:'8px 10px',borderBottom:'1px solid var(--line)',fontWeight:600}}>{h}</th>)}</tr></thead><tbody>
    {nearHold.map((v,i)=><tr key={'h'+i}>{[when(v.t),v.ci||'Unknown',km(v.la,v.lo)!=null?km(v.la,v.lo)+' km':'–',v.p,(v.live?'Website (live)':'Holding page')].map((c,j)=><td key={j} style={{padding:'8px 10px',borderBottom:'1px solid var(--line)'}}>{c}</td>)}</tr>)}
    {nearEarlier.map((e,i)=><tr key={'e'+i}>{[when(new Date(e.t).toISOString()),e.city||'Unknown',e.d!=null?e.d+' km':'–',e.p,'Website (before pause)'].map((c,j)=><td key={j} style={{padding:'8px 10px',borderBottom:'1px solid var(--line)'}}>{c}</td>)}</tr>)}
   </tbody></table>:<p><b>No one from that area this week</b> in the records available ({earlier.length} earlier visits with a location checked, plus every visit since the pause).</p>}
  </section>
  <section className="adm-card" style={{marginTop:18,overflowX:'auto'}}><h2>Latest visits</h2>
   {views.length?<table style={{width:'100%',borderCollapse:'collapse',fontSize:13}}><thead><tr style={{textAlign:'left'}}>{['When','Where','Page they tried','Came from','Device','Visitor','Browser ID'].map(h=><th key={h} style={{padding:'8px 10px',borderBottom:'1px solid var(--line)',fontWeight:600}}>{h}</th>)}</tr></thead>
   <tbody>{views.slice(0,200).map((v,i)=><tr key={i}>{[when(v.t),place(v),v.p,v.ref||'Typed in / bookmark',v.dev,'#'+v.v+((per.get(v.v)||0)>1?' · '+per.get(v.v)+' visits':''),v.ga?(WATCH[v.ga]?'⚠ '+WATCH[v.ga]+' · ':'')+v.ga:'–'].map((c,j)=><td key={j} style={{padding:'8px 10px',borderBottom:'1px solid var(--line)',verticalAlign:'top'}}>{c}</td>)}</tr>)}</tbody></table>:<p>No visits yet. They’ll appear here as soon as someone opens the website.</p>}
  </section>
 </AdminShell>;
}
