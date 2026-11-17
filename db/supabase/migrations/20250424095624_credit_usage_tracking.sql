create type "public"."credit_type" as enum ('bundle_credits', 'account_fit_analysis', 'video_credits', 'email_warmup_credits', 'lead_enrichment_credits', 'customer_fit_credits', 'lead_search_credits', 'one_time_setup_credits');

create table "public"."credit_usage_transactions" (
    "id" uuid not null default gen_random_uuid(),
    "created_at" timestamp with time zone not null default now(),
    "amount" integer not null,
    "description" text,
    "credit_type" credit_type not null,
    "subscription_id" uuid not null
);


alter table "public"."credit_usage_transactions" enable row level security;

alter table "public"."subscription_credit_usages" add column "account_fit_analysis" integer not null default 0;

alter table "public"."subscription_credit_usages" add column "bundle_credits" integer not null default 0;

alter table "public"."subscription_credit_usages" add column "customer_fit_credits" integer not null default 0;

alter table "public"."subscription_credit_usages" add column "email_warmup_credits" integer not null default 0;

alter table "public"."subscription_credit_usages" add column "lead_enrichment_credits" integer not null default 0;

alter table "public"."subscription_credit_usages" add column "lead_search_credits" integer not null default 0;

alter table "public"."subscription_credit_usages" add column "one_time_setup_credits" integer not null default 0;

alter table "public"."subscription_credit_usages" add column "video_credits" integer not null default 0;

CREATE UNIQUE INDEX credit_transactions_pkey ON public.credit_usage_transactions USING btree (id);

alter table "public"."credit_usage_transactions" add constraint "credit_transactions_pkey" PRIMARY KEY using index "credit_transactions_pkey";

alter table "public"."credit_usage_transactions" add constraint "credit_usage_transactions_subscription_id_fkey" FOREIGN KEY (subscription_id) REFERENCES subscriptions(id) ON DELETE CASCADE not valid;

alter table "public"."credit_usage_transactions" validate constraint "credit_usage_transactions_subscription_id_fkey";

set check_function_bodies = off;

CREATE OR REPLACE FUNCTION public.track_credit_usage_count()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$BEGIN
    -- Build and execute the dynamic UPDATE
    EXECUTE format(
        'UPDATE subscription_credit_usages SET %I = %I + $1 WHERE subscription_id = $2',
        new.credit_type,
        new.credit_type
    )
    USING new.amount, new.subscription_id;

    RETURN new;
END;$function$
;

grant delete on table "public"."credit_usage_transactions" to "anon";

grant insert on table "public"."credit_usage_transactions" to "anon";

grant references on table "public"."credit_usage_transactions" to "anon";

grant select on table "public"."credit_usage_transactions" to "anon";

grant trigger on table "public"."credit_usage_transactions" to "anon";

grant truncate on table "public"."credit_usage_transactions" to "anon";

grant update on table "public"."credit_usage_transactions" to "anon";

grant delete on table "public"."credit_usage_transactions" to "authenticated";

grant insert on table "public"."credit_usage_transactions" to "authenticated";

grant references on table "public"."credit_usage_transactions" to "authenticated";

grant select on table "public"."credit_usage_transactions" to "authenticated";

grant trigger on table "public"."credit_usage_transactions" to "authenticated";

grant truncate on table "public"."credit_usage_transactions" to "authenticated";

grant update on table "public"."credit_usage_transactions" to "authenticated";

grant delete on table "public"."credit_usage_transactions" to "service_role";

grant insert on table "public"."credit_usage_transactions" to "service_role";

grant references on table "public"."credit_usage_transactions" to "service_role";

grant select on table "public"."credit_usage_transactions" to "service_role";

grant trigger on table "public"."credit_usage_transactions" to "service_role";

grant truncate on table "public"."credit_usage_transactions" to "service_role";

grant update on table "public"."credit_usage_transactions" to "service_role";

CREATE TRIGGER track_credit_usage_count AFTER INSERT ON public.credit_usage_transactions FOR EACH ROW EXECUTE FUNCTION track_credit_usage_count();


