import { useMemo } from 'react';
import {
  Code2, Globe, Server, Database, Cloud, Lightbulb, Braces, FileCode2, Palette,
  Atom, Wind, Hexagon, GitBranch, Github, TerminalSquare, Coffee, MonitorSmartphone,
  Cpu, BrainCircuit, ShieldCheck, Wifi, Layers, Sparkles,
} from 'lucide-react';
import SectionHeading from './SectionHeading';
import Reveal from './Reveal';
import { usePortfolio } from '../context/PortfolioContext';

const ICONS = {
  java: Coffee, python: FileCode2, javascript: Braces, js: Braces,
  html5: Globe, html: Globe, css3: Palette, css: Palette,
  react: Atom, tailwind: Wind, tailwindcss: Wind,
  node: Hexagon, nodejs: Hexagon, express: Server,
  mysql: Database, mongodb: Database,
  aws: Cloud, git: GitBranch, github: Github,
  vscode: TerminalSquare, eclipse: MonitorSmartphone, arduino: Cpu,
  ai: BrainCircuit, iot: Wifi, cybersecurity: ShieldCheck,
  cloud: Cloud, fullstack: Layers,
};

const CATEGORY_ICONS = {
  programming: Code2, frontend: Globe, backend: Server, database: Database,
  cloud: Cloud, tools: Cloud, interests: Lightbulb,
};

const iconFor = skill => {
  const key = (skill.icon || skill.name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  return ICONS[key] || Sparkles;
};

export default function Skills() {
  const { skills, loading } = usePortfolio();

  const groups = useMemo(() => {
    const map = new Map();
    for (const s of skills) {
      if (!map.has(s.category)) map.set(s.category, []);
      map.get(s.category).push(s);
    }
    return [...map.entries()];
  }, [skills]);

  return (
    <section id="skills" className="relative scroll-mt-24 bg-[#050d10]/60 py-24">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <SectionHeading eyebrow="My Skills" title="Technologies I" accent="work with" description="Skills are managed live from the database — no percentages, just the tools I actually use and explore. (Edit them in the admin dashboard.)" />

        {loading && groups.length === 0 ? (
          <p className="text-center text-muted">Loading skills…</p>
        ) : groups.length === 0 ? (
          <p className="text-center text-muted">Skill information will appear here once added.</p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {groups.map(([category, items], gi) => {
              const CatIcon = CATEGORY_ICONS[category.toLowerCase().replace(/[^a-z]/g, '').split(' ')[0]] || Code2;
              return (
                <Reveal key={category} delay={(gi % 3) * 0.08}>
                  <article className="glass card-hover h-full rounded-3xl p-6">
                    <header className="flex items-center gap-3">
                      <span className="grid h-11 w-11 place-items-center rounded-xl bg-gold/15 text-gold"><CatIcon size={20} aria-hidden /></span>
                      <h3 className="font-display text-lg font-semibold text-white">{category}</h3>
                    </header>
                    <ul className="mt-5 flex flex-wrap gap-2.5">
                      {items.map(s => {
                        const Icon = iconFor(s);
                        return (
                          <li key={s._id || s.name} title={s.note || s.name}
                            className="inline-flex items-center gap-2 rounded-full border border-teal/25 bg-teal/10 px-3.5 py-1.5 text-sm font-medium text-soft transition hover:border-gold/60 hover:text-gold">
                            <Icon size={15} className="text-teal" aria-hidden /> {s.name}
                            {s.note && <span className="text-xs font-normal text-muted">· {s.note}</span>}
                          </li>
                        );
                      })}
                    </ul>
                  </article>
                </Reveal>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
