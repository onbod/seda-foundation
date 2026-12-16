/* eslint-disable @next/next/no-img-element */

/**
 * Small preview of an image URL in CMS lists. Site paths (/images/…) point at
 * the public website, which serves those files.
 */
export function Thumb({ src, round = false }: { src?: string | null; round?: boolean }) {
  const shape = round ? "h-10 w-10 rounded-full" : "h-10 w-16 rounded";
  if (!src) return <span className={`block bg-stone-100 ${shape}`} aria-hidden="true" />;
  return <img src={src} alt="" loading="lazy" className={`block object-cover bg-stone-100 ${shape}`} />;
}
