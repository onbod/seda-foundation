CREATE TABLE "analytics_salts" (
	"day" date PRIMARY KEY NOT NULL,
	"salt" varchar(64) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "page_views" (
	"id" uuid PRIMARY KEY NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"path" varchar(500) NOT NULL,
	"visitor_hash" varchar(64) NOT NULL,
	"session_id" uuid NOT NULL,
	"is_entry" boolean DEFAULT false NOT NULL,
	"source" varchar(20) NOT NULL,
	"referrer_host" varchar(200),
	"device" varchar(10) NOT NULL,
	"browser" varchar(30) NOT NULL,
	"os" varchar(30) NOT NULL,
	"country" varchar(2),
	"region" varchar(100),
	"city" varchar(100),
	"engaged_ms" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE INDEX "page_views_created_idx" ON "page_views" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "page_views_path_created_idx" ON "page_views" USING btree ("path","created_at");--> statement-breakpoint
CREATE INDEX "page_views_visitor_created_idx" ON "page_views" USING btree ("visitor_hash","created_at");--> statement-breakpoint
CREATE INDEX "page_views_session_idx" ON "page_views" USING btree ("session_id");