-- This migration updates existing research-mention placeholders to the new schema format

-- Update existing research-mention placeholders conditions format
UPDATE "public"."placeholders"
SET "conditions" = (
  SELECT jsonb_agg(
    jsonb_build_object(
      'type', condition->'type',
      'research_about', condition->'if',
      'true_text', condition->'then',
      'false_text', ''
    )
  )
  FROM jsonb_array_elements(conditions) AS condition
)
WHERE "type" = 'research-mention' 
  AND conditions IS NOT NULL
  AND jsonb_array_length(conditions) > 0
  AND jsonb_typeof(conditions) = 'array';

-- Add comment to explain the schema change
COMMENT ON TABLE "public"."placeholders" IS 'Research placeholders now use research_about, true_text, and false_text fields instead of if/then'; 