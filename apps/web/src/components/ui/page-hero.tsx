import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

/**
 * Page heading. With `image` it becomes a full-bleed photographic hero (the
 * same treatment as the programme pages); without one it is a plain green band.
 */
export function PageHero({
  title,
  description,
  backHref,
  backLabel = "Back",
  image,
  children,
}: {
  title: string;
  description?: string;
  backHref?: string;
  backLabel?: string;
  /** Decorative background photo; `position` is a Tailwind object-position class to keep the subject in frame. */
  image?: { src: string; position?: string };
  children?: React.ReactNode;
}) {
  const back = backHref && (
    <Link
      href={backHref}
      data-hero-item
      className="inline-flex min-h-[44px] items-center gap-2 text-sm text-dbc-earth-100 transition-colors hover:text-white"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {backLabel}
    </Link>
  );

  if (image) {
    return (
      <section className="hero-parallax-scope relative isolate flex min-h-[30rem] items-end overflow-hidden bg-dbc-green-950 text-white sm:min-h-[34rem] lg:min-h-[40rem]">
        {/* Taller than the hero so the parallax never shows a gap at the top. */}
        <div className="hero-parallax absolute inset-x-0 -top-[18%] bottom-0 -z-10 overflow-hidden">
          <Image
            src={image.src}
            alt=""
            fill
            priority
            sizes="100vw"
            className={`kenburns object-cover ${image.position ?? "object-center"}`}
          />
        </div>
        {/* Scrim: keeps the headline readable over any photo. */}
        <div
          className="absolute inset-0 -z-10 bg-gradient-to-t from-dbc-green-950 via-dbc-green-950/70 to-dbc-green-950/20"
          aria-hidden="true"
        />
        <div className="mx-auto w-full max-w-7xl px-4 pb-12 pt-28 sm:px-6 sm:pb-16 lg:px-8 lg:pb-20">
          {back}
          <h1 data-hero-item style={{ "--i": 1 } as React.CSSProperties} className={`${back ? "mt-4" : ""} text-display-xl max-w-4xl text-balance font-serif`}>{title}</h1>
          {description && (
            <p data-hero-item style={{ "--i": 2 } as React.CSSProperties} className="mt-6 max-w-2xl text-base leading-relaxed text-dbc-earth-100 sm:text-lg">{description}</p>
          )}
          {children && <div data-hero-item style={{ "--i": 3 } as React.CSSProperties}>{children}</div>}
        </div>
      </section>
    );
  }

  return (
    <section className="relative overflow-hidden bg-dbc-green-950 py-16 text-white sm:py-24">
      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
        {back}
        <h1 data-hero-item style={{ "--i": 1 } as React.CSSProperties} className={`${backHref ? "mt-2" : ""} text-display-lg text-balance font-serif`}>
          {title}
        </h1>
        {description && (
          <p data-hero-item style={{ "--i": 2 } as React.CSSProperties} className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-dbc-earth-100 sm:text-lg">
            {description}
          </p>
        )}
        {children && <div data-hero-item style={{ "--i": 3 } as React.CSSProperties}>{children}</div>}
      </div>
    </section>
  );
}
