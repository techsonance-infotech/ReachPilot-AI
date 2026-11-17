alter table "public"."campaigns"
add column "custom_signature" text default NULL;

-- Add SIGNATURE option to unsubscribe_type enum
ALTER TYPE "public"."unsubscribe_type" ADD VALUE 'SIGNATURE';