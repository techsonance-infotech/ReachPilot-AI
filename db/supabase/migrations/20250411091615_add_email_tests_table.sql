create type "public"."email_test_status" as enum ('PENDING', 'SENT', 'FAILED');

create table "public"."email_tests" (
    "id" uuid not null default gen_random_uuid(),
    "workspace_id" uuid not null,
    "campaign_id" uuid not null,
    "email" jsonb not null,
    "recipient_email" text not null,
    "created_at" timestamp with time zone not null default now(),
    "status" email_test_status not null default 'PENDING'::email_test_status,
    "video_generation_job_id" uuid
);


alter table "public"."email_tests" enable row level security;

CREATE UNIQUE INDEX email_tests_pkey ON public.email_tests USING btree (id);

alter table "public"."email_tests" add constraint "email_tests_pkey" PRIMARY KEY using index "email_tests_pkey";

alter table "public"."email_tests" add constraint "email_tests_campaign_id_fkey" FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE not valid;

alter table "public"."email_tests" validate constraint "email_tests_campaign_id_fkey";

alter table "public"."email_tests" add constraint "email_tests_workspace_id_fkey" FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE not valid;

alter table "public"."email_tests" validate constraint "email_tests_workspace_id_fkey";

grant delete on table "public"."email_tests" to "anon";

grant insert on table "public"."email_tests" to "anon";

grant references on table "public"."email_tests" to "anon";

grant select on table "public"."email_tests" to "anon";

grant trigger on table "public"."email_tests" to "anon";

grant truncate on table "public"."email_tests" to "anon";

grant update on table "public"."email_tests" to "anon";

grant delete on table "public"."email_tests" to "authenticated";

grant insert on table "public"."email_tests" to "authenticated";

grant references on table "public"."email_tests" to "authenticated";

grant select on table "public"."email_tests" to "authenticated";

grant trigger on table "public"."email_tests" to "authenticated";

grant truncate on table "public"."email_tests" to "authenticated";

grant update on table "public"."email_tests" to "authenticated";

grant delete on table "public"."email_tests" to "service_role";

grant insert on table "public"."email_tests" to "service_role";

grant references on table "public"."email_tests" to "service_role";

grant select on table "public"."email_tests" to "service_role";

grant trigger on table "public"."email_tests" to "service_role";

grant truncate on table "public"."email_tests" to "service_role";

grant update on table "public"."email_tests" to "service_role";


