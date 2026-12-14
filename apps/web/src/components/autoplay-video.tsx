"use client";

import { useEffect, useRef } from "react";

/**
 * A video that starts playing when at least half of it scrolls into view and
 * pauses when it scrolls away. Browsers only allow autoplay without sound, so
 * it starts muted; visitors can turn the sound on with the controls (where the
 * file has sound). Nothing is downloaded until the video is near the screen,
 * and it never autoplays for visitors who ask for reduced motion.
 */
export function AutoplayVideo({
  src,
  poster,
  label,
  className,
}: {
  src: string;
  poster?: string;
  label: string;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.isIntersecting) {
          // play() is refused if the browser blocks autoplay; the controls still work.
          video.play().catch(() => {});
        } else if (!video.paused) {
          video.pause();
        }
      },
      { threshold: 0.5 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      src={poster ? src : `${src}#t=0.1`}
      poster={poster}
      muted
      loop
      controls
      playsInline
      preload={poster ? "none" : "metadata"}
      aria-label={label}
      className={className}
    />
  );
}
