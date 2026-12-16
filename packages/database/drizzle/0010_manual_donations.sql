CREATE SEQUENCE IF NOT EXISTS "donation_reference_seq";--> statement-breakpoint
ALTER TABLE "donations" ALTER COLUMN "reference" SET DEFAULT ('DON-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('donation_reference_seq')::text, 4, '0'));--> statement-breakpoint
ALTER TABLE "donations" ADD COLUMN "source" varchar(20) DEFAULT 'ONLINE' NOT NULL;--> statement-breakpoint
ALTER TABLE "donations" ADD COLUMN "payment_method" varchar(40);--> statement-breakpoint
ALTER TABLE "donations" ADD COLUMN "payment_reference" varchar(100);--> statement-breakpoint
ALTER TABLE "donations" ADD COLUMN "received_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "donations" ADD COLUMN "admin_notes" text;--> statement-breakpoint
ALTER TABLE "donations" ADD COLUMN "recorded_by" uuid;--> statement-breakpoint
ALTER TABLE "donations" ADD CONSTRAINT "donations_recorded_by_users_id_fk" FOREIGN KEY ("recorded_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "donations_received_idx" ON "donations" USING btree ("received_at");