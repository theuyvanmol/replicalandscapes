/* Client-side GA4 events (G-B5DWXDFX80 is loaded in app/layout.tsx). No personal data in event params. */
declare global {interface Window {gtag?:(...args:unknown[])=>void}}
export function trackGenerateLead(formName:string){
 if(typeof window==='undefined')return;
 const gtag=window.gtag;if(typeof gtag!=='function')return;
 gtag('event','generate_lead',{form_name:formName});
}
