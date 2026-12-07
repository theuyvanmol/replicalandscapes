'use client';
import {useEffect,useRef} from 'react';
/* Sets a hidden field once a person actually types or taps in the form. Simple bots never do. */
export default function HumanCheck({token}:{token:string}){
 const ref=useRef<HTMLInputElement>(null);
 useEffect(()=>{const el=ref.current;const form=el?.form;if(!el||!form)return;let n=0;
  const mark=()=>{n++;if(n>=2)el.value='h'+n;};
  form.addEventListener('keydown',mark);form.addEventListener('pointerdown',mark);form.addEventListener('input',mark);
  return ()=>{form.removeEventListener('keydown',mark);form.removeEventListener('pointerdown',mark);form.removeEventListener('input',mark);};},[]);
 return <><input type="hidden" name="ft" value={token}/><input type="hidden" name="hc" ref={ref} defaultValue=""/></>;
}
