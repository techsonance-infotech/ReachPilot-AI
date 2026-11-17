-- Add freeform prompt fields to email_test_prompts table
-- These fields will store author-specific instructions for freeform campaigns
ALTER TABLE "public"."email_test_prompts"
ADD COLUMN "freeform_subject_prompt" text DEFAULT NULL,
ADD COLUMN "freeform_body_prompt" text DEFAULT NULL;

-- Add comments for documentation
COMMENT ON COLUMN "public"."email_test_prompts"."freeform_subject_prompt" IS 'Subject prompt template for freeform campaigns with author-specific styling instructions';

COMMENT ON COLUMN "public"."email_test_prompts"."freeform_body_prompt" IS 'Body prompt template for freeform campaigns with author-specific styling instructions';

-- Create indexes for performance on new columns
CREATE INDEX "idx_email_test_prompts_freeform_subject" ON "public"."email_test_prompts" ("freeform_subject_prompt")
WHERE
  "freeform_subject_prompt" IS NOT NULL;

CREATE INDEX "idx_email_test_prompts_freeform_body" ON "public"."email_test_prompts" ("freeform_body_prompt")
WHERE
  "freeform_body_prompt" IS NOT NULL;