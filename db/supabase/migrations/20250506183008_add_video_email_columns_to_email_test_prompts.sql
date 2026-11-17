-- Add columns for video email support and example fields
alter table "public"."email_test_prompts" add column "is_video_email" boolean default false;
alter table "public"."email_test_prompts" add column "video_subject_prompt" text null;
alter table "public"."email_test_prompts" add column "video_body_prompt" text null;
alter table "public"."email_test_prompts" add column "example_subject" text null;
alter table "public"."email_test_prompts" add column "example_body" text null;
alter table "public"."email_test_prompts" add column "example_subject_video" text null;
alter table "public"."email_test_prompts" add column "example_body_video" text null;
alter table "public"."email_test_prompts" add column "example_sender" text null;
alter table "public"."email_test_prompts" add column "example_recipient" text null; 