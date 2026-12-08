import { dateTimeAttr, formatDate } from "@/lib/format";
import { readingMinutes } from "@/lib/editorial";

/** Category, publication date and reading time, in that order of emphasis. */
export function ArticleMeta({
  category,
  publishedAt,
  body,
  dark = false,
  className = "",
  showReadingTime = true,
  precision = "day",
}: {
  category?: string | null;
  publishedAt: string | null;
  body?: string;
  dark?: boolean;
  className?: string;
  showReadingTime?: boolean;
  precision?: "day" | "month" | "year";
}) {
  const minutes = showReadingTime && body ? readingMinutes(body) : null;
  return (
    <p className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-sm ${dark ? "text-dbc-earth-200" : "text-stone-600"} ${className}`}>
      {category && (
        <span className={`font-semibold uppercase tracking-[0.14em] ${dark ? "text-dbc-gold-300" : "text-dbc-green-700"}`}>
          {category}
        </span>
      )}
      {publishedAt && <time dateTime={dateTimeAttr(publishedAt, precision)}>{formatDate(publishedAt, precision)}</time>}
      {minutes && (
        <span>
          <span aria-hidden="true">· </span>
          {minutes} min read
        </span>
      )}
    </p>
  );
}
