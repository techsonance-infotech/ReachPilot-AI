-- Add LinkedIn credit usage tracking fields to linkedin_accounts table
ALTER TABLE "public"."linkedin_accounts" 
ADD COLUMN "linkedin_connect_used" integer NOT NULL DEFAULT 0,
ADD COLUMN "linkedin_message_used" integer NOT NULL DEFAULT 0,
ADD COLUMN "linkedin_interact_used" integer NOT NULL DEFAULT 0,
ADD COLUMN "linkedin_follow_used" integer NOT NULL DEFAULT 0,
ADD COLUMN "linkedin_leadsearch_used" integer NOT NULL DEFAULT 0,
ADD COLUMN "usage_reset_date" timestamp with time zone DEFAULT (date_trunc('day', now()) + interval '1 day - 1 second') NOT NULL;

-- Create index for efficient queries
CREATE INDEX "idx_linkedin_accounts_usage_reset_date" ON "public"."linkedin_accounts" ("usage_reset_date");
CREATE INDEX "idx_linkedin_accounts_workspace_id" ON "public"."linkedin_accounts" ("workspace_id"); 