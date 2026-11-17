alter type "campaign_type" add value 'Event';

alter table "public"."campaigns" rename column "is_marketing" to "is_event_campaign";
