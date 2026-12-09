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
  // Pixel sizes of the photos in /public/images. Add an entry for each new
  // photo (e.g. "/images/hero/africa-landscape.jpg": { width: 1920, height: 1080 })
  // so layouts can tell portrait from landscape and avoid stretching small
  // photos full-width. Photos without an entry are treated as large landscapes.
  "/images/about/community-development.jpg": { width: 1200, height: 798 },
  "/images/about/development-team.jpg": { width: 640, height: 480 },
  "/images/development/entrepreneurship.jpg": { width: 1920, height: 1346 },
  "/images/development/environment.jpg": { width: 1920, height: 1280 },
  "/images/development/infrastructure.jpg": { width: 1467, height: 860 },
  "/images/development/water-sanitation.jpg": { width: 1920, height: 1280 },
  "/images/development/women-empowerment.jpg": { width: 1920, height: 1440 },
  "/images/development/youth-training.jpg": { width: 1920, height: 1280 },
  "/images/focus-areas/education-learners.jpg": { width: 1500, height: 924 },
  "/images/focus-areas/agriculture.jpg": { width: 1672, height: 941 },
  "/images/focus-areas/education.jpg": { width: 1672, height: 941 },
  "/images/focus-areas/energy.jpg": { width: 1672, height: 941 },
  "/images/focus-areas/health.jpg": { width: 1920, height: 1080 },
  "/images/focus-areas/social-services.jpg": { width: 1920, height: 1542 },
  "/images/hero/farming-community.jpg": { width: 1672, height: 941 },
  "/images/hero/africa-landscape.jpg": { width: 1672, height: 941 },
  "/images/hero/community-life.jpg": { width: 1200, height: 675 },
  "/images/partnerships/stakeholder-meeting.jpg": { width: 1140, height: 760 },
  "/images/partnerships/workshop.jpg": { width: 1089, height: 613 },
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
