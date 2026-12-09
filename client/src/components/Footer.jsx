import { Link } from 'react-router-dom';
import { Github, Linkedin, Mail, Phone, MapPin, ArrowUp } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

export default function Footer() {
  const { profile } = usePortfolio();
  return (
    <footer className="border-t border-teal/15 bg-[#050d10]">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-3 lg:px-8">
        <div>
          <p className="font-display text-lg font-bold text-soft">{profile.name}</p>
          <p className="mt-1 text-sm text-gold">{profile.title}</p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
            I'm studying {profile.course} at {profile.college}, building secure, useful software with AI, IoT and modern web technology.
          </p>
          <div className="mt-5 flex gap-3">
            <a href={profile.githubUrl} target="_blank" rel="noreferrer" aria-label="GitHub" className="grid h-10 w-10 place-items-center rounded-full border border-teal/30 transition hover:border-gold hover:text-gold"><Github size={18} /></a>
            <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="grid h-10 w-10 place-items-center rounded-full border border-teal/30 transition hover:border-gold hover:text-gold"><Linkedin size={18} /></a>
            <a href={`mailto:${profile.email}`} aria-label="Email" className="grid h-10 w-10 place-items-center rounded-full border border-teal/30 transition hover:border-gold hover:text-gold"><Mail size={18} /></a>
          </div>
        </div>

        <nav aria-label="Footer">
          <p className="font-display text-sm font-semibold uppercase tracking-widest text-teal">Explore</p>
          <ul className="mt-4 space-y-2.5 text-sm text-muted">
            <li><Link className="hover:text-gold" to="/#about">About Me</Link></li>
            <li><Link className="hover:text-gold" to="/#skills">Skills</Link></li>
            <li><Link className="hover:text-gold" to="/#projects">Projects</Link></li>
            <li><Link className="hover:text-gold" to="/certificates">Certificates</Link></li>
            <li><Link className="hover:text-gold" to="/#resume">Resume</Link></li>
            <li><Link className="hover:text-gold" to="/admin/login">Admin</Link></li>
          </ul>
        </nav>

        <div>
          <p className="font-display text-sm font-semibold uppercase tracking-widest text-teal">Get in touch</p>
          <ul className="mt-4 space-y-3 text-sm text-muted">
            <li className="flex items-center gap-2.5"><MapPin size={16} className="shrink-0 text-gold" aria-hidden /> {profile.location}</li>
            <li><a className="flex items-center gap-2.5 hover:text-gold" href={`mailto:${profile.email}`}><Mail size={16} className="shrink-0 text-gold" aria-hidden /> {profile.email}</a></li>
            <li><a className="flex items-center gap-2.5 hover:text-gold" href={`tel:${profile.phone.replace(/\s/g, '')}`}><Phone size={16} className="shrink-0 text-gold" aria-hidden /> {profile.phone}</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-teal/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-5 text-xs text-muted lg:px-8">
          <p>© {new Date().getFullYear()} {profile.name}. Built with React, Node.js &amp; MongoDB.</p>
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="inline-flex items-center gap-1.5 rounded-full border border-teal/30 px-3.5 py-1.5 transition hover:border-gold hover:text-gold">
            <ArrowUp size={14} aria-hidden /> Back to top
          </button>
        </div>
      </div>
    </footer>
  );
}
