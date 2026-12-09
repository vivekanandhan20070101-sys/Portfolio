import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BadgeCheck, Clock3, ExternalLink, Download, Expand, Building2, CalendarDays, Hash, Tag } from 'lucide-react';
import Reveal from '../components/Reveal';
import CertificatePreview from '../components/certificates/CertificatePreview';
import { apiGet, apiUrl, fmtDate, API_OFFLINE } from '../services/api';

export default function CertificateDetails() {
  const { id } = useParams();
  const [cert, setCert] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [error, setError] = useState('');
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    apiGet(`/api/certificates/${id}`)
      .then(c => { setCert(c); document.title = `${c.title} — Certificate | Vivekanandhan S.`; })
      .catch(() => setError(API_OFFLINE ? 'Live certificate data needs the backend API, which is not connected to this static preview yet.' : 'This certificate could not be found. It may be unpublished.'));
  }, [id]);

  if (error) return (
    <main className="mx-auto max-w-3xl px-5 pb-24 pt-36 text-center">
      <h1 className="font-display text-3xl font-bold text-white">{error}</h1>
      <Link to="/certificates" className="mt-6 inline-flex items-center gap-2 rounded-full bg-teal px-6 py-3 font-semibold text-white"><ArrowLeft size={17} aria-hidden /> Back to catalog</Link>
    </main>
  );
  if (!cert) return <main className="px-5 pb-24 pt-40 text-center text-muted">Loading certificate…</main>;

  const verified = cert.verificationStatus === 'Verified';
  const facts = [
    { icon: Building2, label: 'Issuing Organization', value: cert.issuer },
    { icon: Tag, label: 'Category', value: cert.category },
    { icon: CalendarDays, label: 'Issue Date', value: fmtDate(cert.issueDate) },
    { icon: Hash, label: 'Credential ID', value: cert.credentialId || '—' },
  ];

  return (
    <main className="mx-auto max-w-5xl px-5 pb-24 pt-32 lg:px-8">
      <Link to="/certificates" className="inline-flex items-center gap-2 text-sm font-medium text-teal-bright hover:text-gold"><ArrowLeft size={16} aria-hidden /> All certificates</Link>

      <Reveal className="mt-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-teal">{cert.category}</p>
            <h1 className="mt-2 font-display text-3xl font-extrabold leading-tight text-white sm:text-4xl">{cert.title}</h1>
            <p className={`mt-3 inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium ${verified ? 'border-teal/50 bg-teal/15 text-teal-bright' : 'border-gold/50 bg-gold/15 text-gold'}`}>
              {verified ? <BadgeCheck size={15} aria-hidden /> : <Clock3 size={15} aria-hidden />} {cert.verificationStatus}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button type="button" onClick={() => setShowPreview(true)} className="btn-glow inline-flex items-center gap-2 rounded-full bg-teal px-5 py-2.5 font-semibold text-white">
              <Expand size={16} aria-hidden /> View Certificate
            </button>
            {cert.allowDownload !== false && cert.imageUrl && (
              <a href={apiUrl(cert.pdfUrl || cert.imageUrl)} download className="inline-flex items-center gap-2 rounded-full border border-gold/60 px-5 py-2.5 font-semibold text-gold transition hover:bg-gold/10">
                <Download size={16} aria-hidden /> Download
              </a>
            )}
            {cert.verificationUrl && (
              <a href={cert.verificationUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-teal/40 px-5 py-2.5 font-semibold text-soft transition hover:border-teal hover:bg-teal/10">
                Verify <ExternalLink size={15} aria-hidden />
              </a>
            )}
          </div>
        </div>

        <button type="button" onClick={() => setShowPreview(true)} className="mt-8 block w-full overflow-hidden rounded-3xl border border-teal/20 text-left" aria-label="Open certificate preview">
          {(!cert.pdfUrl && cert.imageUrl && !imgError) ? (
            <img src={apiUrl(cert.thumbnailUrl || cert.imageUrl)} alt={`Certificate: ${cert.title}`} className="max-h-[480px] w-full bg-black/30 object-contain" onError={() => setImgError(true)} />
          ) : (
            <span className="grid h-64 place-items-center bg-gradient-to-br from-teal/20 via-card to-gold/15">
              <span className="text-center">
                <span className="block font-display text-xl font-bold text-white">PDF Certificate</span>
                <span className="mt-1 block text-sm text-gold">Click to open the full preview</span>
              </span>
            </span>
          )}
        </button>

        <dl className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {facts.map(f => (
            <div key={f.label} className="glass rounded-2xl px-4 py-4">
              <dt className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-muted"><f.icon size={13} className="text-teal" aria-hidden />{f.label}</dt>
              <dd className="mt-1.5 break-words font-semibold text-soft">{f.value}</dd>
            </div>
          ))}
        </dl>

        {cert.description && (
          <div className="glass mt-6 rounded-3xl p-6">
            <h2 className="font-display text-lg font-bold text-white">About this certificate</h2>
            <p className="mt-2 leading-relaxed text-muted">{cert.description}</p>
          </div>
        )}
      </Reveal>

      {showPreview && <CertificatePreview cert={cert} onClose={() => setShowPreview(false)} />}
    </main>
  );
}
