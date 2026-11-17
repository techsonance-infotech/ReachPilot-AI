-- Migration: Assign index values to existing custom prompts grouped by campaign_id
-- Created: 2025-09-08 08:00:00
-- Purpose: Fix existing custom prompts by assigning proper index values per campaign

-- Step 1: Temporarily drop the unique constraint to allow updates
DROP INDEX IF EXISTS email_test_prompts_custom_campaign_index_unique;

-- Step 2: Update custom prompts with null index, grouped by campaign_id
WITH custom_prompts_with_index AS (
  SELECT 
    id,
    campaign_id,
    ROW_NUMBER() OVER (PARTITION BY campaign_id ORDER BY created_at ASC) + 79 as new_index
  FROM email_test_prompts 
  WHERE prompt_type = 'custom' 
    AND index IS NULL
    AND campaign_id IS NOT NULL
)
UPDATE email_test_prompts 
SET index = custom_prompts_with_index.new_index
FROM custom_prompts_with_index
WHERE email_test_prompts.id = custom_prompts_with_index.id;

-- Step 3: Recreate the unique constraint
CREATE UNIQUE INDEX email_test_prompts_custom_campaign_index_unique 
ON email_test_prompts (campaign_id, index) 
WHERE prompt_type = 'custom';
