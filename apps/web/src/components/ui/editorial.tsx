import Image from "next/image";

/** Figure caption in a consistent documentary style. */
export function Caption({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <figcaption className={`mt-3 text-sm leading-snug ${dark ? "text-dbc-earth-200" : "text-stone-600"}`}>
      {children}
    </figcaption>
  );
}

/**
 * A photo cropped into a frame. `aspect` and `position` are Tailwind classes so
 * each placement can choose its own ratio and focal point per breakpoint.
 */
export function Photo({
  src,
  alt,
  aspect,
  sizes,
  position = "object-center",
  className = "",
  priority = false,
  contain = false,
}: {
  src: string;
  alt: string;
  aspect: string;
  sizes: string;
  position?: string;
  className?: string;
  priority?: boolean;
  /** Show the whole image (for graphics) instead of cropping to fill. */
  contain?: boolean;
}) {
  return (
    <div className={`relative overflow-hidden ${contain ? "bg-white" : "bg-dbc-green-100"} ${aspect} ${className}`}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className={`${contain ? "object-contain" : "object-cover"} ${position}`}
      />
    </div>
  );
}
