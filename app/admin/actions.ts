'use server';
import {redirect} from 'next/navigation';
import {headers} from 'next/headers';
import {logVisit} from '@/lib/visit-log';
import {createHash} from 'node:crypto';
import {kv} from '@/lib/kv';
import {beginTwoStep} from '@/lib/auth-flows';
import {normEmail,validEmail,hashPassword,checkPassword,passwordProblem,startSession,endSession,getUser,rateLimited,requireStaff,audit,STAFF,type Role,DUMMY_HASH} from '@/lib/auth';

// One-time code to create the first owner account. Only works while no staff exist.
const SETUP_HASH='62da9991cbee7d2c04c63697a75a76acb00eb0a11f69ddfd2645b39cf29a4c74';
export async function setupOwner(fd:FormData){
 if(Number(await kv('SCARD','users:staff'))>0)redirect('/admin/login');
 const code=String(fd.get('code')||'').trim().toUpperCase();
 if(createHash('sha256').update(code).digest('hex')!==SETUP_HASH)redirect('/admin/setup?e=code');
 const name=String(fd.get('name')||'').trim().slice(0,80), email=normEmail(String(fd.get('email')||'')), pw=String(fd.get('password')||'');
 if(!name||!validEmail(email))redirect('/admin/setup?e=details');
 if(passwordProblem(pw))redirect('/admin/setup?e=password');
 await kv('HSET','user:'+email,'email',email,'name',name,'role','owner','pw',hashPassword(pw),'created',new Date().toISOString(),'sv','0');
 await kv('SADD','users:staff',email);
 await audit(email,'Created the owner account');
 await startSession('staff',{email,role:'owner'});
 redirect('/admin?welcome=1');
}
export async function staffLogin(fd:FormData){
 const email=normEmail(String(fd.get('email')||'')), pw=String(fd.get('password')||'');
 if(await rateLimited('staff',email))redirect('/admin/login?e=slow');
 const u=await getUser(email);
 if(!u||!u.pw||!STAFF.includes(u.role)||!checkPassword(pw,u?.pw||DUMMY_HASH)){await audit(email||'unknown','Failed staff sign-in');redirect('/admin/login?e=wrong');}
 if(u!.tfa==='on')await beginTwoStep(email);
 await kv('HSET','user:'+email,'lastLogin',new Date().toISOString());
 await startSession('staff',{email,role:u!.role});
 await audit(email,'Signed in');
 await logVisit(await headers(),'signin','/admin',u!.name||email);
 if(await kv('GET','settings:require2fa')==='yes')redirect('/admin/security?e=required');
 redirect('/admin');
}
export async function staffLogout(){await endSession('staff');redirect('/admin/login?e=out');}
export async function addStaff(fd:FormData){
 const me=await requireStaff(['owner','admin']);
 const name=String(fd.get('name')||'').trim().slice(0,80), email=normEmail(String(fd.get('email')||'')), pw=String(fd.get('password')||''), role=String(fd.get('role')||'editor') as Role;
 if(!name||!validEmail(email)||!['owner','admin','editor'].includes(role))redirect('/admin/team?e=details');
 if((role==='admin'||role==='owner')&&me.role!=='owner')redirect('/admin/team?e=role');
 if(passwordProblem(pw))redirect('/admin/team?e=password');
 const ex=await getUser(email);if(ex&&STAFF.includes(ex.role))redirect('/admin/team?e=exists');
 await kv('HSET','user:'+email,'email',email,'name',name,'role',role,'pw',hashPassword(pw),'created',new Date().toISOString(),'sv','0');
 await kv('SADD','users:staff',email);await kv('SREM','users:customers',email);
 await audit(me.email,'Added team member',email+' ('+role+')');
 redirect('/admin/team?saved=added');
}
export async function removeStaff(fd:FormData){
 const me=await requireStaff(['owner','admin']);const email=normEmail(String(fd.get('email')||''));
 const u=await getUser(email);if(!u||email===me.email||u.role==='owner'||(u.role==='admin'&&me.role!=='owner'))redirect('/admin/team?e=remove');
 await kv('DEL','user:'+email);await kv('SREM','users:staff',email);
 await audit(me.email,'Removed team member',email);
 redirect('/admin/team?saved=removed');
}
export async function changeStaffPassword(fd:FormData){
 const me=await requireStaff();const full=await getUser(me.email);
 const cur=String(fd.get('current')||''), pw=String(fd.get('password')||'');
 if(!full?.pw||!checkPassword(cur,full.pw))redirect('/admin/settings?e=current');
 if(passwordProblem(pw))redirect('/admin/settings?e=password');
 await kv('HSET','user:'+me.email,'pw',hashPassword(pw),'sv',String((Number(full!.sv)||0)+1));
 await startSession('staff',{email:me.email,role:me.role});
 await audit(me.email,'Changed password');
 redirect('/admin/settings?saved=1');
}

/* Team alerts: who gets emailed about new enquiries and orders. */
export async function saveAlerts(fd:FormData){
 const me=await requireStaff();
 const emails=((await kv<string[]>('SMEMBERS','users:staff'))||[]);
 const canAll=me.role==='owner'||me.role==='admin';
 for(const e of emails){if(!canAll&&e!==me.email)continue;
  for(const k of ['enquiries','orders'])await kv('HSET','user:'+e,'mute_'+k,fd.get(k+':'+e)?'0':'1');}
 await audit(me.email,'Updated team email alerts');redirect('/admin/team?saved=alerts');}
export async function turnOnOrderAlerts(){
 const me=await requireStaff(['owner','admin']);
 const {enableOrderAlerts}=await import('@/lib/order-alerts');
 try{await enableOrderAlerts();}catch(e){redirect('/admin/team?e=hook&m='+encodeURIComponent(String((e as Error).message).slice(0,160)));}
 await audit(me.email,'Turned on new-order emails');redirect('/admin/team?saved=hook');}
