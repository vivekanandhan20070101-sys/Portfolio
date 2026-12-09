import { AlertTriangle } from 'lucide-react';

export default function ConfirmDialog({ title, message, confirmLabel = 'Delete', onConfirm, onCancel, busy = false }) {
  return (
    <div className="fixed inset-0 z-[95] flex items-center justify-center p-4" role="alertdialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onCancel} aria-hidden />
      <div className="glass relative w-full max-w-md rounded-3xl p-7">
        <span className="grid h-12 w-12 place-items-center rounded-full border border-gold/50 bg-gold/15 text-gold"><AlertTriangle size={22} aria-hidden /></span>
        <h3 className="mt-4 font-display text-xl font-bold text-white">{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">{message}</p>
        <div className="mt-6 flex justify-end gap-2.5">
          <button type="button" onClick={onCancel} disabled={busy} className="rounded-full border border-teal/35 px-5 py-2.5 text-sm font-semibold text-soft transition hover:border-teal disabled:opacity-50">Cancel</button>
          <button type="button" onClick={onConfirm} disabled={busy} className="rounded-full bg-red-500/90 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-500 disabled:opacity-50">
            {busy ? 'Working…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
