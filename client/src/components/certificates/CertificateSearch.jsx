import { Search, X } from 'lucide-react';

export default function CertificateSearch({ value, onChange }) {
  return (
    <div className="relative">
      <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" aria-hidden />
      <input
        type="search"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder="Search by title, issuer, category, year or credential ID…"
        aria-label="Search certificates"
        className="field !rounded-full !py-3 !pl-11 !pr-11"
      />
      {value && (
        <button type="button" onClick={() => onChange('')} aria-label="Clear search"
          className="absolute right-3 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-muted transition hover:text-gold">
          <X size={16} />
        </button>
      )}
    </div>
  );
}
