-- Add the mapped_columns JSONB column to the lists table to store information about mapped columns
ALTER TABLE "public"."lists" ADD COLUMN "mapped_columns" JSONB;

-- Comment explaining the structure of the mapped_columns field
COMMENT ON COLUMN "public"."lists"."mapped_columns" IS 'JSON object storing information about mapped columns during import: { "email": {"type": "default", "mapped": true}, "custom_field1": {"type": "custom", "mapped": true}, etc}'; 