/**
 * Copies the website content bundled with the site (apps/web/src/content)
 * into the CMS database, so the website reads it from the backend and staff
 * manage it in the CMS from then on:
 *
 * - board members           (content/members.ts)
 * - gallery albums + photos (content/gallery.ts)
 * - home hero slides        (content/hero-slides.ts)
 * - news articles           (content/news.json), with their categories and
 *   images (registered in the media library under their existing /images URL)
 *
 *   pnpm --filter @dbc/database seed:site-content            # add what's missing
 *   pnpm --filter @dbc/database seed:site-content --update   # also overwrite matches
 *
 * Safe to re-run. Rows are matched on a natural key (board member name, photo
 * or slide image URL, album name, news/category slug, media URL):
 * - missing rows are added, after the rows already there;
 * - existing rows are left as they are, so edits made in the CMS are kept,
 *   unless --update is given, which overwrites them with the bundled content.
 * Nothing is ever deleted. Note that a row deleted in the CMS is added again
 * if the script is re-run while it is still in the bundled content.
 *
 * Needs DATABASE_URL (read from the repo-root .env if not set).
 */
import { existsSync, readFileSync, statSync } from "node:fs";
import { basename, extname, resolve } from "node:path";
import { eq, max } from "drizzle-orm";
import { createDb } from "../src/client";
import {
  boardMembers,
  galleryAlbums,
  galleryPhotos,
  heroSlides,
  media,
  news,
  newsCategories,
} from "../src/schema";
import { MEMBERS } from "../../../apps/web/src/content/members";
import { GALLERY_CATEGORIES, GALLERY_PHOTOS } from "../../../apps/web/src/content/gallery";
import { STORY_SLIDES } from "../../../apps/web/src/content/hero-slides";

// Run from packages/database (pnpm --filter does this), like drizzle.config.ts.
const repoRoot = resolve(process.cwd(), "../..");
const rootEnv = resolve(repoRoot, ".env");
if (!process.env.DATABASE_URL && existsSync(rootEnv)) process.loadEnvFile(rootEnv);

const UPDATE = process.argv.includes("--update");
const WEB_PUBLIC = resolve(repoRoot, "apps/web/public");

interface NewsArticle {
  slug: string;
  title: string;
  summary: string;
  body: string;
  image: string;
  imageAlt: string;
  category: string;
  categorySlug: string;
  publishedAt: string;
  featured?: boolean;
  gallery?: { url: string; alt: string; caption?: string }[];
}
const NEWS: NewsArticle[] = JSON.parse(
  readFileSync(resolve(repoRoot, "apps/web/src/content/news.json"), "utf8"),
);

type Db = ReturnType<typeof createDb>;
const counts: Record<string, { added: number; updated: number; kept: number }> = {};
function tally(table: string, what: "added" | "updated" | "kept") {
  (counts[table] ??= { added: 0, updated: 0, kept: 0 })[what]++;
}

/** Next display order after the rows already in a table. */
async function nextOrder(db: Db, table: typeof boardMembers | typeof galleryPhotos | typeof heroSlides | typeof galleryAlbums) {
  const [row] = await db.select({ m: max(table.displayOrder) }).from(table);
  return (row?.m ?? -10) + 10;
}

/** "object-[50%_40%]" (Tailwind class) -> "50% 40%" (CSS value). */
function cssPosition(cls?: string) {
  const m = cls?.match(/^object-\[(.+)\]$/);
  return m ? m[1]!.replace(/_/g, " ") : null;
}

async function seedBoard(db: Db) {
  let order = await nextOrder(db, boardMembers);
  for (const m of MEMBERS) {
    const values = {
      name: m.name,
      role: m.role,
      photoUrl: m.photo ?? null,
      bio: m.bio ?? null,
      tagline: m.profile?.tagline ?? null,
      profileSections: m.profile?.sections ?? null,
    };
    const [found] = await db.select({ id: boardMembers.id }).from(boardMembers).where(eq(boardMembers.name, m.name)).limit(1);
    if (!found) {
      await db.insert(boardMembers).values({ ...values, displayOrder: order });
      order += 10;
      tally("board_members", "added");
    } else if (UPDATE) {
      await db.update(boardMembers).set({ ...values, updatedAt: new Date() }).where(eq(boardMembers.id, found.id));
      tally("board_members", "updated");
    } else tally("board_members", "kept");
  }
}

async function seedGallery(db: Db) {
  let albumOrder = await nextOrder(db, galleryAlbums);
  for (const name of GALLERY_CATEGORIES) {
    const [found] = await db.select({ id: galleryAlbums.id }).from(galleryAlbums).where(eq(galleryAlbums.name, name)).limit(1);
    if (found) {
      tally("gallery_albums", "kept");
      continue;
    }
    await db.insert(galleryAlbums).values({ name, displayOrder: albumOrder });
    albumOrder += 10;
    tally("gallery_albums", "added");
  }

  let order = await nextOrder(db, galleryPhotos);
  for (const p of GALLERY_PHOTOS) {
    const values = { imageUrl: p.src, width: p.width, height: p.height, alt: p.alt, caption: p.caption, category: p.category };
    const [found] = await db.select({ id: galleryPhotos.id }).from(galleryPhotos).where(eq(galleryPhotos.imageUrl, p.src)).limit(1);
    if (!found) {
      await db.insert(galleryPhotos).values({ ...values, displayOrder: order });
      order += 10;
      tally("gallery_photos", "added");
    } else if (UPDATE) {
      await db.update(galleryPhotos).set({ ...values, updatedAt: new Date() }).where(eq(galleryPhotos.id, found.id));
      tally("gallery_photos", "updated");
    } else tally("gallery_photos", "kept");
  }
}

async function seedHero(db: Db) {
  let order = await nextOrder(db, heroSlides);
  for (const s of STORY_SLIDES) {
    const values = {
      imageUrl: s.src,
      imagePosition: s.objectPosition ?? cssPosition(s.position),
      alt: s.alt,
      eyebrow: s.eyebrow ?? null,
      // Some slides deliberately have no heading; the column is required, so store "".
      title: s.title ?? "",
      highlight: s.highlight ?? null,
      body: s.body ?? null,
      primaryLabel: s.primary?.label ?? null,
      primaryHref: s.primary?.href ?? null,
      secondaryLabel: s.secondary?.label ?? null,
      secondaryHref: s.secondary?.href ?? null,
    };
    const [found] = await db.select({ id: heroSlides.id }).from(heroSlides).where(eq(heroSlides.imageUrl, s.src)).limit(1);
    if (!found) {
      await db.insert(heroSlides).values({ ...values, displayOrder: order });
      order += 10;
      tally("hero_slides", "added");
    } else if (UPDATE) {
      await db.update(heroSlides).set({ ...values, updatedAt: new Date() }).where(eq(heroSlides.id, found.id));
      tally("hero_slides", "updated");
    } else tally("hero_slides", "kept");
  }
}

const MIME: Record<string, string> = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp" };

/**
 * A media-library entry for an image already served by the website
 * (e.g. /images/news/...). The file itself stays where it is.
 */
async function mediaFor(db: Db, url: string, alt: string, caption?: string) {
  const storageKey = `site${url}`;
  const [found] = await db.select({ id: media.id }).from(media).where(eq(media.storageKey, storageKey)).limit(1);
  if (found) {
    tally("media", "kept");
    return found.id;
  }
  const file = resolve(WEB_PUBLIC, `.${url}`);
  const name = basename(url);
  const [row] = await db
    .insert(media)
    .values({
      storageKey,
      filename: name,
      originalName: name,
      mimeType: MIME[extname(name).toLowerCase()] ?? "application/octet-stream",
      sizeBytes: existsSync(file) ? statSync(file).size : 0,
      url,
      altText: alt.slice(0, 300),
      caption: caption ?? null,
    })
    .returning({ id: media.id });
  tally("media", "added");
  return row!.id;
}

async function seedNews(db: Db) {
  for (const a of NEWS) {
    let [category] = await db.select({ id: newsCategories.id }).from(newsCategories).where(eq(newsCategories.slug, a.categorySlug)).limit(1);
    if (!category) {
      [category] = await db.insert(newsCategories).values({ name: a.category, slug: a.categorySlug }).returning({ id: newsCategories.id });
      tally("news_categories", "added");
    } else tally("news_categories", "kept");

    const [found] = await db.select({ id: news.id }).from(news).where(eq(news.slug, a.slug)).limit(1);
    if (found && !UPDATE) {
      tally("news", "kept");
      continue;
    }
    const featuredImageId = await mediaFor(db, a.image, a.imageAlt);
    const galleryImageIds: string[] = [];
    for (const g of a.gallery ?? []) galleryImageIds.push(await mediaFor(db, g.url, g.alt, g.caption));
    const values = {
      title: a.title,
      slug: a.slug,
      summary: a.summary,
      body: a.body,
      featuredImageId,
      categoryId: category!.id,
      galleryImageIds,
      status: "PUBLISHED" as const,
      isFeatured: Boolean(a.featured),
      // Midday in Sierra Leone (GMT), so the date never shifts in any timezone shown.
      publishedAt: new Date(`${a.publishedAt}T12:00:00Z`),
    };
    if (found) {
      await db.update(news).set({ ...values, updatedAt: new Date() }).where(eq(news.id, found.id));
      tally("news", "updated");
    } else {
      await db.insert(news).values(values);
      tally("news", "added");
    }
  }
}

async function main() {
  const db = createDb();
  console.log(UPDATE ? "Mode: add missing rows and overwrite matching ones (--update)" : "Mode: add missing rows only");
  await seedBoard(db);
  await seedGallery(db);
  await seedHero(db);
  await seedNews(db);
  for (const [table, c] of Object.entries(counts)) {
    console.log(`${table.padEnd(16)} added ${c.added}, ${UPDATE ? `updated ${c.updated}` : `kept ${c.kept}`}`);
  }
}

main().then(
  () => process.exit(0),
  (err) => {
    console.error(err);
    process.exit(1);
  },
);
