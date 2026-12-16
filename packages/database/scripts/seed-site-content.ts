/**
 * Copies the board members and gallery photos bundled with the website
 * (apps/web/src/content) into the CMS tables, so staff start from what the
 * site shows today instead of an empty list.
 *
 * Safe to re-run: a table that already has rows is left untouched.
 *
 *   pnpm --filter @dbc/database seed:site-content
 *
 * Needs DATABASE_URL (read from the repo-root .env if not set).
 */
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { createDb } from "../src/client";
import { boardMembers, galleryPhotos } from "../src/schema";
import { MEMBERS } from "../../../apps/web/src/content/members";
import { GALLERY_PHOTOS } from "../../../apps/web/src/content/gallery";

// Run from packages/database (pnpm --filter does this), like drizzle.config.ts.
const rootEnv = resolve(process.cwd(), "../../.env");
if (!process.env.DATABASE_URL && existsSync(rootEnv)) process.loadEnvFile(rootEnv);

async function main() {
  const db = createDb();

  const existingMembers = await db.select({ id: boardMembers.id }).from(boardMembers).limit(1);
  if (existingMembers.length) {
    console.log("board_members already has rows: skipped");
  } else {
    await db.insert(boardMembers).values(
      MEMBERS.map((m, i) => ({
        name: m.name,
        role: m.role,
        photoUrl: m.photo ?? null,
        bio: m.bio ?? null,
        tagline: m.profile?.tagline ?? null,
        profileSections: m.profile?.sections ?? null,
        displayOrder: i * 10,
      })),
    );
    console.log(`board_members: added ${MEMBERS.length}`);
  }

  const existingPhotos = await db.select({ id: galleryPhotos.id }).from(galleryPhotos).limit(1);
  if (existingPhotos.length) {
    console.log("gallery_photos already has rows: skipped");
  } else {
    await db.insert(galleryPhotos).values(
      GALLERY_PHOTOS.map((p, i) => ({
        imageUrl: p.src,
        width: p.width,
        height: p.height,
        alt: p.alt,
        caption: p.caption,
        category: p.category,
        displayOrder: i * 10,
      })),
    );
    console.log(`gallery_photos: added ${GALLERY_PHOTOS.length}`);
  }
}

main().then(
  () => process.exit(0),
  (err) => {
    console.error(err);
    process.exit(1);
  },
);
