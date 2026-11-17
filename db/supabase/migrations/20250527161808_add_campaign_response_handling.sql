-- Create enums for response handling
CREATE TYPE response_type_enum AS ENUM (
    'out_of_office',
    'bounce', 
    'negative_not_interested',
    'negative_nasty_unsubscribe',
    'unsubscribe',
    'neutral_wrong_person', 
    'neutral_come_back_later',
    'positive_interested',
    'positive_with_question',
    'positive_wants_cta',
    'neutral_with_question',
    'other',
    'question_not_matched'
);

CREATE TYPE response_mode_enum AS ENUM (
    'dont_respond',
    'pattern_match',
    'manual_response', 
    'ai_research'
);

-- Create the campaign response handling table
CREATE TABLE "public"."campaign_response_handling" (
    "id" uuid DEFAULT gen_random_uuid() NOT NULL,
    "campaign_id" uuid NOT NULL,
    "workspace_id" uuid NOT NULL,
    "response_type" response_type_enum NOT NULL,
    "response_mode" response_mode_enum NOT NULL DEFAULT 'pattern_match',
    "question_pattern" text,
    "custom_message" text,
    "cta_url" text,
    "research_website" text,
    "stop_campaign" boolean DEFAULT false,
    "unsubscribe" boolean DEFAULT false,
    "cc_owner" boolean DEFAULT false,
    "priority" integer DEFAULT 0,
    "is_active" boolean DEFAULT true,
    "created_at" timestamp with time zone DEFAULT now() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

-- Add primary key
ALTER TABLE "public"."campaign_response_handling" 
ADD CONSTRAINT "campaign_response_handling_pkey" PRIMARY KEY ("id");

-- Add foreign key constraints
ALTER TABLE "public"."campaign_response_handling" 
ADD CONSTRAINT "campaign_response_handling_campaign_id_fkey" 
FOREIGN KEY ("campaign_id") REFERENCES "public"."campaigns"("id") ON DELETE CASCADE;

ALTER TABLE "public"."campaign_response_handling" 
ADD CONSTRAINT "campaign_response_handling_workspace_id_fkey" 
FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE CASCADE;

-- Add indexes
CREATE INDEX "idx_campaign_response_handling_campaign_id" 
ON "public"."campaign_response_handling" USING btree ("campaign_id");

CREATE INDEX "idx_campaign_response_handling_workspace_id" 
ON "public"."campaign_response_handling" USING btree ("workspace_id");

CREATE INDEX "idx_campaign_response_handling_response_type" 
ON "public"."campaign_response_handling" USING btree ("response_type");

CREATE INDEX "idx_campaign_response_handling_priority" 
ON "public"."campaign_response_handling" USING btree ("campaign_id", "priority");

-- Add constraint to ensure priority is positive
ALTER TABLE "public"."campaign_response_handling"
ADD CONSTRAINT "campaign_response_handling_priority_positive" 
CHECK ("priority" > 0);

-- Create trigger function for updating updated_at timestamp
CREATE OR REPLACE FUNCTION update_campaign_response_handling_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger
CREATE TRIGGER update_campaign_response_handling_updated_at
    BEFORE UPDATE ON "public"."campaign_response_handling"
    FOR EACH ROW
    EXECUTE FUNCTION update_campaign_response_handling_updated_at();

-- Grant permissions
GRANT ALL ON TABLE "public"."campaign_response_handling" TO "anon";
GRANT ALL ON TABLE "public"."campaign_response_handling" TO "authenticated";
GRANT ALL ON TABLE "public"."campaign_response_handling" TO "service_role";

-- Add RLS policies
ALTER TABLE "public"."campaign_response_handling" ENABLE ROW LEVEL SECURITY;

-- Policy for authenticated users to access their workspace data
CREATE POLICY "Users can access response handling for their workspace" 
ON "public"."campaign_response_handling"
FOR ALL USING (
    EXISTS (
        SELECT 1 FROM "public"."campaigns" 
        WHERE "campaigns"."id" = "campaign_response_handling"."campaign_id" 
        AND "campaigns"."workspace_id" = "campaign_response_handling"."workspace_id"
    )
); 