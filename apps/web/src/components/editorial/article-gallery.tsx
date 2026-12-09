"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, Images, X } from "lucide-react";
import { EditorialImage } from "./editorial-image";

export interface GalleryPhoto {
  url: string;
  alt: string;
  caption?: string | null;
}

/** Thumbnails shown beside the main photo; any more open from the last one. */
const VISIBLE_THUMBS = 4;

/**
 * Featured photo with the article's extra photos as smaller thumbnails on the
 * right (a row underneath on small screens). Clicking any photo opens it large
 * in a viewer with previous/next, arrow keys, swipe and Escape to close.
 */
export function ArticleGallery({ photos }: { photos: GalleryPhoto[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const touchX = useRef<number | null>(null);
  const count = photos.length;
  const [main, ...rest] = photos;
  const thumbs = rest.slice(0, VISIBLE_THUMBS);
  const hidden = rest.length - thumbs.length;

  const show = (i: number, trigger: HTMLElement) => {
    triggerRef.current = trigger;
    setOpen(i);
  };
  const close = useCallback(() => setOpen(null), []);
  const step = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + count) % count)), [count]);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (open !== null && !dlg.open) dlg.showModal();
    if (open === null && dlg.open) {
      dlg.close();
      triggerRef.current?.focus();
    }
  }, [open]);

  // Preload the neighbours so previous/next feels instant.
  useEffect(() => {
    if (open === null || count < 2) return;
    for (const d of [-1, 1]) {
      const img = new Image();
      img.src = photos[(open + d + count) % count]!.url;
    }
  }, [open, count, photos]);

  if (!main) return null;
  const current = open !== null ? photos[open] : null;

  return (
    <>
      <div className={thumbs.length ? "grid gap-3 lg:grid-cols-[minmax(0,1fr)_11rem] lg:gap-4" : ""}>
        <button
          type="button"
          onClick={(e) => show(0, e.currentTarget)}
          className="group relative block aspect-[16/10] w-full overflow-hidden rounded-3xl bg-seda-ink shadow-[0_18px_40px_rgba(3,39,30,0.18)] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-seda-lime"
          aria-label={`View photo 1 of ${count} larger: ${main.alt}`}
        >
          <EditorialImage src={main.url} alt={main.alt} sizes="(min-width: 1024px) 780px, 100vw" priority className="transition-transform duration-500 group-hover:scale-[1.02]" />
          <span className="absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-full bg-seda-ink/80 px-3.5 py-1.5 text-sm font-semibold text-white backdrop-blur-sm">
            {count > 1 ? <Images className="h-4 w-4 text-seda-lime" aria-hidden="true" /> : <Expand className="h-4 w-4 text-seda-lime" aria-hidden="true" />}
            {count > 1 ? `${count} photos` : "View larger"}
          </span>
        </button>

        {thumbs.length > 0 && (
          <ul className="grid grid-cols-4 gap-3 lg:grid-cols-1 lg:grid-rows-4 lg:gap-4" aria-label="More photos">
            {thumbs.map((p, i) => {
              const idx = i + 1;
              const more = i === thumbs.length - 1 && hidden > 0;
              return (
                <li key={p.url + idx} className="min-h-0">
                  <button
                    type="button"
                    onClick={(e) => show(idx, e.currentTarget)}
                    className="group relative block aspect-[4/3] w-full overflow-hidden rounded-xl bg-seda-ink ring-1 ring-stone-200 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-seda-lime lg:aspect-auto lg:h-full"
                    aria-label={more ? `View all ${count} photos, starting with photo ${idx + 1}` : `View photo ${idx + 1} of ${count} larger: ${p.alt}`}
                  >
                    <EditorialImage src={p.url} alt="" sizes="(min-width: 1024px) 176px, 25vw" className="transition-transform duration-500 group-hover:scale-105" />
                    {more && (
                      <span className="absolute inset-0 flex items-center justify-center bg-seda-ink/65 font-serif text-xl font-extrabold text-white">
                        +{hidden + 1}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
            {/* Keep four equal rows when there are fewer thumbnails. */}
            {Array.from({ length: VISIBLE_THUMBS - thumbs.length }, (_, i) => (
              <li key={`pad-${i}`} className="hidden lg:block" aria-hidden="true" />
            ))}
          </ul>
        )}
      </div>
      {main.caption && <p className="mt-3 text-sm leading-snug text-stone-600">{main.caption}</p>}

      {/* Viewer: a native modal dialog, so focus stays inside and Escape closes it. */}
      <dialog
        ref={dialogRef}
        onClose={close}
        onClick={(e) => e.target === e.currentTarget && close()}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") step(-1);
          if (e.key === "ArrowRight") step(1);
        }}
        aria-label="Photo viewer"
        className="m-0 h-full max-h-none w-full max-w-none bg-transparent p-0 backdrop:bg-[#020f0a]/95"
      >
        {current && (
          <div
            className="flex h-full w-full flex-col items-center justify-center px-4 pb-6 pt-16 sm:px-20"
            onClick={(e) => e.target === e.currentTarget && close()}
            onTouchStart={(e) => (touchX.current = e.touches[0]!.clientX)}
            onTouchEnd={(e) => {
              if (touchX.current === null) return;
              const dx = e.changedTouches[0]!.clientX - touchX.current;
              if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
              touchX.current = null;
            }}
          >
            <p className="absolute left-4 top-4 rounded-full bg-white/10 px-3.5 py-1.5 text-sm font-semibold text-white sm:left-6" aria-live="polite">
              {open! + 1} / {count}
            </p>
            <button
              type="button"
              onClick={close}
              autoFocus
              className="absolute right-3 top-3 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 sm:right-5"
              aria-label="Close photo viewer"
            >
              <X className="h-6 w-6" aria-hidden="true" />
            </button>

            <figure className="flex max-h-full min-h-0 flex-col items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                key={current.url}
                src={current.url}
                alt={current.alt}
                className="max-h-[calc(100vh-10rem)] w-auto max-w-full rounded-lg object-contain"
              />
              {current.caption && (
                <figcaption className="mt-3 max-w-3xl text-center text-sm leading-snug text-white/85">{current.caption}</figcaption>
              )}
            </figure>

            {count > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => step(-1)}
                  className="absolute left-2 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 sm:left-5"
                  aria-label="Previous photo"
                >
                  <ChevronLeft className="h-7 w-7" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  className="absolute right-2 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 sm:right-5"
                  aria-label="Next photo"
                >
                  <ChevronRight className="h-7 w-7" aria-hidden="true" />
                </button>
              </>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
