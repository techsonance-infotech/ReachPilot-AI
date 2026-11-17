alter table "public"."emails" add column "seller_persona_id" uuid;

alter table "public"."emails" add constraint "emails_seller_persona_id_fkey" FOREIGN KEY (seller_persona_id) REFERENCES seller_personas(id) ON DELETE CASCADE not valid;

alter table "public"."emails" validate constraint "emails_seller_persona_id_fkey";
