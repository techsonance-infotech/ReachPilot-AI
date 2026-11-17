CREATE TYPE "public"."email_sentiment" AS ENUM (
    'Sent',
    'Replied',
    'Out of office',
    'Unsubscribed',
    'Interested',
    'Positive',
    'Negative'
);
ALTER TYPE "public"."email_sentiment" OWNER TO "postgres";

ALTER TABLE "public"."emails"
ADD COLUMN "sentiment" "text"[];

ALTER TABLE "public"."emails"
DROP COLUMN "response_type";

DROP TYPE "public"."email_response_type";
