'use server';
import {revalidatePath} from 'next/cache';
import {requireStaff,audit} from '@/lib/auth';
import {markEnquiry,deleteEnquiry} from '@/lib/enquiries';
export async function toggleRead(fd:FormData){const u=await requireStaff(['owner','admin']);const id=String(fd.get('id')||'');await markEnquiry(id,fd.get('read')==='1');revalidatePath('/admin/enquiries');void u;}
export async function removeEnquiry(fd:FormData){const u=await requireStaff(['owner','admin']);const id=String(fd.get('id')||'');await deleteEnquiry(id);await audit(u.email,'enquiry.delete',id);revalidatePath('/admin/enquiries');}
export async function restoreBlocked(fd:FormData){const u=await requireStaff(['owner','admin']);const i=Number(fd.get('i'));const {takeBlocked}=await import('@/lib/antispam');const {addEnquiry}=await import('@/lib/enquiries');const {randomBytes}=await import('node:crypto');
 const b=await takeBlocked(i);if(b)await addEnquiry({id:randomBytes(6).toString('hex'),at:b.at,name:b.name,email:b.email,phone:b.phone,topic:b.topic,message:b.message,page:'restored from spam'});await audit(u.email,'enquiry.restore',b?.email||'');revalidatePath('/admin/enquiries');}
