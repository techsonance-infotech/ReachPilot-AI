alter table "public"."pricing_plans" add column "no_of_people" integer default 3;

alter table "public"."workspaces" add column "status" text default 'running'::text;


