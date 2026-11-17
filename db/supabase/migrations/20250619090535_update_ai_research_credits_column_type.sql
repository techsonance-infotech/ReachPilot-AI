alter table "public"."credit_usage_transactions" alter column "amount" set default '0'::real;

alter table "public"."credit_usage_transactions" alter column "amount" set data type real using "amount"::real;

alter table "public"."pricing_plans" alter column "ai_research_credits" set default '0'::real;

alter table "public"."pricing_plans" alter column "ai_research_credits" set data type real using "ai_research_credits"::real;

alter table "public"."subscription_credit_usages" alter column "ai_research_credits" set default '0'::real;

alter table "public"."subscription_credit_usages" alter column "ai_research_credits" set data type real using "ai_research_credits"::real;

alter table "public"."subscription_credits" alter column "ai_research_credits" set default '0'::real;

alter table "public"."subscription_credits" alter column "ai_research_credits" set data type real using "ai_research_credits"::real;


