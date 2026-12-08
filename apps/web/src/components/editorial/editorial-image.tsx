import Image from "next/image";
import { canOptimise } from "@/lib/editorial";

/**
 * A CMS photo cropped into the frame its parent sets (the parent must be
 * positioned and sized). Articles without a photo get a plain branded panel
 * rather than an unrelated stock image.
 */
export function EditorialImage({
  src,
  alt,
  sizes,
  priority = false,
  className = "",
  hover = false,
}: {
  src: string | null | undefined;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  /** Slow zoom when the surrounding link (a `group`) is hovered. */
  hover?: boolean;
}) {
  if (!src) {
    return (
      <div
        className={`absolute inset-0 flex items-center justify-center bg-dbc-green-900 ${className}`}
        aria-hidden="true"
      >
        <span className="px-6 text-center font-serif text-xl text-dbc-gold-400/80">Dream Big for Children</span>
      </div>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      unoptimized={!canOptimise(src)}
      className={`object-cover ${
        hover ? "transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100" : ""
      } ${className}`}
    />
  );
}
