import { FileText, FileDown, Info } from 'lucide-react';
import SectionHeading from './SectionHeading';
import Reveal from './Reveal';
import { usePortfolio } from '../context/PortfolioContext';
import { apiUrl, fmtDate } from '../services/api';

export default function ResumeSection() {
  const { profile, resumeMeta } = usePortfolio();
  return (
    <section id="resume" className="scroll-mt-24 py-24">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <SectionHeading eyebrow="Resume" title="My" accent="Resume" description="A one-page summary of my profile, skills, education and projects." />
        <Reveal className="mx-auto max-w-3xl">
          <div className="glass rounded-3xl p-8 text-center sm:p-10">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl border border-teal/40 bg-teal/10 text-teal"><FileText size={30} aria-hidden /></span>
            <h3 className="mt-5 font-display text-2xl font-bold text-white">{profile.name} — Resume (PDF)</h3>
            {resumeMeta.exists ? (
              <>
                <p className="mt-2 text-sm text-muted">
                  {resumeMeta.filename} · updated {fmtDate(resumeMeta.updatedAt)}
                  {resumeMeta.size ? ` · ${(resumeMeta.size / 1024).toFixed(0)} KB` : ''}
                </p>
                <div className="mx-auto mt-6 max-w-2xl overflow-hidden rounded-2xl border border-teal/20">
                  <iframe title="Resume preview" src={`${apiUrl('/api/resume/download')}#toolbar=0`} className="h-[420px] w-full bg-white" />
                </div>
                <a href={apiUrl('/api/resume/download')} className="btn-glow mt-7 inline-flex items-center gap-2 rounded-full bg-teal px-7 py-3 font-semibold text-white">
                  <FileDown size={18} aria-hidden /> Download Resume
                </a>
              </>
            ) : (
              <>
                <p className="mx-auto mt-3 flex max-w-md items-start justify-center gap-2 text-sm leading-relaxed text-muted">
                  <Info size={16} className="mt-0.5 shrink-0 text-gold" aria-hidden />
                  No resume has been uploaded yet. Please check back soon — or reach me directly at{' '}
                  <a className="font-medium text-gold hover:underline" href={`mailto:${profile.email}`}>{profile.email}</a>.
                </p>
                <a href="#contact" className="btn-glow mt-6 inline-flex items-center gap-2 rounded-full bg-teal px-7 py-3 font-semibold text-white">
                  Contact Me Instead
                </a>
              </>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
