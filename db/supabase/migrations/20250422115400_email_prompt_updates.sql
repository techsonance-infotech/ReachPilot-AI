alter table "public"."email_test_prompts" add column "email_prompt_type" contact_next_action;
alter table "public"."campaigns" add column "enabled_prompt_ids_temp" jsonb;

update "public"."campaigns"
set "enabled_prompt_ids_temp" = jsonb_build_object('initial_email', COALESCE("enabled_prompt_ids", '{}'))
where "enabled_prompt_ids" is not null;

update "public"."campaigns"
set "enabled_prompt_ids_temp" = '{}'::jsonb
where "enabled_prompt_ids" is null;

alter table "public"."campaigns" drop COLUMN "enabled_prompt_ids";

alter table "public"."campaigns" rename COLUMN "enabled_prompt_ids_temp" TO "enabled_prompt_ids";






