import { GraduationCap, Target, Sparkles, Compass } from 'lucide-react';
import SectionHeading from './SectionHeading';
import Reveal from './Reveal';
import { usePortfolio } from '../context/PortfolioContext';

export default function About() {
  const { profile } = usePortfolio();
  const facts = [
    { icon: GraduationCap, title: 'Education', text: `I'm studying ${profile.course} at ${profile.college}, ${profile.location.split(',').slice(-2).join(',').trim()}.` },
    { icon: Target, title: 'Career Goal', text: profile.goals || 'To grow into a full-stack software developer building secure, useful products across web, AI and IoT.' },
    { icon: Sparkles, title: 'Personal Strengths', text: (profile.strengths || []).length ? profile.strengths.join(' · ') : 'Problem solving · Quick learner · Hands-on prototyping' },
    { icon: Compass, title: 'Technology Interests', text: (profile.interests || []).length ? profile.interests.join(' · ') : 'AI · IoT · Cybersecurity · Cloud Computing · Full-Stack Development' },
  ];

  return (
    <section id="about" className="relative scroll-mt-24 py-24">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <SectionHeading eyebrow="About Me" title="A developer in the" accent="making" description="An Information Technology student who learns by building — from embedded hardware to AI assistants and secure web apps." />
        <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr]">
          <Reveal>
            <div className="glass h-full rounded-3xl p-8">
              <p className="text-base leading-relaxed text-soft/90">
                {profile.about || `I am an Information Technology student at ${profile.college}, ${profile.location}, with a strong interest in software development, artificial intelligence, IoT and cybersecurity. I enjoy learning by building — from hardware prototypes that react to the physical world, to voice-driven AI assistants and secure web applications.`}
              </p>
              <p className="mt-4 text-base leading-relaxed text-muted">
                My work so far spans AI/cybersecurity web development, an IoT environmental-monitoring prototype, and a voice-controlled personal AI assistant. I am now focused on full-stack development with React, Node.js and MongoDB — the same stack this portfolio runs on.
              </p>
              <dl className="mt-7 grid grid-cols-2 gap-4 text-sm">
                <div><dt className="text-muted">Name</dt><dd className="mt-1 font-semibold text-soft">{profile.name}</dd></div>
                <div><dt className="text-muted">Location</dt><dd className="mt-1 font-semibold text-soft">{profile.location}</dd></div>
                <div><dt className="text-muted">College</dt><dd className="mt-1 font-semibold text-soft">{profile.college}</dd></div>
                <div><dt className="text-muted">Course</dt><dd className="mt-1 font-semibold text-soft">{profile.course}</dd></div>
              </dl>
            </div>
          </Reveal>

          <div className="grid gap-5 sm:grid-cols-2">
            {facts.map((f, i) => (
              <Reveal key={f.title} delay={i * 0.08}>
                <article className="glass card-hover h-full rounded-3xl p-6">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-teal/15 text-teal"><f.icon size={22} aria-hidden /></span>
                  <h3 className="mt-4 font-display text-lg font-semibold text-white">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{f.text}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>

        {/* Journey timeline (no invented dates -- only real milestones) */}
        <Reveal className="mt-12">
          <div className="glass rounded-3xl p-8">
            <h3 className="font-display text-xl font-bold text-white">My journey so far</h3>
            <ol className="mt-6 grid gap-8 md:grid-cols-3">
              {[
                { t: 'Started building with hardware & IoT', d: 'I built an ESP8266-based environmental monitoring prototype with soil-moisture, rain and motion sensing.' },
                { t: 'Explored AI & Python', d: 'I built JARVIS, a voice-driven personal assistant powered by a locally hosted language model (Ollama + Qwen2.5).' },
                { t: 'Full-stack web development', d: "I'm developing SHOPSHIELD AI X and modern React/Node applications — including this portfolio." },
              ].map((s, i) => (
                <li key={s.t} className="relative border-l-2 border-teal/30 pl-5 md:border-l-0 md:border-t-2 md:pl-0 md:pt-5">
                  <span className="absolute -left-[9px] top-0 h-4 w-4 rounded-full border-2 border-gold bg-base md:-top-[9px] md:left-0" aria-hidden />
                  <p className="font-mono text-xs text-gold">0{i + 1}</p>
                  <h4 className="mt-1 font-semibold text-soft">{s.t}</h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{s.d}</p>
                </li>
              ))}
            </ol>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
