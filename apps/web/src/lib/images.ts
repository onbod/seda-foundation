/**
 * Intrinsic sizes of the organisation's photographs in /public/images.
 *
 * Layouts use this to art-direct each photo by its real shape: portraits are
 * never forced into wide frames (which would crop heads), graphics are never
 * cropped at all, and low-resolution photos are kept away from full-bleed
 * treatments where they would look soft.
 */
export interface ImageMeta {
  width: number;
  height: number;
  /** A diagram or infographic: always shown whole, never cropped. */
  graphic?: boolean;
}

const META: Record<string, ImageMeta> = {
  "/images/Agri101.jpeg": { width: 810, height: 1080 },
  "/images/Agri102.jpeg": { width: 1080, height: 810 },
  "/images/Agri105.jpeg": { width: 1080, height: 810 },
  "/images/Agri107.jpeg": { width: 1080, height: 810 },
  "/images/Agri110.jpeg": { width: 1080, height: 810 },
  "/images/Child101.jpeg": { width: 1080, height: 810 },
  "/images/child102.jpeg": { width: 810, height: 1080 },
  "/images/child103.jpeg": { width: 810, height: 1080 },
  "/images/child104.jpeg": { width: 720, height: 480 },
  "/images/child105.jpeg": { width: 720, height: 480 },
  "/images/Devp101.jpg": { width: 328, height: 277 },
  "/images/Devp102.jpg": { width: 321, height: 264 },
  "/images/Donation101.jpg": { width: 400, height: 600 },
  "/images/Donation102.jpg": { width: 1280, height: 960 },
  "/images/Edu101.jpg": { width: 1080, height: 474 },
  "/images/Edu102.jpg": { width: 1080, height: 810 },
  "/images/Edu103.jpg": { width: 1080, height: 810 },
  "/images/Edu104.jpg": { width: 1080, height: 810 },
  "/images/Edu105.jpg": { width: 1080, height: 474 },
  "/images/Edu106.jpg": { width: 891, height: 671 },
  "/images/Emp001.jpg": { width: 810, height: 1080 },
  "/images/Emp002.jpg": { width: 960, height: 720 },
  "/images/Emp003.jpg": { width: 960, height: 720 },
  "/images/HeaderImage1.jpeg": { width: 1080, height: 608 },
  "/images/HeaderImage2.jpg": { width: 1920, height: 1080 },
  "/images/HeroImage3.jpg": { width: 1920, height: 1080 },
  "/images/Health101.jpg": { width: 1024, height: 768 },
  "/images/Health102.jpg": { width: 1280, height: 960 },
  "/images/Health103.jpg": { width: 1280, height: 960 },
  "/images/Health106.jpg": { width: 300, height: 100, graphic: true },
  "/images/Health104.jpg": { width: 1080, height: 720 },
  "/images/Health105.jpg": { width: 1080, height: 720 },
  "/images/Impact101.jpg": { width: 1080, height: 810 },
  "/images/child-birthday.jpg": { width: 2560, height: 1920 },
  "/images/Child-drama.jpg": { width: 960, height: 720 },
  "/images/Agri-rice-harvest.jpg": { width: 810, height: 1080 },
  "/images/community-engagement101.jpg": { width: 1020, height: 765 },
  "/images/staff-engagement101.jpg": { width: 810, height: 1080 },
  "/images/staff-engagement102.jpg": { width: 1080, height: 810 },
  "/images/staff-engagement103.jpg": { width: 1080, height: 810 },
  "/images/staff-engagement104.jpg": { width: 1080, height: 810 },
};

export function imageMeta(src: string): ImageMeta | undefined {
  return META[src];
}

export type Orientation = "portrait" | "landscape" | "graphic";

export function orientationOf(src: string, hint?: "portrait" | "landscape"): Orientation {
  const m = META[src];
  if (m?.graphic) return "graphic";
  if (hint) return hint;
  if (m) return m.height > m.width ? "portrait" : "landscape";
  return "landscape";
}

/** True when the photo is sharp enough to run edge to edge on large screens. */
export function canBleed(src: string): boolean {
  const m = META[src];
  return !m || m.width >= 1000;
}
