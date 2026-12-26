'use client';
import {useState,type FormEvent} from 'react';
import type {uiStringsFor} from '../../lib/ui-strings';
import {Field,PrimaryAction} from '../Layout';
export function ContactForm({t}:{t:ReturnType<typeof uiStringsFor>}) {
  const [pending,setPending]=useState(false);
  const [status,setStatus]=useState('');
  async function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault();
    if(pending)return;
    const form=e.currentTarget;
    const fields=new FormData(form);
    const email=String(fields.get('email')).trim(), message=String(fields.get('message')).trim();
    if(!message || !email){setStatus(t.invalid);return;}
    setPending(true); setStatus('');
    try {
      const response=await fetch('/api/_site/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,message})});
      if(response.ok && (await response.json()).ok){ setStatus(t.sent);form.reset(); }
      else setStatus(response.status===429?t.limitedContact:response.status===400?t.invalid:t.failed);
    } catch {setStatus(t.failed);} finally {setPending(false);}
  }
  return <form data-shipsite-contact="" onSubmit={submit} className="reply-form">
    <Field label={t.email} htmlFor="email"><input required id="email" type="email" name="email" autoComplete="email" maxLength={254} readOnly={pending}/></Field>
    <Field label={t.message} htmlFor="message"><textarea required name="message" id="message" rows={6} maxLength={4000} readOnly={pending}/></Field>
    <PrimaryAction type="submit" disabled={pending} aria-busy={pending}>{pending?t.sending:t.send}</PrimaryAction>
    <p data-shipsite-status="" role="status" aria-live="polite">{status}</p>
  </form>;
}
