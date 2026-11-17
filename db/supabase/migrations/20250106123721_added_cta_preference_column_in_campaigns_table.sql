create type "public"."cta_link_preference" as enum ('add_cta_link', 'exclude_first_email', 'do_not_add_cta_link');

alter table "public"."email_test_prompts" add column "cta_preference" cta_link_preference;


