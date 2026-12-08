import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";

/** Page numbers to show: always the first, last and neighbours of the current page. */
function pageList(current: number, total: number): (number | "gap")[] {
  const keep = new Set([1, total, current - 1, current, current + 1]);
  const out: (number | "gap")[] = [];
  for (let p = 1; p <= total; p++) {
    if (keep.has(p)) out.push(p);
    else if (out[out.length - 1] !== "gap") out.push("gap");
  }
  return out;
}

export function Pagination({
  page,
  totalPages,
  hrefFor,
  label,
}: {
  page: number;
  totalPages: number;
  hrefFor: (page: number) => string;
  label: string;
}) {
  if (totalPages <= 1) return null;
  const linkBase =
    "inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 px-3 text-sm font-semibold transition-colors";
  return (
    <nav aria-label={`${label} pages`} className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-stone-300 pt-6">
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} rel="prev" className={`${linkBase} text-dbc-green-800 hover:text-dbc-green-950`}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Previous
        </Link>
      ) : (
        <span />
      )}
      <ol className="flex flex-wrap items-center gap-1">
        {pageList(page, totalPages).map((p, i) =>
          p === "gap" ? (
            <li key={`g${i}`} aria-hidden="true" className="px-1 text-stone-500">
              …
            </li>
          ) : (
            <li key={p}>
              <Link
                href={hrefFor(p)}
                aria-current={p === page ? "page" : undefined}
                aria-label={`Page ${p}`}
                className={`${linkBase} ${p === page ? "bg-dbc-green-800 text-white" : "text-stone-700 hover:bg-dbc-earth-50"}`}
              >
                {p}
              </Link>
            </li>
          ),
        )}
      </ol>
      {page < totalPages ? (
        <Link href={hrefFor(page + 1)} rel="next" className={`${linkBase} text-dbc-green-800 hover:text-dbc-green-950`}>
          Next <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
