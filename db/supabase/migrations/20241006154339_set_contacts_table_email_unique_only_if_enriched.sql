ALTER TABLE "contacts" drop constraint "contacts_email_key";

CREATE UNIQUE INDEX "contacts_email_key" ON "public"."contacts" USING btree ("email") WHERE "enriched_at" IS NOT NULL;