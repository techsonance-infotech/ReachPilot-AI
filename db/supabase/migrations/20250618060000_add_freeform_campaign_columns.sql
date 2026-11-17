-- Add columns to store freeform campaign data
ALTER TABLE "public"."campaigns" 
ADD COLUMN "freeform_target_audience" text DEFAULT NULL,
ADD COLUMN "freeform_sample_subject" text DEFAULT NULL,
ADD COLUMN "freeform_sample_body" text DEFAULT NULL,
ADD COLUMN "freeform_context_description" text DEFAULT NULL,
ADD COLUMN "is_freeform_campaign" boolean DEFAULT false;

-- Create indexes for performance
CREATE INDEX "idx_campaigns_is_freeform" ON "public"."campaigns" ("is_freeform_campaign");

-- Add comments for documentation
COMMENT ON COLUMN "public"."campaigns"."freeform_target_audience" IS 'Target audience for freeform campaigns (e.g., VCs, Angel Investors, CTOs who attended webinar)';
COMMENT ON COLUMN "public"."campaigns"."freeform_sample_subject" IS 'Sample email subject line for freeform campaigns';
COMMENT ON COLUMN "public"."campaigns"."freeform_sample_body" IS 'Sample email body content for freeform campaigns';
COMMENT ON COLUMN "public"."campaigns"."freeform_context_description" IS 'Campaign context/purpose description for freeform campaigns';
COMMENT ON COLUMN "public"."campaigns"."is_freeform_campaign" IS 'Flag to indicate if this is a freeform campaign (fundraising, events, custom outreach)'; 