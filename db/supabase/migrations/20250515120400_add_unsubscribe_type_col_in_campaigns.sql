create type "public"."unsubscribe_type" as enum ('NO_DICE', 'LINK');

alter table "public"."campaigns" add column "unsubscribe_type" unsubscribe_type not null default 'NO_DICE'::unsubscribe_type;


