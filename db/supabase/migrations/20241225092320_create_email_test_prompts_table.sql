create type "public"."prompt_type_status" as enum ('default', 'custom');

create table "public"."email_test_prompts" (
    "id" uuid not null default gen_random_uuid(),
    "created_at" timestamp with time zone not null default now(),
    "prompt_type" prompt_type_status not null,
    "workspace_id" uuid,
    "campaign_id" uuid,
    "body_prompt" text,
    "subject_prompt" text,
    "name" text not null
);


alter table "public"."email_test_prompts" enable row level security;

alter table "public"."campaigns" add column "enabled_prompt_ids" text[];

CREATE UNIQUE INDEX email_test_prompts_pkey ON public.email_test_prompts USING btree (id);

alter table "public"."email_test_prompts" add constraint "email_test_prompts_pkey" PRIMARY KEY using index "email_test_prompts_pkey";

alter table "public"."email_test_prompts" add constraint "email_test_prompts_campaign_id_fkey" FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE not valid;

alter table "public"."email_test_prompts" validate constraint "email_test_prompts_campaign_id_fkey";

alter table "public"."email_test_prompts" add constraint "email_test_prompts_workspace_id_fkey" FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE not valid;

alter table "public"."email_test_prompts" validate constraint "email_test_prompts_workspace_id_fkey";

grant delete on table "public"."email_test_prompts" to "anon";

grant insert on table "public"."email_test_prompts" to "anon";

grant references on table "public"."email_test_prompts" to "anon";

grant select on table "public"."email_test_prompts" to "anon";

grant trigger on table "public"."email_test_prompts" to "anon";

grant truncate on table "public"."email_test_prompts" to "anon";

grant update on table "public"."email_test_prompts" to "anon";

grant delete on table "public"."email_test_prompts" to "authenticated";

grant insert on table "public"."email_test_prompts" to "authenticated";

grant references on table "public"."email_test_prompts" to "authenticated";

grant select on table "public"."email_test_prompts" to "authenticated";

grant trigger on table "public"."email_test_prompts" to "authenticated";

grant truncate on table "public"."email_test_prompts" to "authenticated";

grant update on table "public"."email_test_prompts" to "authenticated";

grant delete on table "public"."email_test_prompts" to "service_role";

grant insert on table "public"."email_test_prompts" to "service_role";

grant references on table "public"."email_test_prompts" to "service_role";

grant select on table "public"."email_test_prompts" to "service_role";

grant trigger on table "public"."email_test_prompts" to "service_role";

grant truncate on table "public"."email_test_prompts" to "service_role";

grant update on table "public"."email_test_prompts" to "service_role";


