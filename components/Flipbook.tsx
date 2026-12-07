'use client';
import {useCallback,useEffect,useMemo,useRef,useState} from 'react';

export type CItem={h:string;t:string;img:string;cut:boolean;price:string|null;sizes:string;isNew:boolean;outdoor:boolean;fr:boolean};
export type Pg=
 |{k:'cover';total:number}
 |{k:'welcome'}
 |{k:'contents';items:{name:string;count:number;page:number}[]}
 |{k:'opener';name:string;count:number;img:string;intro:string;kicker:string;feature:CItem[]}
 |{k:'grid';cat:string;items:CItem[]}
 |{k:'photo';img:string;quote:string}
 |{k:'bespoke'}
 |{k:'back'};

const SITE='https://www.replicalandscapes.com';
const LOGO='/assets/replica-landscapes-heritage-trim.webp';

function Folio({n,label}:{n:number;label:string}){return <div className="fb-folio"><span>{label}</span><span>{n}</span></div>;}

function Card({p,i}:{p:CItem;i:number}){
 return <a className="fb-card fb-in" style={{['--d' as any]:(0.08+i*0.07)+'s'}} href={SITE+'/products/'+p.h} target="_blank" rel="noopener" onClick={e=>e.stopPropagation()}>
  <span className={'fb-card-img'+(p.cut?' is-cut':'')}>{p.img?<img src={p.img} alt={p.t} loading="lazy" decoding="async"/>:null}{p.isNew&&<em className="fb-badge">New</em>}</span>
  <span className="fb-card-body"><b className="fb-card-t">{p.t}</b>
   {p.sizes&&<span className="fb-card-s">{p.sizes}</span>}
   <span className="fb-card-f">{p.outdoor&&<i>Outdoor</i>}{p.fr&&<i>Fire retardant</i>}</span>
   <span className="fb-card-p">{p.price||'Price on request'}<u>View ↗</u></span></span>
 </a>;
}

function PageBody({pg,n,goto}:{pg:Pg;n:number;goto:(p:number)=>void}){
 switch(pg.k){
  case 'cover':return <div className="fb-pg fb-cover">
   <div className="fb-cover-top fb-in"><img src={LOGO} alt="Replica Landscapes"/></div>
   <div className="fb-cover-arch fb-in" style={{['--d' as any]:'.15s'}}><img src="/assets/olive-scene.webp" alt=""/></div>
   <div className="fb-cover-txt"><p className="fb-kicker fb-in" style={{['--d' as any]:'.3s'}}>Lifelike trees · plants · bespoke planting</p>
    <h1 className="fb-in" style={{['--d' as any]:'.4s'}}>The <em>Collection</em></h1>
    <p className="fb-cover-sub fb-in" style={{['--d' as any]:'.5s'}}>{pg.total} pieces, updated live from our website</p></div>
   <span className="fb-hint">Turn the page →</span></div>;
  case 'welcome':return <div className="fb-pg fb-welcome">
   <div className="fb-welcome-img fb-in"><img src="/assets/bespoke-atrium-enhanced.webp" alt="" loading="lazy"/></div>
   <p className="fb-kicker fb-in" style={{['--d' as any]:'.15s'}}>Welcome</p>
   <h2 className="fb-in" style={{['--d' as any]:'.22s'}}>Greenery that <em>lasts</em></h2>
   <p className="fb-in" style={{['--d' as any]:'.3s'}}>For over fifteen years our Northumberland team has supplied and installed lifelike artificial trees, plants and living walls for homes, hotels, restaurants, offices and events across the UK.</p>
   <p className="fb-in" style={{['--d' as any]:'.36s'}}>Every piece in this catalogue is shown with its sizes and current price. Tap any product to see more photos and order online.</p>
   <Folio n={n} label="Replica Landscapes"/></div>;
  case 'contents':return <div className="fb-pg fb-contents">
   <p className="fb-kicker fb-in">Inside</p><h2 className="fb-in" style={{['--d' as any]:'.08s'}}>Contents</h2>
   <ol>{pg.items.map((c,i)=><li key={c.name} className="fb-in" style={{['--d' as any]:(0.12+i*0.05)+'s'}}><button type="button" onClick={e=>{e.stopPropagation();goto(c.page);}}><span>{c.name}</span><i/><small>{c.count} pieces</small><b>{c.page}</b></button></li>)}</ol>
   <Folio n={n} label="The Collection"/></div>;
  case 'opener':return <div className="fb-pg fb-opener">
   <div className="fb-opener-img fb-in"><img src={pg.img} alt="" loading="lazy"/></div>
   <div className="fb-opener-txt"><p className="fb-kicker fb-in" style={{['--d' as any]:'.15s'}}>{pg.kicker} · {pg.count} pieces</p>
    <h2 className="fb-in" style={{['--d' as any]:'.22s'}}>{pg.name}</h2>
    <p className="fb-in" style={{['--d' as any]:'.3s'}}>{pg.intro}</p></div>
   <Folio n={n} label={pg.name}/></div>;
  case 'grid':return <div className="fb-pg fb-gridpg">
   <p className="fb-runhead">{pg.cat}</p>
   <div className="fb-grid">{pg.items.map((p,i)=><Card key={p.h} p={p} i={i}/>)}</div>
   <Folio n={n} label={pg.cat}/></div>;
  case 'photo':return <div className="fb-pg fb-photo"><img src={pg.img} alt="" loading="lazy"/><blockquote className="fb-in" style={{['--d' as any]:'.2s'}}>{pg.quote}</blockquote></div>;
  case 'bespoke':return <div className="fb-pg fb-bespoke">
   <div className="fb-welcome-img fb-in"><img src="/assets/bespoke-hospitality.webp" alt="" loading="lazy"/></div>
   <p className="fb-kicker fb-in" style={{['--d' as any]:'.15s'}}>Bespoke &amp; commercial</p>
   <h2 className="fb-in" style={{['--d' as any]:'.22s'}}>Made for <em>your</em> space</h2>
   <p className="fb-in" style={{['--d' as any]:'.3s'}}>Trees built to any height, living walls, ceiling canopies and hedging, designed and installed by our own team. Fire-retardant and UV-protected options for hotels, restaurants, offices and retail.</p>
   <a className="fb-cta fb-in" style={{['--d' as any]:'.38s'}} href={SITE+'/bespoke-commercial'} target="_blank" rel="noopener" onClick={e=>e.stopPropagation()}>Plan a bespoke project ↗</a>
   <Folio n={n} label="Bespoke"/></div>;
  case 'back':return <div className="fb-pg fb-back">
   <img className="fb-back-logo fb-in" src={LOGO} alt="Replica Landscapes"/>
   <h2 className="fb-in" style={{['--d' as any]:'.1s'}}>Let&rsquo;s talk <em>greenery</em></h2>
   <div className="fb-back-list fb-in" style={{['--d' as any]:'.2s'}}>
    <a href="tel:+441661871481" onClick={e=>e.stopPropagation()}>01661 871 481</a>
    <a href={SITE} target="_blank" rel="noopener" onClick={e=>e.stopPropagation()}>replicalandscapes.com</a>
    <span>Ash Tree Farm, Heddon-on-the-Wall<br/>Newcastle upon Tyne NE15 0HE</span></div>
   <p className="fb-back-note">Prices and availability update live from our website and are correct at the time you view them.</p></div>;
 }
}

export default function Flipbook({pages,updated}:{pages:Pg[];updated:string}){
 const N=Math.ceil(pages.length/2);
 const [mode,setMode]=useState<'spread'|'single'>('spread');
 const [leaf,setLeaf]=useState(0);const [page,setPage]=useState(0);
 const [turn,setTurn]=useState<{from:number;to:number;dir:1|-1;drag?:boolean}|null>(null);const leafRef=useRef<HTMLDivElement>(null);const turnRef=useRef<{from:number;to:number;dir:1|-1;drag?:boolean}|null>(null);turnRef.current=turn;const shadeRef=useRef<HTMLDivElement>(null);const drag=useRef<{x:number;y:number;p:number;on:boolean}|null>(null);
 const [size,setSize]=useState({pw:420,ph:594});const [ready,setReady]=useState(false);const [menu,setMenu]=useState(false);const [q,setQ]=useState('');
 const root=useRef<HTMLDivElement>(null);const touch=useRef<number|null>(null);const busy=useRef(false);
 useEffect(()=>{const fit=()=>{const vw=window.innerWidth,vh=window.innerHeight;const single=vw<860||vw/vh<1.05;setMode(single?'single':'spread');
  const availH=vh-(single?118:128),availW=Math.min(vw*(single?0.94:0.9),1500);const ratio=0.72;
  const pw=Math.floor(single?Math.min(availW,availH*ratio):Math.min(availW/2,availH*ratio));setSize({pw,ph:Math.floor(pw/ratio)});setReady(true);};
  fit();window.addEventListener('resize',fit);return ()=>window.removeEventListener('resize',fit);},[]);
 // keep both views pointing at the same place
 const current=mode==='spread'?(leaf===0?0:Math.min(2*leaf-1,pages.length-1)):page;
 const goto=useCallback((p:number)=>{p=Math.max(0,Math.min(pages.length-1,p));if(mode==='spread'){setLeaf(p%2===0?p/2:(p+1)/2);}else{if(p===page||turn)return;setTurn({from:page,to:p,dir:p>page?1:-1});}},[mode,page,pages.length,turn]);
 const next=useCallback(()=>{if(busy.current)return;busy.current=true;setTimeout(()=>busy.current=false,350);if(mode==='spread')setLeaf(l=>Math.min(N,l+1));else goto(page+1);},[mode,N,goto,page]);
 const prev=useCallback(()=>{if(busy.current)return;busy.current=true;setTimeout(()=>busy.current=false,350);if(mode==='spread')setLeaf(l=>Math.max(0,l-1));else goto(page-1);},[mode,goto,page]);
 useEffect(()=>{if(mode==='single')setPage(current);else setLeaf(current%2===0?current/2:(current+1)/2);/* eslint-disable-next-line */},[mode]);
 useEffect(()=>{const k=(e:KeyboardEvent)=>{if(menu){if(e.key==='Escape')setMenu(false);return;}if(e.key==='ArrowRight'||e.key==='PageDown')next();else if(e.key==='ArrowLeft'||e.key==='PageUp')prev();else if(e.key==='Home')goto(0);else if(e.key==='End')goto(pages.length-1);};window.addEventListener('keydown',k);return ()=>window.removeEventListener('keydown',k);},[next,prev,goto,pages.length,menu]);
 useEffect(()=>{const h=location.hash.match(/^#p(\d+)$/);if(h)goto(+h[1]);/* eslint-disable-next-line */},[]);
 useEffect(()=>{const t=setTimeout(()=>history.replaceState(null,'',current?'#p'+current:location.pathname),300);return ()=>clearTimeout(t);},[current]);

 const SW=0.62;// how far the finger must travel (as a share of the page) for a full turn
 const setLeaf3d=(p:number,dir:1|-1)=>{const el=leafRef.current;if(!el)return;const deg=dir>0?-180*p:-180*(1-p);el.style.transform=`rotateY(${deg}deg)`;const sh=shadeRef.current;if(sh)sh.style.opacity=String(dir>0?(1-p)*.45:p*.45);const lit=el.querySelector('.fb-leaf-light') as HTMLElement|null;if(lit)lit.style.opacity=String(Math.sin(Math.PI*p)*.5);};
 const finish=useCallback((t:{from:number;to:number;dir:1|-1},from:number,toEnd:boolean)=>{const el=leafRef.current;const end=toEnd?1:0;if(!el){setTurn(null);return;}
  const dur=Math.max(220,620*Math.abs(end-from));const start=performance.now();const ease=(x:number)=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
  const step=(now:number)=>{const k=Math.min(1,(now-start)/dur);setLeaf3d(from+(end-from)*ease(k),t.dir);if(k<1)requestAnimationFrame(step);else{if(toEnd)setPage(t.to);setTurn(null);}};requestAnimationFrame(step);},[]);
 useEffect(()=>{if(!turn||turn.drag)return;setLeaf3d(0,turn.dir);requestAnimationFrame(()=>finish(turn,0,true));/* eslint-disable-next-line */},[turn]);
 const onTS=(e:React.TouchEvent)=>{touch.current=e.touches[0].clientX;if(mode==='single'&&!turnRef.current)drag.current={x:e.touches[0].clientX,y:e.touches[0].clientY,p:0,on:false};};
 const onTM=(e:React.TouchEvent)=>{const d=drag.current;if(!d||mode!=='single')return;const dx=e.touches[0].clientX-d.x,dy=e.touches[0].clientY-d.y;
  if(!d.on){if(Math.abs(dx)<10||Math.abs(dx)<Math.abs(dy))return;const dir:1|-1=dx<0?1:-1;const to=page+dir;if(to<0||to>=pages.length){drag.current=null;return;}d.on=true;const t={from:page,to,dir,drag:true};turnRef.current=t;setTurn(t);return;}
  const w=size.pw*SW;d.p=Math.max(0,Math.min(1,Math.abs(dx)/w));const t=turnRef.current;if(t)setLeaf3d(d.p,t.dir);};
 const onTE=(e:React.TouchEvent)=>{const d=drag.current;drag.current=null;
  if(mode==='single'){const t=turnRef.current;if(d&&d.on&&t){finish(t,d.p,d.p>0.28);touch.current=null;return;}touch.current=null;return;}
  if(touch.current==null)return;const dx=e.changedTouches[0].clientX-touch.current;touch.current=null;if(Math.abs(dx)>45)(dx<0?next:prev)();};
 const full=()=>{const d=document as any;if(d.fullscreenElement)d.exitFullscreen?.();else root.current?.requestFullscreen?.();};
 const label=mode==='spread'?(leaf===0?'Cover':leaf===N?'Back cover':`Pages ${2*leaf-1}–${Math.min(2*leaf,pages.length-1)}`):(page===0?'Cover':`Page ${page}`);
 const contentsPage=pages.findIndex(p=>p.k==='contents');
 const cats=useMemo(()=>pages.map((p,i)=>p.k==='opener'?{name:p.name,count:p.count,page:i,img:p.img}:null).filter(Boolean) as {name:string;count:number;page:number;img:string}[],[pages]);
 const index=useMemo(()=>pages.flatMap((p,i)=>p.k==='grid'?p.items.map(it=>({...it,page:i,cat:p.cat})):[]),[pages]);
 const found=useMemo(()=>{const t=q.trim().toLowerCase();if(t.length<2)return [];const words=t.split(/\s+/);return index.filter(it=>words.every(w=>it.t.toLowerCase().includes(w))).slice(0,40);},[q,index]);
 const jump=(p:number)=>{setMenu(false);setQ('');goto(p);};
 const curCat=(()=>{let c='';for(const x of cats){if(x.page<=current)c=x.name;}return c;})();
 const vars={['--pw' as any]:size.pw+'px',['--ph' as any]:size.ph+'px'};
 const offset=mode==='spread'?(leaf===0?-25:leaf===N?25:0):0;
 const leaves=useMemo(()=>Array.from({length:N},(_,i)=>i),[N]);
 return <div className={"fb"+(ready?" is-ready":"")} ref={root} style={vars}
   onTouchStart={onTS} onTouchMove={onTM} onTouchEnd={onTE} onTouchCancel={onTE}>
  <header className="fb-bar">
   <a className="fb-bar-logo" href={SITE} target="_blank" rel="noopener"><img src={LOGO} alt="Replica Landscapes"/></a>
   <span className="fb-bar-title">The Collection</span>
   <nav className="fb-bar-nav">
    <button type="button" className="fb-menu-btn" onClick={()=>setMenu(true)} aria-label="Open menu" aria-expanded={menu}><span className="fb-burger" aria-hidden="true"><i/><i/><i/></span>Menu</button>
    <button type="button" onClick={prev} disabled={current===0} aria-label="Previous page">←</button>
    <span className="fb-bar-count" aria-live="polite">{label}</span>
    <button type="button" onClick={next} disabled={mode==='spread'?leaf===N:page===pages.length-1} aria-label="Next page">→</button>
    <button type="button" onClick={full} aria-label="Full screen" className="fb-bar-full">⤢</button>
   </nav>
  </header>
  <main className="fb-stage">
   {mode==='spread'?
    <div className="fb-book" style={{transform:`translateX(${offset}%)`}}>
     <div className="fb-spine"/>
     {leaves.map(i=>{const flipped=i<leaf;const near=Math.abs(i-leaf)<=2||Math.abs(i-leaf+1)<=1;const front=pages[2*i],back=pages[2*i+1];
      return <div key={i} className={'fb-leaf'+(flipped?' is-flipped':'')} style={{zIndex:flipped?i+1:N-i+1}}
        onClick={()=>flipped?prev():next()}>
       <div className={'fb-face fb-front'+(i===leaf?' is-on':'')}>{near&&front?<PageBody pg={front} n={2*i} goto={goto}/>:null}<span className="fb-shade"/></div>
       <div className={'fb-face fb-backface'+(i===leaf-1?' is-on':'')}>{near&&back?<PageBody pg={back} n={2*i+1} goto={goto}/>:<div className="fb-pg fb-blank"/>}<span className="fb-shade"/></div>
      </div>;})}
    </div>
   :<div className="fb-single">
     {turn&&turn.dir>0&&<div className="fb-face is-on fb-single-page fb-under" key={'u'+turn.to}><PageBody pg={pages[turn.to]} n={turn.to} goto={goto}/><span className="fb-base-shade" ref={shadeRef}/></div>}
     <div className="fb-sleaf fb-cur" key={'c'+page} ref={turn&&turn.dir>0?leafRef:undefined} onClick={e=>{if(turnRef.current)return;const r=(e.currentTarget as HTMLElement).getBoundingClientRect();(e.clientX-r.left<r.width*0.3?prev:next)();}}>
      <div className="fb-face fb-single-page fb-sleaf-front is-on"><PageBody pg={pages[page]} n={page} goto={goto}/><span className="fb-leaf-light"/>{turn&&turn.dir<0&&<span className="fb-base-shade" ref={shadeRef}/>}</div>
      <div className="fb-face fb-single-page fb-sleaf-back"/>
     </div>
     {turn&&turn.dir<0&&<div className="fb-sleaf fb-incoming" key={'i'+turn.to} ref={leafRef} style={{transform:'rotateY(-180deg)'}}>
      <div className="fb-face fb-single-page fb-sleaf-front is-on"><PageBody pg={pages[turn.to]} n={turn.to} goto={goto}/><span className="fb-leaf-light"/></div>
      <div className="fb-face fb-single-page fb-sleaf-back"/>
     </div>}
    </div>}
  </main>
  <footer className="fb-foot">
   <input type="range" min={0} max={pages.length-1} value={current} onChange={e=>goto(+e.target.value)} aria-label="Jump to page"/>
   <span>Updated live · {new Date(updated).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}</span>
  </footer>
  {menu&&<div className="fb-menu" role="dialog" aria-modal="true" aria-label="Catalogue menu" onClick={()=>setMenu(false)} onTouchStart={e=>e.stopPropagation()} onTouchMove={e=>e.stopPropagation()} onTouchEnd={e=>e.stopPropagation()}>
   <div className="fb-menu-panel" onClick={e=>e.stopPropagation()}>
    <div className="fb-menu-head"><img src={LOGO} alt="Replica Landscapes"/><button type="button" className="fb-menu-x" onClick={()=>setMenu(false)} aria-label="Close menu">✕</button></div>
    <label className="fb-menu-search"><span aria-hidden="true">⌕</span><input type="search" value={q} onChange={e=>setQ(e.target.value)} placeholder="Search products, e.g. olive tree" autoFocus={typeof window!=='undefined'&&window.innerWidth>860} aria-label="Search products"/></label>
    {q.trim().length>=2?<div className="fb-menu-results">
      <p className="fb-menu-label">{found.length?`${found.length===40?'40+':found.length} result${found.length===1?'':'s'}`:'No products match'}</p>
      {found.map(it=><button type="button" key={it.h} className="fb-menu-hit" onClick={()=>jump(it.page)}><span className="fb-menu-thumb">{it.img?<img src={it.img} alt="" loading="lazy"/>:null}</span><span><b>{it.t}</b><small>{it.cat} · page {it.page}{it.price?` · ${it.price}`:''}</small></span></button>)}
     </div>:<>
     <div className="fb-menu-quick">
      <button type="button" onClick={()=>jump(0)}><b>Cover</b><small>Back to the start</small></button>
      <button type="button" onClick={()=>jump(contentsPage)}><b>Contents</b><small>Page {contentsPage}</small></button>
     </div>
     <p className="fb-menu-label">Collections</p>
     <div className="fb-menu-cats">{cats.map(c=><button type="button" key={c.name} className={c.name===curCat?'is-cur':''} onClick={()=>jump(c.page)}><span className="fb-menu-cimg"><img src={c.img} alt="" loading="lazy"/></span><span><b>{c.name}</b><small>{c.count} pieces · page {c.page}</small></span></button>)}</div>
     <div className="fb-menu-quick fb-menu-end">
      <button type="button" onClick={()=>jump(pages.findIndex(p=>p.k==='bespoke'))}><b>Bespoke &amp; commercial</b><small>Made for your space</small></button>
      <button type="button" onClick={()=>jump(pages.length-1)}><b>Contact us</b><small>Back cover</small></button>
     </div>
     <a className="fb-menu-site" href={SITE} target="_blank" rel="noopener">Visit replicalandscapes.com ↗</a>
    </>}
   </div>
  </div>}
 </div>;
}
