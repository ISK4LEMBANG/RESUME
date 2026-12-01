import { useCallback, useEffect, useState } from 'react';
import Icon from '../components/icon';
import Pagination from '../components/Pagination';
import CertModal from './modal/CertModal';
import type { Cert } from './modal/CertModal';
import type { usePortfolio } from '../hooks/usePortfolio';

type Portfolio = NonNullable<ReturnType<typeof usePortfolio>['data']>;

// Page size follows the grid columns: 1 column (phone) / 2 (tablet) / 3 (desktop)
const BREAKPOINTS = [640, 1024]; // Tailwind "sm" and "lg"
const PAGE_SIZES = [4, 6, 9];

const getPageSize = (): number => {
  const matched = BREAKPOINTS.filter((px) => window.matchMedia(`(min-width: ${px}px)`).matches);
  return PAGE_SIZES[matched.length];
};

// Re-calculates when the window is resized or the device is rotated
function usePageSize(): number {
  const [pageSize, setPageSize] = useState(getPageSize);

  useEffect(() => {
    const queries = BREAKPOINTS.map((px) => window.matchMedia(`(min-width: ${px}px)`));
    const update = () => setPageSize(getPageSize());
    queries.forEach((query) => query.addEventListener('change', update));
    return () => queries.forEach((query) => query.removeEventListener('change', update));
  }, []);

  return pageSize;
}

export default function CertificatesPage({
  certifications,
}: {
  certifications: Portfolio['certifications'];
}) {
  const { items } = certifications;
  const pageSize = usePageSize();
  const [page, setPage] = useState(1);
  const [activeCert, setActiveCert] = useState<Cert | null>(null);
  const closeCert = useCallback(() => setActiveCert(null), []);

  // Pages are calculated from the data, so adding a certificate to the JSON is enough
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const currentPage = Math.min(page, totalPages); // stays valid after a resize
  const start = (currentPage - 1) * pageSize;
  const visible = items.slice(start, start + pageSize);

  const goToPage = (next: number) => {
    setPage(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-paper font-sans text-ink">
      <nav className="sticky top-0 z-10 border-b border-rule bg-paper/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <a
            href="#certifications"
            className="inline-flex items-center gap-2 text-sm font-medium hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span aria-hidden="true">←</span>Back to portfolio
          </a>
          <p className="flex items-center gap-2 font-display text-lg font-bold">
            <span className="text-accent"><Icon name={certifications.icon} /></span>
            {certifications.title}
          </p>
        </div>
      </nav>

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
        <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          All {certifications.title.toLowerCase()}
        </h1>
        <p className="mt-2 text-sm text-muted" aria-live="polite">
          {items.length === 0
            ? 'No certificates yet.'
            : `Showing ${start + 1}–${start + visible.length} of ${items.length}`}
        </p>

        <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((cert) => {
            const content = (
              <>
                <span className="mt-0.5 shrink-0 text-accent"><Icon name={cert.icon} /></span>
                <div className="min-w-0">
                  <p className="wrap-break-word font-semibold">{cert.name}</p>
                  <p className="text-sm text-muted">{cert.issuer}, {cert.year}</p>
                </div>
              </>
            );

            return (
              <li key={cert.name} className="rounded-md border border-rule bg-white/40">
                {cert.image ? (
                  <button
                    type="button"
                    onClick={() => setActiveCert(cert)}
                    aria-label={`View ${cert.name} certificate`}
                    className="flex h-full w-full items-start gap-3 p-4 text-left hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    {content}
                  </button>
                ) : (
                  <div className="flex h-full items-start gap-3 p-4">{content}</div>
                )}
              </li>
            );
          })}
        </ul>

        <Pagination page={currentPage} totalPages={totalPages} onChange={goToPage} />
      </main>

      {activeCert && <CertModal cert={activeCert} onClose={closeCert} />}
    </div>
  );
}