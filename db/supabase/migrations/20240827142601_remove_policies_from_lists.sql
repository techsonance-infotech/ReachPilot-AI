drop policy "Enable delete for users based on workspace_id" on "public"."imported_contacts";

drop policy "Enable insert for authenticated users only" on "public"."imported_contacts";

drop policy "Enable read for users' own items only" on "public"."imported_contacts";

drop policy "Enable update only for the authenticated user" on "public"."imported_contacts";

drop policy "Enable delete for users based on workspace_id" on "public"."imported_domains";

drop policy "Enable insert for authenticated users only" on "public"."imported_domains";

drop policy "Enable read for users' own items only" on "public"."imported_domains";

drop policy "Enable update only for the authenticated user" on "public"."imported_domains";

drop policy "Enable delete for users based on workspace_id" on "public"."lists";

drop policy "Enable insert for authenticated users only" on "public"."lists";

drop policy "Enable read for users' own items only" on "public"."lists";

drop policy "Enable update only for the authenticated user" on "public"."lists";

CREATE UNIQUE INDEX imported_contacts_pkey1 ON public.imported_contacts USING btree (email, list_id, workspace_id);

CREATE UNIQUE INDEX imported_domains_pkey1 ON public.imported_domains USING btree (list_id, name, workspace_id);

alter table "public"."imported_contacts" add constraint "imported_contacts_pkey1" UNIQUE using index "imported_contacts_pkey1";

alter table "public"."imported_domains" add constraint "imported_domains_pkey1" UNIQUE using index "imported_domains_pkey1";


