CREATE TYPE "public"."pledge_status" AS ENUM('NEW', 'CONTACTED', 'FULFILLED', 'CANCELLED');--> statement-breakpoint
CREATE TABLE "pledges" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(200) NOT NULL,
	"email" varchar(320) NOT NULL,
	"phone" varchar(50),
	"amount" numeric(14, 2) NOT NULL,
	"currency" varchar(3) DEFAULT 'SLE' NOT NULL,
	"frequency" varchar(30) NOT NULL,
	"payment_method" varchar(50),
	"expected_date" varchar(10),
	"message" text,
	"status" "pledge_status" DEFAULT 'NEW' NOT NULL,
	"admin_notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "pledges_created_idx" ON "pledges" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "pledges_status_idx" ON "pledges" USING btree ("status");