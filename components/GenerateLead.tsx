'use client';
import {useEffect} from 'react';
import {trackGenerateLead} from '@/lib/ga4';
/* Sends one GA4 generate_lead per successful enquiry. The contact action redirects a saved enquiry to
   /contact?sent=1&lead=<random id>; spam, duplicates, validation errors and failed sends get no lead id.
   Each id is remembered in this browser, so reloading, going back to, or reopening the thank-you page
   never sends it twice. If gtag hasn't loaded yet, it tries again for up to 10 seconds. */
const done=new Set<string>();
const wasSent=(id:string)=>{if(done.has(id))return true;try{return !!localStorage.getItem('rl-lead:'+id);}catch{return false;}};
const markSent=(id:string)=>{done.add(id);try{localStorage.setItem('rl-lead:'+id,String(Date.now()));}catch{}};
export default function GenerateLead({lead,formName}:{lead?:string;formName:string}){
 useEffect(()=>{
  if(!lead||!/^[a-f0-9]{12}$/.test(lead)||wasSent(lead))return;
  const id=lead;let tries=0;let timer:ReturnType<typeof setTimeout>|undefined;
  const attempt=()=>{
   if(wasSent(id))return;
   if(typeof window.gtag==='function'){markSent(id);trackGenerateLead(formName);return;}
   if(++tries<40)timer=setTimeout(attempt,250);
  };
  attempt();
  return ()=>{if(timer)clearTimeout(timer);};
 },[lead,formName]);
 return null;}
