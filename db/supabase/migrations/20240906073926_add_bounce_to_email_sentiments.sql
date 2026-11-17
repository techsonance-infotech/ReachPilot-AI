alter type "public"."email_sentiment" add value 'Bounce';

alter table "public"."emails" rename column "sentiment" to "sentiments";
