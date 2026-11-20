import {
  pgTable,
  uuid,
  text,
  varchar,
  bigint,
  timestamp,
  index,
  integer,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { users } from "./auth";

export const mediaFolders = pgTable("media_folders", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 200 }).notNull(),
  slug: varchar("slug", { length: 220 }).notNull().unique(),
  parentId: uuid("parent_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const media = pgTable(
  "media",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    folderId: uuid("folder_id").references(() => mediaFolders.id, { onDelete: "set null" }),
    storageKey: varchar("storage_key", { length: 500 }).notNull().unique(),
    filename: varchar("filename", { length: 300 }).notNull(),
    originalName: varchar("original_name", { length: 300 }).notNull(),
    mimeType: varchar("mime_type", { length: 100 }).notNull(),
    sizeBytes: bigint("size_bytes", { mode: "number" }).notNull(),
    width: integer("width"),
    height: integer("height"),
    url: text("url").notNull(),
    altText: varchar("alt_text", { length: 300 }),
    caption: text("caption"),
    uploadedById: uuid("uploaded_by_id").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("media_folder_idx").on(t.folderId),
    index("media_created_idx").on(t.createdAt),
  ],
);

export const mediaFoldersRelations = relations(mediaFolders, ({ many, one }) => ({
  media: many(media),
  parent: one(mediaFolders, {
    fields: [mediaFolders.parentId],
    references: [mediaFolders.id],
  }),
}));

export const mediaRelations = relations(media, ({ one }) => ({
  folder: one(mediaFolders, { fields: [media.folderId], references: [mediaFolders.id] }),
  uploader: one(users, { fields: [media.uploadedById], references: [users.id] }),
}));
