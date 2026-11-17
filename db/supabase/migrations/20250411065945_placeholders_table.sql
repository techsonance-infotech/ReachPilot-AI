create type "public"."placeholder_type" as enum ('system', 'text', 'research-mention', 'research-use');

create table "public"."placeholders" (
    "id" uuid not null default gen_random_uuid(),
    "name" text not null,
    "description" text not null,
    "type" placeholder_type not null,
    "is_system" boolean not null default false,
    "value" text,
    "conditions" jsonb,
    "placeholders" jsonb,
    "created_at" timestamp with time zone default now(),
    "updated_at" timestamp with time zone default now(),
    "workspace_id" uuid
);


alter table "public"."placeholders" enable row level security;

CREATE INDEX idx_placeholders_created_at ON public.placeholders USING btree (created_at);

CREATE INDEX idx_placeholders_is_system ON public.placeholders USING btree (is_system);

CREATE INDEX idx_placeholders_name ON public.placeholders USING btree (name);

CREATE INDEX idx_placeholders_type ON public.placeholders USING btree (type);

CREATE INDEX idx_placeholders_workspace_id ON public.placeholders USING btree (workspace_id);

CREATE UNIQUE INDEX idx_unique_name_per_workspace_type ON public.placeholders USING btree (name, workspace_id, type) WHERE (workspace_id IS NOT NULL);

CREATE UNIQUE INDEX idx_unique_system_placeholder_names ON public.placeholders USING btree (name) WHERE ((is_system = true) AND (workspace_id IS NULL));

CREATE UNIQUE INDEX placeholders_pkey ON public.placeholders USING btree (id);

alter table "public"."placeholders" add constraint "placeholders_pkey" PRIMARY KEY using index "placeholders_pkey";

alter table "public"."placeholders" add constraint "check_workspace_id_for_non_system" CHECK (((is_system = true) OR (workspace_id IS NOT NULL))) not valid;

alter table "public"."placeholders" validate constraint "check_workspace_id_for_non_system";

alter table "public"."placeholders" add constraint "placeholders_workspace_id_fkey" FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE not valid;

alter table "public"."placeholders" validate constraint "placeholders_workspace_id_fkey";

set check_function_bodies = off;

CREATE OR REPLACE FUNCTION public.update_placeholder_updated_at()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$function$
;

grant delete on table "public"."placeholders" to "anon";

grant insert on table "public"."placeholders" to "anon";

grant references on table "public"."placeholders" to "anon";

grant select on table "public"."placeholders" to "anon";

grant trigger on table "public"."placeholders" to "anon";

grant truncate on table "public"."placeholders" to "anon";

grant update on table "public"."placeholders" to "anon";

grant delete on table "public"."placeholders" to "authenticated";

grant insert on table "public"."placeholders" to "authenticated";

grant references on table "public"."placeholders" to "authenticated";

grant select on table "public"."placeholders" to "authenticated";

grant trigger on table "public"."placeholders" to "authenticated";

grant truncate on table "public"."placeholders" to "authenticated";

grant update on table "public"."placeholders" to "authenticated";

grant delete on table "public"."placeholders" to "service_role";

grant insert on table "public"."placeholders" to "service_role";

grant references on table "public"."placeholders" to "service_role";

grant select on table "public"."placeholders" to "service_role";

grant trigger on table "public"."placeholders" to "service_role";

grant truncate on table "public"."placeholders" to "service_role";

grant update on table "public"."placeholders" to "service_role";

create policy "Users can delete non-system placeholders in their workspaces"
on "public"."placeholders"
as permissive
for delete
to public
using (((is_system = false) AND (workspace_id IN ( SELECT workspace_users.workspace_id
   FROM workspace_users
  WHERE ((workspace_users.user_id = auth.uid()) AND (workspace_users.role = ANY (ARRAY['Owner'::workspace_role, 'Manager'::workspace_role])))))));


create policy "Users can insert placeholders in their workspaces"
on "public"."placeholders"
as permissive
for insert
to public
with check (((is_system = false) AND (workspace_id IN ( SELECT workspace_users.workspace_id
   FROM workspace_users
  WHERE ((workspace_users.user_id = auth.uid()) AND (workspace_users.role = ANY (ARRAY['Owner'::workspace_role, 'Manager'::workspace_role])))))));


create policy "Users can update non-system placeholders in their workspaces"
on "public"."placeholders"
as permissive
for update
to public
using (((is_system = false) AND (workspace_id IN ( SELECT workspace_users.workspace_id
   FROM workspace_users
  WHERE ((workspace_users.user_id = auth.uid()) AND (workspace_users.role = ANY (ARRAY['Owner'::workspace_role, 'Manager'::workspace_role])))))));


create policy "Users can view system placeholders or placeholders in their wor"
on "public"."placeholders"
as permissive
for select
to public
using (((is_system = true) OR (workspace_id IN ( SELECT workspace_users.workspace_id
   FROM workspace_users
  WHERE (workspace_users.user_id = auth.uid())))));


CREATE TRIGGER update_placeholder_updated_at BEFORE UPDATE ON public.placeholders FOR EACH ROW EXECUTE FUNCTION update_placeholder_updated_at();


