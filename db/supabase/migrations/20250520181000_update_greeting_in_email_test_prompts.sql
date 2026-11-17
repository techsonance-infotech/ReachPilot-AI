UPDATE public.email_test_prompts SET
  body_prompt = '"- STRICTLY FOLLOW THESE STEPS IN ORDER:
    1. Greeting (exactly): "Hi {recipient_first_name}" without punctuation, new line after greeting.
    2. Ask question: "Is {recipient_company} experiencing challenges with {challenge1}?"
    3. Solution statement: "At {sender_company}, we provide {solution1}" - include all solution specifics.
    4. Social proof (include ALL numbers): "We helped {campaign_social_proof1} achieve {specific_percentage}% improvement in {specific_metric}."
    5. Offer with specific timeframe: "I can show you our {tantalizing_offer1} this {specific_day}. Would this be valuable for your team at {recipient_company}?"
    - Maximum 50 words total."'
WHERE name = 'Test 1: Challenge-Solution Direct';

UPDATE public.email_test_prompts SET
  body_prompt = '- STRICTLY FOLLOW THESE STEPS IN ORDER:
    1. Greeting (exactly): "Hi {recipient_first_name}" without punctuation, new line after greeting.
    2. Direct challenge question: "Is {recipient_company} struggling with {challenge1}?"
    3. Solution statement: "Our {solution1} addresses this directly."
    4. Social proof (include ALL numbers): "We helped {campaign_social_proof1} increase {specific_metric} by {specific_percentage}% in {specific_timeframe}."
    5. Time-bound offer with question: "Our {tantalizing_offer1} takes only {specific_minutes} minutes. Would {specific_day} at {specific_time} work for you?"
    - Maximum 30 words total."'
WHERE name = 'Test 6: Ultra-Brief Problem-Solution';