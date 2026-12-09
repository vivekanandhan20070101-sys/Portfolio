import SectionHeading from './SectionHeading';
import Reveal from './Reveal';
import ProjectCard from './ProjectCard';
import { usePortfolio } from '../context/PortfolioContext';

export default function Projects() {
  const { projects, loading } = usePortfolio();
  return (
    <section id="projects" className="relative scroll-mt-24 py-24">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <SectionHeading eyebrow="Portfolio" title="Featured" accent="Projects" description="Real projects I'm building and learning from — AI security, IoT hardware and a voice-controlled assistant." />
        {loading && projects.length === 0 ? (
          <p className="text-center text-muted">Loading projects…</p>
        ) : projects.length === 0 ? (
          <p className="text-center text-muted">Projects will appear here once published from the admin dashboard.</p>
        ) : (
          <div className="grid gap-7 md:grid-cols-2 xl:grid-cols-3">
            {projects.map((p, i) => (
              <Reveal key={p._id} delay={(i % 3) * 0.08}><ProjectCard project={p} /></Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
