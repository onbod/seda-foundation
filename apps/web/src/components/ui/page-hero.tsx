import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function PageHero({
  eyebrow,
  title,
  description,
  backHref,
  backLabel = "Back",
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  backHref?: string;
  backLabel?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative overflow-hidden bg-dbc-green-950 py-20 text-white sm:py-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        {backHref && (
          <Link
            href={backHref}
            className="inline-flex items-center gap-2 text-sm text-dbc-earth-200 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" /> {backLabel}
          </Link>
        )}
        {eyebrow && (
          <div className={`flex items-center gap-3${backHref ? " mt-6" : ""}`}>
            <span className="h-px w-8 bg-dbc-gold-400" />
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-dbc-gold-300">
              {eyebrow}
            </p>
          </div>
        )}
        <h1 className="mt-4 font-serif text-4xl font-bold leading-tight sm:text-5xl">
          {title}
        </h1>
        {description && (
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-dbc-earth-100">
            {description}
          </p>
        )}
        {children}
      </div>
    </section>
  );
}
