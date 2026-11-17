create policy "Enable read access for all users"
on "public"."api_tokens"
as permissive
for select
to public
using (true);



