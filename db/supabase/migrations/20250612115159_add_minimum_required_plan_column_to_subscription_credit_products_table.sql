alter table "public"."subscription_credit_products" add column "minimum_required_plan" uuid;

alter table "public"."subscription_credit_products" add constraint "subscription_credit_products_minimum_required_plan_fkey" FOREIGN KEY (minimum_required_plan) REFERENCES pricing_plans(id) not valid;

alter table "public"."subscription_credit_products" validate constraint "subscription_credit_products_minimum_required_plan_fkey";

update "public"."subscription_credit_products" set minimum_required_plan = 'eae3cb1f-6dac-48e3-acb8-71e66113b0b8';

alter table "public"."subscription_credit_products" alter column "minimum_required_plan" set not null;