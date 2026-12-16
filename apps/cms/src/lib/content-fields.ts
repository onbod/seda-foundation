import type { FieldDef } from "@/components/admin/entity-form";
import { sectionsToText, textToSections } from "@/lib/profile-text";

const ORDER_HINT = "Lower numbers show first.";

export const BOARD_MEMBER_FIELDS: FieldDef[] = [
  { name: "name", label: "Name", required: true },
  { name: "role", label: "Role", required: true, hint: "e.g. Chairman, Board Member" },
  { name: "photoUrl", label: "Photo", type: "image", hint: "Square or portrait, at least 600px wide. Leave empty to show initials." },
  { name: "bio", label: "Short bio", type: "textarea", rows: 3, hint: "One or two sentences, shown on the card." },
  { name: "tagline", label: "Profile tagline", type: "textarea", rows: 2, hint: "Shown at the top of the full profile." },
  {
    name: "profileText",
    label: "Full profile",
    type: "textarea",
    rows: 18,
    hint: 'Opened from "Read more". Start a section with "## Title", optionally with a "### Small label" line just above it. Leave a blank line between paragraphs. Start a paragraph with ">" to show it as a quote.',
  },
  { name: "isActive", label: "Show on website", type: "checkbox" },
  { name: "displayOrder", label: "Display order", type: "number", hint: ORDER_HINT },
];

/** Record from the API → form values. */
export function boardMemberToForm(m: any) {
  return { ...m, profileText: sectionsToText(m.profileSections) };
}
/** Form values → API body. */
export function boardMemberFromForm({ profileText, ...d }: Record<string, any>) {
  return { ...d, profileSections: textToSections(profileText) };
}

export const GALLERY_PHOTO_FIELDS: FieldDef[] = [
  {
    name: "imageUrl",
    label: "Photo",
    type: "image",
    required: true,
    imageExtras: (item) => ({ width: item.width ?? null, height: item.height ?? null }),
  },
  { name: "alt", label: "Description (alt text)", required: true, hint: "What the photo shows, for screen readers and search engines." },
  { name: "caption", label: "Caption", type: "textarea", rows: 2, hint: "Shown under the photo when opened." },
  {
    name: "category",
    label: "Category",
    type: "select",
    required: true,
    options: ["Education", "Health", "Community", "Team"].map((c) => ({ value: c, label: c })),
  },
  { name: "width", label: "Width (px)", type: "number", hint: "Filled in automatically for uploaded photos." },
  { name: "height", label: "Height (px)", type: "number" },
  { name: "isActive", label: "Show on website", type: "checkbox" },
  { name: "displayOrder", label: "Display order", type: "number", hint: ORDER_HINT },
];

export const HERO_SLIDE_FIELDS: FieldDef[] = [
  { name: "imageUrl", label: "Photo", type: "image", required: true, hint: "Wide photo, at least 1600px wide." },
  { name: "alt", label: "Photo description (alt text)", required: true },
  { name: "imagePosition", label: "Photo focus", hint: 'Which part stays in view when cropped, e.g. "50% 40%" (left-right, top-bottom). Leave empty for the centre.' },
  { name: "eyebrow", label: "Small label", hint: 'Short label above the headline, e.g. "Education"' },
  { name: "title", label: "Headline", required: true },
  { name: "highlight", label: "Highlighted words", hint: "Shown after the headline with a green highlight." },
  { name: "body", label: "Text", type: "textarea", rows: 3 },
  { name: "primaryLabel", label: "Main button text" },
  { name: "primaryHref", label: "Main button link", hint: "A page path like /donate or a full URL." },
  { name: "secondaryLabel", label: "Second button text" },
  { name: "secondaryHref", label: "Second button link" },
  { name: "isActive", label: "Show on website", type: "checkbox" },
  { name: "displayOrder", label: "Display order", type: "number", hint: ORDER_HINT },
];

/** Defaults for a new item: visible on the website. */
export const NEW_DEFAULTS = { isActive: true, displayOrder: 0 };
