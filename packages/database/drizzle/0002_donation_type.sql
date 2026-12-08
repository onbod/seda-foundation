ALTER TABLE "donations" ADD COLUMN "donation_type" varchar(40) DEFAULT 'GENERAL' NOT NULL;--> statement-breakpoint
ALTER TABLE "donations" ADD COLUMN "support_area" varchar(40);