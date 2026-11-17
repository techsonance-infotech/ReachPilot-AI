DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'contacts_email_apolloid_key' 
        AND conrelid = 'public.contacts'::regclass
    ) THEN
        ALTER TABLE "public"."contacts" DROP CONSTRAINT "contacts_email_apolloid_key";
    END IF;
END
$$;

drop index if exists "public"."contacts_email_key";

drop index if exists "public"."unique_apollo_id";
