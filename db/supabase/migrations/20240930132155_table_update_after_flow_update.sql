alter table "public"."subscriptions"
drop constraint "subscriptions_workspace_id_fkey";

alter table "public"."subscription_credit_logs" enable row level security;

alter table "public"."subscription_credits"
drop column "campaign_credits";

alter table "public"."subscription_credits"
drop column "email_credits";

alter table "public"."subscription_credits"
drop column "sequence_credits";

alter table "public"."subscription_credits"
drop column "workspaces_credits";

alter table "public"."subscription_credits"
add column "total_campaign_credits" integer default 0;

alter table "public"."subscription_credits"
add column "total_email_credits" integer default 0;

alter table "public"."subscription_credits"
add column "total_sequence_credits" integer default 0;

alter table "public"."subscription_credits"
add column "total_workspaces_credits" integer default 0;

alter table "public"."subscription_credits" enable row level security;

alter table "public"."subscription_notifications" enable row level security;

alter table "public"."subscription_usage" enable row level security;

alter table "public"."subscriptions"
drop column "workspace_id";

alter table "public"."subscriptions"
add column "stripe_customer_id" character varying(255);

alter table "public"."subscriptions"
add column "stripe_subscription_id" character varying(255);

alter table "public"."workspaces"
add column "subscription_id" uuid default null;

alter table "public"."workspaces" add constraint "workspaces_subscription_id_fkey" FOREIGN KEY (subscription_id) REFERENCES subscriptions (id) ON DELETE CASCADE not valid;

alter table "public"."workspaces" validate constraint "workspaces_subscription_id_fkey";