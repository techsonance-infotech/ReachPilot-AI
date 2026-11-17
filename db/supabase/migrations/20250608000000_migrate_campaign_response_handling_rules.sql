
-- Define the default response handling rules as a function to use in the update
CREATE OR REPLACE FUNCTION get_default_response_handling_rules(campaign_type text)
RETURNS jsonb AS $$
DECLARE
    all_rules jsonb;
    filtered_rules jsonb;
    is_linkedin_campaign boolean;
BEGIN
    -- Define all default response handling rules
    all_rules := '[
        {
            "id": "default-bounce",
            "response_type": "bounce",
            "response_mode": "dont_respond",
            "actions": {
                "stop_campaign": true,
                "unsubscribe": true,
                "cc_owner": false,
                "update_crm": false
            },
            "question_pattern": "Email delivery failed or bounced",
            "custom_message": "",
            "cta_url": "",
            "research_website": "",
            "priority": 1
        },
        {
            "id": "default-out-of-office",
            "response_type": "out_of_office",
            "response_mode": "dont_respond",
            "actions": {
                "stop_campaign": false,
                "unsubscribe": false,
                "cc_owner": false,
                "update_crm": false
            },
            "question_pattern": "Out of office or vacation auto-reply",
            "custom_message": "",
            "cta_url": "",
            "research_website": "",
            "priority": 2
        },
        {
            "id": "default-unsubscribe",
            "response_type": "unsubscribe",
            "response_mode": "dont_respond",
            "actions": {
                "stop_campaign": true,
                "unsubscribe": true,
                "cc_owner": false,
                "update_crm": false
            },
            "question_pattern": "Unsubscribe request",
            "custom_message": "",
            "cta_url": "",
            "research_website": "",
            "priority": 3
        },
        {
            "id": "default-negative-nasty",
            "response_type": "negative_nasty_unsubscribe",
            "response_mode": "pattern_match",
            "actions": {
                "stop_campaign": true,
                "unsubscribe": true,
                "cc_owner": true,
                "update_crm": false
            },
            "question_pattern": "Stop emailing me or I''ll report you as spam",
            "custom_message": "I sincerely apologize for any inconvenience. You have been immediately removed from our mailing list and will not receive any further emails from us.",
            "cta_url": "",
            "research_website": "",
            "priority": 6
        },
        {
            "id": "default-negative-not-interested",
            "response_type": "negative_not_interested",
            "response_mode": "pattern_match",
            "actions": {
                "stop_campaign": false,
                "unsubscribe": false,
                "cc_owner": true,
                "update_crm": true
            },
            "question_pattern": "Thanks, but not interested",
            "custom_message": "I completely understand. Thank you for taking the time to let me know. I''ll make sure you don''t receive any further emails from us.",
            "cta_url": "",
            "research_website": "",
            "priority": 7
        },
        {
            "id": "default-neutral-wrong-person",
            "response_type": "neutral_wrong_person",
            "response_mode": "pattern_match",
            "actions": {
                "stop_campaign": false,
                "unsubscribe": false,
                "cc_owner": true,
                "update_crm": true
            },
            "question_pattern": "You should contact our IT department for this",
            "custom_message": "Thanks for the direction! Could you please connect me with someone from your IT department or provide their contact information?",
            "cta_url": "",
            "research_website": "",
            "priority": 8
        },
        {
            "id": "default-neutral-come-back-later",
            "response_type": "neutral_come_back_later",
            "response_mode": "pattern_match",
            "actions": {
                "stop_campaign": false,
                "unsubscribe": false,
                "cc_owner": true,
                "update_crm": true
            },
            "question_pattern": "Not right now, check back in 6 months",
            "custom_message": "Thanks, I''ll get back to you in 6 months then",
            "cta_url": "",
            "research_website": "",
            "priority": 9
        },
        {
            "id": "default-questions-statements",
            "response_type": "other",
            "response_mode": "ai_research",
            "actions": {
                "stop_campaign": false,
                "unsubscribe": false,
                "cc_owner": true,
                "update_crm": true
            },
            "question_pattern": "",
            "custom_message": "",
            "cta_url": "",
            "research_website": "",
            "priority": 100
        }
    ]'::jsonb;

    -- Check if it's a LinkedIn campaign
    is_linkedin_campaign := campaign_type IN ('LinkedIn', 'LinkedIn Basic Search', 'LinkedIn Sales Navigator');

    -- Filter rules for LinkedIn campaigns (exclude bounce, out_of_office, unsubscribe, negative_nasty_unsubscribe)
    IF is_linkedin_campaign THEN
        SELECT jsonb_agg(rule)
        INTO filtered_rules
        FROM jsonb_array_elements(all_rules) rule
        WHERE rule->>'response_type' NOT IN ('bounce', 'out_of_office', 'unsubscribe', 'negative_nasty_unsubscribe');
    ELSE
        filtered_rules := all_rules;
    END IF;

    RETURN filtered_rules;
END;
$$ LANGUAGE plpgsql;

-- First, ensure all campaigns have the basic metadata structure
UPDATE campaigns
SET metadata = jsonb_set(
    jsonb_set(
        jsonb_set(
            COALESCE(metadata::jsonb, '{}'::jsonb),
            '{wizard}',
            COALESCE(metadata::jsonb -> 'wizard', '{}'::jsonb)
        ),
        '{wizard,steps}',
        COALESCE(metadata::jsonb -> 'wizard' -> 'steps', '{}'::jsonb)
    ),
    '{wizard,steps,responseHandling}',
    COALESCE(metadata::jsonb -> 'wizard' -> 'steps' -> 'responseHandling', '{}'::jsonb)
)
WHERE metadata::jsonb -> 'wizard' -> 'steps' -> 'responseHandling' IS NULL;

-- Now update campaigns that don't have response handling rules yet
UPDATE campaigns
SET metadata = jsonb_set(
    metadata::jsonb,
    '{wizard,steps,responseHandling,rules}',
    get_default_response_handling_rules(type::text)
)
WHERE 
    -- Only update campaigns that don't already have response handling rules
    (metadata::jsonb -> 'wizard' -> 'steps' -> 'responseHandling' -> 'rules') IS NULL
    OR (
        jsonb_typeof(metadata::jsonb -> 'wizard' -> 'steps' -> 'responseHandling' -> 'rules') = 'array' 
        AND jsonb_array_length(metadata::jsonb -> 'wizard' -> 'steps' -> 'responseHandling' -> 'rules') = 0
    );

-- Clean up the temporary function
DROP FUNCTION get_default_response_handling_rules(text);
