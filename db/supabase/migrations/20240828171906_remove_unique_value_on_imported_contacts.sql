alter table "public"."imported_contacts" drop constraint "imported_contacts_pkey1";

CREATE UNIQUE INDEX imported_contacts_pkey1 ON public.imported_contacts USING btree (email, list_id, workspace_id) NULLS DISTINCT;

alter table "public"."imported_contacts" add column "website_url" character varying;
