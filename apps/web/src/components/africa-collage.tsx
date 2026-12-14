import Image from "next/image";

type Pt = [number, number];

/**
 * Photo panels inside the Africa-shaped collage. Polygons are in percent of the
 * whole map; each panel is drawn in its own bounding box so the photo's
 * focal point lands inside its slice. The gaps between polygons form the thin
 * white dividing lines.
 */
const PANELS: {
  src: string;
  alt: string;
  position: string;
  poly: Pt[];
  /** Zoom into the photo around `origin` (CSS transform-origin), e.g. to bring a face lower in its slice. */
  zoom?: { scale: number; origin: string };
}[] = [
  {
    src: "/images/field/pupils-seda-signs.jpg",
    alt: "Pupils holding SEDA signs with SEDA Foundation staff in front of the SEDA banner at a school visit",
    position: "object-[45%_80%]",
    poly: [[0, 0], [52.8, 0], [37.9, 45.2], [0, 52.7]],
  },
  {
    src: "/images/field/school-visit-pupils.jpg",
    alt: "SEDA Foundation staff walking among pupils outside their school",
    position: "object-[70%_50%]",
    poly: [[54.4, 0], [100, 0], [100, 33.2], [39.5, 45.1]],
    // The woman's face sits near the top of the photo, under the map's northern
    // edge: zoom in from the top so it moves down into view.
    zoom: { scale: 1.45, origin: "43% 0%" },
  },
  {
    src: "/images/focus-areas/energy.jpg",
    alt: "Solar panels installed beside homes in a village",
    position: "object-[60%_60%]",
    poly: [[0, 54.3], [100, 34.8], [100, 66], [0, 54.9]],
  },
  {
    src: "/images/news/seda-boosts-healthcare/handover-meeting.jpg",
    alt: "A SEDA Foundation representative handing over SEDA items to a community elder at a meeting",
    position: "object-[50%_15%]",
    poly: [[0, 56.5], [100, 67.6], [100, 100], [0, 100]],
  },
];

/** Bounding box of a polygon, and the polygon re-expressed relative to it. */
function panelBox(poly: Pt[]) {
  const xs = poly.map((p) => p[0]);
  const ys = poly.map((p) => p[1]);
  const left = Math.min(...xs);
  const top = Math.min(...ys);
  const width = Math.max(...xs) - left;
  const height = Math.max(...ys) - top;
  const clip = poly
    .map(([x, y]) => `${(((x - left) / width) * 100).toFixed(2)}% ${(((y - top) / height) * 100).toFixed(2)}%`)
    .join(", ");
  return { left, top, width, height, clip };
}

/**
 * Africa-shaped photo collage (outline traced from the SEDA emblem), with a
 * bright brand-lime outline and soft shadow. Size it with the wrapper's width.
 */
export function AfricaCollage({ priority = false }: { priority?: boolean }) {
  return (
    <div className="[filter:drop-shadow(0_0_1.5px_#8FEA20)_drop-shadow(0_0_1.5px_#8FEA20)_drop-shadow(0_0_1.5px_#8FEA20)_drop-shadow(0_0_14px_rgba(143,234,32,0.3))_drop-shadow(0_20px_30px_rgba(0,0,0,0.35))]">
      <div
        className="relative aspect-[930/1022] w-full bg-white"
        style={{
          WebkitMaskImage: "url(/assets/brand/africa-mask.png)",
          maskImage: "url(/assets/brand/africa-mask.png)",
          WebkitMaskSize: "100% 100%",
          maskSize: "100% 100%",
          WebkitMaskRepeat: "no-repeat",
          maskRepeat: "no-repeat",
        }}
      >
        {PANELS.map((p) => {
          const b = panelBox(p.poly);
          return (
            <div
              key={p.src}
              className="absolute overflow-hidden"
              style={{
                left: `${b.left}%`,
                top: `${b.top}%`,
                width: `${b.width}%`,
                height: `${b.height}%`,
                clipPath: `polygon(${b.clip})`,
              }}
            >
              <Image
                src={p.src}
                alt={p.alt}
                fill
                priority={priority}
                sizes="(min-width: 1024px) 480px, 90vw"
                className={`object-cover ${p.position}`}
                style={p.zoom ? { transform: `scale(${p.zoom.scale})`, transformOrigin: p.zoom.origin } : undefined}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
