alter table "public"."campaign_companies" drop constraint "campaign_companies_workspace_id_fkey";

alter table "public"."campaign_contacts" drop constraint "campaign_contacts_workspace_id_fkey";

alter table "public"."campaign_videos" drop constraint "campaign_videos_workspace_id_fkey";

alter table "public"."campaigns" drop constraint "campaigns_workspace_id_fkey";

alter table "public"."company_details" drop constraint "company_details_workspace_id_fkey";

alter table "public"."email_metrics" drop constraint "email_metrics_workspace_id_fkey";

alter table "public"."email_responses" drop constraint "email_responses_workspace_id_fkey";

alter table "public"."emails" drop constraint "emails_workspace_id_fkey";

alter table "public"."error_messages" drop constraint "error_messages_workspace_id_fkey";

alter table "public"."hubspot_auth" drop constraint "hubspot_auth_workspace_id_fkey";

alter table "public"."hubspot_contact_lists" drop constraint "hubspot_contact_lists_workspace_id_fkey";

alter table "public"."hubspot_contacts" drop constraint "hubspot_contacts_workspace_id_fkey";

alter table "public"."hubspot_sync_log_details" drop constraint "hubspot_sync_log_details_workspace_id_fkey";

alter table "public"."hubspot_sync_logs" drop constraint "hubspot_sync_logs_workspace_id_fkey";

alter table "public"."imported_contacts" drop constraint "imported_contacts_workspace_id_fkey";

alter table "public"."imported_domains" drop constraint "imported_domains_workspace_id_fkey";

alter table "public"."linkedin_accounts" drop constraint "linkedin_accounts_workspace_id_fkey";

alter table "public"."lists" drop constraint "lists_workspace_id_fkey";

alter table "public"."mailboxes" drop constraint "mailboxes_workspace_id_fkey";

alter table "public"."salesforce_auth" drop constraint "salesforce_auth_workspace_id_fkey";

alter table "public"."salesforce_campaign_members" drop constraint "salesforce_campaign_members_workspace_id_fkey";

alter table "public"."salesforce_campaigns" drop constraint "salesforce_campaigns_workspace_id_fkey";

alter table "public"."salesforce_sync_logs" drop constraint "salesforce_sync_logs_workspace_id_fkey";

alter table "public"."seller_personas" drop constraint "seller_personas_workspace_id_fkey";

alter table "public"."campaign_companies" add constraint "campaign_companies_workspace_id_fkey" FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE not valid;

alter table "public"."campaign_companies" validate constraint "campaign_companies_workspace_id_fkey";

alter table "public"."campaign_contacts" add constraint "campaign_contacts_workspace_id_fkey" FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE not valid;

alter table "public"."campaign_contacts" validate constraint "campaign_contacts_workspace_id_fkey";

alter table "public"."campaign_videos" add constraint "campaign_videos_workspace_id_fkey" FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE not valid;

alter table "public"."campaign_videos" validate constraint "campaign_videos_workspace_id_fkey";

alter table "public"."campaigns" add constraint "campaigns_workspace_id_fkey" FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE not valid;

alter table "public"."campaigns" validate constraint "campaigns_workspace_id_fkey";

alter table "public"."company_details" add constraint "company_details_workspace_id_fkey" FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE not valid;

alter table "public"."company_details" validate constraint "company_details_workspace_id_fkey";

alter table "public"."email_metrics" add constraint "email_metrics_workspace_id_fkey" FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE not valid;

alter table "public"."email_metrics" validate constraint "email_metrics_workspace_id_fkey";

alter table "public"."email_responses" add constraint "email_responses_workspace_id_fkey" FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE not valid;

alter table "public"."email_responses" validate constraint "email_responses_workspace_id_fkey";

alter table "public"."emails" add constraint "emails_workspace_id_fkey" FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE not valid;

alter table "public"."emails" validate constraint "emails_workspace_id_fkey";

alter table "public"."error_messages" add constraint "error_messages_workspace_id_fkey" FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE not valid;

alter table "public"."error_messages" validate constraint "error_messages_workspace_id_fkey";

alter table "public"."hubspot_auth" add constraint "hubspot_auth_workspace_id_fkey" FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE not valid;

alter table "public"."hubspot_auth" validate constraint "hubspot_auth_workspace_id_fkey";

alter table "public"."hubspot_contact_lists" add constraint "hubspot_contact_lists_workspace_id_fkey" FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE not valid;

alter table "public"."hubspot_contact_lists" validate constraint "hubspot_contact_lists_workspace_id_fkey";

alter table "public"."hubspot_contacts" add constraint "hubspot_contacts_workspace_id_fkey" FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE not valid;

alter table "public"."hubspot_contacts" validate constraint "hubspot_contacts_workspace_id_fkey";

alter table "public"."hubspot_sync_log_details" add constraint "hubspot_sync_log_details_workspace_id_fkey" FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE not valid;

alter table "public"."hubspot_sync_log_details" validate constraint "hubspot_sync_log_details_workspace_id_fkey";

alter table "public"."hubspot_sync_logs" add constraint "hubspot_sync_logs_workspace_id_fkey" FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE not valid;

alter table "public"."hubspot_sync_logs" validate constraint "hubspot_sync_logs_workspace_id_fkey";

alter table "public"."imported_contacts" add constraint "imported_contacts_workspace_id_fkey" FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE not valid;

alter table "public"."imported_contacts" validate constraint "imported_contacts_workspace_id_fkey";

alter table "public"."imported_domains" add constraint "imported_domains_workspace_id_fkey" FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE not valid;

alter table "public"."imported_domains" validate constraint "imported_domains_workspace_id_fkey";

alter table "public"."linkedin_accounts" add constraint "linkedin_accounts_workspace_id_fkey" FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE not valid;

alter table "public"."linkedin_accounts" validate constraint "linkedin_accounts_workspace_id_fkey";

alter table "public"."lists" add constraint "lists_workspace_id_fkey" FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE not valid;

alter table "public"."lists" validate constraint "lists_workspace_id_fkey";

alter table "public"."mailboxes" add constraint "mailboxes_workspace_id_fkey" FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE not valid;

alter table "public"."mailboxes" validate constraint "mailboxes_workspace_id_fkey";

alter table "public"."salesforce_auth" add constraint "salesforce_auth_workspace_id_fkey" FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE not valid;

alter table "public"."salesforce_auth" validate constraint "salesforce_auth_workspace_id_fkey";

alter table "public"."salesforce_campaign_members" add constraint "salesforce_campaign_members_workspace_id_fkey" FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE not valid;

alter table "public"."salesforce_campaign_members" validate constraint "salesforce_campaign_members_workspace_id_fkey";

alter table "public"."salesforce_campaigns" add constraint "salesforce_campaigns_workspace_id_fkey" FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE not valid;

alter table "public"."salesforce_campaigns" validate constraint "salesforce_campaigns_workspace_id_fkey";

alter table "public"."salesforce_sync_logs" add constraint "salesforce_sync_logs_workspace_id_fkey" FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE not valid;

alter table "public"."salesforce_sync_logs" validate constraint "salesforce_sync_logs_workspace_id_fkey";

alter table "public"."seller_personas" add constraint "seller_personas_workspace_id_fkey" FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE not valid;

alter table "public"."seller_personas" validate constraint "seller_personas_workspace_id_fkey";


