import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Github, ExternalLink, ArrowRight, Hammer } from 'lucide-react';
import { apiUrl } from '../services/api';

export const STATUS_STYLES = {
  Completed: 'border-teal/50 bg-teal/15 text-teal-bright',
  'In Development': 'border-gold/50 bg-gold/15 text-gold',
  Prototype: 'border-teal/50 bg-teal/15 text-teal-bright',
  Ongoing: 'border-gold/50 bg-gold/15 text-gold',
};

export default function ProjectCard({ project }) {
  const [imgError, setImgError] = useState(false);
  const detail = `/projects/${project.slug || project._id}`;
  return (
    <article className="glass card-hover group flex h-full flex-col overflow-hidden rounded-3xl">
      <div className="relative h-44 overflow-hidden bg-gradient-to-br from-teal/25 via-card to-gold/15">
        {project.imageUrl && !imgError ? (
          <img src={apiUrl(project.imageUrl)} alt={`${project.title} preview`} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" loading="lazy" onError={() => setImgError(true)} />
        ) : (
          <div className="grid h-full place-items-center text-center">
            <div>
              <p className="font-display text-2xl font-extrabold text-white/85">{project.title.split(' ').slice(0, 2).join(' ')}</p>
              <p className="mt-1 text-xs uppercase tracking-[0.25em] text-gold/80">{project.category}</p>
            </div>
          </div>
        )}
        <span className={`absolute right-4 top-4 rounded-full border px-3 py-1 text-[11px] font-semibold backdrop-blur ${STATUS_STYLES[project.status] || STATUS_STYLES.Ongoing}`}>
          {project.status}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal">{project.category}</p>
        <h3 className="mt-2 font-display text-xl font-bold leading-snug text-white">
          <Link to={detail} className="transition hover:text-gold">{project.title}</Link>
        </h3>
        <p className="mt-2.5 line-clamp-3 flex-1 text-sm leading-relaxed text-muted">{project.description}</p>

        <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Technologies">
          {(project.technologies || []).slice(0, 6).map(t => (
            <li key={t} className="rounded-md bg-teal/10 px-2 py-1 font-mono text-[11px] text-teal-bright">{t}</li>
          ))}
          {(project.technologies || []).length > 6 && (
            <li className="rounded-md bg-white/5 px-2 py-1 font-mono text-[11px] text-muted">+{project.technologies.length - 6} more</li>
          )}
        </ul>

        <div className="mt-6 flex items-center gap-2 border-t border-teal/10 pt-5">
          <Link to={detail} className="inline-flex items-center gap-1.5 rounded-full bg-teal px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-bright">
            View Details <ArrowRight size={15} aria-hidden />
          </Link>
          {project.githubUrl && (
            <a href={project.githubUrl} target="_blank" rel="noreferrer" aria-label={`${project.title} on GitHub`} className="grid h-9 w-9 place-items-center rounded-full border border-teal/30 text-soft transition hover:border-gold hover:text-gold"><Github size={16} /></a>
          )}
          {project.liveUrl && (
            <a href={project.liveUrl} target="_blank" rel="noreferrer" aria-label={`${project.title} live demo`} className="grid h-9 w-9 place-items-center rounded-full border border-teal/30 text-soft transition hover:border-gold hover:text-gold"><ExternalLink size={16} /></a>
          )}
          {!project.githubUrl && !project.liveUrl && (
            <span className="inline-flex items-center gap-1.5 text-xs text-muted"><Hammer size={13} aria-hidden /> Links added when public</span>
          )}
        </div>
      </div>
    </article>
  );
}
