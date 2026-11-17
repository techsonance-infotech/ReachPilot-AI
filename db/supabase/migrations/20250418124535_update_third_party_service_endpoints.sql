alter type "public"."third_party_service_endpoint" rename to "third_party_service_endpoint__old_version_to_be_dropped";

create type "public"."third_party_service_endpoint" as enum ('search_people', 'search_organizations', 'enrich_people', 'lead_fit_search', 'account_fit_search');

alter table "public"."third_party_service_usages" alter column endpoint type "public"."third_party_service_endpoint" using endpoint::text::"public"."third_party_service_endpoint";

drop type "public"."third_party_service_endpoint__old_version_to_be_dropped";


