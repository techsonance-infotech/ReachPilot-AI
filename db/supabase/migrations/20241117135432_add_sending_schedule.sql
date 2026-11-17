create type "public"."weekday" as enum ('Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat');

alter table "public"."campaigns" add column "sending_schedule" weekday[] not null default ARRAY['Mon'::weekday, 'Tue'::weekday, 'Wed'::weekday, 'Thu'::weekday, 'Fri'::weekday];


