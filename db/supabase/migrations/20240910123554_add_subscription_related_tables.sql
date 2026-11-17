create table "public"."pricing_plans" (
    "id" uuid not null default uuid_generate_v4(),
    "plan_name" character varying(255) not null,
    "email_limit" integer not null,
    "campaign_limit" integer not null,
    "sequence_limit" integer not null,
    "linkedin_campaign" boolean default false,
    "gif_email" boolean default false,
    "video_email" boolean default false,
    "feedback_loop" boolean default false,
    "workspaces_limit" integer default 1,
    "newsletter" boolean default false,
    "created_at" timestamp without time zone not null default now(),
    "updated_at" timestamp without time zone not null default now()
);


alter table "public"."pricing_plans" enable row level security;

create table "public"."subscription_credit_logs" (
    "id" uuid not null default uuid_generate_v4(),
    "subscription_id" uuid not null,
    "email_credits_purchased" integer default 0,
    "campaign_credits_purchased" integer default 0,
    "sequence_credits_purchased" integer default 0,
    "workspaces_credits_purchased" integer default 0,
    "purchase_date" timestamp without time zone not null default now(),
    "created_at" timestamp without time zone not null default now()
);


alter table "public"."subscription_credit_logs" enable row level security;

create table "public"."subscription_credits" (
    "id" uuid not null default uuid_generate_v4(),
    "subscription_id" uuid not null,
    "email_credits" integer default 0,
    "campaign_credits" integer default 0,
    "sequence_credits" integer default 0,
    "workspaces_credits" integer default 0,
    "created_at" timestamp without time zone not null default now(),
    "updated_at" timestamp without time zone not null default now()
);


alter table "public"."subscription_credits" enable row level security;

create table "public"."subscription_notifications" (
    "id" uuid not null default uuid_generate_v4(),
    "subscription_id" uuid not null,
    "feature_name" character varying(50) not null,
    "notified_at" timestamp without time zone not null default now()
);


alter table "public"."subscription_notifications" enable row level security;

create table "public"."subscription_usage" (
    "id" uuid not null default uuid_generate_v4(),
    "subscription_id" uuid not null,
    "emails_used" integer default 0,
    "campaigns_used" integer default 0,
    "sequences_used" integer default 0,
    "workspaces_used" integer default 1,
    "created_at" timestamp without time zone not null default now(),
    "updated_at" timestamp without time zone not null default now()
);


alter table "public"."subscription_usage" enable row level security;

create table "public"."subscriptions" (
    "id" uuid not null default uuid_generate_v4(),
    "user_id" uuid not null,
    "plan_id" uuid not null,
    "workspace_id" uuid not null,
    "renewal_period" character varying(50) not null,
    "renewal_date" timestamp without time zone not null,
    "start_date" timestamp without time zone,
    "end_date" timestamp without time zone,
    "status" character varying(50) default 'active'::character varying,
    "auto_credit_topup" boolean default false,
    "threshold" integer default 90,
    "topup_amount" numeric(10,2) default 0,
    "created_at" timestamp without time zone not null default now(),
    "updated_at" timestamp without time zone not null default now()
);


alter table "public"."subscriptions" enable row level security;

CREATE UNIQUE INDEX pricing_plans_pkey ON public.pricing_plans USING btree (id);

CREATE UNIQUE INDEX subscription_credit_logs_pkey ON public.subscription_credit_logs USING btree (id);

CREATE UNIQUE INDEX subscription_credits_pkey ON public.subscription_credits USING btree (id);

CREATE UNIQUE INDEX subscription_notifications_pkey ON public.subscription_notifications USING btree (id);

CREATE UNIQUE INDEX subscription_usage_pkey ON public.subscription_usage USING btree (id);

CREATE UNIQUE INDEX subscriptions_pkey ON public.subscriptions USING btree (id);

alter table "public"."pricing_plans" add constraint "pricing_plans_pkey" PRIMARY KEY using index "pricing_plans_pkey";

alter table "public"."subscription_credit_logs" add constraint "subscription_credit_logs_pkey" PRIMARY KEY using index "subscription_credit_logs_pkey";

alter table "public"."subscription_credits" add constraint "subscription_credits_pkey" PRIMARY KEY using index "subscription_credits_pkey";

alter table "public"."subscription_notifications" add constraint "subscription_notifications_pkey" PRIMARY KEY using index "subscription_notifications_pkey";

alter table "public"."subscription_usage" add constraint "subscription_usage_pkey" PRIMARY KEY using index "subscription_usage_pkey";

alter table "public"."subscriptions" add constraint "subscriptions_pkey" PRIMARY KEY using index "subscriptions_pkey";

alter table "public"."subscription_credit_logs" add constraint "subscription_credit_logs_subscription_id_fkey" FOREIGN KEY (subscription_id) REFERENCES subscriptions(id) ON DELETE CASCADE not valid;

alter table "public"."subscription_credit_logs" validate constraint "subscription_credit_logs_subscription_id_fkey";

alter table "public"."subscription_credits" add constraint "subscription_credits_subscription_id_fkey" FOREIGN KEY (subscription_id) REFERENCES subscriptions(id) ON DELETE CASCADE not valid;

alter table "public"."subscription_credits" validate constraint "subscription_credits_subscription_id_fkey";

alter table "public"."subscription_notifications" add constraint "subscription_notifications_subscription_id_fkey" FOREIGN KEY (subscription_id) REFERENCES subscriptions(id) ON DELETE CASCADE not valid;

alter table "public"."subscription_notifications" validate constraint "subscription_notifications_subscription_id_fkey";

alter table "public"."subscription_usage" add constraint "subscription_usage_subscription_id_fkey" FOREIGN KEY (subscription_id) REFERENCES subscriptions(id) ON DELETE CASCADE not valid;

alter table "public"."subscription_usage" validate constraint "subscription_usage_subscription_id_fkey";

alter table "public"."subscriptions" add constraint "subscriptions_plan_id_fkey" FOREIGN KEY (plan_id) REFERENCES pricing_plans(id) ON DELETE CASCADE not valid;

alter table "public"."subscriptions" validate constraint "subscriptions_plan_id_fkey";

alter table "public"."subscriptions" add constraint "subscriptions_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE not valid;

alter table "public"."subscriptions" validate constraint "subscriptions_user_id_fkey";

alter table "public"."subscriptions" add constraint "subscriptions_workspace_id_fkey" FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE not valid;

alter table "public"."subscriptions" validate constraint "subscriptions_workspace_id_fkey";

grant delete on table "public"."pricing_plans" to "anon";

grant insert on table "public"."pricing_plans" to "anon";

grant references on table "public"."pricing_plans" to "anon";

grant select on table "public"."pricing_plans" to "anon";

grant trigger on table "public"."pricing_plans" to "anon";

grant truncate on table "public"."pricing_plans" to "anon";

grant update on table "public"."pricing_plans" to "anon";

grant delete on table "public"."pricing_plans" to "authenticated";

grant insert on table "public"."pricing_plans" to "authenticated";

grant references on table "public"."pricing_plans" to "authenticated";

grant select on table "public"."pricing_plans" to "authenticated";

grant trigger on table "public"."pricing_plans" to "authenticated";

grant truncate on table "public"."pricing_plans" to "authenticated";

grant update on table "public"."pricing_plans" to "authenticated";

grant delete on table "public"."pricing_plans" to "service_role";

grant insert on table "public"."pricing_plans" to "service_role";

grant references on table "public"."pricing_plans" to "service_role";

grant select on table "public"."pricing_plans" to "service_role";

grant trigger on table "public"."pricing_plans" to "service_role";

grant truncate on table "public"."pricing_plans" to "service_role";

grant update on table "public"."pricing_plans" to "service_role";

grant delete on table "public"."subscription_credit_logs" to "anon";

grant insert on table "public"."subscription_credit_logs" to "anon";

grant references on table "public"."subscription_credit_logs" to "anon";

grant select on table "public"."subscription_credit_logs" to "anon";

grant trigger on table "public"."subscription_credit_logs" to "anon";

grant truncate on table "public"."subscription_credit_logs" to "anon";

grant update on table "public"."subscription_credit_logs" to "anon";

grant delete on table "public"."subscription_credit_logs" to "authenticated";

grant insert on table "public"."subscription_credit_logs" to "authenticated";

grant references on table "public"."subscription_credit_logs" to "authenticated";

grant select on table "public"."subscription_credit_logs" to "authenticated";

grant trigger on table "public"."subscription_credit_logs" to "authenticated";

grant truncate on table "public"."subscription_credit_logs" to "authenticated";

grant update on table "public"."subscription_credit_logs" to "authenticated";

grant delete on table "public"."subscription_credit_logs" to "service_role";

grant insert on table "public"."subscription_credit_logs" to "service_role";

grant references on table "public"."subscription_credit_logs" to "service_role";

grant select on table "public"."subscription_credit_logs" to "service_role";

grant trigger on table "public"."subscription_credit_logs" to "service_role";

grant truncate on table "public"."subscription_credit_logs" to "service_role";

grant update on table "public"."subscription_credit_logs" to "service_role";

grant delete on table "public"."subscription_credits" to "anon";

grant insert on table "public"."subscription_credits" to "anon";

grant references on table "public"."subscription_credits" to "anon";

grant select on table "public"."subscription_credits" to "anon";

grant trigger on table "public"."subscription_credits" to "anon";

grant truncate on table "public"."subscription_credits" to "anon";

grant update on table "public"."subscription_credits" to "anon";

grant delete on table "public"."subscription_credits" to "authenticated";

grant insert on table "public"."subscription_credits" to "authenticated";

grant references on table "public"."subscription_credits" to "authenticated";

grant select on table "public"."subscription_credits" to "authenticated";

grant trigger on table "public"."subscription_credits" to "authenticated";

grant truncate on table "public"."subscription_credits" to "authenticated";

grant update on table "public"."subscription_credits" to "authenticated";

grant delete on table "public"."subscription_credits" to "service_role";

grant insert on table "public"."subscription_credits" to "service_role";

grant references on table "public"."subscription_credits" to "service_role";

grant select on table "public"."subscription_credits" to "service_role";

grant trigger on table "public"."subscription_credits" to "service_role";

grant truncate on table "public"."subscription_credits" to "service_role";

grant update on table "public"."subscription_credits" to "service_role";

grant delete on table "public"."subscription_notifications" to "anon";

grant insert on table "public"."subscription_notifications" to "anon";

grant references on table "public"."subscription_notifications" to "anon";

grant select on table "public"."subscription_notifications" to "anon";

grant trigger on table "public"."subscription_notifications" to "anon";

grant truncate on table "public"."subscription_notifications" to "anon";

grant update on table "public"."subscription_notifications" to "anon";

grant delete on table "public"."subscription_notifications" to "authenticated";

grant insert on table "public"."subscription_notifications" to "authenticated";

grant references on table "public"."subscription_notifications" to "authenticated";

grant select on table "public"."subscription_notifications" to "authenticated";

grant trigger on table "public"."subscription_notifications" to "authenticated";

grant truncate on table "public"."subscription_notifications" to "authenticated";

grant update on table "public"."subscription_notifications" to "authenticated";

grant delete on table "public"."subscription_notifications" to "service_role";

grant insert on table "public"."subscription_notifications" to "service_role";

grant references on table "public"."subscription_notifications" to "service_role";

grant select on table "public"."subscription_notifications" to "service_role";

grant trigger on table "public"."subscription_notifications" to "service_role";

grant truncate on table "public"."subscription_notifications" to "service_role";

grant update on table "public"."subscription_notifications" to "service_role";

grant delete on table "public"."subscription_usage" to "anon";

grant insert on table "public"."subscription_usage" to "anon";

grant references on table "public"."subscription_usage" to "anon";

grant select on table "public"."subscription_usage" to "anon";

grant trigger on table "public"."subscription_usage" to "anon";

grant truncate on table "public"."subscription_usage" to "anon";

grant update on table "public"."subscription_usage" to "anon";

grant delete on table "public"."subscription_usage" to "authenticated";

grant insert on table "public"."subscription_usage" to "authenticated";

grant references on table "public"."subscription_usage" to "authenticated";

grant select on table "public"."subscription_usage" to "authenticated";

grant trigger on table "public"."subscription_usage" to "authenticated";

grant truncate on table "public"."subscription_usage" to "authenticated";

grant update on table "public"."subscription_usage" to "authenticated";

grant delete on table "public"."subscription_usage" to "service_role";

grant insert on table "public"."subscription_usage" to "service_role";

grant references on table "public"."subscription_usage" to "service_role";

grant select on table "public"."subscription_usage" to "service_role";

grant trigger on table "public"."subscription_usage" to "service_role";

grant truncate on table "public"."subscription_usage" to "service_role";

grant update on table "public"."subscription_usage" to "service_role";

grant delete on table "public"."subscriptions" to "anon";

grant insert on table "public"."subscriptions" to "anon";

grant references on table "public"."subscriptions" to "anon";

grant select on table "public"."subscriptions" to "anon";

grant trigger on table "public"."subscriptions" to "anon";

grant truncate on table "public"."subscriptions" to "anon";

grant update on table "public"."subscriptions" to "anon";

grant delete on table "public"."subscriptions" to "authenticated";

grant insert on table "public"."subscriptions" to "authenticated";

grant references on table "public"."subscriptions" to "authenticated";

grant select on table "public"."subscriptions" to "authenticated";

grant trigger on table "public"."subscriptions" to "authenticated";

grant truncate on table "public"."subscriptions" to "authenticated";

grant update on table "public"."subscriptions" to "authenticated";

grant delete on table "public"."subscriptions" to "service_role";

grant insert on table "public"."subscriptions" to "service_role";

grant references on table "public"."subscriptions" to "service_role";

grant select on table "public"."subscriptions" to "service_role";

grant trigger on table "public"."subscriptions" to "service_role";

grant truncate on table "public"."subscriptions" to "service_role";

grant update on table "public"."subscriptions" to "service_role";


