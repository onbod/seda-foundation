import type { BoardMemberDto, GalleryPhotoDto, HeroSlideDto, Paginated } from "@dbc/types";
import { apiFetch } from "@/lib/api";
import { MEMBERS, type Member } from "@/content/members";
import { GALLERY_CATEGORIES, GALLERY_PHOTOS, type GalleryCategory, type GalleryPhoto } from "@/content/gallery";

/**
 * Website content managed in the CMS (board members, gallery photos, hero
 * slides). Each loader returns the CMS items when the API has some, and the
 * content bundled with the site (src/content/*) when the API is unreachable
 * or the CMS list is still empty, so the site never shows a blank section.
 */
async function fromCms<T>(path: string): Promise<T[]> {
  try {
    const res = await apiFetch<Paginated<T>>(path, { params: { pageSize: 200 } });
    return res.items ?? [];
  } catch {
    return [];
  }
}

export async function getBoardMembers(): Promise<Member[]> {
  const items = await fromCms<BoardMemberDto>("/board-members");
  if (!items.length) return MEMBERS;
  return items.map((m) => ({
    name: m.name,
    role: m.role,
    photo: m.photoUrl || undefined,
    bio: m.bio || undefined,
    profile:
      m.profileSections?.length || m.tagline
        ? { tagline: m.tagline || undefined, sections: m.profileSections ?? [] }
        : undefined,
  }));
}

/**
 * The gallery's album filters, in the order set in the CMS (Gallery > Albums).
 * Only albums holding published photos are listed; the bundled list is the fallback.
 */
export async function getGalleryAlbums(photos: GalleryPhoto[]): Promise<GalleryCategory[]> {
  const used = new Set(photos.map((p) => p.category));
  try {
    const albums = await apiFetch<{ name: string; photoCount: number }[]>("/gallery-albums");
    const names = albums.map((a) => a.name).filter((n) => used.has(n));
    if (names.length) return names;
  } catch {
    // API unreachable: fall back below.
  }
  return GALLERY_CATEGORIES.filter((c) => used.has(c));
}

export async function getGalleryPhotos(): Promise<GalleryPhoto[]> {
  const items = await fromCms<GalleryPhotoDto>("/gallery-photos");
  if (!items.length) return GALLERY_PHOTOS;
  return items.map((p) => ({
    src: p.imageUrl,
    // Unknown sizes fall back to a common 3:2 landscape shape.
    width: p.width ?? 1600,
    height: p.height ?? 1067,
    alt: p.alt,
    caption: p.caption ?? "",
    // Albums are managed in the CMS, so any album name is valid.
    category: p.category,
  }));
}

export interface HeroSlide {
  src: string;
  alt: string;
  /** Tailwind object-position class (bundled slides). */
  position?: string;
  /** CSS object-position value (CMS slides), e.g. "50% 40%". */
  objectPosition?: string;
  eyebrow?: string;
  title?: string;
  highlight?: string;
  body?: string;
  primary?: { label: string; href: string };
  secondary?: { label: string; href: string };
}

/** CMS hero slides, or null to keep the slides bundled with the site. */
export async function getCmsHeroSlides(): Promise<HeroSlide[] | null> {
  const items = await fromCms<HeroSlideDto>("/hero-slides");
  if (!items.length) return null;
  const link = (label: string | null, href: string | null) => (label && href ? { label, href } : undefined);
  return items.map((s) => ({
    src: s.imageUrl,
    alt: s.alt,
    objectPosition: s.imagePosition || undefined,
    eyebrow: s.eyebrow || undefined,
    title: s.title,
    highlight: s.highlight || undefined,
    body: s.body || undefined,
    primary: link(s.primaryLabel, s.primaryHref),
    secondary: link(s.secondaryLabel, s.secondaryHref),
  }));
}
