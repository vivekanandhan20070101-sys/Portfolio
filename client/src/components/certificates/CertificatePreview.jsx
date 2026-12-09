import { useEffect, useRef, useState } from 'react';
import { X, ZoomIn, ZoomOut, Maximize, Download, ExternalLink, BadgeCheck } from 'lucide-react';
import { apiUrl, fmtDate, isPdfUrl } from '../../services/api';

/**
 * Professional certificate preview (modal). Supports PDF (embedded viewer)
 * and images (zoomable). Zoom + fullscreen controls included; download is
 * shown only when the certificate permits it.
 */
export default function CertificatePreview({ cert, onClose }) {
  const [zoom, setZoom] = useState(1);
  const [imgError, setImgError] = useState(false);
  const wrapRef = useRef(null);
  const pdf = isPdfUrl(cert.pdfUrl) || isPdfUrl(cert.imageUrl);
  const fileUrl = apiUrl(cert.pdfUrl || cert.imageUrl || '');

  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [onClose]);

  const fullscreen = () => {
    const el = wrapRef.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen?.();
    else el.requestFullscreen?.().catch(() => {});
  };

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={`Certificate preview: ${cert.title}`} onClick={onClose}>
      <div className="absolute inset-0 bg-black/85 backdrop-blur-sm" aria-hidden />
      <div
        ref={wrapRef}
        onClick={e => e.stopPropagation()}
        className="glass relative flex max-h-[92svh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl bg-base"
      >
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-teal/15 px-5 py-4">
          <div className="min-w-0">
            <h3 className="truncate font-display text-lg font-bold text-white">{cert.title}</h3>
            <p className="text-sm text-muted">{cert.issuer} · {fmtDate(cert.issueDate)}{cert.verificationStatus === 'Verified' && <span className="ml-2 inline-flex items-center gap-1 text-teal-bright"><BadgeCheck size={14} aria-hidden />Verified</span>}</p>
          </div>
          <div className="flex items-center gap-2">
            {!pdf && (
              <>
                <button type="button" className="grid h-9 w-9 place-items-center rounded-full border border-teal/30 hover:text-gold" aria-label="Zoom out" onClick={() => setZoom(z => Math.max(0.5, +(z - 0.25).toFixed(2)))}><ZoomOut size={17} /></button>
                <span className="w-12 text-center font-mono text-xs text-muted">{Math.round(zoom * 100)}%</span>
                <button type="button" className="grid h-9 w-9 place-items-center rounded-full border border-teal/30 hover:text-gold" aria-label="Zoom in" onClick={() => setZoom(z => Math.min(3, +(z + 0.25).toFixed(2)))}><ZoomIn size={17} /></button>
              </>
            )}
            <button type="button" className="grid h-9 w-9 place-items-center rounded-full border border-teal/30 hover:text-gold" aria-label="Toggle full screen" onClick={fullscreen}><Maximize size={17} /></button>
            {cert.allowDownload !== false && cert.imageUrl && (
              <a href={fileUrl} download className="grid h-9 w-9 place-items-center rounded-full border border-teal/30 hover:text-gold" aria-label="Download certificate file"><Download size={17} /></a>
            )}
            <button type="button" className="grid h-9 w-9 place-items-center rounded-full border border-teal/30 hover:text-gold" aria-label="Close preview" onClick={onClose}><X size={18} /></button>
          </div>
        </header>

        <div className="min-h-0 flex-1 overflow-auto bg-black/40 p-4">
          {pdf ? (
            <iframe title={`Certificate PDF: ${cert.title}`} src={fileUrl} className="h-[62svh] w-full rounded-xl bg-white" />
          ) : cert.imageUrl && !imgError ? (
            <div className="flex justify-center">
              <img src={fileUrl} alt={`Certificate: ${cert.title}`} className="max-w-full rounded-xl transition-transform duration-200" style={{ transform: `scale(${zoom})` }} onError={() => setImgError(true)} />
            </div>
          ) : (
            <p className="py-16 text-center text-muted">No preview file is attached to this certificate yet.</p>
          )}
        </div>

        <footer className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-teal/15 px-5 py-4 text-sm text-muted">
          {cert.credentialId && <span>Credential ID: <span className="font-mono text-soft">{cert.credentialId}</span></span>}
          <span>Category: <span className="text-soft">{cert.category}</span></span>
          <span>Status: <span className="text-soft">{cert.verificationStatus}</span></span>
          {cert.verificationUrl && (
            <a href={cert.verificationUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-medium text-gold hover:underline">
              Verify credential <ExternalLink size={14} aria-hidden />
            </a>
          )}
        </footer>
      </div>
    </div>
  );
}
