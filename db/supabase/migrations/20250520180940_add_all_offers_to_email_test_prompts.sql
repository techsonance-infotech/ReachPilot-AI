
UPDATE public.email_test_prompts SET
  body_prompt = '"- Keep it under 50 words total.
    - Begin with a personal greeting: "Hey {recipient_first_name}! I noticed {recipient_company} might be facing some challenges with {challenge1}."
    - Continue by acknowledging their specific situation: "Many companies in your industry struggle with this exact issue, and I thought I might be able to help."
    - Introduce yourself clearly: "I''m {sender_name} from {sender_company}, and we specialize in solving {challenge1} for businesses like yours with {solution1}."
    - Add credibility with specific results: "We recently helped {campaign_social_proof1} with impressive metrics that really made a difference."
    - Close with a compelling, low-friction offer: "Would you be interested in a quick conversation about {tantalizing_offer1}? It could be valuable for {recipient_company}."
    - WRITING RULES: Use concise language. Create a natural flow between sentences. Maintain a friendly, professional tone. Ensure each part logically connects to the next."'
WHERE name = 'Test 1: Challenge-Solution Direct';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 30 words total.
    - Begin with a friendly greeting: "Hey {recipient_first_name}! Quick question about {challenge1} at {recipient_company}."
    - Identify problem directly: "Are you finding this challenging right now? Many companies like yours are."
    - Introduce yourself with immediate value: "I''m {sender_name} from {sender_company}. We helped {campaign_social_proof1} with impressive results by {solution1}."
    - Close with a simple, low-friction offer: "Would you be interested in {tantalizing_offer1}? It could be valuable for {recipient_company}."
    - WRITING RULES: Use extremely concise language. Make every word count. Create a natural conversation flow. Be direct but friendly. Ensure each sentence leads logically to the next.'
WHERE name = 'Test 6: Ultra-Brief Problem-Solution';