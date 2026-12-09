import { useCallback, useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, FolderGit2, Award, Code2, User, FileText, Mail, LogOut,
  Plus, Pencil, Trash2, CheckCircle2, AlertCircle, X, Upload, Eye,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePortfolio } from '../context/PortfolioContext';
import CertificateAdminDashboard from '../components/admin/CertificateAdminDashboard';
import ConfirmDialog from '../components/admin/ConfirmDialog';
import { apiGet, apiSend, apiUpload, apiUrl, fmtDate } from '../services/api';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'certificates', label: 'Certificates', icon: Award },
  { id: 'skills', label: 'Skills', icon: Code2 },
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'resume', label: 'Resume', icon: FileText },
  { id: 'messages', label: 'Messages', icon: Mail },
];

export default function AdminDashboard() {
  const { admin, loading, logout } = useAuth();
  const { refresh } = usePortfolio();
  const navigate = useNavigate();
  const [tab, setTab] = useState('overview');
  const [toast, setToast] = useState(null);

  const notify = useCallback((text, kind = 'success') => {
    setToast({ text, kind });
    window.clearTimeout(notify._t);
    notify._t = window.setTimeout(() => setToast(null), 4200);
  }, []);

  useEffect(() => { document.title = 'Admin Dashboard — Vivekanandhan S.'; }, []);

  if (loading) return <main className="grid min-h-[80svh] place-items-center pt-24 text-muted">Checking session…</main>;
  if (!admin) return <Navigate to="/admin/login" replace />;

  const doLogout = async () => { await logout(); navigate('/admin/login', { replace: true }); };
  const changed = () => refresh();

  return (
    <main className="mx-auto max-w-7xl px-5 pb-24 pt-32 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-teal">Protected · {admin.email}</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-white sm:text-4xl">Admin Dashboard</h1>
        </div>
        <button type="button" onClick={doLogout} className="inline-flex items-center gap-2 rounded-full border border-teal/35 px-5 py-2.5 text-sm font-semibold text-soft transition hover:border-gold hover:text-gold">
          <LogOut size={16} aria-hidden /> Sign out
        </button>
      </div>

      <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Admin sections">
        {TABS.map(t => (
          <button
            key={t.id} type="button" role="tab" aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition ${tab === t.id ? 'bg-teal text-white' : 'border border-teal/30 text-soft hover:border-gold hover:text-gold'}`}
          >
            <t.icon size={16} aria-hidden /> {t.label}
          </button>
        ))}
      </div>

      <section className="mt-8">
        {tab === 'overview' && <Overview notify={notify} go={setTab} />}
        {tab === 'projects' && <ProjectsAdmin notify={notify} onChanged={changed} />}
        {tab === 'certificates' && <CertificateAdminDashboard notify={notify} onChanged={changed} />}
        {tab === 'skills' && <SkillsAdmin notify={notify} onChanged={changed} />}
        {tab === 'profile' && <ProfileAdmin notify={notify} onChanged={changed} />}
        {tab === 'resume' && <ResumeAdmin notify={notify} onChanged={changed} />}
        {tab === 'messages' && <MessagesAdmin notify={notify} />}
      </section>

      {toast && (
        <div role="status" className={`fixed bottom-6 left-1/2 z-[120] flex w-[min(92vw,480px)] -translate-x-1/2 items-center gap-2.5 rounded-2xl border px-5 py-3.5 shadow-2xl backdrop-blur ${toast.kind === 'success' ? 'border-teal/50 bg-[#0b2b2e]/95 text-teal-bright' : 'border-gold/60 bg-[#2b1f0b]/95 text-gold'}`}>
          {toast.kind === 'success' ? <CheckCircle2 size={18} aria-hidden /> : <AlertCircle size={18} aria-hidden />}
          <span className="flex-1 text-sm font-medium">{toast.text}</span>
          <button type="button" aria-label="Dismiss" onClick={() => setToast(null)} className="opacity-70 hover:opacity-100"><X size={16} /></button>
        </div>
      )}
    </main>
  );
}

/* ---------------- Overview ---------------- */
function Overview({ notify, go }) {
  const [stats, setStats] = useState(null);
  useEffect(() => { apiGet('/api/admin/stats').then(setStats).catch(e => notify(e.message, 'error')); }, [notify]);
  const cards = stats ? [
    { label: 'Projects', value: stats.projects, tab: 'projects', icon: FolderGit2 },
    { label: 'Certificates (published)', value: `${stats.publishedCerts}/${stats.certificates}`, tab: 'certificates', icon: Award },
    { label: 'Skills', value: stats.skills, tab: 'skills', icon: Code2 },
    { label: 'Messages (unread)', value: `${stats.unreadMessages}/${stats.messages}`, tab: 'messages', icon: Mail },
  ] : [];
  return (
    <div>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(c => (
          <button key={c.label} type="button" onClick={() => go(c.tab)} className="glass card-hover rounded-3xl p-6 text-left">
            <c.icon size={22} className="text-teal" aria-hidden />
            <p className="mt-3 font-display text-3xl font-extrabold text-white">{c.value}</p>
            <p className="mt-1 text-sm text-muted">{c.label}</p>
          </button>
        ))}
        {!stats && <p className="text-muted">Loading statistics…</p>}
      </div>
      <div className="glass mt-6 rounded-3xl p-6 text-sm leading-relaxed text-muted">
        <p className="font-semibold text-soft">How publishing works</p>
        <p className="mt-2">Content starts as a draft unless marked <em>Published</em>. The public site only ever shows published projects and certificates. Certificates appear instantly in the public catalog once published — no redeploy needed.</p>
      </div>
    </div>
  );
}

/* ---------------- Projects ---------------- */
const PROJECT_STATUSES = ['Completed', 'In Development', 'Prototype', 'Ongoing'];
const emptyProject = { title: '', category: 'Other', description: '', longDescription: '', features: '', technologies: '', status: 'In Development', githubUrl: '', liveUrl: '', isPublished: true, isFeatured: false, order: 0 };

function ProjectsAdmin({ notify, onChanged }) {
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null); // null | 'new' | project
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try { setItems(await apiGet('/api/admin/projects')); } catch (e) { notify(e.message, 'error'); }
  }, [notify]);
  useEffect(() => { load(); }, [load]);

  const save = async (fd, isEdit) => {
    setBusy(true);
    try {
      if (isEdit) await putUpload(`/api/admin/projects/${editing._id}`, fd);
      else await apiUpload('/api/admin/projects', fd);
      notify(isEdit ? 'Project updated.' : 'Project created.', 'success');
      setEditing(null); await load(); onChanged();
    } catch (e) { notify(e.message || 'Save failed', 'error'); }
    finally { setBusy(false); }
  };

  const doDelete = async () => {
    setBusy(true);
    try {
      await apiSend(`/api/admin/projects/${confirmDelete._id}`, { method: 'DELETE' });
      notify('Project deleted.', 'success'); setConfirmDelete(null); await load(); onChanged();
    } catch (e) { notify(e.message, 'error'); setConfirmDelete(null); }
    finally { setBusy(false); }
  };

  if (editing) {
    const current = editing === 'new' ? emptyProject : {
      ...editing,
      features: (editing.features || []).join(', '),
      technologies: (editing.technologies || []).join(', '),
    };
    return (
      <div>
        <h3 className="mb-4 font-display text-xl font-bold text-white">{editing === 'new' ? 'Add project' : 'Edit project'}</h3>
        <ProjectForm current={current} onSubmit={save} onCancel={() => setEditing(null)} busy={busy} isEdit={editing !== 'new'} />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <h3 className="font-display text-xl font-bold text-white">Projects ({items.length})</h3>
        <button type="button" onClick={() => setEditing('new')} className="btn-glow inline-flex items-center gap-2 rounded-full bg-teal px-5 py-2.5 text-sm font-semibold text-white"><Plus size={16} aria-hidden /> Add project</button>
      </div>
      <ul className="space-y-3">
        {items.map(p => (
          <li key={p._id} className="glass flex flex-wrap items-center gap-3 rounded-2xl px-4 py-3.5">
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-soft">{p.title}</p>
              <p className="text-xs text-muted">{p.category} · {p.status} · {(p.technologies || []).join(', ')}</p>
            </div>
            <span className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${p.isPublished ? 'border-teal/50 bg-teal/15 text-teal-bright' : 'border-gold/50 bg-gold/15 text-gold'}`}>{p.isPublished ? 'Published' : 'Draft'}</span>
            <button type="button" onClick={() => setEditing(p)} aria-label={`Edit ${p.title}`} className="grid h-9 w-9 place-items-center rounded-full border border-teal/30 hover:text-gold"><Pencil size={16} /></button>
            <button type="button" onClick={() => setConfirmDelete(p)} aria-label={`Delete ${p.title}`} className="grid h-9 w-9 place-items-center rounded-full border border-red-400/40 text-red-300 hover:bg-red-500/15"><Trash2 size={16} /></button>
          </li>
        ))}
      </ul>
      {confirmDelete && <ConfirmDialog title="Delete this project?" message={`“${confirmDelete.title}” will be permanently removed.`} confirmLabel="Delete project" busy={busy} onConfirm={doDelete} onCancel={() => setConfirmDelete(null)} />}
    </div>
  );
}

function ProjectForm({ current, onSubmit, onCancel, busy, isEdit }) {
  const [v, setV] = useState(current);
  const [image, setImage] = useState(null);
  const set = k => e => setV(s => ({ ...s, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const submit = e => {
    e.preventDefault();
    const fd = new FormData();
    for (const [k, val] of Object.entries(v)) fd.append(k, typeof val === 'boolean' ? String(val) : (val ?? ''));
    if (image) fd.append('image', image);
    onSubmit(fd, isEdit);
  };
  return (
    <form onSubmit={submit} className="glass rounded-3xl p-6 sm:p-7">
      <div className="grid gap-5 sm:grid-cols-2">
        <div><label className="lbl" htmlFor="pj-title">Title *</label><input id="pj-title" className="field" required value={v.title} onChange={set('title')} /></div>
        <div><label className="lbl" htmlFor="pj-cat">Category</label><input id="pj-cat" className="field" value={v.category} onChange={set('category')} /></div>
        <div><label className="lbl" htmlFor="pj-status">Status</label>
          <select id="pj-status" className="field" value={v.status} onChange={set('status')}>{PROJECT_STATUSES.map(s => <option key={s}>{s}</option>)}</select></div>
        <div><label className="lbl" htmlFor="pj-order">Order (lower first)</label><input id="pj-order" type="number" className="field" value={v.order} onChange={set('order')} /></div>
        <div className="sm:col-span-2"><label className="lbl" htmlFor="pj-desc">Short description</label><textarea id="pj-desc" className="field min-h-[80px]" value={v.description} onChange={set('description')} /></div>
        <div className="sm:col-span-2"><label className="lbl" htmlFor="pj-long">Long description (paragraphs separated by blank lines)</label><textarea id="pj-long" className="field min-h-[120px]" value={v.longDescription} onChange={set('longDescription')} /></div>
        <div className="sm:col-span-2"><label className="lbl" htmlFor="pj-feat">Features (comma separated)</label><input id="pj-feat" className="field" value={v.features} onChange={set('features')} placeholder="Feature one, Feature two" /></div>
        <div className="sm:col-span-2"><label className="lbl" htmlFor="pj-tech">Technologies (comma separated)</label><input id="pj-tech" className="field" value={v.technologies} onChange={set('technologies')} /></div>
        <div><label className="lbl" htmlFor="pj-gh">GitHub URL (optional)</label><input id="pj-gh" type="url" className="field" value={v.githubUrl || ''} onChange={set('githubUrl')} placeholder="https://github.com/…" /></div>
        <div><label className="lbl" htmlFor="pj-live">Live demo URL (optional)</label><input id="pj-live" type="url" className="field" value={v.liveUrl || ''} onChange={set('liveUrl')} placeholder="https://…" /></div>
        <div className="sm:col-span-2"><label className="lbl" htmlFor="pj-img">Cover image (PNG/JPG/WebP)</label>
          <input id="pj-img" type="file" accept=".png,.jpg,.jpeg,.webp" className="field" onChange={e => setImage(e.target.files?.[0] || null)} />
          <p className="mt-1 text-xs text-muted">{image ? `Selected: ${image.name}` : 'Optional — a styled placeholder is shown when empty.'}</p></div>
      </div>
      <div className="mt-5 flex flex-wrap gap-x-7 gap-y-2 text-sm text-soft">
        <label className="inline-flex items-center gap-2"><input type="checkbox" checked={!!v.isPublished} onChange={set('isPublished')} className="h-4 w-4 accent-teal" /> Published</label>
        <label className="inline-flex items-center gap-2"><input type="checkbox" checked={!!v.isFeatured} onChange={set('isFeatured')} className="h-4 w-4 accent-teal" /> Featured</label>
      </div>
      <div className="mt-6 flex gap-2.5">
        <button type="submit" disabled={busy} className="btn-glow rounded-full bg-teal px-6 py-2.5 font-semibold text-white disabled:opacity-60">{busy ? 'Saving…' : isEdit ? 'Save changes' : 'Add project'}</button>
        <button type="button" onClick={onCancel} disabled={busy} className="rounded-full border border-teal/35 px-5 py-2.5 font-semibold text-soft transition hover:border-teal disabled:opacity-50">Cancel</button>
      </div>
    </form>
  );
}

/* ---------------- Skills ---------------- */
function SkillsAdmin({ notify, onChanged }) {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ category: '', name: '', icon: '', note: '', order: 0 });
  const [editingId, setEditingId] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => { try { setItems(await apiGet('/api/admin/skills')); } catch (e) { notify(e.message, 'error'); } }, [notify]);
  useEffect(() => { load(); }, [load]);

  const submit = async e => {
    e.preventDefault(); setBusy(true);
    try {
      if (editingId) await apiSend(`/api/admin/skills/${editingId}`, { method: 'PUT', body: form });
      else await apiSend('/api/admin/skills', { method: 'POST', body: form });
      notify(editingId ? 'Skill updated.' : 'Skill added.', 'success');
      setForm({ category: '', name: '', icon: '', note: '', order: 0 }); setEditingId(null);
      await load(); onChanged();
    } catch (err) { notify(err.message, 'error'); }
    finally { setBusy(false); }
  };

  const doDelete = async () => {
    setBusy(true);
    try { await apiSend(`/api/admin/skills/${confirmDelete._id}`, { method: 'DELETE' }); notify('Skill deleted.', 'success'); setConfirmDelete(null); await load(); onChanged(); }
    catch (e) { notify(e.message, 'error'); setConfirmDelete(null); }
    finally { setBusy(false); }
  };

  const groups = items.reduce((m, s) => ({ ...m, [s.category]: [...(m[s.category] || []), s] }), {});

  return (
    <div>
      <form onSubmit={submit} className="glass rounded-3xl p-6">
        <h3 className="font-display text-lg font-bold text-white">{editingId ? 'Edit skill' : 'Add skill'}</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div><label className="lbl" htmlFor="sk-cat">Category *</label><input id="sk-cat" className="field" required value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} placeholder="Programming" /></div>
          <div><label className="lbl" htmlFor="sk-name">Skill name *</label><input id="sk-name" className="field" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
          <div><label className="lbl" htmlFor="sk-icon">Icon key</label><input id="sk-icon" className="field" value={form.icon} onChange={e => setForm({ ...form, icon: e.target.value })} placeholder="react, python…" /></div>
          <div><label className="lbl" htmlFor="sk-note">Note (optional)</label><input id="sk-note" className="field" value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} placeholder="No percentages needed" /></div>
          <div><label className="lbl" htmlFor="sk-order">Order</label><input id="sk-order" type="number" className="field" value={form.order} onChange={e => setForm({ ...form, order: e.target.value })} /></div>
        </div>
        <div className="mt-4 flex gap-2.5">
          <button type="submit" disabled={busy} className="btn-glow rounded-full bg-teal px-6 py-2.5 font-semibold text-white disabled:opacity-60">{editingId ? 'Save skill' : 'Add skill'}</button>
          {editingId && <button type="button" onClick={() => { setEditingId(null); setForm({ category: '', name: '', icon: '', note: '', order: 0 }); }} className="rounded-full border border-teal/35 px-5 py-2.5 font-semibold text-soft">Cancel</button>}
        </div>
      </form>

      <div className="mt-6 space-y-5">
        {Object.entries(groups).map(([cat, list]) => (
          <div key={cat}>
            <h4 className="mb-2 font-display font-semibold text-soft">{cat}</h4>
            <ul className="space-y-2">
              {list.map(s => (
                <li key={s._id} className="glass flex items-center gap-3 rounded-2xl px-4 py-2.5">
                  <span className="flex-1 text-sm text-soft/90">{s.name}{s.note && <span className="text-muted"> · {s.note}</span>}{s.icon && <span className="ml-2 font-mono text-xs text-muted">[{s.icon}]</span>}</span>
                  <button type="button" aria-label={`Edit ${s.name}`} onClick={() => { setEditingId(s._id); setForm({ category: s.category, name: s.name, icon: s.icon || '', note: s.note || '', order: s.order || 0 }); }} className="grid h-8 w-8 place-items-center rounded-full border border-teal/30 hover:text-gold"><Pencil size={14} /></button>
                  <button type="button" aria-label={`Delete ${s.name}`} onClick={() => setConfirmDelete(s)} className="grid h-8 w-8 place-items-center rounded-full border border-red-400/40 text-red-300 hover:bg-red-500/15"><Trash2 size={14} /></button>
                </li>
              ))}
            </ul>
          </div>
        ))}
        {items.length === 0 && <p className="text-muted">No skills yet — add your first above.</p>}
      </div>

      {confirmDelete && <ConfirmDialog title="Delete this skill?" message={`“${confirmDelete.name}” will be removed from ${confirmDelete.category}.`} confirmLabel="Delete skill" busy={busy} onConfirm={doDelete} onCancel={() => setConfirmDelete(null)} />}
    </div>
  );
}

/* ---------------- Profile ---------------- */
function ProfileAdmin({ notify, onChanged }) {
  const [profile, setProfile] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { apiGet('/api/profile').then(setProfile).catch(e => notify(e.message, 'error')); }, [notify]);
  if (!profile) return <p className="text-muted">Loading profile…</p>;

  const set = k => e => setProfile(p => ({ ...p, [k]: e.target.value }));
  const csv = k => e => setProfile(p => ({ ...p, [k]: e.target.value.split(',').map(s => s.trim()).filter(Boolean) }));

  const submit = async e => {
    e.preventDefault(); setBusy(true);
    try {
      const fd = new FormData();
      for (const [k, v] of Object.entries(profile)) {
        if (['_id', '__v', 'createdAt', 'updatedAt', 'photoUrl'].includes(k)) continue;
        fd.append(k, Array.isArray(v) ? JSON.stringify(v) : (v ?? ''));
      }
      if (photo) fd.append('photo', photo);
      await putUpload('/api/admin/profile', fd);
      notify('Profile updated. The public site now shows the new details.', 'success');
      onChanged();
    } catch (err) { notify(err.message || 'Save failed', 'error'); }
    finally { setBusy(false); }
  };

  const F = (id, label, k, extra = {}) => (
    <div><label className="lbl" htmlFor={id}>{label}</label>
      <input id={id} className="field" value={profile[k] || ''} onChange={set(k)} {...extra} /></div>
  );

  return (
    <form onSubmit={submit} className="glass max-w-4xl rounded-3xl p-6 sm:p-7">
      <div className="grid gap-5 sm:grid-cols-2">
        {F('pf-name', 'Full name', 'name')}
        {F('pf-title', 'Professional title', 'title')}
        {F('pf-tag', 'Tagline', 'tagline')}
        {F('pf-college', 'College', 'college')}
        {F('pf-course', 'Course', 'course')}
        {F('pf-loc', 'Location', 'location')}
        {F('pf-email', 'Email', 'email', { type: 'email' })}
        {F('pf-phone', 'Phone', 'phone')}
        {F('pf-gh', 'GitHub URL', 'githubUrl', { type: 'url' })}
        {F('pf-li', 'LinkedIn URL', 'linkedinUrl', { type: 'url' })}
        {F('pf-year', 'Academic year (optional)', 'academicYear')}
        {F('pf-grad', 'Graduation year (optional)', 'graduationYear')}
        {F('pf-marks', 'Marks / CGPA (optional)', 'marks')}
        <div>
          <label className="lbl" htmlFor="pf-photo">Profile photo (PNG/JPG/WebP)</label>
          <input id="pf-photo" type="file" accept=".png,.jpg,.jpeg,.webp" className="field" onChange={e => setPhoto(e.target.files?.[0] || null)} />
          <p className="mt-1 text-xs text-muted">{photo ? `Selected: ${photo.name}` : profile.photoUrl ? 'A photo is set — upload to replace it.' : 'No photo yet — the hero shows a placeholder.'}</p>
        </div>
        <div className="sm:col-span-2"><label className="lbl" htmlFor="pf-intro">Hero introduction</label><textarea id="pf-intro" className="field min-h-[90px]" value={profile.intro || ''} onChange={set('intro')} /></div>
        <div className="sm:col-span-2"><label className="lbl" htmlFor="pf-about">About me</label><textarea id="pf-about" className="field min-h-[110px]" value={profile.about || ''} onChange={set('about')} /></div>
        <div className="sm:col-span-2"><label className="lbl" htmlFor="pf-goals">Career goals</label><textarea id="pf-goals" className="field min-h-[80px]" value={profile.goals || ''} onChange={set('goals')} /></div>
        <div><label className="lbl" htmlFor="pf-str">Strengths (comma separated)</label><input id="pf-str" className="field" defaultValue={(profile.strengths || []).join(', ')} onChange={csv('strengths')} /></div>
        <div><label className="lbl" htmlFor="pf-int">Interests (comma separated)</label><input id="pf-int" className="field" defaultValue={(profile.interests || []).join(', ')} onChange={csv('interests')} /></div>
      </div>
      <button type="submit" disabled={busy} className="btn-glow mt-6 rounded-full bg-teal px-7 py-3 font-semibold text-white disabled:opacity-60">{busy ? 'Saving…' : 'Save profile'}</button>
    </form>
  );
}

/* ---------------- Resume ---------------- */
function ResumeAdmin({ notify, onChanged }) {
  const [meta, setMeta] = useState(null);
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(null);

  const load = useCallback(async () => { try { setMeta(await apiGet('/api/resume')); } catch { setMeta({ exists: false }); } }, []);
  useEffect(() => { load(); }, [load]);

  const submit = async e => {
    e.preventDefault();
    if (!file) return notify('Choose a PDF file first.', 'error');
    setBusy(true); setProgress(0);
    try {
      const fd = new FormData(); fd.append('file', file);
      await apiUpload('/api/admin/resume', fd, setProgress);
      notify('Resume uploaded. It is now live on the public site.', 'success');
      setFile(null); await load(); onChanged();
    } catch (err) { notify(err.message || 'Upload failed', 'error'); }
    finally { setBusy(false); setProgress(null); }
  };

  return (
    <div className="glass max-w-2xl rounded-3xl p-6 sm:p-7">
      <h3 className="font-display text-lg font-bold text-white">Resume (PDF)</h3>
      <p className="mt-2 text-sm text-muted">
        {meta === null ? 'Loading…' : meta.exists
          ? <>Current: <span className="text-soft">{meta.filename}</span> · updated {fmtDate(meta.updatedAt)}. Uploading a new PDF replaces it everywhere (hero button, nav, resume section).</>
          : 'No resume uploaded yet — the site shows a friendly “check back soon” message.'}
      </p>
      {meta?.exists && (
        <a href={apiUrl('/api/resume/download')} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-gold hover:underline"><Eye size={15} aria-hidden /> Preview current resume</a>
      )}
      <form onSubmit={submit} className="mt-5">
        <label className="lbl" htmlFor="rs-file">New resume PDF (max 5 MB)</label>
        <input id="rs-file" type="file" accept=".pdf" className="field" onChange={e => setFile(e.target.files?.[0] || null)} />
        {progress !== null && (
          <div className="mt-4" role="status">
            <div className="h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full bg-gradient-to-r from-teal to-gold transition-all" style={{ width: `${progress}%` }} /></div>
            <p className="mt-1.5 text-xs text-muted">Uploading… {progress}%</p>
          </div>
        )}
        <button type="submit" disabled={busy} className="btn-glow mt-5 inline-flex items-center gap-2 rounded-full bg-teal px-6 py-2.5 font-semibold text-white disabled:opacity-60">
          <Upload size={16} aria-hidden /> {busy ? 'Uploading…' : meta?.exists ? 'Replace resume' : 'Upload resume'}
        </button>
      </form>
    </div>
  );
}

/* ---------------- Messages ---------------- */
function MessagesAdmin({ notify }) {
  const [items, setItems] = useState([]);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => { try { setItems(await apiGet('/api/admin/messages')); } catch (e) { notify(e.message, 'error'); } }, [notify]);
  useEffect(() => { load(); }, [load]);

  const toggleRead = async m => {
    try { await apiSend(`/api/admin/messages/${m._id}`, { method: 'PATCH', body: { isRead: !m.isRead } }); await load(); }
    catch (e) { notify(e.message, 'error'); }
  };
  const doDelete = async () => {
    setBusy(true);
    try { await apiSend(`/api/admin/messages/${confirmDelete._id}`, { method: 'DELETE' }); notify('Message deleted.', 'success'); setConfirmDelete(null); await load(); }
    catch (e) { notify(e.message, 'error'); setConfirmDelete(null); }
    finally { setBusy(false); }
  };

  return (
    <div>
      <h3 className="mb-4 font-display text-xl font-bold text-white">Contact messages ({items.length})</h3>
      {items.length === 0 ? <p className="text-muted">No messages yet. Submissions from the contact form will appear here.</p> : (
        <ul className="space-y-3">
          {items.map(m => (
            <li key={m._id} className={`glass rounded-2xl px-5 py-4 ${m.isRead ? 'opacity-75' : 'border-gold/40'}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-soft">{m.name} <span className="font-normal text-muted">&lt;{m.email}&gt;</span></p>
                  <p className="text-xs text-muted">{m.subject || '(no subject)'} · {fmtDate(m.createdAt)}{!m.isRead && <span className="ml-2 rounded-full bg-gold/20 px-2 py-0.5 font-semibold text-gold">New</span>}</p>
                </div>
                <div className="flex gap-1.5">
                  <button type="button" onClick={() => toggleRead(m)} className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${m.isRead ? 'border-teal/30 text-muted' : 'border-teal text-teal-bright'}`}>{m.isRead ? 'Mark unread' : 'Mark read'}</button>
                  <a href={`mailto:${m.email}`} className="rounded-full border border-teal/30 px-3 py-1.5 text-xs font-semibold text-soft hover:text-gold">Reply</a>
                  <button type="button" onClick={() => setConfirmDelete(m)} aria-label="Delete message" className="grid h-8 w-8 place-items-center rounded-full border border-red-400/40 text-red-300 hover:bg-red-500/15"><Trash2 size={14} /></button>
                </div>
              </div>
              <p className="mt-2.5 whitespace-pre-wrap text-sm leading-relaxed text-soft/85">{m.message}</p>
            </li>
          ))}
        </ul>
      )}
      {confirmDelete && <ConfirmDialog title="Delete this message?" message={`The message from ${confirmDelete.name} will be permanently deleted.`} confirmLabel="Delete message" busy={busy} onConfirm={doDelete} onCancel={() => setConfirmDelete(null)} />}
    </div>
  );
}

/* PUT multipart helper */
function putUpload(path, formData, onProgress) {
  const base = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', `${base}${path}`);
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
