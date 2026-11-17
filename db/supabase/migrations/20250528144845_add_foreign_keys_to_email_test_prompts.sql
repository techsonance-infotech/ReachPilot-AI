UPDATE "public"."emails" 
SET body_test_prompt_id = NULL
WHERE body_test_prompt_id IS NOT NULL 
AND body_test_prompt_id::uuid NOT IN (SELECT id FROM "public"."email_test_prompts");

UPDATE "public"."emails" 
SET subject_test_prompt_id = NULL
WHERE subject_test_prompt_id IS NOT NULL 
AND subject_test_prompt_id::uuid NOT IN (SELECT id FROM "public"."email_test_prompts");

alter table "public"."emails" alter column "body_test_prompt_id" set data type uuid using "body_test_prompt_id"::uuid;

alter table "public"."emails" alter column "subject_test_prompt_id" set data type uuid using "subject_test_prompt_id"::uuid;

alter table "public"."emails" add constraint "emails_email_test_prompts_FK" FOREIGN KEY (body_test_prompt_id) REFERENCES email_test_prompts(id) ON UPDATE CASCADE ON DELETE CASCADE not valid;

alter table "public"."emails" validate constraint "emails_email_test_prompts_FK";

alter table "public"."emails" add constraint "emails_email_test_prompts_FK_1" FOREIGN KEY (subject_test_prompt_id) REFERENCES email_test_prompts(id) ON UPDATE CASCADE ON DELETE CASCADE not valid;

alter table "public"."emails" validate constraint "emails_email_test_prompts_FK_1";
