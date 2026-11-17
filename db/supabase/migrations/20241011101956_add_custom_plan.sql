-- Custom Plan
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
        interval,
        stripe_product_id
    )
VALUES
    (
        '1c507c6e-c053-43e6-80d6-f4555a822f5e',
        'Custom Plan',
        50000,
        1000,
        5000,
        true,
        true,
        true,
        true,
        1000,
        true,
        1000,
        'monthly',
        'prod_R1kyBUxvO0YeJ3'
    );