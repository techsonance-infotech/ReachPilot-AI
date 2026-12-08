
UPDATE "public"."workspaces" SET "subscription_id" = NULL;
DELETE FROM "public"."subscriptions";
DELETE FROM "public"."subscription_credits";
DELETE FROM "public"."pricing_plans";
DELETE FROM "public"."subscription_credit_products";

-- Free Tier
INSERT INTO "public"."pricing_plans" (
    id,
    plan_name,
    interval,
    monthly_price,
    annual_price,
    stripe_product_id,
    email_credits,
    campaign_credits,
    workspace_credits,
    seat_credits,
    customer_fit_credits,
    lead_enrichment_credits,
    lead_search_credits,
    video_credits,
    email_warmup_credits,
    linkedin_credits,
    uploaded_contacts_per_month,
    reachpilot_leads_per_month,
    reachpilot_emails_per_month,
    ab_tests,
    chat_support,
    export_capabilities,
    advanced_analytics,
    hubspot_integration,
    salesforce_integration,
    linkedin_campaign,
    gif_email,
    video_email,
    newsletter,
    feedback_loop,
    created_at,
    updated_at
)
VALUES (
    'eae3cb1f-6dac-48e3-acb8-71e66113b0b8',
    'Free Tier',
    'monthly',
    0,
    0,
    'prod_Rgf6uFLZygFhBt',
    4000,
    1,
    1,
    2,
    0,
    100,
    100,
    100,
    2,
    0,
    1000,
    100,
    400,
    2,
    true,
    false,
    false,
    false,
    false,
    false,
    true,
    true,
    true,
    true,
    NOW(),
    NOW()
);

-- Starter Tier
INSERT INTO "public"."pricing_plans" (
    id,
    plan_name,
    interval,
    monthly_price,
    annual_price,
    stripe_product_id,
    email_credits,
    campaign_credits,
    workspace_credits,
    seat_credits,
    customer_fit_credits,
    lead_enrichment_credits,
    lead_search_credits,
    video_credits,
    email_warmup_credits,
    linkedin_credits,
    uploaded_contacts_per_month,
    reachpilot_leads_per_month,
    reachpilot_emails_per_month,
    ab_tests,
    chat_support,
    export_capabilities,
    advanced_analytics,
    hubspot_integration,
    salesforce_integration,
    linkedin_campaign,
    gif_email,
    video_email,
    newsletter,
    feedback_loop,
    created_at,
    updated_at
)
VALUES (
    '91b0dafd-9946-44c7-a04c-7cf917662f90',
    'Starter Tier',
    'monthly',
    159,
    1910,
    'prod_S6mYt4huUKWdDZ',
    8000,
    5,
    1,
    5,
    8000,
    1000,
    200,
    1000,
    10,
    0,
    2000,
    1000,
    4000,
    10,
    true,
    true,
    true,
    false,
    false,
    false,
    true,
    true,
    true,
    true,
    NOW(),
    NOW()
);

-- Pro Tier
INSERT INTO "public"."pricing_plans" (
    id,
    plan_name,
    interval,
    monthly_price,
    annual_price,
    stripe_product_id,
    email_credits,
    campaign_credits,
    workspace_credits,
    seat_credits,
    customer_fit_credits,
    lead_enrichment_credits,
    lead_search_credits,
    video_credits,
    email_warmup_credits,
    linkedin_credits,
    uploaded_contacts_per_month,
    reachpilot_leads_per_month,
    reachpilot_emails_per_month,
    ab_tests,
    chat_support,
    export_capabilities,
    advanced_analytics,
    hubspot_integration,
    salesforce_integration,
    linkedin_campaign,
    gif_email,
    video_email,
    newsletter,
    feedback_loop,
    created_at,
    updated_at
)
VALUES (
    'e1aeb64a-96b8-4a53-b3de-b411bb753760',
    'Pro Tier',
    'monthly',
    319,
    3830,
    'prod_S6mXIRRhUsFyjF',
    12000,
    200000000,
    5,
    10,
    12000,
    2500,
    400,
    2500,
    10,
    5,
    4000,
    2500,
    10000,
    10,
    true,
    true,
    true,
    false,
    false,
    true,
    true,
    true,
    true,
    true,
    NOW(),
    NOW()
);

-- Subscription Credit Products
INSERT INTO
    "public"."subscription_credit_products" (
        id,
        name,
        unit_amount,
        price_per_unit,
        stripe_price_id,
        internal_name,
        created_at,
        updated_at
    )
VALUES
    (
        '87169037-1481-441d-8ed2-927987a7d540',
        'Account fit Analysis',
        10,
        1,
        'price_1RERoOG2oPCz6F4OkOyHmsWV',
        'account_fit_analysis',
        NOW(),
        NOW()
    );

INSERT INTO
    "public"."subscription_credit_products" (
        id,
        name,
        unit_amount,
        price_per_unit,
        stripe_price_id,
        internal_name,
        created_at,
        updated_at
    )
VALUES
    (
        '058b48dd-251b-45de-affa-62b8ac27d328',
        'Video Email Credits',
        10,
        1,
        'price_1RCejSG2oPCz6F4OAx26pAUr',
        'video_credits',
        NOW(),
        NOW()
    );

INSERT INTO
    "public"."subscription_credit_products" (
        id,
        name,
        unit_amount,
        price_per_unit,
        stripe_price_id,
        internal_name,
        created_at,
        updated_at
    )
VALUES
    (
        '30cbf828-91f8-44de-98f3-10a4db3bf84d',
        'Premium Warmup',
        10,
        50,
        'price_1RCer1G2oPCz6F4O8KTozTIy',
        'email_warmup_credits',
        NOW(),
        NOW()
    );

INSERT INTO
    "public"."subscription_credit_products" (
        id,
        name,
        unit_amount,
        price_per_unit,
        stripe_price_id,
        internal_name,
        created_at,
        updated_at
    )
VALUES
    (
        '5c35e728-3f48-4e17-bf71-2e773bbf63a7',
        'LinkedIn Integration',
        10,
        490,
        'price_1RCesqG2oPCz6F4Ot8st74OR',
        'linkedin_credits',
        NOW(),
        NOW()
    );

INSERT INTO
    "public"."subscription_credit_products" (
        id,
        name,
        unit_amount,
        price_per_unit,
        stripe_price_id,
        internal_name,
        created_at,
        updated_at
    )
VALUES
    (
        '6bacaa36-8d27-45af-9f24-7773fcc1b4de',
        'Lead Enrichment Credits',
        10,
        1,
        'price_1RCelzG2oPCz6F4OOuEUXFV2',
        'lead_enrichment_credits',
        NOW(),
        NOW()
    );

INSERT INTO
    "public"."subscription_credit_products" (
        id,
        name,
        unit_amount,
        price_per_unit,
        stripe_price_id,
        internal_name,
        created_at,
        updated_at
    )
VALUES
    (
        '899eba0c-7667-4158-b37c-974b176f6728',
        'Mailbox Setup',
        10,
        500,
        'price_1RCYxEG2oPCz6F4O249l3YLm',
        'one_time_setup_credits',
        NOW(),
        NOW()
    );

INSERT INTO
    "public"."subscription_credit_products" (
        id,
        name,
        unit_amount,
        price_per_unit,
        stripe_price_id,
        internal_name,
        created_at,
        updated_at
    )
VALUES
    (
        '8c247ecc-1b28-425c-b0c6-0e6650442b4f',
        'Lead Fit Analysis',
        10,
        1,
        'price_1RCeo0G2oPCz6F4O5pnQcUBc',
        'customer_fit_credits',
        NOW(),
        NOW()
    );

INSERT INTO
    "public"."subscription_credit_products" (
        id,
        name,
        unit_amount,
        price_per_unit,
        stripe_price_id,
        internal_name,
        created_at,
        updated_at
    )
VALUES
    (
        '8fac7879-a132-4ef4-bc77-677da7addc39',
        'Research & Enrichment Bundle',
        500,
        40,
        'price_1RCeZiG2oPCz6F4OVytbjV80',
        'bundle_credits',
        NOW(),
        NOW()
    );

INSERT INTO
    "public"."subscription_credit_products" (
        id,
        name,
        unit_amount,
        price_per_unit,
        stripe_price_id,
        internal_name,
        created_at,
        updated_at
    )
VALUES
    (
        '9940fde5-aafd-4465-be6d-d36ef45bb7c0',
        'Lead Search Credits',
        10,
        1,
        'price_1RCebUG2oPCz6F4OKQptIXz9',
        'lead_search_credits',
        NOW(),
        NOW()
    );

INSERT INTO
    "public"."subscription_credit_products" (
        id,
        name,
        unit_amount,
        price_per_unit,
        stripe_price_id,
        internal_name,
        created_at,
        updated_at
    )
VALUES
    (
        'e55d20b7-3a25-4e00-8f6e-530a37c31b51',
        'Additional Seats',
        10,
        190,
        'price_1RCepbG2oPCz6F4OtW7ceNzh',
        'seat_credits',
        NOW(),
        NOW()
    );
