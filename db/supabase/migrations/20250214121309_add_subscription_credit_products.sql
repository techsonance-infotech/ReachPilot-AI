create table "public"."subscription_credit_products" (
    "id" uuid not null default gen_random_uuid(),
    "name" text not null,
    "unit_amount" integer not null,
    "price_per_unit" integer not null,
    "stripe_price_id" text not null,
    "created_at" timestamp with time zone not null default CURRENT_TIMESTAMP,
    "updated_at" timestamp with time zone not null default CURRENT_TIMESTAMP
);


CREATE UNIQUE INDEX "subscription_credit_products_name_IDX" ON public.subscription_credit_products USING btree (name);

CREATE UNIQUE INDEX subscription_credit_products_pkey ON public.subscription_credit_products USING btree (id);

alter table "public"."subscription_credit_products" add constraint "subscription_credit_products_pkey" PRIMARY KEY using index "subscription_credit_products_pkey";

grant delete on table "public"."subscription_credit_products" to "anon";

grant insert on table "public"."subscription_credit_products" to "anon";

grant references on table "public"."subscription_credit_products" to "anon";

grant select on table "public"."subscription_credit_products" to "anon";

grant trigger on table "public"."subscription_credit_products" to "anon";

grant truncate on table "public"."subscription_credit_products" to "anon";

grant update on table "public"."subscription_credit_products" to "anon";

grant delete on table "public"."subscription_credit_products" to "authenticated";

grant insert on table "public"."subscription_credit_products" to "authenticated";

grant references on table "public"."subscription_credit_products" to "authenticated";

grant select on table "public"."subscription_credit_products" to "authenticated";

grant trigger on table "public"."subscription_credit_products" to "authenticated";

grant truncate on table "public"."subscription_credit_products" to "authenticated";

grant update on table "public"."subscription_credit_products" to "authenticated";

grant delete on table "public"."subscription_credit_products" to "service_role";

grant insert on table "public"."subscription_credit_products" to "service_role";

grant references on table "public"."subscription_credit_products" to "service_role";

grant select on table "public"."subscription_credit_products" to "service_role";

grant trigger on table "public"."subscription_credit_products" to "service_role";

grant truncate on table "public"."subscription_credit_products" to "service_role";

grant update on table "public"."subscription_credit_products" to "service_role";


