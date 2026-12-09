import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Award, ArrowRight } from 'lucide-react';
import CertificateCard from './CertificateCard';
import CertificateSearch from './CertificateSearch';
import CertificateFilters from './CertificateFilters';
import { apiGet, API_OFFLINE } from '../../services/api';

/**
 * Fully database-driven certificate catalog: search, dynamic filters
 * (only values present in the DB), sorting, pagination and empty states.
 * Props: `embedded` -- compact home-page preview with a link to /certificates.
 */
export default function CertificateGallery({ embedded = false }) {
  const [filters, setFilters] = useState({ search: '', category: '', issuer: '', year: '', status: '', sort: 'newest', page: 1 });
  const [result, setResult] = useState({ data: [], total: 0, pages: 1 });
  const [options, setOptions] = useState({ categories: [], issuers: [], years: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.allSettled([apiGet('/api/certificates/categories'), apiGet('/api/certificates/issuers'), apiGet('/api/certificates/years')])
      .then(([c, i, y]) => setOptions({
        categories: c.status === 'fulfilled' ? c.value : [],
        issuers: i.status === 'fulfilled' ? i.value : [],
        years: y.status === 'fulfilled' ? y.value : [],
      }));
  }, []);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(filters)) if (v !== '' && v !== undefined) params.set(k, String(v));
    params.set('limit', embedded ? '6' : '12');
    try {
      const data = await apiGet(`/api/certificates?${params}`);
      setResult(data);
    } catch (e) {
      setError(API_OFFLINE
        ? 'Live certificate data needs the backend API, which is not connected to this static preview yet. The rest of the portfolio works — deploy the server and set API_URL to enable the live catalog.'
        : 'Certificates could not be loaded right now. Please try again shortly.');
    } finally { setLoading(false); }
  }, [filters, embedded]);

  useEffect(() => { load(); }, [load]);

  const pageBtn = (label, disabled, onClick, icon) => (
    <button type="button" disabled={disabled} onClick={onClick} aria-label={label}
      className="inline-flex items-center gap-1.5 rounded-full border border-teal/30 px-4 py-2 text-sm font-medium text-soft transition enabled:hover:border-gold enabled:hover:text-gold disabled:opacity-40">
      {icon} {label}
    </button>
  );

  return (
    <div>
      <CertificateSearch value={filters.search} onChange={v => setFilters(f => ({ ...f, search: v, page: 1 }))} />
      <div className="mt-5">
        <CertificateFilters filters={filters} onChange={setFilters} {...options} total={result.total} />
      </div>

      {error && <p role="alert" className="mt-8 rounded-2xl border border-gold/40 bg-gold/10 px-5 py-4 text-center text-gold">{error}</p>}

      {!error && loading && <p className="mt-10 text-center text-muted">Loading certificates…</p>}

      {!error && !loading && result.data.length === 0 && (
        <div className="glass mt-8 rounded-3xl px-6 py-14 text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-teal/10 text-teal"><Award size={30} aria-hidden /></span>
          <h3 className="mt-4 font-display text-xl font-bold text-white">No certificates found</h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">
            {result.total === 0 && !filters.search && !filters.category && !filters.issuer && !filters.year && !filters.status
              ? 'Certificates will appear here as they are earned and published.'
              : 'No certificates match your current search and filters. Try clearing them to see everything.'}
          </p>
        </div>
      )}

      {!error && result.data.length > 0 && (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {result.data.map(c => <CertificateCard key={c._id} cert={c} />)}
        </div>
      )}

      {!embedded && result.pages > 1 && (
        <nav className="mt-10 flex items-center justify-center gap-3" aria-label="Certificate pages">
          {pageBtn('Previous', filters.page <= 1, () => setFilters(f => ({ ...f, page: f.page - 1 })), <ChevronLeft size={16} aria-hidden />)}
          <span className="text-sm text-muted">Page {filters.page} of {result.pages}</span>
          {pageBtn('Next', filters.page >= result.pages, () => setFilters(f => ({ ...f, page: f.page + 1 })), <ChevronRight size={16} aria-hidden />)}
        </nav>
      )}

      {embedded && result.total > 0 && (
        <div className="mt-10 text-center">
          <Link to="/certificates" className="btn-glow inline-flex items-center gap-2 rounded-full bg-teal px-6 py-3 font-semibold text-white">
            Browse all certificates <ArrowRight size={17} aria-hidden />
          </Link>
        </div>
      )}
    </div>
  );
}
