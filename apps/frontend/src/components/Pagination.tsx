interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

type PageItem = number | 'gap-start' | 'gap-end';

// 1 … 4 5 6 … 12: always show first, last and the pages around the current one
const buildPages = (page: number, total: number): PageItem[] => {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);

  const pages: PageItem[] = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(total - 1, page + 1);

  if (start > 2) pages.push('gap-start');
  for (let current = start; current <= end; current++) pages.push(current);
  if (end < total - 1) pages.push('gap-end');

  pages.push(total);
  return pages;
};

const base =
  'inline-flex h-10 min-w-10 items-center justify-center gap-2 rounded-md border px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

export default function Pagination({ page, totalPages, onChange }: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-2">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
        className={`${base} border-rule hover:bg-ink hover:text-paper disabled:pointer-events-none disabled:opacity-40`}
      >
        <span aria-hidden="true">←</span>
        <span className="hidden sm:inline">Previous</span>
      </button>

      {/* Phones: short label instead of a row of numbers */}
      <p className="min-w-24 text-center text-sm text-muted sm:hidden" aria-live="polite">
        Page {page} of {totalPages}
      </p>

      {/* Tablets and up: numbered pages */}
      <ul className="hidden items-center gap-1 sm:flex">
        {buildPages(page, totalPages).map((item) =>
          typeof item === 'number' ? (
            <li key={item}>
              <button
                type="button"
                onClick={() => onChange(item)}
                aria-label={`Page ${item}`}
                aria-current={item === page ? 'page' : undefined}
                className={`${base} ${
                  item === page
                    ? 'border-accent bg-accent text-white'
                    : 'border-rule hover:bg-ink hover:text-paper'
                }`}
              >
                {item}
              </button>
            </li>
          ) : (
            <li key={item} aria-hidden="true" className="px-1 text-muted">
              …
            </li>
          ),
        )}
      </ul>

      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        aria-label="Next page"
        className={`${base} border-rule hover:bg-ink hover:text-paper disabled:pointer-events-none disabled:opacity-40`}
      >
        <span className="hidden sm:inline">Next</span>
        <span aria-hidden="true">→</span>
      </button>
    </nav>
  );
}