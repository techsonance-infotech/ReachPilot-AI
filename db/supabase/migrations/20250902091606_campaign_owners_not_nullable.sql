-- Step 1: Update existing campaigns to have workspace owner as campaign owner
UPDATE campaigns 
SET campaign_owners = ARRAY[auth.users.email]
FROM workspaces 
JOIN auth.users ON workspaces.owner_id = auth.users.id
WHERE campaigns.workspace_id = workspaces.id 
  AND (campaigns.campaign_owners IS NULL OR array_length(campaigns.campaign_owners, 1) = 0)
  AND auth.users.email IS NOT NULL;

-- Step 2: For campaigns where workspace owner email is null, set to empty array
UPDATE campaigns 
SET campaign_owners = '{}'
WHERE campaign_owners IS NULL;


alter table "public"."campaigns" alter column "campaign_owners" set default '{}'::text[];

alter table "public"."campaigns" alter column "campaign_owners" set not null;


