import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Github, Linkedin, FileDown, FolderGit2, Mail, User } from 'lucide-react';
import Particles from './Particles';
import { usePortfolio } from '../context/PortfolioContext';
import { apiUrl } from '../services/api';

/** True when WebGL2 is unavailable/hard-disabled -> graceful static fallback. */
function webgl2Available() {
  try {
    const c = document.createElement('canvas');
    return !!c.getContext('webgl2');
  } catch { return false; }
}

export default function Hero() {
  const { profile, resumeMeta } = usePortfolio();
  const reduce = useReducedMotion();
  const [particleCount, setParticleCount] = useState(120);
  const [glOk, setGlOk] = useState(true);
  const [photoError, setPhotoError] = useState(false);

  useEffect(() => {
    setGlOk(webgl2Available());
    const update = () => setParticleCount(window.innerWidth < 640 ? 55 : window.innerWidth < 1024 ? 85 : 120);
    update();
    window.addEventListener('resize', update, { passive: true });
    return () => window.removeEventListener('resize', update);
  }, []);

  const ease = [0.22, 1, 0.36, 1];
  const item = i => ({
    initial: { opacity: 0, y: reduce ? 0 : 26 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduce ? 0.01 : 0.7, delay: reduce ? 0 : 0.12 * i, ease },
  });

  return (
    <section id="home" className="relative flex min-h-[100svh] items-center overflow-hidden bg-base">
      {/* Static brand gradient (also the WebGL fallback backdrop) */}
      <div className="absolute inset-0 bg-grid opacity-70" aria-hidden />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(2,160,160,0.16),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(255,189,101,0.09),transparent_55%)]" aria-hidden />

      {/* React Bits Particles -- behind content; content sits above it so
          buttons/links are never blocked. Honors prefers-reduced-motion
          internally and renders nothing if WebGL2 is unavailable. */}
      {glOk && (
        <div className="particles-layer opacity-65" aria-hidden>
          <Particles
            particleColors={['#02A0A0', '#FFBD65', '#FFFFFF']}
            particleCount={particleCount}
            particleSpread={10}
            speed={0.08}
            particleBaseSize={80}
            sizeRandomness={1}
            shape="circle"
            glow={0.5}
            twinkle={0.3}
            moveParticlesOnHover={!reduce}
            hoverEffect="parallax"
            particleHoverFactor={1}
            hoverRadius={140}
            clickBurst={!reduce}
            connections={false}
            drift="none"
            intro
            opacity={0.65}
          />
        </div>
      )}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-base to-transparent" aria-hidden />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-14 px-5 pb-24 pt-36 lg:grid-cols-[1.15fr_0.85fr] lg:px-8">
        <div>
          <motion.p {...item(0)} className="inline-flex items-center gap-2 rounded-full border border-teal/30 bg-teal/10 px-4 py-1.5 font-mono text-xs tracking-wider text-teal-bright">
            <span className="h-2 w-2 rounded-full bg-gold" aria-hidden /> {profile.tagline}
          </motion.p>
          <motion.h1 {...item(1)} className="mt-6 font-display text-5xl font-extrabold leading-[1.05] text-white sm:text-6xl lg:text-7xl">
            Hello, I’m <span className="text-gradient">{profile.name}</span>
          </motion.h1>
          <motion.p {...item(2)} className="mt-4 font-display text-xl font-semibold text-soft sm:text-2xl">
            {profile.title} <span className="text-gold">|</span> <span className="text-muted">{profile.course} Student</span>
          </motion.p>
          <motion.p {...item(3)} className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            {profile.intro || "Hello, I'm Vivekanandhan S., an aspiring software developer and Information Technology student passionate about building innovative software, exploring artificial intelligence, and developing real-world technology solutions."}
          </motion.p>

          <motion.div {...item(4)} className="mt-9 flex flex-wrap items-center gap-3.5">
            {resumeMeta.exists ? (
              <a href={apiUrl('/api/resume/download')} className="btn-glow inline-flex items-center gap-2 rounded-full bg-teal px-6 py-3 font-semibold text-white">
                <FileDown size={18} aria-hidden /> Download Resume
              </a>
            ) : (
              <a href="#resume" className="btn-glow inline-flex items-center gap-2 rounded-full bg-teal px-6 py-3 font-semibold text-white">
                <FileDown size={18} aria-hidden /> View Resume
              </a>
            )}
            <a href="#projects" className="inline-flex items-center gap-2 rounded-full border border-gold/60 px-6 py-3 font-semibold text-gold transition hover:bg-gold/10">
              <FolderGit2 size={18} aria-hidden /> View Projects
            </a>
            <a href="#contact" className="inline-flex items-center gap-2 rounded-full border border-teal/40 px-6 py-3 font-semibold text-soft transition hover:border-teal hover:bg-teal/10">
              <Mail size={18} aria-hidden /> Contact Me
            </a>
          </motion.div>

          <motion.div {...item(5)} className="mt-8 flex items-center gap-3">
            <a href={profile.githubUrl} target="_blank" rel="noreferrer" aria-label="GitHub profile" className="grid h-11 w-11 place-items-center rounded-full border border-teal/30 text-soft transition hover:border-gold hover:text-gold"><Github size={20} /></a>
            <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" aria-label="LinkedIn profile" className="grid h-11 w-11 place-items-center rounded-full border border-teal/30 text-soft transition hover:border-gold hover:text-gold"><Linkedin size={20} /></a>
            <span className="ml-2 hidden items-center gap-2 text-sm text-muted sm:flex"><MapPin />{profile.location}</span>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: reduce ? 1 : 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: reduce ? 0.01 : 0.9, delay: reduce ? 0 : 0.35, ease }}
          className="relative mx-auto w-full max-w-sm"
        >
          <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-teal/40 via-transparent to-gold/40 blur-xl" aria-hidden />
          <div className="glass relative overflow-hidden rounded-[2rem] p-3">
            {profile.photoUrl && !photoError ? (
              <img src={apiUrl(profile.photoUrl)} alt={`Portrait of ${profile.name}`} className="aspect-[4/5] w-full rounded-[1.6rem] object-cover" loading="eager" onError={() => setPhotoError(true)} />
            ) : (
              <div className="flex aspect-[4/5] w-full flex-col items-center justify-center gap-3 rounded-[1.6rem] bg-gradient-to-br from-card to-base text-center">
                <span className="grid h-24 w-24 place-items-center rounded-full border border-teal/40 bg-teal/10 text-teal"><User size={44} aria-hidden /></span>
                <p className="font-display text-lg font-bold text-soft">{profile.name}</p>
                <p className="max-w-[220px] text-sm text-muted">Profile photo placeholder — upload one from the admin dashboard (Profile).</p>
              </div>
            )}
          </div>
          <div className="glass absolute -bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap rounded-full px-5 py-2.5 text-sm">
            <span className="h-2 w-2 rounded-full bg-teal" aria-hidden />
            <span className="text-soft">{profile.college}</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function MapPin() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#FFBD65" strokeWidth="2" aria-hidden><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
  );
}
