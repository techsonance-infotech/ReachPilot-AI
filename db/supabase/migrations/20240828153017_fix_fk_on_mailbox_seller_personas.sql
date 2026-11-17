CREATE TABLE IF NOT EXISTS "public"."mailbox_seller_personas_temp" (
    "mailbox_id" "uuid" NOT NULL,
    "seller_persona_id" "uuid" NOT NULL,
    "created_at" timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updated_at" timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,

    CONSTRAINT "mailbox_seller_personas_pk" PRIMARY KEY ("mailbox_id","seller_persona_id")
);

ALTER TABLE ONLY "public"."mailbox_seller_personas_temp"
    ADD CONSTRAINT "mailbox_seller_personas_mailbox_id_fkey" FOREIGN KEY ("mailbox_id") REFERENCES "public"."mailboxes"("id") ON DELETE CASCADE;

ALTER TABLE ONLY "public"."mailbox_seller_personas_temp"
    ADD CONSTRAINT "mailbox_seller_personas_seller_persona_id_fkey" FOREIGN KEY ("seller_persona_id") REFERENCES "public"."seller_personas"("id") ON DELETE CASCADE;

ALTER TABLE "public"."mailbox_seller_personas_temp" ENABLE ROW LEVEL SECURITY;

INSERT INTO "public"."mailbox_seller_personas_temp" ("mailbox_id", "seller_persona_id")
SELECT "mailbox_id", "seller_persona_id" FROM "public"."mailbox_seller_personas";

DROP TABLE "public"."mailbox_seller_personas";

ALTER TABLE "public"."mailbox_seller_personas_temp" RENAME TO "mailbox_seller_personas";