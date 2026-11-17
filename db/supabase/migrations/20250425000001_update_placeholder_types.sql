-- Step 1: Drop existing enum constraints
ALTER TABLE "public"."placeholders" 
ALTER COLUMN "type" DROP DEFAULT;

-- Step 2: Convert any existing placeholders with removed types
-- Convert 'text' type placeholders to 'system' type
UPDATE "public"."placeholders" 
SET "type" = 'system'
WHERE "type" = 'text';

-- Convert 'research-use' type placeholders to 'research-mention' type
UPDATE "public"."placeholders" 
SET "type" = 'research-mention'
WHERE "type" = 'research-use';

-- Step 3: Create a new enum without the removed types
CREATE TYPE "public"."placeholder_type_new" AS ENUM ('system', 'research-mention');

-- Step 4: Update the placeholders table to use the new enum
ALTER TABLE "public"."placeholders" 
ALTER COLUMN "type" TYPE "public"."placeholder_type_new" 
USING "type"::text::"public"."placeholder_type_new";

-- Step 5: Drop the old enum type
DROP TYPE "public"."placeholder_type";

-- Step 6: Rename the new enum to the original name
ALTER TYPE "public"."placeholder_type_new" RENAME TO "placeholder_type"; 