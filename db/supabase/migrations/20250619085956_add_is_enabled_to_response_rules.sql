-- Update all existing campaigns with response handling rules
UPDATE campaigns
SET metadata = jsonb_set(
    metadata::jsonb,
    '{wizard,steps,responseHandling,rules}',
    (
        SELECT jsonb_agg(
            jsonb_set(rule, '{is_enabled}', 'true'::jsonb)
        )
        FROM jsonb_array_elements(metadata::jsonb -> 'wizard' -> 'steps' -> 'responseHandling' -> 'rules') AS rule
    )
)
WHERE 
    (metadata::jsonb -> 'wizard' -> 'steps' -> 'responseHandling' -> 'rules') IS NOT NULL
    AND jsonb_typeof(metadata::jsonb -> 'wizard' -> 'steps' -> 'responseHandling' -> 'rules') = 'array';