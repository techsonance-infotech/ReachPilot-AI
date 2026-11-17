-- Add organization_locations column as a string array
ALTER TABLE "public"."campaign_companies" 
ADD COLUMN "organization_locations" text[] DEFAULT NULL;

-- Add comment to explain the column
COMMENT ON COLUMN "public"."campaign_companies"."organization_locations" IS 'Array of company headquarters locations to filter leads by'; 