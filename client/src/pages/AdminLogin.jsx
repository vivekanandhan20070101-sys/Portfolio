import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Lock, Mail, Loader2, AlertCircle, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AdminLogin() {
  const { admin, loading, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { document.title = 'Admin Login — Vivekanandhan S.'; }, []);
  if (!loading && admin) return <Navigate to="/admin" replace />;

  const submit = async e => {
    e.preventDefault();
    setError(''); setBusy(true);
    try {
      await login(email.trim(), password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally { setBusy(false); }
  };

  return (
    <main className="grid min-h-[100svh] place-items-center px-5 pb-16 pt-32">
      <div className="glass w-full max-w-md rounded-3xl p-8">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-teal/40 bg-teal/10 text-teal"><ShieldCheck size={26} aria-hidden /></span>
        <h1 className="mt-5 text-center font-display text-2xl font-bold text-white">Admin Dashboard</h1>
        <p className="mt-1.5 text-center text-sm text-muted">Sign in to manage projects, certificates, skills and messages.</p>

        <form onSubmit={submit} className="mt-7 space-y-4">
          <div>
            <label className="lbl" htmlFor="ad-email">Admin email</label>
            <div className="relative">
              <Mail size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" aria-hidden />
              <input id="ad-email" type="email" required autoComplete="username" className="field !pl-10" value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@example.com" />
            </div>
          </div>
          <div>
            <label className="lbl" htmlFor="ad-pass">Password</label>
            <div className="relative">
              <Lock size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" aria-hidden />
              <input id="ad-pass" type="password" required autoComplete="current-password" className="field !pl-10" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••••" />
            </div>
          </div>
          {error && (
            <p role="alert" className="flex items-center gap-2 rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              <AlertCircle size={16} aria-hidden /> {error}
            </p>
          )}
          <button type="submit" disabled={busy || loading} className="btn-glow flex w-full items-center justify-center gap-2 rounded-full bg-teal py-3 font-semibold text-white disabled:opacity-60">
            {busy ? <Loader2 size={18} className="animate-spin" aria-hidden /> : <Lock size={16} aria-hidden />}
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <p className="mt-5 text-center text-xs leading-relaxed text-muted">
          Protected area. Sessions use secure httpOnly cookies; repeated failed attempts are rate-limited.
        </p>
      </div>
    </main>
  );
}
