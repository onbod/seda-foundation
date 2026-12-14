"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const INTERVAL_MS = 4000;

/** Round previous/next buttons beside the dots. */
const ARROW =
  "mx-1 flex h-10 w-10 items-center justify-center rounded-full bg-white text-seda-deep shadow-md ring-1 ring-stone-200 transition-colors hover:bg-seda-lime hover:text-seda-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seda-sky dark:bg-white/10 dark:text-white dark:ring-white/20 dark:hover:bg-seda-lime dark:hover:text-seda-ink";

/**
 * Crossfading hero slides. All slides share one grid cell, so the hero keeps
 * the height of its tallest slide and nothing jumps when they change.
 * Rotation starts once the splash screen has gone (html[data-loaded]), pauses
 * on hover, focus and hidden tabs, and is off for reduced-motion users.
 * The active slide carries data-zoom="in" (once ready) for image effects.
 */
export function HeroCarousel({ children, labels }: { children: ReactNode; labels: string[] }) {
  const slides = Children.toArray(children);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  // Wait for the splash screen so the first slide gets its full 4 seconds.
  useEffect(() => {
    const html = document.documentElement;
    if (html.hasAttribute("data-loaded")) return setReady(true);
    const mo = new MutationObserver(() => {
      if (html.hasAttribute("data-loaded")) {
        setReady(true);
        mo.disconnect();
      }
    });
    mo.observe(html, { attributes: true, attributeFilter: ["data-loaded"] });
    // Fallback in case the splash never sets the attribute.
    const t = setTimeout(() => setReady(true), 3000);
    return () => {
      mo.disconnect();
      clearTimeout(t);
    };
  }, []);

  useEffect(() => {
    if (!ready || paused || slides.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => {
      if (!document.hidden) setActive((i) => (i + 1) % slides.length);
    }, INTERVAL_MS);
    return () => clearTimeout(t);
  }, [ready, paused, active, slides.length]);

  /** Step one slide back (-1) or forward (1), wrapping around. */
  const go = (step: number) => setActive((i) => (i + step + slides.length) % slides.length);

  return (
    <div
      ref={root}
      role="region"
      aria-roledescription="carousel"
      aria-label="Highlights"
      className="relative grid flex-1"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        if (!root.current?.contains(e.relatedTarget as Node)) setPaused(false);
      }}
    >
      {slides.map((slide, i) => (
        <div
          key={i}
          role="group"
          aria-roledescription="slide"
          aria-label={`${i + 1} of ${slides.length}: ${labels[i] ?? ""}`}
          aria-hidden={i !== active}
          inert={i !== active}
          data-zoom={ready && i === active ? "in" : "out"}
          className={`group/slide flex [grid-area:1/1] transition-opacity duration-700 ease-out motion-reduce:transition-none ${
            i === active ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        >
          {slide}
        </div>
      ))}

      {slides.length > 1 && (
        <div className="absolute inset-x-0 bottom-4 z-10 flex items-center justify-center gap-2 lg:bottom-[14rem]">
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous slide"
            className={ARROW}
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show slide ${i + 1}: ${labels[i] ?? ""}`}
              aria-current={i === active}
              className={`h-2.5 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seda-sky focus-visible:ring-offset-2 ${
                i === active ? "w-8 bg-[#19A65A] dark:bg-seda-lime" : "w-2.5 bg-stone-300 hover:bg-stone-400 dark:bg-white/30 dark:hover:bg-white/50"
              }`}
            />
          ))}
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next slide"
            className={ARROW}
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
