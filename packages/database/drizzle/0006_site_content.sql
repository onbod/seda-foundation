CREATE TABLE "board_members" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(200) NOT NULL,
	"role" varchar(200) NOT NULL,
	"photo_url" varchar(1000),
	"bio" text,
	"tagline" text,
	"profile_sections" jsonb,
	"is_active" boolean DEFAULT true NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "gallery_photos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"image_url" varchar(1000) NOT NULL,
	"width" integer,
	"height" integer,
	"alt" varchar(500) NOT NULL,
	"caption" text,
	"category" varchar(50) NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "hero_slides" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"image_url" varchar(1000) NOT NULL,
	"image_position" varchar(50),
	"alt" varchar(500) NOT NULL,
	"eyebrow" varchar(100),
	"title" varchar(200) NOT NULL,
	"highlight" varchar(200),
	"body" text,
	"primary_label" varchar(100),
	"primary_href" varchar(500),
	"secondary_label" varchar(100),
	"secondary_href" varchar(500),
	"is_active" boolean DEFAULT true NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "board_members_order_idx" ON "board_members" USING btree ("is_active","display_order");--> statement-breakpoint
CREATE INDEX "gallery_photos_order_idx" ON "gallery_photos" USING btree ("is_active","display_order");--> statement-breakpoint
CREATE INDEX "hero_slides_order_idx" ON "hero_slides" USING btree ("is_active","display_order");