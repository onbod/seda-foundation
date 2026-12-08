import type { Metadata } from "next";

/** Site-wide constants shared by metadata, the sitemap and structured data. */
export const SITE_NAME = "Dream Big for Children";
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://dreambigforchildren.org";
export const DEFAULT_DESCRIPTION =
  "Dream Big for Children protects, educates and empowers children and communities in Bo District, Sierra Leone.";
/** 1920×1080 photo used when a page has no image of its own to share. */
export const DEFAULT_OG_IMAGE = "/images/HeaderImage2.jpg";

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
      title: `${title} | ${SITE_NAME}`,
      description,
      images: [image],
    },
    twitter: { card: "summary_large_image", title: `${title} | ${SITE_NAME}`, description, images: [image] },
  };
}
