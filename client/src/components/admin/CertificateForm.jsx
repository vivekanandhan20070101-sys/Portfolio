import { useState } from 'react';
import { Eye, Loader2 } from 'lucide-react';
import CertificatePreview from '../certificates/CertificatePreview';
import { CERTIFICATE_CATEGORIES_FALLBACK } from '../../utils/categories';

const STATUSES = ['Verified', 'Pending', 'Unverified'];

const empty = {
  title: '', issuer: '', category: 'Other', issueDate: '', credentialId: '', description: '',
  verificationUrl: '', verificationStatus: 'Pending', isPublished: false, allowDownload: true,
};

/** Shared add/edit form. current = existing certificate (edit) or null (add). */
export default function CertificateForm({ current = null, categories = [], onSubmit, onCancel, busy = false, progress = null }) {
  const [values, setValues] = useState(current ? {
    ...empty,
    ...current,
    issueDate: current.issueDate ? new Date(current.issueDate).toISOString().slice(0, 10) : '',
  } : empty);
  const [file, setFile] = useState(null);
  const [thumbnail, setThumbnail] = useState(null);
  const [previewDraft, setPreviewDraft] = useState(null);

  const set = k => e => setValues(v => ({ ...v, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const cats = [...new Set([...(categories.length ? categories : CERTIFICATE_CATEGORIES_FALLBACK), values.category])];

  const submit = e => {
    e.preventDefault();
    const fd = new FormData();
    for (const [k, v] of Object.entries(values)) fd.append(k, typeof v === 'boolean' ? String(v) : (v || ''));
    if (file) fd.append('file', file);
    if (thumbnail) fd.append('thumbnail', thumbnail);
    onSubmit(fd);
  };

  const draftPreview = () => {
    const objUrl = file ? URL.createObjectURL(file) : (current?.pdfUrl || current?.imageUrl || '');
    setPreviewDraft({
      _id: current?._id || 'draft',
      title: values.title || 'Untitled certificate',
      issuer: values.issuer || '—',
      category: values.category,
      issueDate: values.issueDate || null,
      credentialId: values.credentialId,
      verificationUrl: values.verificationUrl,
      verificationStatus: values.verificationStatus,
      allowDownload: values.allowDownload,
      imageUrl: objUrl,
      pdfUrl: /\.pdf$/i.test(file?.name || '') ? objUrl : (current?.pdfUrl || ''),
    });
  };

  return (
    <form onSubmit={submit} className="glass rounded-3xl p-6 sm:p-7">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="lbl" htmlFor="cf-title">Certificate title *</label>
          <input id="cf-title" className="field" required value={values.title} onChange={set('title')} placeholder="e.g. Java Programming Certificate" />
        </div>
        <div>
          <label className="lbl" htmlFor="cf-issuer">Issuing organization *</label>
          <input id="cf-issuer" className="field" required value={values.issuer} onChange={set('issuer')} placeholder="e.g. Coursera / NPTEL / College" />
        </div>
        <div>
          <label className="lbl" htmlFor="cf-category">Category</label>
          <select id="cf-category" className="field" value={values.category} onChange={set('category')}>
            {cats.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="lbl" htmlFor="cf-date">Issue date</label>
          <input id="cf-date" className="field" type="date" value={values.issueDate} onChange={set('issueDate')} />
        </div>
        <div>
          <label className="lbl" htmlFor="cf-cred">Credential ID</label>
          <input id="cf-cred" className="field" value={values.credentialId} onChange={set('credentialId')} placeholder="Optional" />
        </div>
        <div>
          <label className="lbl" htmlFor="cf-vstatus">Verification status</label>
          <select id="cf-vstatus" className="field" value={values.verificationStatus} onChange={set('verificationStatus')}>
            {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="lbl" htmlFor="cf-vurl">Verification URL</label>
          <input id="cf-vurl" className="field" type="url" value={values.verificationUrl} onChange={set('verificationUrl')} placeholder="https://… (optional)" />
        </div>
        <div className="sm:col-span-2">
          <label className="lbl" htmlFor="cf-desc">Description</label>
          <textarea id="cf-desc" className="field min-h-[90px]" value={values.description} onChange={set('description')} placeholder="What this certificate covers…" />
        </div>
        <div>
          <label className="lbl" htmlFor="cf-file">Certificate file (PDF or image)</label>
          <input id="cf-file" className="field" type="file" accept=".pdf,.png,.jpg,.jpeg,.webp" onChange={e => setFile(e.target.files?.[0] || null)} />
          <p className="mt-1 text-xs text-muted">Max 10 MB. {current ? 'Leave empty to keep the current file.' : ''} {file ? `Selected: ${file.name}` : ''}</p>
        </div>
        <div>
          <label className="lbl" htmlFor="cf-thumb">Thumbnail image (optional)</label>
          <input id="cf-thumb" className="field" type="file" accept=".png,.jpg,.jpeg,.webp" onChange={e => setThumbnail(e.target.files?.[0] || null)} />
          <p className="mt-1 text-xs text-muted">Used on the public card. Defaults to the certificate image.</p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-x-7 gap-y-2 text-sm text-soft">
        <label className="inline-flex items-center gap-2"><input type="checkbox" checked={!!values.isPublished} onChange={set('isPublished')} className="h-4 w-4 accent-teal" /> Published (visible publicly)</label>
        <label className="inline-flex items-center gap-2"><input type="checkbox" checked={!!values.allowDownload} onChange={set('allowDownload')} className="h-4 w-4 accent-teal" /> Allow visitors to download</label>
      </div>

      {progress !== null && (
        <div className="mt-5" role="status">
          <div className="h-2 overflow-hidden rounded-full bg-white/10">
            <div className="h-full bg-gradient-to-r from-teal to-gold transition-all" style={{ width: `${progress}%` }} />
          </div>
          <p className="mt-1.5 text-xs text-muted">Uploading… {progress}%</p>
        </div>
      )}

      <div className="mt-6 flex flex-wrap gap-2.5">
        <button type="submit" disabled={busy} className="btn-glow inline-flex items-center gap-2 rounded-full bg-teal px-6 py-2.5 font-semibold text-white disabled:opacity-60">
          {busy && <Loader2 size={16} className="animate-spin" aria-hidden />}
          {current ? 'Save changes' : 'Add certificate'}
        </button>
        <button type="button" onClick={draftPreview} className="inline-flex items-center gap-2 rounded-full border border-gold/50 px-5 py-2.5 font-semibold text-gold transition hover:bg-gold/10">
          <Eye size={16} aria-hidden /> Preview before publishing
        </button>
        <button type="button" onClick={onCancel} disabled={busy} className="rounded-full border border-teal/35 px-5 py-2.5 font-semibold text-soft transition hover:border-teal disabled:opacity-50">Cancel</button>
      </div>

      {previewDraft && <CertificatePreview cert={previewDraft} onClose={() => setPreviewDraft(null)} />}
    </form>
  );
}
