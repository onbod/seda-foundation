import Image from "next/image";
import { ImagePlus } from "lucide-react";

/**
 * A responsive photo slot with a fixed aspect ratio.
 *
 * With `src` it renders an optimised, cropped photo. Without one it shows a
 * dashed "add image" placeholder during development only, so editors can see
 * where a photo is planned, and renders nothing in production, so visitors
 * never see an empty box.
 */
export function ImageFrame({
  src,
  alt = "",
  label = "Add image",
  hint,
  className = "",
  aspect = "aspect-[4/3]",
  fill = false,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  position = "object-center",
}: {
  src?: string;
  alt?: string;
  label?: string;
  hint?: string;
  className?: string;
  aspect?: string;
  fill?: boolean;
  sizes?: string;
  /** Tailwind object-position class, to keep faces in frame when cropping. */
  position?: string;
}) {
  if (src) {
    return (
      <div className={`relative w-full overflow-hidden rounded-xl bg-dbc-green-100 ${fill ? "h-full" : aspect} ${className}`}>
        <Image src={src} alt={alt} fill sizes={sizes} className={`object-cover ${position}`} />
      </div>
    );
  }

  if (process.env.NODE_ENV === "production") return null;

  return (
    <div
      className={`flex ${fill ? "h-full w-full" : aspect} w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-stone-300 bg-stone-50 text-center ${className}`}
    >
      <ImagePlus className="h-8 w-8 text-stone-400" aria-hidden="true" />
      <div>
        <p className="text-sm font-medium text-stone-500">{label}</p>
        {hint && <p className="mt-1 text-xs text-stone-500">{hint}</p>}
      </div>
    </div>
  );
}
