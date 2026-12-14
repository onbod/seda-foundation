import Image from "next/image";
import { Play } from "lucide-react";
import { HOME_VIDEO } from "@/content/home-video";
import { AutoplayVideo } from "@/components/autoplay-video";

/**
 * Home page featured video: a large 16:9 player that plays (muted) when it
 * scrolls into view.
 * Configure it in content/home-video.ts.
 */
export function VideoFeature() {
  const { src, poster, eyebrow, title, description, label } = HOME_VIDEO;

  // No video yet: preview frame on the dev site only; nothing in production.
  if (!src && process.env.NODE_ENV !== "development") return null;

  return (
    <section className="relative isolate overflow-hidden bg-seda-ink py-20 text-white sm:py-28" aria-labelledby="video-heading">
      {/* Soft brand glow behind the player */}
      <div
        className="absolute left-1/2 top-1/2 -z-10 h-[36rem] w-[60rem] max-w-full -translate-x-1/2 -translate-y-1/3 rounded-full bg-seda-green/25 blur-3xl"
        aria-hidden="true"
      />
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="inline-flex items-center gap-3 text-sm font-bold uppercase tracking-[0.12em] text-seda-lime">
            <span className="h-1 w-8 rounded-full bg-seda-lime" aria-hidden="true" />
            {eyebrow}
            <span className="h-1 w-8 rounded-full bg-seda-lime" aria-hidden="true" />
          </p>
          <h2
            id="video-heading"
            className="mt-5 text-balance font-serif text-[clamp(1.9rem,1.3rem+2vw,3rem)] font-extrabold leading-tight tracking-tight"
          >
            {title}
          </h2>
          <p className="mt-5 text-pretty text-base leading-relaxed text-white/80 sm:text-lg">{description}</p>
        </div>

        <div className="relative mt-12 sm:mt-14">
          {/* Lime offset block behind the frame */}
          <div className="absolute -bottom-3 -right-3 -z-10 h-2/3 w-2/3 rounded-3xl bg-seda-lime sm:-bottom-5 sm:-right-5" aria-hidden="true" />
          <div className="relative aspect-video overflow-hidden rounded-3xl bg-black shadow-2xl ring-1 ring-white/15">
            {src ? (
              <AutoplayVideo src={src} poster={poster} label={label} className="h-full w-full bg-black object-contain" />
            ) : (
              <>
                <Image src={poster} alt="" fill sizes="(min-width: 1152px) 1088px, 100vw" className="object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-seda-ink/80 via-seda-ink/30 to-seda-ink/10" aria-hidden="true" />
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-center">
                  <span className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-dashed border-white/70">
                    <Play className="ml-1 h-9 w-9" aria-hidden="true" />
                  </span>
                  <p className="rounded-full bg-black/40 px-4 py-1.5 text-sm font-semibold">
                    Video coming soon (dev preview only, hidden in production)
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
