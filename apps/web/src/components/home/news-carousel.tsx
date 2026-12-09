"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { EditorialImage } from "@/components/editorial/editorial-image";
import { CategoryIcon } from "@/components/home/news-category-icon";

/** One featured article, already formatted on the server. */
export interface NewsSlide {
  id: string;
  href: string;
  title: string;
  summary: string;
  image: string | null;
  imageAlt: string;
  /** Display date, e.g. "24 November 2026". */
  date: string;
  /** Machine-readable value for <time dateTime>. */
  dateTime: string;
  category: string;
  categorySlug: string | null;
  isFeatured: boolean;
}

const INTERVAL_MS = 6000;

/**
 * Featured-news carousel for the homepage. Rotates every six seconds; pauses
 * while hovered or focused, stops for good once the visitor uses a control,
 * and never auto-rotates when reduced motion is requested (WCAG 2.2.2: a
 * pause/play button is always available while it can rotate).
 */
export function NewsCarousel({ slides, wide = false }: { slides: NewsSlide[]; wide?: boolean }) {
  const count = slides.length;
  const [index, setIndex] = useState(0);
  const [autoplay, setAutoplay] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const touchX = useRef<number | null>(null);

  // Reduced motion: no automatic rotation (the visitor can still press play).
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) setAutoplay(false);
    const onChange = (e: MediaQueryListEvent) => e.matches && setAutoplay(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const running = count > 1 && autoplay && !hovered && !focused;

  useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(() => setIndex((i) => (i + 1) % count), INTERVAL_MS);
    return () => window.clearTimeout(t);
  }, [running, index, count]);

  /** Visitor-driven navigation: show slide `i` and stop automatic rotation. */
  const go = useCallback(
    (i: number) => {
      setAutoplay(false);
      setIndex(((i % count) + count) % count);
    },
    [count],
  );

  if (count === 0) return null;

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured news"
      className="relative flex h-full flex-col overflow-hidden rounded-3xl bg-seda-deep text-white shadow-[0_18px_40px_rgba(3,39,30,0.18)]"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
      }}
      onKeyDown={(e) => {
        if (count < 2) return;
        if (e.key === "ArrowLeft") go(index - 1);
        else if (e.key === "ArrowRight") go(index + 1);
      }}
      onTouchStart={(e) => {
        touchX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        const start = touchX.current;
        const end = e.changedTouches[0]?.clientX;
        touchX.current = null;
        if (start == null || end == null || count < 2) return;
        if (end - start > 50) go(index - 1);
        else if (start - end > 50) go(index + 1);
      }}
    >
      {/* All slides share one grid cell, so the card is as tall as the tallest. */}
      <div className="grid flex-1" aria-live={running ? "off" : "polite"}>
        {slides.map((s, i) => {
          const active = i === index;
          return (
            <article
              key={s.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}`}
              aria-hidden={!active}
              inert={!active}
              className={`flex flex-col [grid-area:1/1] transition-opacity duration-700 ease-out motion-reduce:transition-none ${
                active ? "opacity-100" : "pointer-events-none opacity-0"
              }`}
            >
              <div className={`relative w-full shrink-0 ${wide ? "aspect-[16/9] lg:aspect-[16/6]" : "aspect-[16/9] lg:aspect-[16/6]"}`}>
                <EditorialImage src={s.image} alt={s.imageAlt} sizes="(min-width: 1280px) 740px, (min-width: 1024px) 58vw, 100vw" priority={i === 0} />
                <time
                  dateTime={s.dateTime}
                  className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-seda-ink/85 px-3.5 py-1.5 text-sm font-semibold text-white sm:left-6 sm:top-6"
                >
                  <CalendarDays className="h-4 w-4 text-seda-lime" aria-hidden="true" />
                  {s.date}
                </time>
                {s.isFeatured && (
                  <span className="absolute right-4 top-4 rounded-full bg-seda-lime px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-[0.08em] text-seda-ink sm:right-6 sm:top-6">
                    Featured
                  </span>
                )}
                {/* Wave into the green panel */}
                <svg className="absolute inset-x-0 -bottom-px h-8 w-full text-seda-deep sm:h-12" viewBox="0 0 800 48" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M0 48V22C180 0 330 30 470 18S700 2 800 10v38z" fill="currentColor" />
                </svg>
              </div>

              <div className="flex flex-1 flex-col px-6 pb-8 pt-3 sm:px-9 lg:pb-6 lg:pt-1">
                <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#DDF3D0] px-3.5 py-1.5 text-sm font-bold text-seda-deep">
                  <CategoryIcon slug={s.categorySlug} className="h-4 w-4" />
                  {s.category}
                </span>
                <h3 className="mt-4 text-balance font-serif text-[clamp(1.5rem,1.1rem+1.3vw,2.25rem)] font-extrabold leading-[1.15] lg:mt-3 lg:text-[1.75rem]">
                  {s.title}
                </h3>
                {s.summary && <p className="mt-3 line-clamp-3 max-w-2xl text-base leading-relaxed text-white/85 lg:mt-2 lg:line-clamp-2 lg:text-[0.9375rem]">{s.summary}</p>}
                <div className="mt-auto pt-6 lg:pt-4">
                  <Link
                    href={s.href}
                    className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-seda-lime px-6 lg:min-h-[44px] text-base font-bold text-seda-ink transition-colors hover:bg-[#A4F046]"
                  >
                    Read More<span className="sr-only">: {s.title}</span> <ArrowRight className="h-5 w-5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {count > 1 && (
        <>
          {/* Arrows, centred on the photo */}
          <div className={`pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between px-3 sm:px-5 ${wide ? "aspect-[16/9] lg:aspect-[16/6]" : "aspect-[16/9] lg:aspect-[16/6]"}`}>
            <button
              type="button"
              onClick={() => go(index - 1)}
              className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full bg-white text-seda-deep shadow-md transition-transform hover:scale-105 motion-reduce:transition-none"
              aria-label="Previous article"
            >
              <ChevronLeft className="h-6 w-6" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full bg-white text-seda-deep shadow-md transition-transform hover:scale-105 motion-reduce:transition-none"
              aria-label="Next article"
            >
              <ChevronRight className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>

          {/* Dots and pause/play, bottom right */}
          <div className="absolute bottom-8 right-6 flex items-center gap-1 sm:right-9 lg:bottom-[1.6rem]">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => go(i)}
                aria-label={`Show article ${i + 1} of ${count}: ${s.title}`}
                aria-current={i === index ? "true" : undefined}
                className="flex h-8 w-6 items-center justify-center"
              >
                <span
                  className={`block h-2.5 rounded-full transition-all duration-300 motion-reduce:transition-none ${
                    i === index ? "w-2.5 bg-seda-lime" : "w-2.5 bg-white/60 hover:bg-white"
                  }`}
                />
              </button>
            ))}
            <button
              type="button"
              onClick={() => setAutoplay((a) => !a)}
              aria-label={autoplay ? "Pause automatic rotation" : "Start automatic rotation"}
              className="ml-1 flex h-8 w-8 items-center justify-center rounded-full text-white/80 hover:bg-white/10 hover:text-white"
            >
              {autoplay ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
