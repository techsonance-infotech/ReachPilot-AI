ALTER TABLE "public"."salesforce_campaign_members"
    DROP CONSTRAINT IF EXISTS "salesforce_campaign_members_campaign_member_id_key";

ALTER TABLE "public"."salesforce_campaigns"
    DROP CONSTRAINT IF EXISTS "salesforce_campaigns_campaign_id_key";

ALTER TABLE "public"."hubspot_contact_lists"
    ADD CONSTRAINT "hubspot_contact_lists_workspace_id_list_id_key" UNIQUE ("workspace_id", "list_id");

ALTER TABLE "public"."hubspot_contacts"
    ADD CONSTRAINT "hubspot_contacts_workspace_id_list_id_contact_id_key" UNIQUE ("workspace_id", "list_id", "contact_id");

ALTER TABLE "public"."salesforce_campaign_members"
    ADD CONSTRAINT "salesforce_campaign_members_campaign_member_id_workspace_id_campaign_id_key" UNIQUE ("campaign_member_id", "workspace_id", "campaign_id");

ALTER TABLE "public"."salesforce_campaigns"
    ADD CONSTRAINT "salesforce_campaigns_campaign_id_workspace_id_key" UNIQUE ("campaign_id", "workspace_id");
