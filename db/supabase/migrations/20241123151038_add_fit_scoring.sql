alter table "public"."campaign_companies" add column "fit_scoring_filters" jsonb;

alter table "public"."campaign_contacts" add column "company_fit_score" numeric;

alter table "public"."campaign_contacts" add column "customer_fit_score" numeric;
