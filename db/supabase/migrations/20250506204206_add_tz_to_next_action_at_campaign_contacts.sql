alter table "public"."campaign_contacts" alter column "next_action_at" set data type timestamp with time zone using "next_action_at"::timestamp with time zone;


