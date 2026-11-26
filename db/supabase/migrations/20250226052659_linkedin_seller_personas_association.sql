alter type "public"."campaign_type" rename to "campaign_type__old_version_to_be_dropped";

create type "public"."campaign_type" as enum ('One click', 'Existing leads', 'Demo', 'Event', 'LinkedIn');

create table "public"."linkedin_seller_personas" (
    "created_at" timestamp without time zone not null default now(),
    "updated_at" timestamp without time zone not null default now(),
    "linkedin_account_id" uuid not null,
    "seller_persona_id" uuid not null
);


alter table "public"."linkedin_seller_personas" enable row level security;

alter table "public"."campaigns" alter column type type "public"."campaign_type" using type::text::"public"."campaign_type";

drop type "public"."campaign_type__old_version_to_be_dropped";

alter table "public"."linkedin_accounts" add column "email" text;

alter table "public"."linkedin_accounts" add column "name" text;

alter table "public"."linkedin_accounts" add column "reference_id" text not null;

CREATE UNIQUE INDEX linkedin_seller_personas_pkey ON public.linkedin_seller_personas USING btree (linkedin_account_id, seller_persona_id);

alter table "public"."linkedin_seller_personas" add constraint "linkedin_seller_personas_pkey" PRIMARY KEY using index "linkedin_seller_personas_pkey";

alter table "public"."linkedin_seller_personas" add constraint "linkedin_seller_personas_linkedin_account_id_fkey" FOREIGN KEY (linkedin_account_id) REFERENCES linkedin_accounts(id) ON DELETE CASCADE not valid;

alter table "public"."linkedin_seller_personas" validate constraint "linkedin_seller_personas_linkedin_account_id_fkey";

alter table "public"."linkedin_seller_personas" add constraint "linkedin_seller_personas_seller_persona_id_fkey" FOREIGN KEY (seller_persona_id) REFERENCES seller_personas(id) ON DELETE CASCADE not valid;

alter table "public"."linkedin_seller_personas" validate constraint "linkedin_seller_personas_seller_persona_id_fkey";

grant delete on table "public"."linkedin_seller_personas" to "anon";

grant insert on table "public"."linkedin_seller_personas" to "anon";

grant references on table "public"."linkedin_seller_personas" to "anon";

grant select on table "public"."linkedin_seller_personas" to "anon";

grant trigger on table "public"."linkedin_seller_personas" to "anon";

grant truncate on table "public"."linkedin_seller_personas" to "anon";

grant update on table "public"."linkedin_seller_personas" to "anon";

grant delete on table "public"."linkedin_seller_personas" to "authenticated";

grant insert on table "public"."linkedin_seller_personas" to "authenticated";

grant references on table "public"."linkedin_seller_personas" to "authenticated";

grant select on table "public"."linkedin_seller_personas" to "authenticated";

grant trigger on table "public"."linkedin_seller_personas" to "authenticated";

grant truncate on table "public"."linkedin_seller_personas" to "authenticated";

grant update on table "public"."linkedin_seller_personas" to "authenticated";

grant delete on table "public"."linkedin_seller_personas" to "service_role";

grant insert on table "public"."linkedin_seller_personas" to "service_role";

grant references on table "public"."linkedin_seller_personas" to "service_role";

grant select on table "public"."linkedin_seller_personas" to "service_role";

grant trigger on table "public"."linkedin_seller_personas" to "service_role";

grant truncate on table "public"."linkedin_seller_personas" to "service_role";

grant update on table "public"."linkedin_seller_personas" to "service_role";

create policy "Enable delete for users based on workspace_id"
on "public"."linkedin_accounts"
as permissive
for delete
to public
using ((( SELECT (public.current_workspace_id())::uuid AS current_workspace_id) = workspace_id));


create policy "Enable insert for authenticated users only"
on "public"."linkedin_accounts"
as permissive
for insert
to authenticated
with check (true);


create policy "Enable read for users' own items only"
on "public"."linkedin_accounts"
as permissive
for select
to public
using ((( SELECT (public.current_workspace_id())::uuid AS current_workspace_id) = workspace_id));


create policy "Enable update only for the authenticated user"
on "public"."linkedin_accounts"
as permissive
for update
to authenticated
using ((( SELECT (public.current_workspace_id())::uuid AS current_workspace_id) = workspace_id));



