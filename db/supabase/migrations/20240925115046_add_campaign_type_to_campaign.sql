CREATE TYPE "public"."campaign_type" AS ENUM (
'One click', 'Existing leads', 'Demo'
);
alter table "public"."campaigns" add column "type" campaign_type null;

update "public"."campaigns" 
set "type" = 'One click' 
where "metadata"->'leadInfo'->>'type' = 'New';

update "public"."campaigns" 
set "type" = 'Existing leads' 
where "metadata"->'leadInfo'->>'type' = 'Existing';

update "public"."campaigns" 
set "type" = 'Demo' 
where "type" is null;

alter table "public"."campaigns" alter column "type" set not null;
