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
  // photo (e.g. "/images/hero/africa-landscape.jpg": { width: 1672, height: 941 })
  // so layouts can tell portrait from landscape and avoid stretching small
  // photos full-width. Photos without an entry are treated as large landscapes.
  "/images/development/entrepreneurship.jpg": { width: 1600, height: 1121 },
  "/images/development/water-sanitation.jpg": { width: 1600, height: 1066 },
  "/images/development/women-empowerment.jpg": { width: 1600, height: 1200 },
  "/images/focus-areas/agriculture.jpg": { width: 1600, height: 900 },
  "/images/focus-areas/energy.jpg": { width: 1600, height: 900 },
  "/images/focus-areas/social-services.jpg": { width: 1600, height: 1285 },
  "/images/hero/farming-community.jpg": { width: 1672, height: 941 },
  "/images/hero/africa-landscape.jpg": { width: 1672, height: 941 },
  "/images/hero/seda-presentation.jpg": { width: 1920, height: 1300 },
  "/images/hero/seda-community-meeting.jpg": { width: 1920, height: 1440 },
  "/images/partnerships/stakeholder-meeting.jpg": { width: 1140, height: 760 },
  "/images/partnerships/workshop.jpg": { width: 1089, height: 613 },
  "/images/field/team-group.jpg": { width: 1600, height: 1102 },
  "/images/field/site-assessment.jpg": { width: 1600, height: 1200 },
  "/images/field/site-visit.jpg": { width: 1600, height: 1200 },
  "/images/field/handover-smiles.jpg": { width: 1600, height: 1363 },
  "/images/field/elder-greeting.jpg": { width: 1600, height: 900 },
  "/images/field/meeting-address.jpg": { width: 1024, height: 800 },
  "/images/field/community-gathering.jpg": { width: 1600, height: 900 },
  "/images/field/community-address.jpg": { width: 1024, height: 576 },
  "/images/field/health-mother-baby.jpg": { width: 1024, height: 682 },
  "/images/field/pupils-with-staff.jpg": { width: 1600, height: 900 },
  "/images/field/school-distribution.jpg": { width: 1920, height: 989 },
  "/images/field/school-visit-group.jpg": { width: 1600, height: 900 },
  "/images/field/school-visit-pupils.jpg": { width: 1600, height: 1016 },
  "/images/field/team-outreach.jpg": { width: 1600, height: 1200 },
  "/images/field/outreach-mother-child.jpg": { width: 1024, height: 682 },
  "/images/field/partnership-handover.jpg": { width: 1600, height: 1528 },
  "/images/field/elder-handshake-meeting.jpg": { width: 1600, height: 900 },
  "/images/field/pupils-seda-signs.jpg": { width: 1600, height: 1067 },
  "/images/field/planning-meeting.jpg": { width: 1600, height: 1067 },
  "/images/field/community-meeting-banner.jpg": { width: 1600, height: 1067 },
  "/images/field/pupils-seda-banner.jpg": { width: 1600, height: 1067 },
  "/images/field/school-visit-laughter.jpg": { width: 1600, height: 1067 },
  "/images/field/seda-team-group.jpg": { width: 1600, height: 1102 },
  "/images/field/community-meeting-group.jpg": { width: 1600, height: 1200 },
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
