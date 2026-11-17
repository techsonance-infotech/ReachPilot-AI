-- Free Plan
INSERT INTO
    public.pricing_plans (
        id,
        plan_name,
        email_limit,
        campaign_limit,
        sequence_limit,
        linkedin_campaign,
        gif_email,
        video_email,
        feedback_loop,
        workspaces_limit,
        newsletter,
        price,
        interval
    )
VALUES
    (
        'eae3cb1f-6dac-48e3-acb8-71e66113b0b8',
        'Free Plan',
        100,
        1,
        1,
        false,
        false,
        false,
        false,
        1,
        false,
        0,
        'monthly'
    );

-- Basic AI Plan
INSERT INTO
    public.pricing_plans (
        id,
        plan_name,
        email_limit,
        campaign_limit,
        sequence_limit,
        linkedin_campaign,
        gif_email,
        video_email,
        feedback_loop,
        workspaces_limit,
        newsletter,
        price,
        interval
    )
VALUES
    (
        '91b0dafd-9946-44c7-a04c-7cf917662f90',
        'Basic AI',
        1000,
        5,
        3,
        false,
        true,
        true,
        false,
        1,
        true,
        50,
        'monthly'
    );

-- Premium Plan
INSERT INTO
    public.pricing_plans (
        id,
        plan_name,
        email_limit,
        campaign_limit,
        sequence_limit,
        linkedin_campaign,
        gif_email,
        video_email,
        feedback_loop,
        workspaces_limit,
        newsletter,
        price,
        interval
    )
VALUES
    (
        'e1aeb64a-96b8-4a53-b3de-b411bb753760',
        'Premium',
        5000,
        20,
        10,
        true,
        true,
        true,
        true,
        3,
        true,
        200,
        'monthly'
    );

-- Premium Multi Channel Plan
INSERT INTO
    public.pricing_plans (
        id,
        plan_name,
        email_limit,
        campaign_limit,
        sequence_limit,
        linkedin_campaign,
        gif_email,
        video_email,
        feedback_loop,
        workspaces_limit,
        newsletter,
        price,
        interval
    )
VALUES
    (
        '855a914a-176b-4a61-8ed9-5aa62663e98a',
        'Premium Multi Channel',
        10000,
        50,
        20,
        true,
        true,
        true,
        true,
        5,
        true,
        500,
        'monthly'
    );
