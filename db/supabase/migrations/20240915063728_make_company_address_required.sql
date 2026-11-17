update "public"."company_details" set "company_address" = '' where "company_address" is null;

alter table "public"."company_details" alter column "company_address" set not null;
