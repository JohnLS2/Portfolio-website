import { useEffect, useState } from 'react';
import { profile } from '../data/content';

// Web3Forms access keys are public by design (they only allow sending to the owner's inbox).
// Set VITE_WEB3FORMS_KEY in .env.local, or in the GitHub Actions build env.
const FORM_KEY = import.meta.env.VITE_WEB3FORMS_KEY;

function LocalTime() {
  const fmt = () => new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: profile.timeZone }).format(new Date());
  const [now, setNow] = useState(fmt);
  useEffect(() => { const id = setInterval(() => setNow(fmt()), 30000); return () => clearInterval(id); }, []);
  return <p className="contact__time">It's {now} in Angeles City right now.</p>;
}

function CopyEmail() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(profile.email); setCopied(true); setTimeout(() => setCopied(false), 2000); }
    catch { window.location.href = `mailto:${profile.email}`; }
  };
  return (
    <div className="contact__email">
      <a href={`mailto:${profile.email}`}>{profile.email}</a>
      <button type="button" className="btn contact__copy" onClick={copy} aria-live="polite">{copied ? 'Copied' : 'Copy email'}</button>
    </div>
  );
}

function Form() {
  const [state, setState] = useState('idle'); // idle | sending | sent | error

  const submit = async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    if (!FORM_KEY) {
      // No key yet: hand the message to the visitor's own email app.
      const body = encodeURIComponent(`${data.message}\n\n${data.name} (${data.email})`);
      window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(`Portfolio message from ${data.name}`)}&body=${body}`;
      return;
    }
    setState('sending');
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: FORM_KEY, subject: `Portfolio message from ${data.name}`, ...data }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.message);
      setState('sent');
      e.target.reset();
    } catch {
      setState('error');
    }
  };

  return (
    <form className="contact__form" onSubmit={submit}>
      <label>Your name<input name="name" required autoComplete="name" /></label>
      <label>Your email<input name="email" type="email" required autoComplete="email" /></label>
      <label>Message<textarea name="message" rows="5" required /></label>
      {/* Spam trap: bots tick it, people never see it. */}
      <input type="checkbox" name="botcheck" style={{ display: 'none' }} tabIndex="-1" autoComplete="off" />
      <button type="submit" className="btn btn--primary" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send message'}</button>
      <p className="contact__note" role="status">
        {state === 'sent' && 'Message sent. I’ll reply to the email you gave.'}
        {state === 'error' && `Your message didn’t send. Check your connection and try again, or email ${profile.email}.`}
      </p>
    </form>
  );
}

export default function Contact() {
  return (
    <section className="section" id="contact" aria-labelledby="contact-title">
      <div className="wrap contact">
        <div className="contact__info">
          <div className="section-head">
            <h2 id="contact-title">Let’s talk</h2>
            <p>I’m looking for a 500-hour OJT placement from January 2027, on-site or remote, and I take freelance UI and graphic design work. Questions about Job ACcess are welcome too.</p>
          </div>
          <CopyEmail />
          <ul className="contact__socials">
            {profile.socials.map((s) => <li key={s.label}><a href={s.url} target="_blank" rel="noopener">{s.label}</a></li>)}
          </ul>
          <LocalTime />
        </div>
        <Form />
      </div>
    </section>
  );
}
