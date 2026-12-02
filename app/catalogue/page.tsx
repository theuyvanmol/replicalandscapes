import type {Metadata} from 'next';
import {products,type Product} from '@/lib/shopify';
import Flipbook,{type Pg,type CItem} from '@/components/Flipbook';
import './catalogue.css';

/* The Collection: a page-turning catalogue at its own private link (not linked from the site, hidden from search engines).
   Built from the live Shopify catalogue, so it refreshes within a couple of minutes of any product change. */
export const metadata:Metadata={title:{absolute:'The Collection · Replica Landscapes Catalogue'},description:'Browse the Replica Landscapes collection of lifelike artificial trees, plants, flowers, hedging and planters.',robots:{index:false,follow:false,nocache:true,googleBot:{index:false,follow:false}}};
export const revalidate=120;

const ORDER=['Trees','Plants & grasses','Topiary & bay','Flowers & foliage','Hedging & screens','Living walls & moss','Planters & troughs','Trough fillers','Christmas'];
const OPENERS:Record<string,{img:string;intro:string;kicker:string}>={
 'Trees':{img:'/assets/olive-scene.webp',kicker:'Statement pieces',intro:'Olive, ficus, palm, bamboo and blossom trees with natural trunks and hand-finished foliage, from compact 60cm trees to showpieces over two metres tall.'},
 'Plants & grasses':{img:'/assets/fern-scene.webp',kicker:'Everyday greenery',intro:'Ferns, succulents, ivy, grasses and leafy houseplants that stay lush all year, with no watering, no repotting and no dropped leaves.'},
 'Topiary & bay':{img:'/assets/bespoke-oak-enhanced.webp',kicker:'Clipped perfection',intro:'Buxus balls, cones, spirals and bay trees that frame a doorway or terrace. Many are UV-protected for use outdoors.'},
 'Flowers & foliage':{img:'/assets/category-floral.webp',kicker:'Lasting colour',intro:'Orchids, hydrangeas, lavender, blossom stems and foliage sprays for arrangements that look freshly picked every day.'},
 'Hedging & screens':{img:'/assets/hospitality-planting.webp',kicker:'Privacy, beautifully',intro:'Boxwood hedging panels, screens and planted troughs for balconies, terraces, restaurants and commercial frontages.'},
 'Living walls & moss':{img:'/assets/category-walls.webp',kicker:'Vertical gardens',intro:'Living wall panels and preserved-look moss that turn a blank wall into a feature, with fire-retardant options for commercial spaces.'},
 'Planters & troughs':{img:'/assets/category-planters.webp',kicker:'The finishing touch',intro:'Contemporary planters and troughs in a range of finishes, chosen to pair with our trees and plants.'},
 'Trough fillers':{img:'/assets/planter-real.webp',kicker:'Ready to plant',intro:'Pre-arranged fillers that drop straight into a trough or planter for an instant, finished display.'},
 'Christmas':{img:'/assets/botanical-detail.webp',kicker:'The festive edit',intro:'Christmas trees, garlands and wreaths that look real season after season.'},
};
const PHOTOS=[
 {img:'/assets/bespoke-atrium-enhanced.webp',quote:'Greenery that looks real, feels considered and lasts for years.'},
 {img:'/assets/bespoke-hospitality.webp',quote:'Designed, built and installed by our own team.'},
 {img:'/assets/olive-real.webp',quote:'All the beauty. None of the watering.'},
 {img:'/assets/bespoke-office.webp',quote:'From a single tree to a whole interior.'},
 {img:'/assets/fern-real.webp',quote:'Lifelike by design, beautiful by nature.'},
];
const gbp=(n:number)=>new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP',maximumFractionDigits:n%1?2:0}).format(n);
const sized=(u:string,w:number)=>!u?'':u.startsWith('/')?u:u+(u.includes('?')?'&':'?')+'width='+w;
function item(p:Product):CItem{
 const vs=(p.variants||[]).filter(v=>v.title&&v.title!=='Default Title');const prices=(p.variants||[]).map(v=>Number(v.price?.amount)).filter(n=>n>0);
 const min=prices.length?Math.min(...prices):Number(p.price||0),max=prices.length?Math.max(...prices):min;
 const tags=((p as any).tags||[]).map((t:string)=>t.toLowerCase());
 return {h:p.handle,t:p.title,img:sized(p.images[0]?.url||'',640),cut:!!p.images[0]?.cutout,
  price:p.priceOnRequest||!min?null:(max>min?'From '+gbp(min):gbp(min)),
  sizes:vs.length>1?vs.slice(0,4).map(v=>v.title.replace(/\s*\/\s*/g,' · ')).join(' · ')+(vs.length>4?` +${vs.length-4}`:''):'',
  isNew:tags.includes('new arrival'),outdoor:!!p.facets?.outdoor,fr:!!p.facets?.fr};
}

export default async function Catalogue(){
 let all:Product[]=[];try{all=await products();}catch{}
 const groups=new Map<string,Product[]>();
 for(const p of all){const c=p.category||'More';if(!groups.has(c))groups.set(c,[]);groups.get(c)!.push(p);}
 const cats=[...groups.keys()].sort((a,b)=>{const i=ORDER.indexOf(a),j=ORDER.indexOf(b);return (i<0?99:i)-(j<0?99:j)||a.localeCompare(b);});
 const pages:Pg[]=[{k:'cover',total:all.length},{k:'welcome'},{k:'contents',items:[]}];
 let photo=0;const contents:{name:string;count:number;page:number}[]=[];
 for(const c of cats){
  const list=groups.get(c)!.sort((a,b)=>Number(!!b.images[0]?.cutout)-Number(!!a.images[0]?.cutout)||a.title.localeCompare(b.title));
  if(pages.length%2===0)pages.push({k:'photo',...PHOTOS[photo++%PHOTOS.length]});
  const o=OPENERS[c]||{img:'/assets/olive-scene.webp',kicker:'The collection',intro:''};
  contents.push({name:c,count:list.length,page:pages.length});
  pages.push({k:'opener',name:c,count:list.length,img:o.img,intro:o.intro,kicker:o.kicker,feature:list.slice(0,3).map(item)});
  for(let i=0;i<list.length;i+=4)pages.push({k:'grid',cat:c,items:list.slice(i,i+4).map(item)});
 }
 if(pages.length%2===0)pages.push({k:'photo',...PHOTOS[photo++%PHOTOS.length]});
 pages.push({k:'bespoke'});
 if(pages.length%2===0)pages.push({k:'photo',...PHOTOS[photo++%PHOTOS.length]});
 pages.push({k:'back'});
 (pages[2] as any).items=contents;
 return <Flipbook pages={pages} updated={new Date().toISOString()}/>;
}
