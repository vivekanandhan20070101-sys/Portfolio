import { useEffect } from 'react';
import { Award } from 'lucide-react';
import CertificateGallery from '../components/certificates/CertificateGallery';

export default function CertificatesPage() {
  useEffect(() => { document.title = 'Certificates — Vivekanandhan S.'; }, []);
  return (
    <section className="relative pb-24 pt-36">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_at_top,rgba(2,160,160,0.14),transparent_70%)]" aria-hidden />
      <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-gold/40 bg-gold/10 text-gold"><Award size={26} aria-hidden /></span>
          <h1 className="mt-5 font-display text-4xl font-extrabold text-white sm:text-5xl">Certificate <span className="text-gradient">Catalog</span></h1>
          <p className="mt-4 leading-relaxed text-muted">
            Browse every published certificate, straight from the database. Search by title, issuer, category, year or credential ID — then preview the original PDF or image.
          </p>
        </div>
        <CertificateGallery />
      </div>
    </section>
  );
}
