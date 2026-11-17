INSERT INTO
    public.placeholders (
        name,
        description,
        type,
        is_system,
        value,
        workspace_id
    )
VALUES
    (
        'prospect_name',
        'Prospect''s full name',
        'system',
        TRUE,
        '{prospect_name}',
        NULL
    ),
    (
        'prospect_first_name',
        'Prospect''s first name',
        'system',
        TRUE,
        '{prospect_first_name}',
        NULL
    ),
    (
        'prospect_last_name',
        'Prospect''s last name',
        'system',
        TRUE,
        '{prospect_last_name}',
        NULL
    ),
    (
        'prospect_email',
        'Prospect''s email address',
        'system',
        TRUE,
        '{prospect_email}',
        NULL
    ),
    (
        'prospect_title',
        'Prospect''s job title',
        'system',
        TRUE,
        '{prospect_title}',
        NULL
    ),
    (
        'prospect_company',
        'Prospect''s company name',
        'system',
        TRUE,
        '{prospect_company}',
        NULL
    ),
    (
        'prospect_linkedin_url',
        'Prospect''s LinkedIn profile URL',
        'system',
        TRUE,
        '{prospect_linkedin_url}',
        NULL
    ),
    (
        'sender_name',
        'Sender''s full name',
        'system',
        TRUE,
        '{sender_name}',
        NULL
    ),
    (
        'sender_title',
        'Sender''s job title',
        'system',
        TRUE,
        '{sender_title}',
        NULL
    ),
    (
        'sender_email',
        'Sender''s email address',
        'system',
        TRUE,
        '{sender_email}',
        NULL
    ),
    (
        'sender_company',
        'Sender''s company name',
        'system',
        TRUE,
        '{sender_company}',
        NULL
    ),
    (
        'current_date',
        'The current date when the email is sent',
        'system',
        TRUE,
        '{current_date}',
        NULL
    ),
    (
        'persona_challenge_1',
        'Primary challenge faced by the target persona',
        'system',
        TRUE,
        '{persona_challenge_1}',
        NULL
    ),
    (
        'persona_challenge_2',
        'Secondary challenge faced by the target persona',
        'system',
        TRUE,
        '{persona_challenge_2}',
        NULL
    ),
    (
        'persona_challenge_3',
        'Tertiary challenge faced by the target persona',
        'system',
        TRUE,
        '{persona_challenge_3}',
        NULL
    ),
    (
        'persona_responsibility_1',
        'Primary job responsibility of the target persona',
        'system',
        TRUE,
        '{persona_responsibility_1}',
        NULL
    ),
    (
        'persona_responsibility_2',
        'Secondary job responsibility of the target persona',
        'system',
        TRUE,
        '{persona_responsibility_2}',
        NULL
    ),
    (
        'persona_responsibility_3',
        'Tertiary job responsibility of the target persona',
        'system',
        TRUE,
        '{persona_responsibility_3}',
        NULL
    ),
    (
        'campaign_offer',
        'The main offer or value proposition of the campaign',
        'system',
        TRUE,
        '{campaign_offer}',
        NULL
    ),
    (
        'campaign_social_proof',
        'A key social proof point relevant to the campaign',
        'system',
        TRUE,
        '{campaign_social_proof}',
        NULL
    ),
    (
        'campaign_cta',
        'The primary call-to-action for the campaign',
        'system',
        TRUE,
        '{campaign_cta}',
        NULL
    );