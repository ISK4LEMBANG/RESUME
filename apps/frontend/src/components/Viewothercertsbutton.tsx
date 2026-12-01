interface ViewOtherCertsButtonProps {
  /** Where the certificates list lives. Matches the hash route used in App.tsx */
  href?: string;
  label?: string;
  /** How many certificates are not shown on the main page (shown as a small badge) */
  count?: number;
  /** Open the list in a new browser tab (default) or in the same tab */
  newTab?: boolean;
}

export default function ViewOtherCertsButton({
  href = '#/certificates',
  label = 'View other certificates',
  count,
  newTab = true,
}: ViewOtherCertsButtonProps) {
  return (
    <a
      href={href}
      target={newTab ? '_blank' : undefined}
      rel={newTab ? 'noreferrer' : undefined}
      className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-ink px-5 py-2.5 text-sm font-medium transition-colors hover:bg-ink hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:w-auto"
    >
      {label}
      {count ? (
        <span className="rounded-sm bg-ink/10 px-1.5 py-0.5 text-xs">{count}</span>
      ) : null}
      {newTab && (
        <svg
          viewBox="0 0 16 16"
          className="h-3.5 w-3.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 3H3v10h10v-3" />
          <path d="M9 3h4v4" />
          <path d="M13 3 7 9" />
        </svg>
      )}
    </a>
  );
}