ALTER TABLE public.emails RENAME COLUMN buyer_persona_job_title TO buyer_persona_name;

UPDATE campaign_contacts 
SET buyer_persona = (
    COALESCE(
        (
            SELECT jsonb_build_object(
                'persona_name', offer_persona.value->>'persona_name',
                'job_titles', offer_persona.value->'job_titles',
                'challenges', offer_persona.value->'challenges',
                'solutions', offer_persona.value->'solutions',
                'tantalizing_offers', offer_persona.value->'tantalizing_offers'
            )
            FROM campaigns c,
                 jsonb_array_elements(c.offer[1]->'buyer_personas') AS offer_persona(value),
                 jsonb_array_elements_text(offer_persona.value->'job_titles') AS job_title(value)
            WHERE c.id = campaign_contacts.campaign_id
              AND job_title.value = campaign_contacts.buyer_persona->>'title'
            LIMIT 1
        ),
        jsonb_build_object(
            'persona_name', campaign_contacts.buyer_persona->>'title',
            'job_titles', jsonb_build_array(campaign_contacts.buyer_persona->>'title'),
            'challenges', '[]'::jsonb,
            'solutions', '[]'::jsonb,
            'tantalizing_offers', '[]'::jsonb
        )
    )
)
WHERE campaign_contacts.buyer_persona IS NOT NULL
  AND campaign_contacts.buyer_persona->>'title' IS NOT NULL;