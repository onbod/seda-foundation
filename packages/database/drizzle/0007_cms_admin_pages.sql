CREATE SEQUENCE IF NOT EXISTS "pledge_reference_seq";--> statement-breakpoint
ALTER TYPE "public"."pledge_status" ADD VALUE 'CONFIRMED';--> statement-breakpoint
ALTER TYPE "public"."pledge_status" ADD VALUE 'PARTIALLY_FULFILLED';--> statement-breakpoint
ALTER TYPE "public"."pledge_status" ADD VALUE 'EXPIRED';--> statement-breakpoint
CREATE TABLE "contact_replies" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"message_id" uuid NOT NULL,
	"user_id" uuid,
	"subject" varchar(300) NOT NULL,
	"body" text NOT NULL,
	"delivery_status" varchar(20) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "gallery_albums" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(50) NOT NULL,
	"description" text,
	"display_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "gallery_albums_name_unique" UNIQUE("name")
);
--> statement-breakpoint
ALTER TABLE "pledges" ALTER COLUMN "amount" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "contact_messages" ADD COLUMN "status" varchar(20) DEFAULT 'NEW' NOT NULL;--> statement-breakpoint
ALTER TABLE "contact_messages" ADD COLUMN "admin_notes" text;--> statement-breakpoint
ALTER TABLE "contact_messages" ADD COLUMN "replied_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "contact_messages" ADD COLUMN "archived_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "contact_messages" ADD COLUMN "updated_at" timestamp with time zone DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "pledges" ADD COLUMN "reference" varchar(20) DEFAULT ('PLG-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('pledge_reference_seq')::text, 4, '0')) NOT NULL;--> statement-breakpoint
ALTER TABLE "pledges" ADD COLUMN "organisation" varchar(200);--> statement-breakpoint
ALTER TABLE "pledges" ADD COLUMN "pledge_type" varchar(20) DEFAULT 'FINANCIAL' NOT NULL;--> statement-breakpoint
ALTER TABLE "pledges" ADD COLUMN "in_kind_description" text;--> statement-breakpoint
ALTER TABLE "pledges" ADD COLUMN "focus_area" varchar(40);--> statement-breakpoint
ALTER TABLE "pledges" ADD COLUMN "fulfilled_amount" numeric(14, 2) DEFAULT '0' NOT NULL;--> statement-breakpoint
ALTER TABLE "pledges" ADD COLUMN "follow_up_date" varchar(10);--> statement-breakpoint
ALTER TABLE "site_settings" ADD COLUMN "short_name" varchar(100);--> statement-breakpoint
ALTER TABLE "site_settings" ADD COLUMN "description" text;--> statement-breakpoint
ALTER TABLE "site_settings" ADD COLUMN "about" text;--> statement-breakpoint
ALTER TABLE "site_settings" ADD COLUMN "vision" text;--> statement-breakpoint
ALTER TABLE "site_settings" ADD COLUMN "mission" text;--> statement-breakpoint
ALTER TABLE "site_settings" ADD COLUMN "focus_areas" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "site_settings" ADD COLUMN "working_hours" varchar(200);--> statement-breakpoint
ALTER TABLE "site_settings" ADD COLUMN "seo_keywords" varchar(500);--> statement-breakpoint
ALTER TABLE "site_settings" ADD COLUMN "allow_indexing" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "site_settings" ADD COLUMN "logo_url" varchar(1000);--> statement-breakpoint
ALTER TABLE "site_settings" ADD COLUMN "favicon_url" varchar(1000);--> statement-breakpoint
ALTER TABLE "site_settings" ADD COLUMN "social_image_url" varchar(1000);--> statement-breakpoint
ALTER TABLE "site_settings" ADD COLUMN "notification_prefs" jsonb DEFAULT '{}'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "site_settings" ADD COLUMN "donation_details" jsonb DEFAULT '{}'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "contact_replies" ADD CONSTRAINT "contact_replies_message_id_contact_messages_id_fk" FOREIGN KEY ("message_id") REFERENCES "public"."contact_messages"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contact_replies" ADD CONSTRAINT "contact_replies_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "contact_replies_message_idx" ON "contact_replies" USING btree ("message_id");--> statement-breakpoint
CREATE INDEX "contact_messages_status_idx" ON "contact_messages" USING btree ("status");--> statement-breakpoint
ALTER TABLE "pledges" ADD CONSTRAINT "pledges_reference_unique" UNIQUE("reference");;--> statement-breakpoint
-- Existing gallery categories become albums (the website's current categories first).
INSERT INTO "gallery_albums" ("name", "display_order")
SELECT name, ord FROM (VALUES ('Education', 1), ('Health', 2), ('Community', 3), ('Team', 4), ('In the News', 5)) AS v(name, ord)
ON CONFLICT ("name") DO NOTHING;--> statement-breakpoint
INSERT INTO "gallery_albums" ("name", "display_order")
SELECT DISTINCT "category", 100 FROM "gallery_photos"
ON CONFLICT ("name") DO NOTHING;--> statement-breakpoint
-- Messages already marked read count as in review.
UPDATE "contact_messages" SET "status" = 'IN_REVIEW' WHERE "is_read" = true AND "status" = 'NEW';