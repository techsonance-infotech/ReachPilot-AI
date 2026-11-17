create type "public"."email_proxy_status" as enum ('Pending', 'Active', 'Failed', 'Creating');

create table "public"."email_proxies" (
    "id" uuid not null default gen_random_uuid(),
    "workspace_id" uuid,
    "ec2_instance_id" character varying,
    "created_at" timestamp with time zone not null default now(),
    "ip_address" character varying,
    "status" email_proxy_status not null default 'Pending'::email_proxy_status,
    "is_running" bool default false,
    "updated_at" timestamp with time zone not null default now()
);


alter table "public"."mailboxes" add column "email_proxy_id" uuid;

CREATE UNIQUE INDEX email_proxies_pk ON public.email_proxies USING btree (id);

CREATE UNIQUE INDEX email_proxies_unique ON public.email_proxies USING btree (ec2_instance_id);

alter table "public"."email_proxies" add constraint "email_proxies_pk" PRIMARY KEY using index "email_proxies_pk";

alter table "public"."email_proxies" add constraint "email_proxies_unique" UNIQUE using index "email_proxies_unique";

alter table "public"."email_proxies" add constraint "email_proxies_workspaces_FK" FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE not valid;

alter table "public"."email_proxies" validate constraint "email_proxies_workspaces_FK";

alter table "public"."mailboxes" add constraint "mailboxes_email_proxies_FK" FOREIGN KEY (email_proxy_id) REFERENCES email_proxies(id) ON DELETE SET NULL not valid;

alter table "public"."mailboxes" validate constraint "mailboxes_email_proxies_FK";

alter table "public"."pricing_plans" add column "dedicated_ip_credits" integer not null default 0;

alter table "public"."subscription_credits" add column "dedicated_ip_credits" integer not null default 0;

grant delete on table "public"."email_proxies" to "anon";

grant insert on table "public"."email_proxies" to "anon";

grant references on table "public"."email_proxies" to "anon";

grant select on table "public"."email_proxies" to "anon";

grant trigger on table "public"."email_proxies" to "anon";

grant truncate on table "public"."email_proxies" to "anon";

grant update on table "public"."email_proxies" to "anon";

grant delete on table "public"."email_proxies" to "authenticated";

grant insert on table "public"."email_proxies" to "authenticated";

grant references on table "public"."email_proxies" to "authenticated";

grant select on table "public"."email_proxies" to "authenticated";

grant trigger on table "public"."email_proxies" to "authenticated";

grant truncate on table "public"."email_proxies" to "authenticated";

grant update on table "public"."email_proxies" to "authenticated";

grant delete on table "public"."email_proxies" to "service_role";

grant insert on table "public"."email_proxies" to "service_role";

grant references on table "public"."email_proxies" to "service_role";

grant select on table "public"."email_proxies" to "service_role";

grant trigger on table "public"."email_proxies" to "service_role";

grant truncate on table "public"."email_proxies" to "service_role";

grant update on table "public"."email_proxies" to "service_role";

INSERT INTO "public"."subscription_credit_products" (
  "id",
  "name",
  "internal_name",
  "price_per_unit",
  "unit_amount",
  "stripe_price_id",
  "minimum_required_plan"
) VALUES (
  'e6f4e425-4702-4e43-9b88-1eb2f0a821e2',
  'Dedicated IP',
  'dedicated_ip_credits',
  10,
  1,
  'price_1RyBTvG2oPCz6F4O1S58LWmI',
  'eae3cb1f-6dac-48e3-acb8-71e66113b0b8' -- Free plan, so it is available to everyone
); 

alter table "public"."email_proxies" alter column "is_running" set not null;
