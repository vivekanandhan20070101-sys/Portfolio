import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Eye, Award } from 'lucide-react';
import AddCertificateForm from './AddCertificateForm';
import EditCertificateForm from './EditCertificateForm';
import ConfirmDialog from './ConfirmDialog';
import CertificatePreview from '../certificates/CertificatePreview';
import { apiGet, apiSend, apiUpload, fmtDate } from '../../services/api';

/** Protected certificate management: list, add, edit, delete, publish toggle, preview. */
export default function CertificateAdminDashboard({ notify, onChanged }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState(null); // null | 'add' | cert
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try { setItems(await apiGet('/api/admin/certificates')); }
    catch (e) { notify(e.message, 'error'); }
    finally { setLoading(false); }
  }, [notify]);

  useEffect(() => { load(); }, [load]);

  const save = async (fd, isEdit) => {
    setBusy(true); setProgress(0);
    try {
      if (isEdit) await apiUpload(`/api/admin/certificates/${mode._id}`, fd, setProgress).catch(() => { throw new Error('Update failed'); });
      else await apiUpload('/api/admin/certificates', fd, setProgress);
      notify(isEdit ? 'Certificate updated.' : 'Certificate added.', 'success');
      setMode(null); await load(); onChanged?.();
    } catch (e) {
      notify(e.message || 'Save failed', 'error');
    } finally { setBusy(false); setProgress(null); }
  };

  // apiUpload is POST-only; edits go through POST override helper below.
  const saveEdit = async fd => {
    setBusy(true); setProgress(0);
    try {
      await uploadPut(`/api/admin/certificates/${mode._id}`, fd, setProgress);
      notify('Certificate updated.', 'success');
      setMode(null); await load(); onChanged?.();
    } catch (e) { notify(e.message || 'Update failed', 'error'); }
    finally { setBusy(false); setProgress(null); }
  };

  const togglePublish = async cert => {
    try {
      const fd = toFormData(cert, { isPublished: !cert.isPublished });
      await uploadPut(`/api/admin/certificates/${cert._id}`, fd);
      notify(cert.isPublished ? 'Certificate unpublished.' : 'Certificate published.', 'success');
      await load(); onChanged?.();
    } catch (e) { notify(e.message, 'error'); }
  };

  const doDelete = async () => {
    setBusy(true);
    try {
      await apiSend(`/api/admin/certificates/${confirmDelete._id}`, { method: 'DELETE' });
      notify('Certificate deleted.', 'success');
      setConfirmDelete(null); await load(); onChanged?.();
    } catch (e) { notify(e.message, 'error'); setConfirmDelete(null); }
    finally { setBusy(false); }
  };

  if (mode === 'add') {
    return (
      <div>
        <h3 className="mb-4 font-display text-xl font-bold text-white">Add certificate</h3>
        <AddCertificateForm onSubmit={fd => save(fd, false)} onCancel={() => setMode(null)} busy={busy} progress={progress} />
      </div>
    );
  }
  if (mode && typeof mode === 'object') {
    return (
      <div>
        <h3 className="mb-4 font-display text-xl font-bold text-white">Edit certificate</h3>
        <EditCertificateForm current={mode} onSubmit={saveEdit} onCancel={() => setMode(null)} busy={busy} progress={progress} />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-5 flex items-center justify-between gap-3">
        <h3 className="font-display text-xl font-bold text-white">Certificates ({items.length})</h3>
        <button type="button" onClick={() => setMode('add')} className="btn-glow inline-flex items-center gap-2 rounded-full bg-teal px-5 py-2.5 text-sm font-semibold text-white">
          <Plus size={16} aria-hidden /> Add certificate
        </button>
      </div>

      {loading ? <p className="text-muted">Loading…</p>
        : items.length === 0 ? (
          <div className="glass rounded-3xl px-6 py-12 text-center">
            <Award size={32} className="mx-auto text-teal" aria-hidden />
            <p className="mt-3 text-muted">No certificates yet. Add your first one — it stays private until you publish it.</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {items.map(c => (
              <li key={c._id} className="glass flex flex-wrap items-center gap-3 rounded-2xl px-4 py-3.5">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-soft">{c.title}</p>
                  <p className="text-xs text-muted">{c.issuer} · {c.category} · {fmtDate(c.issueDate)} · {c.verificationStatus}</p>
                </div>
                <span className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${c.isPublished ? 'border-teal/50 bg-teal/15 text-teal-bright' : 'border-gold/50 bg-gold/15 text-gold'}`}>
                  {c.isPublished ? 'Published' : 'Draft'}
                </span>
                <div className="flex items-center gap-1.5">
                  <button type="button" onClick={() => setPreview(c)} aria-label={`Preview ${c.title}`} className="grid h-9 w-9 place-items-center rounded-full border border-teal/30 hover:text-gold"><Eye size={16} /></button>
                  <button type="button" onClick={() => setMode(c)} aria-label={`Edit ${c.title}`} className="grid h-9 w-9 place-items-center rounded-full border border-teal/30 hover:text-gold"><Pencil size={16} /></button>
                  <button type="button" onClick={() => togglePublish(c)} className="rounded-full border border-teal/30 px-3 py-1.5 text-xs font-semibold hover:text-gold">
                    {c.isPublished ? 'Unpublish' : 'Publish'}
                  </button>
                  <button type="button" onClick={() => setConfirmDelete(c)} aria-label={`Delete ${c.title}`} className="grid h-9 w-9 place-items-center rounded-full border border-red-400/40 text-red-300 hover:bg-red-500/15"><Trash2 size={16} /></button>
                </div>
              </li>
            ))}
          </ul>
        )}

      {preview && <CertificatePreview cert={preview} onClose={() => setPreview(null)} />}
      {confirmDelete && (
        <ConfirmDialog
          title="Delete this certificate?"
          message={`“${confirmDelete.title}” and its uploaded file will be permanently deleted. This cannot be undone.`}
          confirmLabel="Delete certificate"
          busy={busy}
          onConfirm={doDelete}
          onCancel={() => setConfirmDelete(null)}
        />
      )}
    </div>
  );
}

function toFormData(cert, overrides = {}) {
  const fd = new FormData();
  const vals = {
    title: cert.title, issuer: cert.issuer, category: cert.category,
    issueDate: cert.issueDate ? new Date(cert.issueDate).toISOString().slice(0, 10) : '',
    credentialId: cert.credentialId || '', description: cert.description || '',
    verificationUrl: cert.verificationUrl || '', verificationStatus: cert.verificationStatus,
    isPublished: String(cert.isPublished), allowDownload: String(cert.allowDownload !== false),
    ...overrides,
  };
  for (const [k, v] of Object.entries(vals)) fd.append(k, v);
  return fd;
}

/** PUT multipart upload with progress (apiUpload helper is POST-based). */
function uploadPut(path, formData, onProgress) {
  const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', `${API_BASE}${path}`);
    xhr.withCredentials = true;
    xhr.upload.onprogress = e => { if (e.lengthComputable && onProgress) onProgress(Math.round((e.loaded / e.total) * 100)); };
    xhr.onload = () => {
      try {
        const data = xhr.responseText ? JSON.parse(xhr.responseText) : null;
        if (xhr.status >= 200 && xhr.status < 300) resolve(data);
        else reject(new Error(data?.error || `Request failed (${xhr.status})`));
      } catch { reject(new Error('Request failed')); }
    };
    xhr.onerror = () => reject(new Error('Network error'));
    xhr.send(formData);
  });
}
