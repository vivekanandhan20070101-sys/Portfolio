import { RotateCcw } from 'lucide-react';

const SORTS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'alphabetical', label: 'Alphabetical (A–Z)' },
];
const STATUSES = ['Verified', 'Pending', 'Unverified'];

/** Filter options are derived from the database via the public API. */
export default function CertificateFilters({ filters, onChange, categories = [], issuers = [], years = [], total }) {
  const set = (k, v) => onChange({ ...filters, [k]: v, page: 1 });
  const reset = () => onChange({ search: '', category: '', issuer: '', year: '', status: '', sort: 'newest', page: 1 });

  const select = (label, key, options, allLabel) => (
    <div>
      <label className="lbl" htmlFor={`flt-${key}`}>{label}</label>
      <select id={`flt-${key}`} className="field" value={filters[key]} onChange={e => set(key, e.target.value)}>
        <option value="">{allLabel}</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );

  return (
    <div className="glass rounded-3xl p-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {select('Category', 'category', categories, 'All categories')}
        {select('Issuer', 'issuer', issuers, 'All issuers')}
        {select('Year', 'year', years.map(String), 'All years')}
        {select('Verification', 'status', STATUSES, 'Any status')}
        <div>
          <label className="lbl" htmlFor="flt-sort">Sort by</label>
          <select id="flt-sort" className="field" value={filters.sort} onChange={e => set('sort', e.target.value)}>
            {SORTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted" role="status">{total} certificate{total === 1 ? '' : 's'} found</p>
        <button type="button" onClick={reset} className="inline-flex items-center gap-1.5 rounded-full border border-teal/30 px-3.5 py-1.5 text-sm text-soft transition hover:border-gold hover:text-gold">
          <RotateCcw size={14} aria-hidden /> Reset filters
        </button>
      </div>
    </div>
  );
}
