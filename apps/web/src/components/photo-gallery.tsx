"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, Maximize2, Minimize2, X } from "lucide-react";
import type { GalleryCategory, GalleryPhoto } from "@/content/gallery";

/**
 * Filterable masonry photo grid. Clicking a photo opens it in a full-screen
 * lightbox with previous/next, keyboard (← → Esc) and swipe navigation, and a
 * button to switch the browser into true full screen.
 */
export function PhotoGallery({
  photos,
  categories,
}: {
  photos: GalleryPhoto[];
  categories: GalleryCategory[];
}) {
  const [filter, setFilter] = useState<GalleryCategory | "All">("All");
  const [open, setOpen] = useState<number | null>(null);
  const shown = filter === "All" ? photos : photos.filter((p) => p.category === filter);

  return (
    <>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter photos">
        {(["All", ...categories] as const).map((c) => {
          const count = c === "All" ? photos.length : photos.filter((p) => p.category === c).length;
          const active = filter === c;
          return (
            <button
              key={c}
              type="button"
              onClick={() => setFilter(c)}
              aria-pressed={active}
              className={`min-h-[44px] rounded-full px-5 text-sm font-semibold transition-colors ${
                active
                  ? "bg-seda-green text-white shadow-sm"
                  : "bg-white text-stone-700 ring-1 ring-stone-200 hover:bg-stone-50 hover:text-seda-green"
              }`}
            >
              {c} <span className={active ? "text-white/75" : "text-stone-400"}>({count})</span>
            </button>
          );
        })}
      </div>

      <ul className="mt-8 columns-1 gap-5 sm:columns-2 lg:columns-3">
        {shown.map((p, i) => (
          <li key={p.src} className="mb-5 break-inside-avoid">
            <button
              type="button"
              onClick={() => setOpen(i)}
              className="group relative block w-full overflow-hidden rounded-2xl bg-stone-100 shadow-sm ring-1 ring-stone-200/70 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-seda-green/60"
              aria-label={`View full screen: ${p.caption}`}
            >
              <Image
                src={p.src}
                alt={p.alt}
                width={p.width}
                height={p.height}
                sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
                className="h-auto w-full transition-transform duration-500 ease-out group-hover:scale-[1.04]"
              />
              <span className="pointer-events-none absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/75 via-black/10 to-transparent p-4 text-left opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                <span className="text-xs font-semibold uppercase tracking-wider text-seda-lime">{p.category}</span>
                <span className="mt-1 text-sm font-medium leading-snug text-white">{p.caption}</span>
              </span>
              <span className="pointer-events-none absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-black/45 text-white opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
                <Expand className="h-4 w-4" aria-hidden="true" />
              </span>
            </button>
          </li>
        ))}
      </ul>

      {open !== null && shown[open] && (
        <Lightbox photos={shown} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />
      )}
    </>
  );
}

function Lightbox({
  photos,
  index,
  onIndex,
  onClose,
}: {
  photos: GalleryPhoto[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const touchX = useRef<number | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const photo = photos[index]!;
  const n = photos.length;

  const go = useCallback((step: number) => onIndex((index + step + n) % n), [index, n, onIndex]);

  const close = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    onClose();
  }, [onClose]);

  // Lock page scroll, focus the close button, and restore focus on close.
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.fullscreenElement) close();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "Tab") {
        // Keep focus inside the dialog.
        const items = dialogRef.current?.querySelectorAll<HTMLElement>("button");
        if (!items?.length) return;
        const first = items[0]!;
        const last = items[items.length - 1]!;
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    window.addEventListener("keydown", onKey);
    document.addEventListener("fullscreenchange", onFs);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("fullscreenchange", onFs);
    };
  }, [close, go]);

  // Preload the neighbours so previous/next feel instant.
  useEffect(() => {
    for (const step of [1, -1]) {
      const img = new window.Image();
      img.src = photos[(index + step + n) % n]!.src;
    }
  }, [index, n, photos]);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else dialogRef.current?.requestFullscreen?.().catch(() => {});
  };

  const btn =
    "grid place-items-center rounded-full text-white/85 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seda-lime";

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Photo ${index + 1} of ${n}: ${photo.caption}`}
      className="fixed inset-0 z-[100] flex flex-col bg-black/95 backdrop-blur-sm"
      onTouchStart={(e) => (touchX.current = e.touches[0]?.clientX ?? null)}
      onTouchEnd={(e) => {
        const start = touchX.current;
        const end = e.changedTouches[0]?.clientX;
        touchX.current = null;
        if (start == null || end == null || Math.abs(end - start) < 50) return;
        go(end < start ? 1 : -1);
      }}
    >
      <div className="flex items-center justify-between gap-4 px-4 py-3 text-white sm:px-6">
        <p className="text-sm font-medium tabular-nums text-white/70" aria-live="polite">
          {index + 1} / {n}
        </p>
        <div className="flex items-center gap-1">
          {typeof document !== "undefined" && document.fullscreenEnabled && (
            <button
              type="button"
              onClick={toggleFullscreen}
              className={`${btn} h-11 w-11`}
              aria-label={isFullscreen ? "Exit full screen" : "Enter full screen"}
            >
              {isFullscreen ? <Minimize2 className="h-5 w-5" aria-hidden="true" /> : <Maximize2 className="h-5 w-5" aria-hidden="true" />}
            </button>
          )}
          <button ref={closeRef} type="button" onClick={close} className={`${btn} h-11 w-11`} aria-label="Close">
            <X className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="relative min-h-0 flex-1" onClick={(e) => e.target === e.currentTarget && close()}>
        <Image
          key={photo.src}
          src={photo.src}
          alt={photo.alt}
          fill
          sizes="100vw"
          priority
          className="motion-safe:animate-[hero-settle_300ms_ease-out] object-contain px-2 sm:px-20"
        />
        {n > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              className={`${btn} absolute left-1 top-1/2 h-12 w-12 -translate-y-1/2 sm:left-4 sm:h-14 sm:w-14`}
              aria-label="Previous photo"
            >
              <ChevronLeft className="h-8 w-8 sm:h-10 sm:w-10" strokeWidth={2} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              className={`${btn} absolute right-1 top-1/2 h-12 w-12 -translate-y-1/2 sm:right-4 sm:h-14 sm:w-14`}
              aria-label="Next photo"
            >
              <ChevronRight className="h-8 w-8 sm:h-10 sm:w-10" strokeWidth={2} aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      <div className="px-4 pb-5 pt-3 text-center sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-seda-lime">{photo.category}</p>
        <p className="mx-auto mt-1 max-w-3xl text-sm text-white/90 sm:text-base">{photo.caption}</p>
      </div>
    </div>
  );
}
