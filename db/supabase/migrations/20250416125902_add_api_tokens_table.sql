create table "public"."api_tokens" (
    "workspace_id" uuid not null default gen_random_uuid(),
    "name" text not null,
    "token" uuid not null default gen_random_uuid(),
    "last_used_at" timestamp with time zone,
    "last_regenerated_at" timestamp with time zone,
    "created_at" timestamp with time zone not null default now(),
    "id" uuid not null default gen_random_uuid()
);


alter table "public"."api_tokens" enable row level security;

CREATE UNIQUE INDEX api_tokens_pkey ON public.api_tokens USING btree (id);

alter table "public"."api_tokens" add constraint "api_tokens_pkey" PRIMARY KEY using index "api_tokens_pkey";

alter table "public"."api_tokens" add constraint "api_tokens_workspace_id_fkey" FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE not valid;

alter table "public"."api_tokens" validate constraint "api_tokens_workspace_id_fkey";

grant delete on table "public"."api_tokens" to "anon";

grant insert on table "public"."api_tokens" to "anon";

grant references on table "public"."api_tokens" to "anon";

grant select on table "public"."api_tokens" to "anon";

grant trigger on table "public"."api_tokens" to "anon";

grant truncate on table "public"."api_tokens" to "anon";

grant update on table "public"."api_tokens" to "anon";

grant delete on table "public"."api_tokens" to "authenticated";

grant insert on table "public"."api_tokens" to "authenticated";

grant references on table "public"."api_tokens" to "authenticated";

grant select on table "public"."api_tokens" to "authenticated";

grant trigger on table "public"."api_tokens" to "authenticated";

grant truncate on table "public"."api_tokens" to "authenticated";

grant update on table "public"."api_tokens" to "authenticated";

grant delete on table "public"."api_tokens" to "service_role";

grant insert on table "public"."api_tokens" to "service_role";

grant references on table "public"."api_tokens" to "service_role";

grant select on table "public"."api_tokens" to "service_role";

grant trigger on table "public"."api_tokens" to "service_role";

grant truncate on table "public"."api_tokens" to "service_role";

grant update on table "public"."api_tokens" to "service_role";


