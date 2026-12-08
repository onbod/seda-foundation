ALTER TABLE "campaigns" ALTER COLUMN "currency" SET DEFAULT 'SLE';--> statement-breakpoint
ALTER TABLE "donations" ALTER COLUMN "currency" SET DEFAULT 'SLE';--> statement-breakpoint
ALTER TABLE "payments" ALTER COLUMN "currency" SET DEFAULT 'SLE';--> statement-breakpoint
ALTER TABLE "site_settings" ALTER COLUMN "donation_currencies" SET DEFAULT '["SLE"]'::jsonb;