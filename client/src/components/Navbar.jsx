import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Github, Linkedin, FileDown } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { apiUrl } from '../services/api';

const LINKS = [
  { to: '/', label: 'Home', section: 'home' },
  { to: '/#about', label: 'About', section: 'about' },
  { to: '/#skills', label: 'Skills', section: 'skills' },
  { to: '/#projects', label: 'Projects', section: 'projects' },
  { to: '/certificates', label: 'Certificates' },
  { to: '/#education', label: 'Education', section: 'education' },
  { to: '/#contact', label: 'Contact', section: 'contact' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { profile, resumeMeta } = usePortfolio();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setOpen(false); }, [location.pathname, location.hash]);

  const go = (e, link) => {
    if (!link.section) return;
    e.preventDefault();
    setOpen(false);
    if (link.section === 'home') {
      navigate('/');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    // Router navigation to Home + hash; Home's hash effect performs the
    // scroll. Works from any page (previously hash-only changes on subpages
    // silently did nothing).
    navigate({ pathname: '/', hash: `#${link.section}` });
  };

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${scrolled || open ? 'bg-[#071317]/90 backdrop-blur-xl border-b border-teal/20 shadow-[0_10px_40px_-15px_rgba(0,0,0,0.8)]' : 'bg-transparent'}`}>
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8" aria-label="Primary">
        <Link to="/" className="flex items-center gap-3" onClick={e => go(e, { section: 'home' })}>
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-teal/15 border border-teal/40 font-display text-lg font-bold text-teal">V<span className="text-gold -ml-1">.</span></span>
          <span className="hidden sm:block">
            <span className="block font-display text-[15px] font-bold leading-tight text-soft">{profile.name}</span>
            <span className="block text-[11px] tracking-wide text-muted">{profile.title}</span>
          </span>
        </Link>

        <ul className="hidden items-center gap-1 lg:flex">
          {LINKS.map(l => (
            <li key={l.label}>
              <NavLink
                to={l.to}
                onClick={e => go(e, l)}
                className={({ isActive }) => `rounded-full px-4 py-2 text-sm font-medium transition hover:text-gold ${isActive && !l.section ? 'text-teal' : 'text-soft/85'}`}
              >
                {l.label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          {resumeMeta.exists && (
            <a href={apiUrl('/api/resume/download')} className="btn-glow hidden items-center gap-2 rounded-full bg-teal px-4 py-2 text-sm font-semibold text-white sm:inline-flex">
              <FileDown size={16} aria-hidden /> Resume
            </a>
          )}
          <a href={profile.githubUrl} target="_blank" rel="noreferrer" aria-label="GitHub" className="grid h-10 w-10 place-items-center rounded-full border border-teal/30 text-soft transition hover:border-gold hover:text-gold"><Github size={18} /></a>
          <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="grid h-10 w-10 place-items-center rounded-full border border-teal/30 text-soft transition hover:border-gold hover:text-gold"><Linkedin size={18} /></a>
          <button type="button" className="grid h-10 w-10 place-items-center rounded-full border border-teal/30 text-soft lg:hidden" aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(v => !v)}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="border-t border-teal/15 px-5 pb-6 pt-2 lg:hidden">
          <ul className="flex flex-col">
            {LINKS.map(l => (
              <li key={l.label}>
                <NavLink to={l.to} onClick={e => go(e, l)} className="block rounded-lg px-3 py-3 text-base font-medium text-soft hover:bg-teal/10 hover:text-gold">
                  {l.label}
                </NavLink>
              </li>
            ))}
          </ul>
          {resumeMeta.exists && (
            <a href={apiUrl('/api/resume/download')} className="mt-3 inline-flex items-center gap-2 rounded-full bg-teal px-5 py-2.5 font-semibold text-white">
              <FileDown size={16} aria-hidden /> Download Resume
            </a>
          )}
        </div>
      )}
    </header>
  );
}
