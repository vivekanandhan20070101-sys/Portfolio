import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, Clock3, Eye, FileText, Award } from 'lucide-react';
import { apiUrl, fmtDate, isPdfUrl } from '../../services/api';

export default function CertificateCard({ cert }) {
  const [imgError, setImgError] = useState(false);
  const thumb = cert.thumbnailUrl || (!cert.pdfUrl && !isPdfUrl(cert.imageUrl) ? cert.imageUrl : '');
  const verified = cert.verificationStatus === 'Verified';
  return (
    <article className="glass card-hover flex h-full flex-col overflow-hidden rounded-3xl">
      <div className="relative h-40 bg-gradient-to-br from-teal/25 via-card to-gold/15">
        {thumb && !imgError ? (
          <img src={apiUrl(thumb)} alt={`Certificate: ${cert.title}`} className="h-full w-full object-cover" loading="lazy" onError={() => setImgError(true)} />
        ) : (
          <div className="grid h-full place-items-center">
            <span className="grid h-16 w-16 place-items-center rounded-2xl border border-teal/40 bg-teal/10 text-teal">
              {isPdfUrl(cert.pdfUrl || cert.imageUrl) ? <FileText size={28} aria-hidden /> : <Award size={28} aria-hidden />}
            </span>
          </div>
        )}
        <span className={`absolute right-3 top-3 inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold backdrop-blur ${verified ? 'border-teal/60 bg-teal/20 text-teal-bright' : 'border-gold/50 bg-gold/15 text-gold'}`}>
          {verified ? <BadgeCheck size={12} aria-hidden /> : <Clock3 size={12} aria-hidden />}
          {cert.verificationStatus}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-teal">{cert.category}</p>
        <h3 className="mt-1.5 line-clamp-2 font-display text-lg font-bold leading-snug text-white">{cert.title}</h3>
        <p className="mt-1 text-sm text-muted">{cert.issuer}</p>
        <dl className="mt-3 space-y-1 text-xs text-muted">
          <div className="flex justify-between gap-3"><dt>Issued</dt><dd className="font-medium text-soft/85">{fmtDate(cert.issueDate)}</dd></div>
          {cert.credentialId && (
            <div className="flex justify-between gap-3"><dt>Credential ID</dt><dd className="truncate font-mono text-soft/85" title={cert.credentialId}>{cert.credentialId}</dd></div>
          )}
        </dl>
        <div className="mt-5">
          <Link to={`/certificates/${cert._id}`} className="inline-flex items-center gap-2 rounded-full bg-teal px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-bright">
            <Eye size={15} aria-hidden /> View Certificate
          </Link>
        </div>
      </div>
    </article>
  );
}
