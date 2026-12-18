export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <nav className="flex flex-wrap items-center justify-center gap-sm pt-lg" aria-label="Pagination">
      <button
        type="button"
        className="px-md py-sm rounded-md border border-outline bg-surface text-on-surface font-body text-label-lg hover:bg-surface-container transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
      >
        ← Previous
      </button>
      <div className="flex items-center gap-xs">
        {pages.map((pageNumber) => (
          <button
            key={pageNumber}
            type="button"
            className={`w-10 h-10 rounded-md font-body text-label-lg transition-colors ${
              pageNumber === page
                ? 'bg-primary text-on-primary'
                : 'bg-surface text-on-surface border border-outline hover:bg-surface-container'
            }`}
            onClick={() => onChange(pageNumber)}
            aria-current={pageNumber === page ? 'page' : undefined}
            aria-label={`Page ${pageNumber}`}
          >
            {pageNumber}
          </button>
        ))}
      </div>
      <button
        type="button"
        className="px-md py-sm rounded-md border border-outline bg-surface text-on-surface font-body text-label-lg hover:bg-surface-container transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        onClick={() => onChange(page + 1)}
        disabled={page === totalPages}
      >
        Next →
      </button>
    </nav>
  );
}
