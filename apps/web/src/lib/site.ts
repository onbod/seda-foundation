import type { Metadata } from "next";

/** Site-wide constants shared by metadata, the sitemap and structured data. */
/** Public-facing name (not a statement of the legal registered name). */
export const SITE_NAME = "Social and Economic Development for Africa Foundation";
export const SITE_SHORT_NAME = "SEDA";
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://sedaafricafoundation.org";
export const DEFAULT_DESCRIPTION =
  "SEDA Foundation is a non-profit NGO in Freetown, Sierra Leone, working since 2016 in agriculture, education, renewable energy, healthcare and social services.";
/** Default page title: the name people search for, plus what and where. */
export const DEFAULT_TITLE = "SEDA Foundation | NGO in Sierra Leone: Social and Economic Development for Africa";
/** Search terms for the site (used in metadata and structured data). */
export const SITE_KEYWORDS = [
  "SEDA",
  "SEDA Foundation",
  "SEDA Sierra Leone",
  "Social and Economic Development for Africa",
  "NGO in Sierra Leone",
  "non-profit organisation Sierra Leone",
  "charity Sierra Leone",
  "Freetown NGO",
  "community development Sierra Leone",
  "agriculture Sierra Leone",
  "education Sierra Leone",
  "healthcare Sierra Leone",
  "renewable energy Sierra Leone",
  "social services Sierra Leone",
  "development organisation Africa",
];
/** The supplied SEDA logo (transparent PNG, 1268×1241). */
export const LOGO_SRC = "/assets/brand/seda-logo.png";
/** Photo used when a page has no image of its own to share. */
export const DEFAULT_OG_IMAGE = "/images/hero/africa-landscape.jpg";

/**
 * Metadata for a static page: its own canonical URL plus share cards that use
 * the page's title and description (Next does not carry the page title into
 * Open Graph on its own).
 */
export function pageMetadata({
  title,
  description,
  path,
  image = DEFAULT_OG_IMAGE,
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_GB",
      url: path,
      title: `${title} | ${SITE_SHORT_NAME}`,
      description,
      images: [image],
    },
    twitter: { card: "summary_large_image", title: `${title} | ${SITE_SHORT_NAME}`, description, images: [image] },
  };
}

/**
 * Contact details and social profiles shown in the header top bar.
 * PLACEHOLDERS from the navbar mockup: replace with SEDA's confirmed details
 * before launch. Set a social `href` to "" to hide that icon.
 */
/** Office address (confirmed). One line per entry. */
export const CONTACT_ADDRESS = ["13 Walpole Street", "Freetown, Sierra Leone"] as const;
export const CONTACT_EMAIL = "info@sedaafricafoundation.org";
/** Phone numbers, shown in this order: Sierra Leone, United States, Italy. */
export const CONTACT_PHONES = ["+232 76 920 000", "+1 914 918 5695", "+39 329 366 1921"] as const;
/** The main (Sierra Leone) number, where only one fits. */
export const CONTACT_PHONE = CONTACT_PHONES[0];
/** A phone number as a tel: link. */
export const telHref = (phone: string) => `tel:${phone.replace(/\s/g, "")}`;
export const SOCIAL_LINKS = {
  facebook: "https://facebook.com/",
  instagram: "https://instagram.com/",
  linkedin: "https://linkedin.com/",
  x: "https://x.com/",
  youtube: "https://youtube.com/",
} as const;

/**
 * Donation payment details shown on /donate.
 * PLACEHOLDERS from the donate page mockup. Replace every value with SEDA's
 * confirmed details, then set `confirmed: true`. Until then, production builds
 * hide the numbers ("Details coming soon") so no donor can send money to a
 * placeholder account; development shows them marked as placeholders.
 */
export const DONATION_DETAILS = {
  // Set to true at the owner's request so the details show on the live site.
  // The values below are STILL the mockup placeholders: replace them with
  // SEDA's real numbers and account before launch.
  confirmed: true,
  mobileMoney: [
    { provider: "Orange Money", number: "+232 76 123 456" },
    { provider: "Afrimoney", number: "+232 88 123 456" },
  ],
  /** One entry per bank account; add as many as needed. */
  banks: [
    {
      bankName: "Sierra Leone Commercial Bank (SLCB)",
      accountName: "Social and Economic Development for Africa Foundation (SEDA)",
      accountNumber: "012345678912",
      branch: "Freetown Main Branch",
    },
  ],
} as const;
