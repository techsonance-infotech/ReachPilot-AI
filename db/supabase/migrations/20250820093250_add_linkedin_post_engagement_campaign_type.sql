alter type "public"."campaign_type" rename to "campaign_type__old_version_to_be_dropped";

create type "public"."campaign_type" as enum ('One click', 'Existing leads', 'Demo', 'Event', 'LinkedIn', 'ABM', 'Product', 'LinkedIn Basic Search', 'LinkedIn Sales Navigator', 'LinkedIn CSV Upload', 'Trigger-Based', 'LinkedIn Post Engagement');

alter table "public"."campaigns" alter column type type "public"."campaign_type" using type::text::"public"."campaign_type";

drop type "public"."campaign_type__old_version_to_be_dropped";


