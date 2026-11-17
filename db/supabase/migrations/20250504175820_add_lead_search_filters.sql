-- Add include_similar_titles column with default value true
ALTER TABLE "public"."campaign_companies" 
ADD COLUMN "include_similar_titles" boolean DEFAULT true;

-- Add job_seniorities column as a string array
ALTER TABLE "public"."campaign_companies" 
ADD COLUMN "job_seniorities" text[] DEFAULT NULL;

-- Add comment to explain the columns
COMMENT ON COLUMN "public"."campaign_companies"."include_similar_titles" IS 'Whether to include similar job titles when searching for leads';
COMMENT ON COLUMN "public"."campaign_companies"."job_seniorities" IS 'Array of job seniority levels to filter leads by'; 