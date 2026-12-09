import { useState } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle2, AlertCircle, Loader2, Github, Linkedin } from 'lucide-react';
import SectionHeading from './SectionHeading';
import Reveal from './Reveal';
import { usePortfolio } from '../context/PortfolioContext';
import { apiSend, API_OFFLINE } from '../services/api';

export default function Contact() {
  const { profile } = usePortfolio();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '', website: '' });
  const [state, setState] = useState({ status: 'idle', text: '' });

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    setState({ status: 'sending', text: '' });
    try {
      const d = await apiSend('/api/contact', { method: 'POST', body: form });
      setState({ status: 'ok', text: d.message || 'Message sent. Thank you!' });
      setForm({ name: '', email: '', subject: '', message: '', website: '' });
    } catch (err) {
      setState({
        status: 'error',
        text: API_OFFLINE
          ? `The backend is not connected to this static preview, so the form can't send yet. Please email directly at ${profile.email}.`
          : (err.message || 'Something went wrong. Please try again.'),
      });
    }
  };

  const channels = [
    { icon: Mail, label: 'Email', value: profile.email, href: `mailto:${profile.email}` },
    { icon: Phone, label: 'Phone', value: profile.phone, href: `tel:${profile.phone.replace(/\s/g, '')}` },
    { icon: MapPin, label: 'Location', value: profile.location },
    { icon: Github, label: 'GitHub', value: 'vivekanandhan20070101-sys', href: profile.githubUrl },
    { icon: Linkedin, label: 'LinkedIn', value: 'Vivekanandhan S.', href: profile.linkedinUrl },
  ];

  return (
    <section id="contact" className="scroll-mt-24 bg-[#050d10]/60 py-24">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <SectionHeading eyebrow="Contact" title="Let's" accent="connect" description="Questions, project ideas or opportunities — send a message and I'll get back to you." />
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <Reveal>
            <div className="space-y-4">
              {channels.map(c => (
                <div key={c.label} className="glass card-hover flex items-center gap-4 rounded-2xl px-5 py-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-teal/15 text-teal"><c.icon size={19} aria-hidden /></span>
                  <div className="min-w-0">
                    <p className="text-xs uppercase tracking-wider text-muted">{c.label}</p>
                    {c.href ? (
                      <a href={c.href} target={c.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="block truncate font-medium text-soft hover:text-gold">{c.value}</a>
                    ) : (
                      <p className="truncate font-medium text-soft">{c.value}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <form onSubmit={submit} className="glass rounded-3xl p-7 sm:p-8" noValidate={false}>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="lbl" htmlFor="ct-name">Your name *</label>
                  <input id="ct-name" className="field" required minLength={2} value={form.name} onChange={set('name')} placeholder="Full name" autoComplete="name" />
                </div>
                <div>
                  <label className="lbl" htmlFor="ct-email">Email *</label>
                  <input id="ct-email" className="field" type="email" required value={form.email} onChange={set('email')} placeholder="you@example.com" autoComplete="email" />
                </div>
              </div>
              <div className="mt-5">
                <label className="lbl" htmlFor="ct-subject">Subject</label>
                <input id="ct-subject" className="field" value={form.subject} onChange={set('subject')} placeholder="What's this about?" />
              </div>
              <div className="mt-5">
                <label className="lbl" htmlFor="ct-message">Message *</label>
                <textarea id="ct-message" className="field min-h-[140px] resize-y" required minLength={10} value={form.message} onChange={set('message')} placeholder="Write your message (at least 10 characters)…" />
              </div>
              {/* Honeypot anti-spam field (hidden from humans) */}
              <div className="hidden" aria-hidden="true">
                <label>Website<input type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} /></label>
              </div>

              {state.status === 'ok' && (
                <p role="status" className="mt-5 flex items-center gap-2 rounded-xl border border-teal/40 bg-teal/10 px-4 py-3 text-sm text-teal-bright">
                  <CheckCircle2 size={17} aria-hidden /> {state.text}
                </p>
              )}
              {state.status === 'error' && (
                <p role="alert" className="mt-5 flex items-center gap-2 rounded-xl border border-gold/40 bg-gold/10 px-4 py-3 text-sm text-gold">
                  <AlertCircle size={17} aria-hidden /> {state.text}
                </p>
              )}

              <button type="submit" disabled={state.status === 'sending'} className="btn-glow mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-teal px-7 py-3.5 font-semibold text-white disabled:opacity-60 sm:w-auto">
                {state.status === 'sending' ? <Loader2 size={18} className="animate-spin" aria-hidden /> : <Send size={17} aria-hidden />}
                {state.status === 'sending' ? 'Sending…' : 'Send Message'}
              </button>
              <p className="mt-3 text-xs text-muted">Your message is stored securely and emailed to {profile.name.split(' ')[0]}. No spam, ever.</p>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
