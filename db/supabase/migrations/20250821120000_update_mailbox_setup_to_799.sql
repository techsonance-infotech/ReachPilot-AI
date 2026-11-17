-- Update mailbox setup pricing from $350 to $799
UPDATE "public"."subscription_credit_products"
SET price_per_unit = 7990
WHERE id = '899eba0c-7667-4158-b37c-974b176f6728' 
  AND name = 'Mailbox Setup' 
  AND internal_name = 'one_time_setup_credits';
