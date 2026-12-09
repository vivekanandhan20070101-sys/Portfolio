import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Github, ExternalLink, Hammer, Info } from 'lucide-react';
import Reveal from '../components/Reveal';
import { STATUS_STYLES } from '../components/ProjectCard';
import { apiGet, apiUrl, API_OFFLINE } from '../services/api';

export default function ProjectDetails() {
  const { key } = useParams();
  const [project, setProject] = useState(null);
  const [error, setError] = useState('');
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    apiGet(`/api/projects/${key}`)
      .then(p => { setProject(p); document.title = `${p.title} — Vivekanandhan S.`; })
      .catch(() => setError(API_OFFLINE ? 'Live project data needs the backend API, which is not connected to this static preview yet.' : 'This project could not be found.'));
  }, [key]);

  if (error) return (
    <main className="mx-auto max-w-3xl px-5 pb-24 pt-36 text-center">
      <h1 className="font-display text-3xl font-bold text-white">{error}</h1>
      <Link to="/#projects" className="mt-6 inline-flex items-center gap-2 rounded-full bg-teal px-6 py-3 font-semibold text-white"><ArrowLeft size={17} aria-hidden /> Back to projects</Link>
    </main>
  );
  if (!project) return <main className="px-5 pb-24 pt-40 text-center text-muted">Loading project…</main>;

  const isIotNote = /landslide/i.test(project.title) || /educational prototype/i.test(project.longDescription || '');

  return (
    <main className="mx-auto max-w-5xl px-5 pb-24 pt-32 lg:px-8">
      <Link to="/#projects" className="inline-flex items-center gap-2 text-sm font-medium text-teal-bright hover:text-gold"><ArrowLeft size={16} aria-hidden /> All projects</Link>

      <Reveal className="mt-6">
        <div className="relative overflow-hidden rounded-3xl border border-teal/20 bg-gradient-to-br from-teal/25 via-card to-gold/15">
          {project.imageUrl && !imgError
            ? <img src={apiUrl(project.imageUrl)} alt={`${project.title} preview`} className="max-h-[420px] w-full object-cover" onError={() => setImgError(true)} />
            : (
              <div className="flex h-56 flex-col items-center justify-center px-6 text-center">
                <p className="font-display text-3xl font-extrabold text-white/90 sm:text-4xl">{project.title}</p>
                <p className="mt-2 text-xs uppercase tracking-[0.3em] text-gold/80">{project.category}</p>
              </div>
            )}
          <span className={`absolute right-4 top-4 rounded-full border px-3 py-1 text-xs font-semibold backdrop-blur ${STATUS_STYLES[project.status] || STATUS_STYLES.Ongoing}`}>{project.status}</span>
        </div>
      </Reveal>

      <Reveal className="mt-8">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-teal">{project.category}</p>
        <h1 className="mt-2 font-display text-4xl font-extrabold text-white sm:text-5xl">{project.title}</h1>
        <p className="mt-4 max-w-3xl text-lg leading-relaxed text-muted">{project.description}</p>

        <div className="mt-6 flex flex-wrap gap-3">
          {project.githubUrl && (
            <a href={project.githubUrl} target="_blank" rel="noreferrer" className="btn-glow inline-flex items-center gap-2 rounded-full bg-teal px-6 py-3 font-semibold text-white"><Github size={18} aria-hidden /> View on GitHub</a>
          )}
          {project.liveUrl && (
            <a href={project.liveUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-gold/60 px-6 py-3 font-semibold text-gold transition hover:bg-gold/10"><ExternalLink size={17} aria-hidden /> Live Demo</a>
          )}
          {!project.githubUrl && !project.liveUrl && (
            <span className="inline-flex items-center gap-2 rounded-full border border-teal/25 px-4 py-2 text-sm text-muted"><Hammer size={15} aria-hidden /> Repository/demo links will be published when public.</span>
          )}
        </div>

        {isIotNote && (
          <p className="mt-6 flex items-start gap-2.5 rounded-2xl border border-gold/40 bg-gold/10 px-5 py-4 text-sm leading-relaxed text-gold">
            <Info size={17} className="mt-0.5 shrink-0" aria-hidden />
            <span><strong>Educational prototype notice:</strong> this hardware project demonstrates environmental monitoring and local warning concepts for learning purposes. It is <strong>not</strong> a certified landslide prediction system and should not be relied upon for safety decisions.</span>
          </p>
        )}

        {(project.longDescription || '').split(/\n{2,}/).filter(Boolean).map((para, i) => (
          <p key={i} className="mt-5 max-w-3xl leading-relaxed text-soft/85">{para}</p>
        ))}

        {(project.features || []).length > 0 && (
          <div className="mt-10">
            <h2 className="font-display text-2xl font-bold text-white">Key features</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {project.features.map(f => (
                <li key={f} className="glass flex items-start gap-2.5 rounded-2xl px-4 py-3 text-sm text-soft/90">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-gold" aria-hidden />{f}
                </li>
              ))}
            </ul>
          </div>
        )}

        {(project.technologies || []).length > 0 && (
          <div className="mt-10">
            <h2 className="font-display text-2xl font-bold text-white">Technology</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {project.technologies.map(t => (
                <li key={t} className="rounded-full border border-teal/30 bg-teal/10 px-3.5 py-1.5 font-mono text-xs text-teal-bright">{t}</li>
              ))}
            </ul>
          </div>
        )}
      </Reveal>
    </main>
  );
}
