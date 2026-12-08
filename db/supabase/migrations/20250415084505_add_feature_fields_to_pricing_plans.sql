alter table "public"."pricing_plans" add column "ab_tests" integer not null default 0;

alter table "public"."pricing_plans" add column "advanced_analytics" boolean not null default false;

alter table "public"."pricing_plans" add column "chat_support" boolean not null default true;

alter table "public"."pricing_plans" add column "export_capabilities" boolean not null default false;

alter table "public"."pricing_plans" add column "hubspot_integration" boolean not null default false;

alter table "public"."pricing_plans" add column "reachpilot_emails_per_month" integer not null default 0;

alter table "public"."pricing_plans" add column "reachpilot_leads_per_month" integer not null default 0;

alter table "public"."pricing_plans" add column "salesforce_integration" boolean not null default false;

alter table "public"."pricing_plans" add column "uploaded_contacts_per_month" integer not null default 0;

alter table "public"."subscription_credits" add column "ab_tests" integer not null default 0;

alter table "public"."subscription_credits" add column "advanced_analytics" boolean not null default false;

alter table "public"."subscription_credits" add column "chat_support" boolean default false;

alter table "public"."subscription_credits" add column "export_capabilities" boolean not null default false;

alter table "public"."subscription_credits" add column "hubspot_integration" boolean not null default false;

alter table "public"."subscription_credits" add column "reachpilot_emails_per_month" integer not null default 0;

alter table "public"."subscription_credits" add column "reachpilot_leads_per_month" integer not null default 0;

alter table "public"."subscription_credits" add column "salesforce_integration" boolean not null default false;

alter table "public"."subscription_credits" add column "uploaded_contacts_per_month" integer not null default 0;
