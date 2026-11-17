DELETE FROM public.email_test_prompts WHERE prompt_type = 'default';

INSERT INTO public.email_test_prompts(
    prompt_type, 
    name, 
    description, 
    body_prompt, 
    subject_prompt, 
    cta_preference, 
    email_prompt_type, 
    is_video_email,
    video_subject_prompt,
    video_body_prompt,
    example_subject,
    example_body,
    example_subject_video,
    example_body_video,
    example_sender,
    example_recipient
) 
VALUES

(
    'default', 
    'Test 1: Challenge-Solution Direct', 
    'Friendly message highlighting their challenge with clear solution proof',
    '- Keep it under 50 words total.
    - First line: "Hey {recepient_first_name}! Quick note about {challenge1} in your world."
    - [BLANK LINE]
    - Second line: Ask if they''re facing this {challenge1} - be conversational and specific.
    - [BLANK LINE]
    - Third line: "I''m {sender_name} from {sender_company}. We help {recipient_title}s at companies like {recipient_company} solve this."
    - [BLANK LINE]
    - Fourth line: "{social_proof1}" - include specific numbers that pop.
    - [BLANK LINE]
    - End with: "{tantalizing_offer1}" - make it easy to say yes.
    - WRITING RULES: Use short words. Keep sentences under 10 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recepient_first_name, challenge1, sender_name, sender_company, recipient_title, recipient_company, social_proof1, tantalizing_offer1', 
    '{recepient_first_name}, quick fix for your {challenge1}?',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recepient_first_name}, see how we fixed {challenge1}',
    '- Keep it under 50 words total.
    - First line: "Hey {recepient_first_name}! Quick note about {challenge1} in your world."
    - [BLANK LINE]
    - Second line: Ask if they''re facing this {challenge1} - be conversational and specific.
    - [BLANK LINE]
    - Third line: "I''m {sender_name} from {sender_company}. We help {recipient_title}s at companies like {recipient_company} solve this."
    - [BLANK LINE]
    - Fourth line: "Made a quick video showing how {social_proof1}" - include specific numbers that pop.
    - [BLANK LINE]
    - End with: "{tantalizing_offer1}" - make it easy to say yes to watching.
    - WRITING RULES: Use short words. Keep sentences under 10 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recepient_first_name, challenge1, sender_name, sender_company, recipient_title, recipient_company, social_proof1, tantalizing_offer1',
    'Raja, quick fix for your lead challenges?',
    'Hey Raja! Quick note about lead generation challenges in your world.

Are you also struggling to find enough high-quality leads that actually convert?

I''m John from GrowthBoost. We help Marketing Directors at companies like TechFirm solve this.

We helped Acme boost qualified leads by 47% while cutting their cost per lead by 28% in just 30 days.

Got 15 minutes this week to see if we could do the same for you? Just pick a time: {cta_url}',
    'Raja, see how we fixed lead challenges',
    'Hey Raja! Quick note about lead generation challenges in your world.

Are you also struggling to find enough high-quality leads that actually convert?

I''m John from GrowthBoost. We help Marketing Directors at companies like TechFirm solve this.

Made a quick video showing how we helped Acme boost qualified leads by 47% while cutting cost per lead by 28%.

Video''s just 90 seconds - worth checking out? {cta_url}',
    'John Smith',
    'Raja Pradhan'
),
(
    'default', 
    'Test 2: Authority-Based Proof', 
    'Establishes authority through their expertise and credible social proof',
    '- Keep it under 50 words total.
    - First line: "Hey {recepient_first_name}! Your experience with {recepient_headline} really caught my eye."
    - [BLANK LINE]
    - Second line: Connect their expertise to a common {challenge1} most {recipient_title}s face - be specific.
    - [BLANK LINE]
    - Third line: "I''m {sender_name} from {sender_company}. {solution1}"
    - [BLANK LINE]
    - Fourth line: "{social_proof1}" - include recognizable company names and impressive results.
    - [BLANK LINE]
    - End with: "{tantalizing_offer1}" - make it personal to them.
    - WRITING RULES: Use short words. Keep sentences under 10 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recepient_first_name, recepient_headline, challenge1, recipient_title, sender_name, sender_company, solution1, social_proof1, tantalizing_offer1', 
    '{recepient_first_name}, impressed by your {recepient_headline} work',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recepient_first_name}, video on {challenge1} for you',
    '- Keep it under 50 words total.
    - First line: "Hey {recepient_first_name}! Your experience with {recepient_headline} really caught my eye."
    - [BLANK LINE]
    - Second line: Connect their expertise to a common {challenge1} most {recipient_title}s face - be specific.
    - [BLANK LINE]
    - Third line: "I''m {sender_name} from {sender_company}. {solution1}"
    - [BLANK LINE]
    - Fourth line: "Made a quick video showing how {social_proof1}" - highlight impressive metrics.
    - [BLANK LINE]
    - End with: "{tantalizing_offer1}" - make it personal to them.
    - WRITING RULES: Use short words. Keep sentences under 10 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recepient_first_name, recepient_headline, challenge1, recipient_title, sender_name, sender_company, solution1, social_proof1, tantalizing_offer1',
    'Michael, impressed by your sales system scaling work',
    'Hey Michael! Your experience with sales system scaling really caught my eye.

With your growing team, I bet keeping emails personal while scaling outreach is a major challenge.

I''m Sarah from SalesAI. Our AI platform lets you personalize thousands of emails in minutes.

We''ve helped teams at Salesforce, HubSpot, and Twilio boost response rates by 52% while sending 3x more emails.

How are you handling this at TechGrowth? Would love to share what''s working for similar companies: {cta_url}',
    'Michael, video on outreach scaling for you',
    'Hey Michael! Your experience with sales system scaling really caught my eye.

With your growing team, I bet keeping emails personal while scaling outreach is a major challenge.

I''m Sarah from SalesAI. Our AI platform lets you personalize thousands of emails in minutes.

Made a quick video showing how we helped HubSpot boost response rates by 52% while sending 3x more emails.

It''s just 2 minutes and tailored for sales leaders like you - worth a quick look? {cta_url}',
    'Sarah Johnson',
    'Michael Wong'
),
(
    'default', 
    'Test 3: Career-Journey Solution', 
    'Connects their career path to solutions with tangible results',
    '- Keep it under 50 words total.
    - First line: "Hey {recepient_first_name}! Your path from {career_background} to {recipient_title} is super impressive."
    - [BLANK LINE]
    - Second line: Highlight how this journey creates a specific {challenge1} - be empathetic and specific.
    - [BLANK LINE]
    - Third line: "I''m {sender_name} from {sender_company}. {solution1}"
    - [BLANK LINE]
    - Fourth line: "{social_proof1}" - include specific metrics that would matter to them.
    - [BLANK LINE]
    - End with: "{tantalizing_offer1}" - frame as helping with their specific situation.
    - WRITING RULES: Use short words. Keep sentences under 10 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recepient_first_name, career_background, recipient_title, challenge1, sender_name, sender_company, solution1, social_proof1, tantalizing_offer1', 
    '{recepient_first_name}, solution for your {challenge1} challenges',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recepient_first_name}, quick video for your specific challenges',
    '- Keep it under 50 words total.
    - First line: "Hey {recepient_first_name}! Your path from {career_background} to {recipient_title} is super impressive."
    - [BLANK LINE]
    - Second line: Highlight how this journey creates a specific {challenge1} - be empathetic and specific.
    - [BLANK LINE]
    - Third line: "I''m {sender_name} from {sender_company}. {solution1}"
    - [BLANK LINE]
    - Fourth line: "Made a quick video showing how {social_proof1}" - include impressive results.
    - [BLANK LINE]
    - End with: "{tantalizing_offer1}" - frame as tailored to their situation.
    - WRITING RULES: Use short words. Keep sentences under 10 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recepient_first_name, career_background, recipient_title, challenge1, sender_name, sender_company, solution1, social_proof1, tantalizing_offer1',
    'Diane, solution for your forecasting challenges',
    'Hey Diane! Your path from consulting to CFO is super impressive.

Making the move means you now face complex forecasting with fewer specialized resources at your disposal.

I''m James from FinanceAI. Our predictive dashboard was built specifically for ex-consultants in finance leadership.

We helped a former Deloitte consultant cut forecast time from 20 hours to just 3 hours with 34% better accuracy.

Got 15 minutes to see if our approach could work for your specific situation too? {cta_url}',
    'Diane, quick video for your specific challenges',
    'Hey Diane! Your path from consulting to CFO is super impressive.

Making the move means you now face complex forecasting with fewer specialized resources at your disposal.

I''m James from FinanceAI. Our predictive dashboard was built specifically for ex-consultants in finance leadership.

Made a quick video showing how a former Deloitte consultant cut forecast time by 85% with our solution.

Video''s only 2 minutes and shows features most valuable to people with your exact background: {cta_url}',
    'James Wilson',
    'Diane Roberts'
),
(
    'default', 
    'Test 4: Role Transition Solution', 
    'Addresses specific challenges from their recent role change',
    '- Keep it under 50 words total.
    - First line: "Hey {recepient_first_name}! Moving from {previous_role} to {recipient_title} brings new challenges, right?"
    - [BLANK LINE]
    - Second line: Highlight a specific {challenge1} that comes with this transition - be conversational and relatable.
    - [BLANK LINE]
    - Third line: "I''m {sender_name} from {sender_company}. {solution1}"
    - [BLANK LINE]
    - Fourth line: "{social_proof1}" - Include a success story that mirrors their situation.
    - [BLANK LINE]
    - End with: "{tantalizing_offer1}" - Make it feel like a helpful resource, not a sales pitch.
    - WRITING RULES: Use short words. Keep sentences under 10 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recepient_first_name, previous_role, recipient_title, challenge1, sender_name, sender_company, solution1, social_proof1, tantalizing_offer1', 
    '{recepient_first_name}, help with your new {recipient_title} role',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recepient_first_name}, quick video for new {recipient_title}s',
    '- Keep it under 50 words total.
    - First line: "Hey {recepient_first_name}! Moving from {previous_role} to {recipient_title} brings new challenges, right?"
    - [BLANK LINE]
    - Second line: Highlight a specific {challenge1} that comes with this transition - be conversational and relatable.
    - [BLANK LINE]
    - Third line: "I''m {sender_name} from {sender_company}. {solution1}"
    - [BLANK LINE]
    - Fourth line: "Made a quick video showing how {social_proof1}" - highlight relatable success story.
    - [BLANK LINE]
    - End with: "{tantalizing_offer1}" - Make it feel helpful and specifically for their situation.
    - WRITING RULES: Use short words. Keep sentences under 10 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recepient_first_name, previous_role, recipient_title, challenge1, sender_name, sender_company, solution1, social_proof1, tantalizing_offer1',
    'David, help with your new CISO role',
    'Hey David! Moving from security specialist to CISO brings new challenges, right?

Now you need to balance hands-on security with executive reporting that the board actually understands.

I''m Jennifer from ComplianceAI. Our platform handles both technical needs and board-level reporting in one tool.

We helped a CISO from PayPal cut reporting time by 65% while improving board satisfaction scores by 40%.

Would you like to see the exact reporting templates that worked for them? Happy to share: {cta_url}',
    'David, quick video for new CISOs',
    'Hey David! Moving from security specialist to CISO brings new challenges, right?

Now you need to balance hands-on security with executive reporting that the board actually understands.

I''m Jennifer from ComplianceAI. Our platform handles both technical needs and board-level reporting in one tool.

Made a quick video showing how one CISO cut reporting time by 65% while improving board engagement by 40%.

Video is just 2 minutes and focuses specifically on the specialist-to-CISO transition: {cta_url}',
    'Jennifer Lee',
    'David Chen'
),
(
    'default', 
    'Test 5: Goal Achievement Focus', 
    'Focuses on helping them reach their specific KPIs and goals',
    '- Keep it under 50 words total.
    - First line: "Hey {recepient_first_name}! Many {recipient_title}s at companies like {recipient_company} share a common goal right now."
    - [BLANK LINE]
    - Second line: "They''re all trying to {challenge1} before end of quarter."
    - [BLANK LINE]
    - Third line: "I''m {sender_name} from {sender_company}. {solution1}"
    - [BLANK LINE]
    - Fourth line: "{social_proof1}" - use numbers and timelines that create urgency.
    - [BLANK LINE]
    - End with: "{tantalizing_offer1}" - make it immediate and valuable.
    - WRITING RULES: Use short words. Keep sentences under 10 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recepient_first_name, recipient_title, recipient_company, challenge1, sender_name, sender_company, solution1, social_proof1, tantalizing_offer1', 
    '{recepient_first_name}, hitting your {challenge1} goals?',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recepient_first_name}, video on achieving {challenge1}',
    '- Keep it under 50 words total.
    - First line: "Hey {recepient_first_name}! Many {recipient_title}s at companies like {recipient_company} share a common goal right now."
    - [BLANK LINE]
    - Second line: "They''re all trying to {challenge1} before end of quarter."
    - [BLANK LINE]
    - Third line: "I''m {sender_name} from {sender_company}. {solution1}"
    - [BLANK LINE]
    - Fourth line: "Made a quick video showing how {social_proof1}" - highlight impressive metrics.
    - [BLANK LINE]
    - End with: "{tantalizing_offer1}" - make it feel valuable and time-sensitive.
    - WRITING RULES: Use short words. Keep sentences under 10 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recepient_first_name, recipient_title, recipient_company, challenge1, sender_name, sender_company, solution1, social_proof1, tantalizing_offer1',
    'Samantha, hitting your CAC reduction goals?',
    'Hey Samantha! Many Marketing Directors at companies like TechStream share a common goal right now.

They''re all trying to reduce customer acquisition costs by 25-30% before end of quarter.

I''m Alex from ConversionAI. Our AI targeting platform identifies high-value prospects before they enter the market.

We helped Shopify cut their CAC by 40% in just 45 days while maintaining the same lead volume.

Want to see if we could hit similar numbers for TechStream in the next 30 days? {cta_url}',
    'Samantha, video on achieving CAC reduction',
    'Hey Samantha! Many Marketing Directors at companies like TechStream share a common goal right now.

They''re all trying to reduce customer acquisition costs by 25-30% before end of quarter.

I''m Alex from ConversionAI. Our AI targeting platform identifies high-value prospects before they enter the market.

Made a quick video showing how we helped Shopify cut their CAC by 40% in just 45 days.

Video is 2 minutes and includes the exact 3-step process we could implement at TechStream: {cta_url}',
    'Alex Rodriguez',
    'Samantha Park'
),
(
    'default', 
    'Test 6: Ultra-Brief Problem-Solution', 
    'Super short message with clear problem and proven solution',
    '- Keep it under 30 words total.
    - First line: "Hey {recepient_first_name}!"
    - [BLANK LINE]
    - Second line: Ask a direct question about their {challenges.challenge1} - keep it super casual but touch a real pain point.
    - [BLANK LINE]
    - Third line: "I''m {sender_name} from {sender_company}. {social_proof_points.social_proof1}" - include specific result.
    - [BLANK LINE]
    - End with: "{tantalizing_offers.tantalizing_offer1}" - extremely easy to say yes to.
    - WRITING RULES: Use short words. Keep sentences under 8 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recepient_first_name, challenges.challenge1, sender_name, sender_company, social_proof_points.social_proof1, tantalizing_offers.tantalizing_offer1', 
    '{recepient_first_name}, quick fix for {challenges.challenge1}?',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recepient_first_name}, 1-min video on {challenges.challenge1}',
    '- Keep it under 30 words total.
    - First line: "Hey {recepient_first_name}!"
    - [BLANK LINE]
    - Second line: Ask a direct question about their {challenges.challenge1} - keep it super casual but touch a real pain point.
    - [BLANK LINE]
    - Third line: "I''m {sender_name} from {sender_company}. Made a quick video showing {social_proof_points.social_proof1}."
    - [BLANK LINE]
    - End with: "{tantalizing_offers.tantalizing_offer1}" - make it easy to say yes.
    - WRITING RULES: Use short words. Keep sentences under 8 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recepient_first_name, challenges.challenge1, sender_name, sender_company, social_proof_points.social_proof1, tantalizing_offers.tantalizing_offer1',
    'Tom, quick fix for customer churn?',
    'Hey Tom!

Ever wish you could spot which customers might leave before they actually do?

I''m Kate from RetentionPro. We helped Dropbox cut churn by 32% in 90 days.

15 minutes to chat about your specific churn issues? {cta_url}',
    'Tom, 1-min video on customer churn',
    'Hey Tom!

Ever wish you could spot which customers might leave before they actually do?

I''m Kate from RetentionPro. Made a quick video showing how we cut churn by 32% for SaaS companies.

Just 60 seconds - worth a peek? {cta_url}',
    'Kate Miller',
    'Tom Jackson'
),
(
    'default', 
    'Test 7: Dual Challenge Solution', 
    'Addresses two connected problems with one elegant solution',
    '- Keep it under 50 words total.
    - First line: "Hey {recepient_first_name}! Quick question about {recipient_company}''s priorities right now."
    - [BLANK LINE]
    - Second line: "Are you focusing on {challenges.challenge1} or {challenges.challenge2} more? Both are huge for most {recipient_title}s I talk to."
    - [BLANK LINE]
    - Third line: "I''m {sender_name} from {sender_company}. {solutions.solution1}"
    - [BLANK LINE]
    - Fourth line: "{social_proof_points.social_proof1}" - include impressive stats that address both challenges.
    - [BLANK LINE]
    - End with: "{tantalizing_offers.tantalizing_offer1}" - offer insight on how the challenges connect.
    - WRITING RULES: Use short words. Keep sentences under 10 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recepient_first_name, recipient_company, recipient_title, challenges.challenge1, challenges.challenge2, sender_name, sender_company, solutions.solution1, social_proof_points.social_proof1, tantalizing_offers.tantalizing_offer1', 
    '{recepient_first_name}, solving {challenges.challenge1} and {challenges.challenge2} together',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recepient_first_name}, video on fixing both your challenges',
    '- Keep it under 50 words total.
    - First line: "Hey {recepient_first_name}! Quick question about {recipient_company}''s priorities right now."
    - [BLANK LINE]
    - Second line: "Are you focusing on {challenges.challenge1} or {challenges.challenge2} more? Both are huge for most {recipient_title}s I talk to."
    - [BLANK LINE]
    - Third line: "I''m {sender_name} from {sender_company}. {solutions.solution1}"
    - [BLANK LINE]
    - Fourth line: "Made a quick video showing how {social_proof_points.social_proof1}" - highlight both challenges being solved.
    - [BLANK LINE]
    - End with: "{tantalizing_offers.tantalizing_offer1}" - make it about both challenges together.
    - WRITING RULES: Use short words. Keep sentences under 10 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recepient_first_name, recipient_company, recipient_title, challenges.challenge1, challenges.challenge2, sender_name, sender_company, solutions.solution1, social_proof_points.social_proof1, tantalizing_offers.tantalizing_offer1',
    'Chris, solving security and compliance together',
    'Hey Chris! Quick question about HealthTech''s priorities right now.

Are you focusing on data security or compliance requirements more? Both are huge for most CISOs I talk to.

I''m Melissa from SecureHealth. Our zero-trust platform handles both issues with one integrated solution.

We helped Boston Medical cut security incidents by 78% while automating 92% of their HIPAA reporting work.

Got 15 minutes to discuss how these challenges connect? Most companies miss the relationship: {cta_url}',
    'Chris, video on fixing both your challenges',
    'Hey Chris! Quick question about HealthTech''s priorities right now.

Are you focusing on data security or compliance requirements more? Both are huge for most CISOs I talk to.

I''m Melissa from SecureHealth. Our zero-trust platform handles both issues with one integrated solution.

Made a quick video showing how we cut security incidents by 78% while automating 92% of compliance reporting.

Video shows the exact connection between these challenges that most security teams miss: {cta_url}',
    'Melissa Chen',
    'Chris Taylor'
),
(
    'default', 
    'Test 8: Similar Background Success', 
    'Highlights success from someone with identical background to create connection',
    '- Keep it under 50 words total.
    - First line: "Hey {recepient_first_name}! Quick note from someone who works with {recipient_title}s from {challenges.career_background} backgrounds."
    - [BLANK LINE]
    - Second line: "Just helped someone with your exact background solve a major {challenges.challenge1} problem they were facing."
    - [BLANK LINE]
    - Third line: "I''m {sender_name} from {sender_company}. {solutions.solution1}"
    - [BLANK LINE]
    - Fourth line: "{social_proof_points.social_proof1}" - use detailed stats that create a vivid success story.
    - [BLANK LINE]
    - End with: "{tantalizing_offers.tantalizing_offer1}" - frame as exclusive insight for their background.
    - WRITING RULES: Use short words. Keep sentences under 10 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recepient_first_name, recipient_title, challenges.career_background, challenges.challenge1, sender_name, sender_company, solutions.solution1, social_proof_points.social_proof1, tantalizing_offers.tantalizing_offer1', 
    '{recepient_first_name}, solved {challenges.challenge1} for someone with your background',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recepient_first_name}, success story for your unique background',
    '- Keep it under 50 words total.
    - First line: "Hey {recepient_first_name}! Quick note from someone who works with {recipient_title}s from {challenges.career_background} backgrounds."
    - [BLANK LINE]
    - Second line: "Just helped someone with your exact background solve a major {challenges.challenge1} problem they were facing."
    - [BLANK LINE]
    - Third line: "I''m {sender_name} from {sender_company}. {solutions.solution1}"
    - [BLANK LINE]
    - Fourth line: "Made a video case study showing how {social_proof_points.social_proof1}" - highlight impressive metrics.
    - [BLANK LINE]
    - End with: "{tantalizing_offers.tantalizing_offer1}" - make it exclusive to their background.
    - WRITING RULES: Use short words. Keep sentences under 10 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recepient_first_name, recipient_title, challenges.career_background, challenges.challenge1, sender_name, sender_company, solutions.solution1, social_proof_points.social_proof1, tantalizing_offers.tantalizing_offer1',
    'Natalie, solved pipeline visibility for someone with your background',
    'Hey Natalie! Quick note from someone who works with Sales Directors from field sales backgrounds.

Just helped someone with your exact background solve a major pipeline visibility problem they were facing.

I''m Ryan from SalesPipeline. Our platform specifically addresses forecasting challenges that former field reps face.

Their forecast accuracy jumped from 68% to 92% in one quarter, and their team now trusts the numbers completely.

Got 15 minutes to see some field-sales-to-director-specific forecasting tricks? Only sharing with people from your background: {cta_url}',
    'Natalie, success story for your unique background',
    'Hey Natalie! Quick note from someone who works with Sales Directors from field sales backgrounds.

Just helped someone with your exact background solve a major pipeline visibility problem they were facing.

I''m Ryan from SalesPipeline. Our platform specifically addresses forecasting challenges that former field reps face.

Made a video case study showing how they improved forecast accuracy from 68% to 92% in just one quarter.

Video includes field-sales-specific tactics that most Sales Directors never discover - worth 2 minutes? {cta_url}',
    'Ryan Kim',
    'Natalie Martinez'
),
(
    'default', 
    'Test 9: Benefit Direct', 
    'Emphasizes specific benefits with simple, clear language',
    '- Keep it under 50 words total.
    - First line: "Hey {first_name}! Something I noticed about [industry issue]."
    - [BLANK LINE]
    - Second line: "Would {companyDetail} want {campaignBenefits} without a ton of extra work on your end?"
    - [BLANK LINE]
    - Third line: ONE clear way this helps with {challenge1} - keep it casual and practical.
    - [BLANK LINE]
    - Fourth line: "I''m {sender_name} from {sender_company}. We''ve done exactly this for [X] companies just like yours."
    - [BLANK LINE]
    - End with: "Want to see how it works? Happy to walk you through it."
    - WRITING RULES: Use short words. Keep sentences under 10 words. Skip the formal stuff. Write like you''re texting a colleague.
    - USE VARIABLES: first_name, companyDetail, campaignBenefits, challenge1, sender_name, sender_company, sender_title, cta_link', 
    '{first_name}, {campaignBenefits} for you at {companyDetail}',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{first_name}, how to get {campaignBenefits} easily',
    '- Keep it under 50 words total.
    - First line: "Hey {first_name}! Something I noticed about [industry issue]."
    - [BLANK LINE]
    - Second line: "Would {companyDetail} want {campaignBenefits} without a ton of extra work on your end?"
    - [BLANK LINE]
    - Third line: "Made a quick video showing how this helps with your {challenge1} issues."
    - [BLANK LINE]
    - Fourth line: "I''m {sender_name} from {sender_company}. We''ve done exactly this for [X] companies just like yours."
    - [BLANK LINE]
    - End with: "Video''s about 2 minutes - worth checking out?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Skip the formal stuff. Write like you''re texting a colleague.
    - USE VARIABLES: first_name, companyDetail, campaignBenefits, challenge1, sender_name, sender_company, sender_title, cta_link',
    'Lisa, 40% faster client setup for you at GreenTech',
    'Hey Lisa! Something I noticed about tech deal setup phases.

Would GreenTech want 40% faster client setup with 70% less coding work?

This moves setup tasks from your dev team to your CS team with simple no-code tools.

I''m Eric from OnboardIQ. We''ve done exactly this for 45 companies just like yours.

Want to see how it works? Happy to walk you through it.',
    'Lisa, how to get 40% faster client setup easily',
    'Hey Lisa! Something I noticed about tech deal setup phases.

Would GreenTech want 40% faster client setup with 70% less coding work?

Made a quick video showing how this helps with your setup bottleneck issues.

I''m Eric from OnboardIQ. We''ve done exactly this for 45 companies just like yours.

Video''s about 2 minutes - worth checking out?',
    'Eric Johnson',
    'Lisa Wagner'
),
(
    'default', 
    'Test 10: Role-Based Approach', 
    'Asks permission with role-based value focus',
    '- Keep it under 50 words total.
    - First line: "Hey {first_name}! Quick observation about [industry trend]."
    - [BLANK LINE]
    - Second line: "Since you''re a {headline}, would you like to see how we help other {title}s fix {challenge1}?"
    - [BLANK LINE]
    - Third line: ONE clear way your {campaignOffer} delivers {campaignBenefits} - be casual and specific.
    - [BLANK LINE]
    - Fourth line: "I''m {sender_name} from {sender_company}. We focus only on solving this exact problem."
    - [BLANK LINE]
    - End with: "Quick chat about it? Always happy to share what''s working."
    - WRITING RULES: Use short words. Keep sentences under 10 words. Skip the formal stuff. Write like you''re texting a colleague.
    - USE VARIABLES: first_name, headline, title, challenge1, campaignOffer, campaignBenefits, sender_name, sender_company, sender_title, cta_link', 
    '{first_name}, help for {headline}s with {challenge1}',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{first_name}, quick {challenge1} video for {headline}s',
    '- Keep it under 50 words total.
    - First line: "Hey {first_name}! Quick observation about [industry trend]."
    - [BLANK LINE]
    - Second line: "Since you''re a {headline}, would you like to see a quick video on fixing {challenge1}?"
    - [BLANK LINE]
    - Third line: "It shows how our {campaignOffer} delivers {campaignBenefits} for other {title}s."
    - [BLANK LINE]
    - Fourth line: "I''m {sender_name} from {sender_company}. We focus only on solving this exact problem."
    - [BLANK LINE]
    - End with: "Just 2 minutes long - might be helpful?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Skip the formal stuff. Write like you''re texting a colleague.
    - USE VARIABLES: first_name, headline, title, challenge1, campaignOffer, campaignBenefits, sender_name, sender_company, sender_title, cta_link',
    'Olivia, help for Technology Leaders with cloud costs',
    'Hey Olivia! Quick observation about cloud spending trends.

Since you''re a Technology Leader, would you like to see how we help other CTOs fix cloud costs?

Our platform cuts cloud bills by 35% while your apps still run perfectly fine.

I''m Marcus from CloudOptimize. We focus only on solving this exact problem.

Quick chat about it? Always happy to share what''s working.',
    'Olivia, quick cloud costs video for Technology Leaders',
    'Hey Olivia! Quick observation about cloud spending trends.

Since you''re a Technology Leader, would you like to see a quick video on fixing cloud costs?

It shows how our platform delivers 35% savings for other CTOs.

I''m Marcus from CloudOptimize. We focus only on solving this exact problem.

Just 2 minutes long - might be helpful?',
    'Marcus Brown',
    'Olivia Chen'
),
(
    'default', 
    'Test 11: Industry Insight Direct', 
    'Shares valuable industry insight with simple, personal approach',
    '- Keep it under 50 words total.
    - First line: Quick greeting to {first_name} with industry context.
    - [BLANK LINE]
    - Second line: "A new study shows [fact about {challenge1}] that affects firms like {companyDetail}."
    - [BLANK LINE]
    - Third line: How your {campaignOffer} helps - one clear impact with numbers.
    - [BLANK LINE]
    - Fourth line: "I''m {sender_name} at {sender_company}. We help firms fix this."
    - [BLANK LINE]
    - End with: "Is this hitting your team too?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: first_name, challenge1, companyDetail, campaignOffer, campaignSocialProof, sender_name, sender_company, sender_title, cta_link', 
    'New {challenge1} Data For {companyDetail}',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    'New Study On {challenge1} Solutions',
    '- Keep it under 50 words total.
    - First line: Quick greeting to {first_name} with industry context.
    - [BLANK LINE]
    - Second line: "A new study shows [fact about {challenge1}] that affects firms like {companyDetail}."
    - [BLANK LINE]
    - Third line: "I made a short video about how our {campaignOffer} helps fix this issue."
    - [BLANK LINE]
    - Fourth line: "I''m {sender_name} at {sender_company}. We help firms fix this."
    - [BLANK LINE]
    - End with: "The video is 2 minutes. Helpful for your team?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: first_name, challenge1, companyDetail, campaignOffer, campaignSocialProof, sender_name, sender_company, sender_title, cta_link',
    'New Hiring Data For TalentBridge',
    'Hi Jason! Hiring is tough right now.

A new study shows 67% of tech staff pick learning over pay in job offers.

Our talent platform helps firms fix job posts to stress growth not just pay.

I''m Hannah at TalentInsights. We help firms fix this.

Is this hitting your team too?',
    'New Study On Talent Retention Solutions',
    'Hi Jason! Hiring is tough right now.

A new study shows 67% of tech staff pick learning over pay in job offers.

I made a short video about how our talent platform helps fix this issue.

I''m Hannah at TalentInsights. We help firms fix this.

The video is 2 minutes. Helpful for your team?',
    'Hannah Kim',
    'Jason Lee'
),
(
    'default', 
    'Test 12: Task Focus', 
    'Focused on specific task optimization with simple, direct language',
    '- Keep it under 50 words total.
    - First line: Quick note about their space that shows you know it.
    - [BLANK LINE]
    - Second line: "Many {title}s tell us that {responsibilities} takes too much time and costs too much."
    - [BLANK LINE]
    - Third line: How your {campaign_offer} fixes this - one clear stat about time or cost saved.
    - [BLANK LINE]
    - Fourth line: "I''m {sender_name} at {sender_company}. We''ve fixed this for [X] teams."
    - [BLANK LINE]
    - End with: "Is this a pain point for you right now?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: first_name, title, responsibilities, campaign_offer, campaignBenefits, sender_name, sender_company, sender_title, cta_link', 
    'Cut {responsibilities} Time By 65%',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    'Fix Your {responsibilities} Workflow Fast',
    '- Keep it under 50 words total.
    - First line: Quick note about their space that shows you know it.
    - [BLANK LINE]
    - Second line: "Many {title}s tell us that {responsibilities} takes too much time and costs too much."
    - [BLANK LINE]
    - Third line: "I made a brief video showing how our {campaign_offer} cuts this work by [X]%."
    - [BLANK LINE]
    - Fourth line: "I''m {sender_name} at {sender_company}. We''ve fixed this for [X] teams."
    - [BLANK LINE]
    - End with: "The video is 2 minutes. Worth a look?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: first_name, title, responsibilities, campaign_offer, campaignBenefits, sender_name, sender_company, sender_title, cta_link',
    'Cut Compliance Checks Time By 65%',
    'Health ads must follow strict rules.

Many CMOs tell us that compliance checks take too much time and cost too much.

Our platform cuts costs to just 10% of budget and speeds up checks by 65%.

I''m Patricia at ComplianceAI. We''ve fixed this for 80 teams.

Is this a pain point for you right now?',
    'Fix Your Compliance Workflow Fast',
    'Health ads must follow strict rules.

Many CMOs tell us that compliance checks take too much time and cost too much.

I made a brief video showing how our platform cuts this work by 65%.

I''m Patricia at ComplianceAI. We''ve fixed this for 80 teams.

The video is 2 minutes. Worth a look?',
    'Patricia Wilson',
    'Andre Johnson'
),
(
    'default', 
    'Test 13: Career Path Focus', 
    'Connects career path to specific solution with direct approach',
    '- Keep it under 50 words total.
    - First line: Quick note to {first_name} with industry context.
    - [BLANK LINE]
    - Second line: "Most {title}s from {employment_history} tell us {challenge1} is much harder in their new role."
    - [BLANK LINE]
    - Third line: "Our {campaign_offer} helps them hit {buyerGoals} in [X] days."
    - [BLANK LINE]
    - Fourth line: "I''m {sender_name} at {sender_company}. We help pros with your path."
    - [BLANK LINE]
    - End with: "Want to see how we''ve helped others like you?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: first_name, title, challenge1, employment_history, campaign_offer, buyerGoals, sender_name, sender_company, sender_title, cta_link', 
    '{challenge1} Help For {employment_history} Pros',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    'Your Career Path {challenge1} Solution',
    '- Keep it under 50 words total.
    - First line: Quick note to {first_name} with industry context.
    - [BLANK LINE]
    - Second line: "Most {title}s from {employment_history} tell us {challenge1} is much harder in their new role."
    - [BLANK LINE]
    - Third line: "I made a quick video about how our {campaign_offer} helps with this shift."
    - [BLANK LINE]
    - Fourth line: "I''m {sender_name} at {sender_company}. We help pros with your path."
    - [BLANK LINE]
    - End with: "The video is 2 minutes. Worth a look?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: first_name, title, challenge1, employment_history, campaign_offer, buyerGoals, sender_name, sender_company, sender_title, cta_link',
    'Attribution Help For Traditional Marketing Pros',
    'Hi Emma! Q2 is key for marketing teams.

Most VPs from traditional marketing tell us attribution is much harder in their new role.

Our platform helps them hit full-funnel tracking and 28% higher ROI in 90 days.

I''m David at AttributionAI. We help pros with your path.

Want to see how we''ve helped others like you?',
    'Your Career Path Attribution Solution',
    'Hi Emma! Q2 is key for marketing teams.

Most VPs from traditional marketing tell us attribution is much harder in their new role.

I made a quick video about how our platform helps with this shift.

I''m David at AttributionAI. We help pros with your path.

The video is 2 minutes. Worth a look?',
    'David Garcia',
    'Emma Johnson'
),
(
    'default', 
    'Test 14: Quick Transform', 
    'Shows specific transformation with simple industry context',
    '- Keep it under 50 words total.
    - First line: Quick note about their space that shows you know it.
    - [BLANK LINE]
    - Second line: "What if {companyDetail} could get {campaignBenefits} with no big changes to your system?"
    - [BLANK LINE]
    - Third line: How this fixes {challenge1} - one clear impact point.
    - [BLANK LINE]
    - Fourth line: "I''m {sender_name} at {sender_company}. We''ve done this for [X] teams like yours."
    - [BLANK LINE]
    - End with: "Want to hear how?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: first_name, campaignBenefits, companyDetail, challenge1, sender_name, sender_company, sender_title, cta_link', 
    '{campaignBenefits} For {companyDetail} Simply',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    'How To Get {campaignBenefits} Easily',
    '- Keep it under 50 words total.
    - First line: Quick note about their space that shows you know it.
    - [BLANK LINE]
    - Second line: "What if {companyDetail} could get {campaignBenefits} with no big changes to your system?"
    - [BLANK LINE]
    - Third line: "I made a short video showing how this fixes your {challenge1} issues."
    - [BLANK LINE]
    - Fourth line: "I''m {sender_name} at {sender_company}. We''ve done this for [X] teams like yours."
    - [BLANK LINE]
    - End with: "The video is 2 minutes. Worth a look?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: first_name, campaignBenefits, companyDetail, challenge1, sender_name, sender_company, sender_title, cta_link',
    '45% Faster Deploys For DevFlow Simply',
    'Teams need both speed and code quality.

What if DevFlow could get 45% faster deploy with 60% fewer bugs with no big changes to your system?

This cuts tech debt by checking code quality early with smart test tools.

I''m Sophia at DevOpsAI. We''ve done this for 65 teams like yours.

Want to hear how?',
    'How To Get 45% Faster Deploys Easily',
    'Teams need both speed and code quality.

What if DevFlow could get 45% faster deploy with 60% fewer bugs with no big changes to your system?

I made a short video showing how this fixes your tech debt issues.

I''m Sophia at DevOpsAI. We''ve done this for 65 teams like yours.

The video is 2 minutes. Worth a look?',
    'Sophia Zhang',
    'Miguel Rodriguez'
),
(
    'default', 
    'Test 15: Quick Resource', 
    'Offers specific resource with direct, simple approach',
    '- Keep it under 50 words total.
    - First line: Brief note to {first_name} with industry context.
    - [BLANK LINE]
    - Second line: "We made a guide for {title}s from {employment_history} who need to fix {challenge1}."
    - [BLANK LINE]
    - Third line: ONE clear value they''ll get from this - focus on what it does.
    - [BLANK LINE]
    - Fourth line: "I''m {sender_name} at {sender_company}. We''ve helped [X] pros like you with this."
    - [BLANK LINE]
    - End with: "Want me to send it over?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: first_name, challenge1, title, employment_history, campaignOffer, sender_name, sender_company, sender_title, cta_link', 
    'Guide: Fixing {challenge1} For {title}s',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{challenge1} Solution Video For Your Background',
    '- Keep it under 50 words total.
    - First line: Brief note to {first_name} with industry context.
    - [BLANK LINE]
    - Second line: "We made a short video for {title}s from {employment_history} who need to fix {challenge1}."
    - [BLANK LINE]
    - Third line: ONE clear value they''ll get from this - focus on what it does.
    - [BLANK LINE]
    - Fourth line: "I''m {sender_name} at {sender_company}. We''ve helped [X] pros like you with this."
    - [BLANK LINE]
    - End with: "It''s just 2 minutes. Worth a look?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: first_name, challenge1, title, employment_history, campaignOffer, sender_name, sender_company, sender_title, cta_link',
    'Guide: Fixing Customer Acquisition For Founders',
    'Hi Sarah! SaaS growth is tough right now.

We made a guide for Founders from enterprise sales who need to fix customer acquisition.

It shows our proven method that cut CAC by 37% while still scaling up fast.

I''m Tyler at GrowthMatrix. We''ve helped 85 pros like you with this.

Want me to send it over?',
    'Customer Acquisition Solution Video For Your Background',
    'Hi Sarah! SaaS growth is tough right now.

We made a short video for Founders from enterprise sales who need to fix customer acquisition.

It shows our proven method that cut CAC by 37% while still scaling up fast.

I''m Tyler at GrowthMatrix. We''ve helped 85 pros like you with this.

It''s just 2 minutes. Worth a look?',
    'Tyler Williams',
    'Sarah Johnson'
),
(
    'default', 
    'Test 16: Edge Focus', 
    'Shows clear competitive advantage with direct, simple language',
    '- Keep it under 50 words total.
    - First line: Brief note about their space that shows you know it.
    - [BLANK LINE]
    - Second line: "Are firms in your space pulling ahead by fixing {challenge1} more than {companyDetail}?"
    - [BLANK LINE]
    - Third line: How your {campaign_offer} gives edge - one clear metric that counts.
    - [BLANK LINE]
    - Fourth line: "I''m {sender_name} at {sender_company}. We''ve helped [X] firms gain this edge."
    - [BLANK LINE]
    - End with: "Want to see some real cases?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: first_name, challenge1, companyDetail, campaign_offer, campaignBenefits, sender_name, sender_company, sender_title, cta_link', 
    'Competitive Edge For {challenge1} At {companyDetail}',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    'Get Ahead With Better {challenge1} Solutions',
    '- Keep it under 50 words total.
    - First line: Brief note about their space that shows you know it.
    - [BLANK LINE]
    - Second line: "Are firms in your space pulling ahead by fixing {challenge1} more than {companyDetail}?"
    - [BLANK LINE]
    - Third line: "I made a quick video showing how our {campaign_offer} gives firms like yours an edge."
    - [BLANK LINE]
    - Fourth line: "I''m {sender_name} at {sender_company}. We''ve helped [X] firms gain this edge."
    - [BLANK LINE]
    - End with: "The video is 2 minutes. Useful now?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: first_name, challenge1, companyDetail, campaign_offer, campaignBenefits, sender_name, sender_company, sender_title, cta_link',
    'Competitive Edge For AI Data Speed At DataEdge',
    'Finance data grows fast each day.

Are firms in your space pulling ahead by fixing AI data speed more than DataEdge?

Our platform runs 200x faster so your team sees trends others miss.

I''m Rachel at DataGenius. We''ve helped 40 firms gain this edge.

Want to see some real cases?',
    'Get Ahead With Better AI Data Speed Solutions',
    'Finance data grows fast each day.

Are firms in your space pulling ahead by fixing AI data speed more than DataEdge?

I made a quick video showing how our platform gives firms like yours an edge.

I''m Rachel at DataGenius. We''ve helped 40 firms gain this edge.

The video is 2 minutes. Useful now?',
    'Rachel Kim',
    'Robert Chen'
),
(
    'default', 
    'Test 17: Background Question', 
    'Asks thoughtful question with direct, simple approach',
    '- Keep it under 50 words total.
    - First line: Brief note to {first_name} with industry context.
    - [BLANK LINE]
    - Second line: "With your past in {employment_history} how does {companyDetail} handle {challenge1} now?"
    - [BLANK LINE]
    - Third line: Quick note why you ask - tie to a trend you see.
    - [BLANK LINE]
    - Fourth line: "I''m {sender_name} at {sender_company}. We help teams fix this."
    - [BLANK LINE]
    - End with: "Open to a quick chat about this?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: first_name, employment_history, companyDetail, challenge1, campaignOffer, sender_name, sender_company, sender_title, cta_link', 
    'Your Approach To {challenge1} At {companyDetail}',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    'New Trends In {challenge1} For Your Background',
    '- Keep it under 50 words total.
    - First line: Brief note to {first_name} with industry context.
    - [BLANK LINE]
    - Second line: "I made a short video asking how firms with leaders from {employment_history} handle {challenge1}."
    - [BLANK LINE]
    - Third line: Quick note why you made it - tie to a trend you see.
    - [BLANK LINE]
    - Fourth line: "I''m {sender_name} at {sender_company}. We help teams fix this."
    - [BLANK LINE]
    - End with: "The video is 2 minutes. Worth a look?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: first_name, employment_history, companyDetail, challenge1, campaignOffer, sender_name, sender_company, sender_title, cta_link',
    'Your Approach To Remote Onboarding At Acme',
    'Hi Jessica! Hiring is tough these days.

With your past in HR ops how does Acme handle remote onboarding now?

We see 83% of firms fixing this due to the 34% higher churn in first 90 days.

I''m Daniel at OnboardingAI. We help teams fix this.

Open to a quick chat about this?',
    'New Trends In Remote Onboarding For Your Background',
    'Hi Jessica! Hiring is tough these days.

I made a short video asking how firms with leaders from HR ops handle remote onboarding.

We see 83% of firms fixing this due to the 34% higher churn in first 90 days.

I''m Daniel at OnboardingAI. We help teams fix this.

The video is 2 minutes. Worth a look?',
    'Daniel Park',
    'Jessica Miller'
),
(
    'default', 
    'Test 18: Similar Win Focus', 
    'Focuses on specific ROI for similar background with direct approach',
    '- Keep it under 50 words total.
    - First line: Brief note to {first_name} with industry context.
    - [BLANK LINE]
    - Second line: "We helped a {title} from {employment_history} get [specific ROI] by fixing their {challenge1}."
    - [BLANK LINE]
    - Third line: ONE clear quote or stat from this win - keep it short but strong.
    - [BLANK LINE]
    - Fourth line: "I''m {sender_name} at {sender_company}. We help pros with your path."
    - [BLANK LINE]
    - End with: "Want to see if we can do this for {companyDetail} too?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: first_name, title, challenge1, employment_history, campaignSocialProof, sender_name, sender_company, sender_title, companyDetail, cta_link', 
    '230% ROI On {challenge1} For Similar Pro',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{challenge1} Success Story For Your Background',
    '- Keep it under 50 words total.
    - First line: Brief note to {first_name} with industry context.
    - [BLANK LINE]
    - Second line: "We helped a {title} from {employment_history} get [specific ROI] by fixing their {challenge1}."
    - [BLANK LINE]
    - Third line: "I made a short case study video that shows how we did it."
    - [BLANK LINE]
    - Fourth line: "I''m {sender_name} at {sender_company}. We help pros with your path."
    - [BLANK LINE]
    - End with: "The video is just 2 minutes. Worth a look?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: first_name, title, challenge1, employment_history, campaignSocialProof, sender_name, sender_company, sender_title, companyDetail, cta_link',
    '230% ROI On Ticket Automation For Similar Pro',
    'Hi James! Support teams are swamped right now.

We helped a CS Director from tech support get 230% ROI by fixing their ticket automation.

Their team now solves tickets 68% faster while still keeping CSAT above 95%.

I''m Andrew at SupportAI. We help pros with your path.

Want to see if we can do this for your company too?',
    'Ticket Automation Success Story For Your Background',
    'Hi James! Support teams are swamped right now.

We helped a CS Director from tech support get 230% ROI by fixing their ticket automation.

I made a short case study video that shows how we did it.

I''m Andrew at SupportAI. We help pros with your path.

The video is just 2 minutes. Worth a look?',
    'Andrew Lee',
    'James Wilson'
),
(
    'default', 
    'Test 19: Pain to Fix Direct', 
    'Direct focus on pain point with simple solution path',
    '- Keep it under 50 words total.
    - First line: Brief note about their space that shows you know it.
    - [BLANK LINE]
    - Second line: "Most {title}s find that {challenge1} costs firms like {companyDetail} about [X]% in lost income."
    - [BLANK LINE]
    - Third line: How your {campaign_offer} fixes this - two clear metrics.
    - [BLANK LINE]
    - Fourth line: "I''m {sender_name} at {sender_company}. We''ve solved this for [X] firms."
    - [BLANK LINE]
    - End with: "Want to hear more?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: first_name, challenge1, title, campaign_offer, campaignBenefits, companyDetail, sender_name, sender_company, sender_title, cta_link', 
    'Fix {challenge1} Costs At {companyDetail}',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{challenge1} Solution For {companyDetail}',
    '- Keep it under 50 words total.
    - First line: Brief note about their space that shows you know it.
    - [BLANK LINE]
    - Second line: "Most {title}s find that {challenge1} costs firms like {companyDetail} about [X]% in lost income."
    - [BLANK LINE]
    - Third line: "I made a short video showing how our {campaign_offer} fixes this problem."
    - [BLANK LINE]
    - Fourth line: "I''m {sender_name} at {sender_company}. We''ve solved this for [X] firms."
    - [BLANK LINE]
    - End with: "The video is 2 minutes. Worth a look?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: first_name, challenge1, title, campaign_offer, campaignBenefits, companyDetail, sender_name, sender_company, sender_title, cta_link',
    'Fix Inventory Forecast Costs At RetailPlus',
    'Q2 retail needs strong stock plans.

Most Ops Directors find that bad stock forecasts cost firms like RetailPlus about 23% in lost income.

Our AI cuts forecast errors by 78% and lowers stock costs by 31% in 90 days.

I''m Michelle at InventoryAI. We''ve solved this for 65 firms.

Want to hear more?',
    'Inventory Forecast Solution For RetailPlus',
    'Q2 retail needs strong stock plans.

Most Ops Directors find that bad stock forecasts cost firms like RetailPlus about 23% in lost income.

I made a short video showing how our AI fixes this problem.

I''m Michelle at InventoryAI. We''ve solved this for 65 firms.

The video is 2 minutes. Worth a look?',
    'Michelle Thompson',
    'Brian Clark'
),
(
    'default', 
    'Test 20: Peer Insight', 
    'Shares how peers handle challenges with direct, simple approach',
    '- Keep it under 50 words total.
    - First line: Brief note to {first_name} with industry context.
    - [BLANK LINE]
    - Second line: "We track how top {title}s who are {headline}s fix {challenge1} this year."
    - [BLANK LINE]
    - Third line: How your {campaign_offer} builds on this - one clear win from {campaignSocialProof}.
    - [BLANK LINE]
    - Fourth line: "I''m {sender_name} at {sender_company}. We help leaders use these new tricks."
    - [BLANK LINE]
    - End with: "How does {companyDetail} handle this now?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: first_name, title, headline, challenge1, campaign_offer, campaignSocialProof, sender_name, sender_company, sender_title, cta_link, companyDetail', 
    'How Top {headline}s Solve {challenge1} Now',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    'See How {headline}s Fix {challenge1} Today',
    '- Keep it under 50 words total.
    - First line: Brief note to {first_name} with industry context.
    - [BLANK LINE]
    - Second line: "I made a short video showing how top {title}s who are {headline}s fix {challenge1} this year."
    - [BLANK LINE]
    - Third line: Brief note on how your {campaign_offer} helps - mention {campaignSocialProof}.
    - [BLANK LINE]
    - Fourth line: "I''m {sender_name} at {sender_company}. We help leaders use these new tricks."
    - [BLANK LINE]
    - End with: "The video is 3 minutes. Useful for {companyDetail}?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: first_name, title, headline, challenge1, campaign_offer, campaignSocialProof, sender_name, sender_company, sender_title, cta_link, companyDetail',
    'How Top Marketing Leaders Solve Attribution Now',
    'Hi Mark! Attribution is tough these days.

We track how top CMOs who are Marketing Leaders fix attribution this year.

Our platform links all touch points with 94% accuracy and boosted ROI by 37% at Accenture.

I''m Amanda at AttributionAI. We help leaders use these new tricks.

How does MarketEdge handle this now?',
    'See How Marketing Leaders Fix Attribution Today',
    'Hi Mark! Attribution is tough these days.

I made a short video showing how top CMOs who are Marketing Leaders fix attribution this year.

The video shows how our platform helped Accenture boost ROI by 37% with this approach.

I''m Amanda at AttributionAI. We help leaders use these new tricks.

The video is 3 minutes. Useful for MarketEdge?',
    'Amanda Chen',
    'Mark Thompson'
);

DELETE FROM public.email_test_prompts WHERE email_prompt_type = 'send_email_2';

INSERT INTO public.email_test_prompts(
    prompt_type, 
    name, 
    description, 
    body_prompt, 
    subject_prompt, 
    cta_preference, 
    email_prompt_type, 
    is_video_email,
    video_subject_prompt,
    video_body_prompt,
    example_subject,
    example_body,
    example_subject_video,
    example_body_video,
    example_sender,
    example_recipient
) 
VALUES

(
    'default', 
    'Test 1: Follow-up Challenge-Solution Direct', 
    'Follow-up email that references previous message and adds new value',
    '- Keep it under 60 words total.
    - First line: "Hey {recepient_first_name}, following up on my note about {challenge1}."
    - [BLANK LINE]
    - Second line: "I noticed {recipient_company} is also facing {challenge2} based on [industry insight]."
    - [BLANK LINE]
    - Third line: "We''ve recently helped another {recipient_title} with {social_proof2} - even better than the results I mentioned before."
    - [BLANK LINE]
    - Fourth line: "{tantalizing_offer2} - I promise it''s worth 15 minutes."
    - [BLANK LINE]
    - End with: "Thoughts? I''m here if you need anything."
    - WRITING RULES: Use short words. Keep sentences under 10 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recepient_first_name, challenge1, challenge2, recipient_company, recipient_title, social_proof2, tantalizing_offer2', 
    'Following up: {challenge2} solution for {recepient_first_name}',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Quick update: New {challenge2} solution video',
    '- Keep it under 60 words total.
    - First line: "Hey {recepient_first_name}, following up on my note about {challenge1}."
    - [BLANK LINE]
    - Second line: "I noticed {recipient_company} is also facing {challenge2} based on [industry insight]."
    - [BLANK LINE]
    - Third line: "Just made a new video showing {social_proof2} - even better than what I shared before."
    - [BLANK LINE]
    - Fourth line: "{tantalizing_offer2} - it''s only 2 minutes long."
    - [BLANK LINE]
    - End with: "Thoughts? I''m here if you need anything."
    - WRITING RULES: Use short words. Keep sentences under 10 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recepient_first_name, challenge1, challenge2, recipient_company, recipient_title, social_proof2, tantalizing_offer2',
    'Following up: conversion challenges solution for Raja',
    'Hey Raja, following up on my note about lead generation challenges.

I noticed TechFirm is also facing conversion rate issues based on your recent product launches.

We''ve recently helped another Marketing Director with 52% higher conversions while reducing bounce rates by 41% - even better than the results I mentioned before.

We''re offering a free 30-day trial of our premium features - I promise it''s worth 15 minutes.

Thoughts? I''m here if you need anything.',
    'Quick update: New conversion optimization solution video',
    'Hey Raja, following up on my note about lead generation challenges.

I noticed TechFirm is also facing conversion rate issues based on your recent product launches.

Just made a new video showing how we boosted conversions by 52% while cutting bounce rates by 41% - even better than what I shared before.

The video includes 3 tactics you can implement right away - it''s only 2 minutes long.

Thoughts? I''m here if you need anything.',
    'John Smith',
    'Raja Pradhan'
),
(
    'default', 
    'Test 2: Follow-up Authority-Based Proof', 
    'Follow-up that builds on authority established in first email with fresh insights',
    '- Keep it under 60 words total.
    - First line: "Hey {recepient_first_name}, just wanted to follow up on my message about {challenge1}."
    - [BLANK LINE]
    - Second line: "After reviewing {recipient_company}''s approach to {recepient_headline}, I see you might also be dealing with {challenge2}."
    - [BLANK LINE]
    - Third line: "Since my last note, we''ve published new research showing {social_proof2} that would be valuable for your team."
    - [BLANK LINE]
    - Fourth line: "{tantalizing_offer2} - no strings attached."
    - [BLANK LINE]
    - End with: "Would you be interested in this exclusive insight?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recepient_first_name, recepient_headline, challenge1, challenge2, recipient_company, social_proof2, tantalizing_offer2', 
    'Follow-up: New research on {challenge2} for {recepient_first_name}',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Follow-up: New {challenge2} video insights',
    '- Keep it under 60 words total.
    - First line: "Hey {recepient_first_name}, just wanted to follow up on my message about {challenge1}."
    - [BLANK LINE]
    - Second line: "After reviewing {recipient_company}''s approach to {recepient_headline}, I see you might also be dealing with {challenge2}."
    - [BLANK LINE]
    - Third line: "I''ve made a quick follow-up video showing {social_proof2} that would be valuable for your team."
    - [BLANK LINE]
    - Fourth line: "{tantalizing_offer2} - all packed into a 3-minute video."
    - [BLANK LINE]
    - End with: "Would you be interested in this exclusive insight?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recepient_first_name, recepient_headline, challenge1, challenge2, recipient_company, social_proof2, tantalizing_offer2',
    'Follow-up: New research on email deliverability for Michael',
    'Hey Michael, just wanted to follow up on my message about outreach scaling.

After reviewing TechGrowth''s approach to sales system scaling, I see you might also be dealing with email deliverability issues.

Since my last note, we''ve published new research showing how top performers boost deliverability by 47% while maintaining personalization at scale.

I''d like to share our exclusive deliverability checklist used by sales leaders at Salesforce - no strings attached.

Would you be interested in this exclusive insight?',
    'Follow-up: New email deliverability video insights',
    'Hey Michael, just wanted to follow up on my message about outreach scaling.

After reviewing TechGrowth''s approach to sales system scaling, I see you might also be dealing with email deliverability issues.

I''ve made a quick follow-up video showing how top teams boost deliverability by 47% while keeping messages personal at scale.

The video includes 5 deliverability fixes you can implement this week - all packed into a 3-minute video.

Would you be interested in this exclusive insight?',
    'Sarah Johnson',
    'Michael Wong'
),
(
    'default', 
    'Test 3: Follow-up Career-Journey Solution', 
    'Builds on career path connection with new relevant solution',
    '- Keep it under 60 words total.
    - First line: "Hey {recepient_first_name}, following up on my note about {challenge1} given your journey from {career_background}."
    - [BLANK LINE]
    - Second line: "Many {recipient_title}s with your background also struggle with {challenge2} as they scale their operations."
    - [BLANK LINE]
    - Third line: "Recently, we helped someone with almost identical experience achieve {social_proof2} - even better than the previous example I shared."
    - [BLANK LINE]
    - Fourth line: "{tantalizing_offer2} - tailored specifically for your {career_background} experience."
    - [BLANK LINE]
    - End with: "Worth a quick chat this week?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recepient_first_name, career_background, recipient_title, challenge1, challenge2, social_proof2, tantalizing_offer2', 
    'Follow-up: Also solving {challenge2} for former {career_background} pros',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'New video: {challenge2} solution for your background',
    '- Keep it under 60 words total.
    - First line: "Hey {recepient_first_name}, following up on my note about {challenge1} given your journey from {career_background}."
    - [BLANK LINE]
    - Second line: "Many {recipient_title}s with your background also struggle with {challenge2} as they scale their operations."
    - [BLANK LINE]
    - Third line: "I''ve created a new video showing how we helped someone with your experience achieve {social_proof2}."
    - [BLANK LINE]
    - Fourth line: "{tantalizing_offer2} - all in a 3-minute video specifically for former {career_background} professionals."
    - [BLANK LINE]
    - End with: "Worth a quick look this week?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recepient_first_name, career_background, recipient_title, challenge1, challenge2, social_proof2, tantalizing_offer2',
    'Follow-up: Also solving cash flow for former consulting pros',
    'Hey Diane, following up on my note about forecasting given your journey from consulting.

Many CFOs with your background also struggle with cash flow modeling as they scale their operations.

Recently, we helped someone with almost identical experience achieve 87% more accurate cash flow predictions in volatile markets - even better than the previous example I shared.

I''ve prepared a custom demo showing how our dashboard handles both forecasting and cash flow - tailored specifically for your consulting experience.

Worth a quick chat this week?',
    'New video: cash flow solution for your background',
    'Hey Diane, following up on my note about forecasting given your journey from consulting.

Many CFOs with your background also struggle with cash flow modeling as they scale their operations.

I''ve created a new video showing how we helped someone with your experience achieve 87% more accurate cash flow predictions in volatile markets.

The video demonstrates 3 cash flow modeling techniques from consulting firms - all in a 3-minute video specifically for former consulting professionals.

Worth a quick look this week?',
    'James Wilson',
    'Diane Roberts'
),
(
    'default', 
    'Test 4: Follow-up Role Transition Solution', 
    'Continues focus on role transition challenges with new specific solution',
    '- Keep it under 60 words total.
    - First line: "Hey {recepient_first_name}, following up on my note about transitioning from {previous_role} to {recipient_title}."
    - [BLANK LINE]
    - Second line: "I forgot to mention another common challenge in this transition: {challenge2} - are you facing this too?"
    - [BLANK LINE]
    - Third line: "We recently worked with a new {recipient_title} who achieved {social_proof2} after implementing our solution."
    - [BLANK LINE]
    - Fourth line: "{tantalizing_offer2} - we created this specifically for the {previous_role}-to-{recipient_title} transition."
    - [BLANK LINE]
    - End with: "Would this resource be helpful right now?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recepient_first_name, previous_role, recipient_title, challenge2, social_proof2, tantalizing_offer2', 
    'Quick follow-up: Solving {challenge2} in your new role',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'New video: Overcoming {challenge2} as a new {recipient_title}',
    '- Keep it under 60 words total.
    - First line: "Hey {recepient_first_name}, following up on my note about transitioning from {previous_role} to {recipient_title}."
    - [BLANK LINE]
    - Second line: "I forgot to mention another common challenge in this transition: {challenge2} - are you facing this too?"
    - [BLANK LINE]
    - Third line: "I''ve created a new video showing how a recent {recipient_title} achieved {social_proof2} with our approach."
    - [BLANK LINE]
    - Fourth line: "{tantalizing_offer2} - this 3-minute video was made specifically for the {previous_role}-to-{recipient_title} journey."
    - [BLANK LINE]
    - End with: "Would this be worth watching right now?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recepient_first_name, previous_role, recipient_title, challenge2, social_proof2, tantalizing_offer2',
    'Quick follow-up: Solving budget negotiations in your new role',
    'Hey David, following up on my note about transitioning from security specialist to CISO.

I forgot to mention another common challenge in this transition: budget negotiations with finance teams - are you facing this too?

We recently worked with a new CISO who achieved 43% budget increase despite company-wide cuts after implementing our solution.

We''ve created a "CISO Budget Defense Toolkit" with templates and talking points - we created this specifically for the specialist-to-CISO transition.

Would this resource be helpful right now?',
    'New video: Overcoming budget challenges as a new CISO',
    'Hey David, following up on my note about transitioning from security specialist to CISO.

I forgot to mention another common challenge in this transition: budget negotiations with finance teams - are you facing this too?

I''ve created a new video showing how a recent CISO achieved 43% budget increase despite company-wide cuts with our approach.

The video walks through our "CISO Budget Defense" framework - this 3-minute video was made specifically for the specialist-to-CISO journey.

Would this be worth watching right now?',
    'Jennifer Lee',
    'David Chen'
),
(
    'default', 
    'Test 5: Follow-up Goal Achievement Focus', 
    'Adds urgency to goal achievement with time-sensitive offer',
    '- Keep it under 60 words total.
    - First line: "Hey {recepient_first_name}, following up about {challenge1} before end of quarter."
    - [BLANK LINE]
    - Second line: "I realized you''re probably also dealing with {challenge2} alongside your {challenge1} goals."
    - [BLANK LINE]
    - Third line: "Since my last message, we helped another {recipient_title} achieve {social_proof2} in just 2 weeks."
    - [BLANK LINE]
    - Fourth line: "{tantalizing_offer2} - but this offer ends this Friday."
    - [BLANK LINE]
    - End with: "Shall we schedule 15 minutes this week before the offer expires?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recepient_first_name, challenge1, challenge2, recipient_title, social_proof2, tantalizing_offer2', 
    'Time-sensitive: {challenge2} solution for {recepient_first_name}',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Last chance: {challenge2} solution video before deadline',
    '- Keep it under 60 words total.
    - First line: "Hey {recepient_first_name}, following up about {challenge1} before end of quarter."
    - [BLANK LINE]
    - Second line: "I realized you''re probably also dealing with {challenge2} alongside your {challenge1} goals."
    - [BLANK LINE]
    - Third line: "Just finished a new video showing how we helped another {recipient_title} achieve {social_proof2} in just 2 weeks."
    - [BLANK LINE]
    - Fourth line: "{tantalizing_offer2} - but this special access expires Friday."
    - [BLANK LINE]
    - End with: "The video''s only 3 minutes - worth watching before the deadline?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recepient_first_name, challenge1, challenge2, recipient_title, social_proof2, tantalizing_offer2',
    'Time-sensitive: conversion rate solution for Samantha',
    'Hey Samantha, following up about CAC reduction before end of quarter.

I realized you''re probably also dealing with conversion rate optimization alongside your CAC reduction goals.

Since my last message, we helped another Marketing Director achieve 63% higher landing page conversions while maintaining quality in just 2 weeks.

We''re offering a free conversion audit plus 60-day implementation plan - but this offer ends this Friday.

Shall we schedule 15 minutes this week before the offer expires?',
    'Last chance: conversion optimization video before deadline',
    'Hey Samantha, following up about CAC reduction before end of quarter.

I realized you''re probably also dealing with conversion rate optimization alongside your CAC reduction goals.

Just finished a new video showing how we helped another Marketing Director achieve 63% higher landing page conversions while maintaining lead quality in just 2 weeks.

The video includes our conversion framework plus access to our templates - but this special access expires Friday.

The video''s only 3 minutes - worth watching before the deadline?',
    'Alex Rodriguez',
    'Samantha Park'
),
(
    'default', 
    'Test 6: Follow-up Ultra-Brief Problem-Solution', 
    'Ultra-brief follow-up with urgent, valuable offer',
    '- Keep it under 40 words total.
    - First line: "Hey {recepient_first_name}! Quick follow-up on {challenges.challenge1}."
    - [BLANK LINE]
    - Second line: "Also noticed you might be dealing with {challenges.challenge2}."
    - [BLANK LINE]
    - Third line: "Fresh data: {social_proof_points.social_proof2} - even better than before."
    - [BLANK LINE]
    - End with: "{tantalizing_offers.tantalizing_offer2} This week only."
    - WRITING RULES: Use short words. Keep sentences under 8 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recepient_first_name, challenges.challenge1, challenges.challenge2, social_proof_points.social_proof2, tantalizing_offers.tantalizing_offer2', 
    'Quick follow-up: {challenges.challenge2} solution too?',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'New video: {challenges.challenge2} solution (2 min)',
    '- Keep it under 40 words total.
    - First line: "Hey {recepient_first_name}! Quick follow-up on {challenges.challenge1}."
    - [BLANK LINE]
    - Second line: "Also noticed you might be dealing with {challenges.challenge2}."
    - [BLANK LINE]
    - Third line: "New video shows {social_proof_points.social_proof2} - better than my previous note."
    - [BLANK LINE]
    - End with: "{tantalizing_offers.tantalizing_offer2} Video''s only 2 minutes."
    - WRITING RULES: Use short words. Keep sentences under 8 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recepient_first_name, challenges.challenge1, challenges.challenge2, social_proof_points.social_proof2, tantalizing_offers.tantalizing_offer2',
    'Quick follow-up: customer winback solution too?',
    'Hey Tom! Quick follow-up on customer churn.

Also noticed you might be dealing with customer winback challenges.

Fresh data: we helped Slack recover 24% of churned accounts - even better than before.

Free churn + winback assessment (30 min)? This week only.',
    'New video: customer winback solution (2 min)',
    'Hey Tom! Quick follow-up on customer churn.

Also noticed you might be dealing with customer winback challenges.

New video shows how we helped Slack recover 24% of churned accounts - better than my previous note.

Video includes 3 tactics for immediate recovery wins. Video''s only 2 minutes.',
    'Kate Miller',
    'Tom Jackson'
),
(
    'default', 
    'Test 7: Follow-up Dual Challenge Solution', 
    'Continues dual challenge approach with new urgency',
    '- Keep it under 60 words total.
    - First line: "Hey {recepient_first_name}, following up on {challenges.challenge1} and {challenges.challenge2} at {recipient_company}."
    - [BLANK LINE]
    - Second line: "Since my last note, we''ve discovered that these challenges link to a third issue: {challenges.challenge3}."
    - [BLANK LINE]
    - Third line: "Just last week, we helped a similar company achieve {social_proof_points.social_proof2} - our best result yet."
    - [BLANK LINE]
    - Fourth line: "{tantalizing_offers.tantalizing_offer2} - but our calendar is filling up fast."
    - [BLANK LINE]
    - End with: "Can I reserve a spot for you before they''re gone?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recepient_first_name, recipient_company, challenges.challenge1, challenges.challenge2, challenges.challenge3, social_proof_points.social_proof2, tantalizing_offers.tantalizing_offer2', 
    'Important follow-up: The missing piece between {challenges.challenge1} and {challenges.challenge2}',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'New video: How {challenges.challenge1}, {challenges.challenge2} and {challenges.challenge3} connect',
    '- Keep it under 60 words total.
    - First line: "Hey {recepient_first_name}, following up on {challenges.challenge1} and {challenges.challenge2} at {recipient_company}."
    - [BLANK LINE]
    - Second line: "Since my last note, we''ve discovered that these challenges link to a third issue: {challenges.challenge3}."
    - [BLANK LINE]
    - Third line: "I''ve created a new video showing how we helped a similar company achieve {social_proof_points.social_proof2}."
    - [BLANK LINE]
    - Fourth line: "{tantalizing_offers.tantalizing_offer2} - all in a 3-minute video."
    - [BLANK LINE]
    - End with: "Worth watching this week? These insights are time-sensitive."
    - WRITING RULES: Use short words. Keep sentences under 10 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recepient_first_name, recipient_company, challenges.challenge1, challenges.challenge2, challenges.challenge3, social_proof_points.social_proof2, tantalizing_offers.tantalizing_offer2',
    'Important follow-up: The missing piece between security and compliance',
    'Hey Chris, following up on data security and compliance requirements at HealthTech.

Since my last note, we''ve discovered that these challenges link to a third issue: audit readiness.

Just last week, we helped a similar company achieve 99.8% audit pass rates while cutting security costs by 32% - our best result yet.

We''re offering 5 free audit-readiness assessments this month - but our calendar is filling up fast.

Can I reserve a spot for you before they''re gone?',
    'New video: How security, compliance and audit readiness connect',
    'Hey Chris, following up on data security and compliance requirements at HealthTech.

Since my last note, we''ve discovered that these challenges link to a third issue: audit readiness.

I''ve created a new video showing how we helped a similar company achieve 99.8% audit pass rates while cutting security costs by 32%.

The video reveals our "Security-Compliance-Audit Triangle" framework - all in a 3-minute video.

Worth watching this week? These insights are time-sensitive.',
    'Melissa Chen',
    'Chris Taylor'
),
(
    'default', 
    'Test 8: Follow-up Similar Background Success', 
    'Builds on background similarity with exclusive new resource',
    '- Keep it under 60 words total.
    - First line: "Hey {recepient_first_name}, following up on my note about {challenges.challenge1} for {recipient_title}s from {challenges.career_background}."
    - [BLANK LINE]
    - Second line: "Since then, I''ve spoken with more leaders sharing your background who also struggle with {challenges.challenge2}."
    - [BLANK LINE]
    - Third line: "We just helped one of them achieve {social_proof_points.social_proof2} - our most impressive result for someone from {challenges.career_background}."
    - [BLANK LINE]
    - Fourth line: "{tantalizing_offers.tantalizing_offer2} - exclusive to leaders with your specific experience."
    - [BLANK LINE]
    - End with: "Would you like access? I can only offer this to a few people with your background."
    - WRITING RULES: Use short words. Keep sentences under 10 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recepient_first_name, recipient_title, challenges.career_background, challenges.challenge1, challenges.challenge2, social_proof_points.social_proof2, tantalizing_offers.tantalizing_offer2', 
    'For {recepient_first_name} only: New {challenges.challenge2} solution for {challenges.career_background} pros',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Exclusive video: {challenges.challenge2} solved for your unique background',
    '- Keep it under 60 words total.
    - First line: "Hey {recepient_first_name}, following up on my note about {challenges.challenge1} for {recipient_title}s from {challenges.career_background}."
    - [BLANK LINE]
    - Second line: "Since then, I''ve spoken with more leaders sharing your background who also struggle with {challenges.challenge2}."
    - [BLANK LINE]
    - Third line: "I''ve just created a video showing how we helped someone achieve {social_proof_points.social_proof2}."
    - [BLANK LINE]
    - Fourth line: "{tantalizing_offers.tantalizing_offer2} - this 3-minute video is only for leaders with your background."
    - [BLANK LINE]
    - End with: "Would you like access? I''m only sharing this with select people from {challenges.career_background}."
    - WRITING RULES: Use short words. Keep sentences under 10 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recepient_first_name, recipient_title, challenges.career_background, challenges.challenge1, challenges.challenge2, social_proof_points.social_proof2, tantalizing_offers.tantalizing_offer2',
    'For Natalie only: New sales coaching solution for field sales pros',
    'Hey Natalie, following up on my note about pipeline visibility for Sales Directors from field sales backgrounds.

Since then, I''ve spoken with more leaders sharing your background who also struggle with sales coaching at scale.

We just helped one of them achieve 47% higher rep performance in just 60 days - our most impressive result for someone from field sales.

I''ve created a "Field-to-Director Coaching Playbook" with ready-to-use templates - exclusive to leaders with your specific experience.

Would you like access? I can only offer this to a few people with your background.',
    'Exclusive video: sales coaching solved for your unique background',
    'Hey Natalie, following up on my note about pipeline visibility for Sales Directors from field sales backgrounds.

Since then, I''ve spoken with more leaders sharing your background who also struggle with sales coaching at scale.

I''ve just created a video showing how we helped someone achieve 47% higher rep performance in just 60 days.

The video reveals 5 coaching techniques that work specifically for field sales veterans - this 3-minute video is only for leaders with your background.

Would you like access? I''m only sharing this with select people from field sales.',
    'Ryan Kim',
    'Natalie Martinez'
),
(
    'default', 
    'Test 9: Follow-up Benefit Direct', 
    'Direct follow-up with new benefit and limited-time offer',
    '- Keep it under 50 words total.
    - First line: "Hey {first_name}! Following up about {campaignBenefits} for {companyDetail}."
    - [BLANK LINE]
    - Second line: "Quick update: We also now offer {campaignBenefits2} that helps with {challenge2}."
    - [BLANK LINE]
    - Third line: "This has driven {campaignSocialProof2} for similar companies."
    - [BLANK LINE]
    - Fourth line: "We''re doing free assessments this week only. Quick chat to see if it fits?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Skip the formal stuff. Write like you''re texting a colleague.
    - USE VARIABLES: first_name, companyDetail, campaignBenefits, campaignBenefits2, challenge2, campaignSocialProof2', 
    'Follow-up: Also {campaignBenefits2} for {companyDetail}?',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Quick video: {campaignBenefits2} solution',
    '- Keep it under 50 words total.
    - First line: "Hey {first_name}! Following up about {campaignBenefits} for {companyDetail}."
    - [BLANK LINE]
    - Second line: "Made a quick video about our new {campaignBenefits2} that solves {challenge2}."
    - [BLANK LINE]
    - Third line: "This approach has driven {campaignSocialProof2} for similar companies."
    - [BLANK LINE]
    - Fourth line: "Video''s just 2 minutes. Worth checking out this week?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Skip the formal stuff. Write like you''re texting a colleague.
    - USE VARIABLES: first_name, companyDetail, campaignBenefits, campaignBenefits2, challenge2, campaignSocialProof2',
    'Follow-up: Also 60% faster bug resolution for GreenTech?',
    'Hey Lisa! Following up about 40% faster client setup for GreenTech.

Quick update: We also now offer automated QA monitoring that helps with bug resolution speed.

This has driven 60% faster bug fixes and 42% lower user-reported issues for similar companies.

We''re doing free assessments this week only. Quick chat to see if it fits?',
    'Quick video: bug resolution acceleration solution',
    'Hey Lisa! Following up about 40% faster client setup for GreenTech.

Made a quick video about our new automated QA monitoring that solves bug resolution delays.

This approach has driven 60% faster bug fixes and 42% lower user-reported issues for similar companies.

Video''s just 2 minutes. Worth checking out this week?',
    'Eric Johnson',
    'Lisa Wagner'
),
(
    'default', 
    'Test 10: Follow-up Role-Based Approach', 
    'Continues role-based focus with peer insight and new offer',
    '- Keep it under 50 words total.
    - First line: "Hey {first_name}! Quick follow-up about {challenge1} solutions for {headline}s."
    - [BLANK LINE]
    - Second line: "Just spoke with another {title} who also struggled with {challenge2}."
    - [BLANK LINE]
    - Third line: "Our {campaignOffer} helped them {campaignSocialProof2} - thought you might want to know."
    - [BLANK LINE]
    - Fourth line: "We''re offering free {campaignBenefits2} this month only. Would this help your team?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Skip the formal stuff. Write like you''re texting a colleague.
    - USE VARIABLES: first_name, headline, title, challenge1, challenge2, campaignOffer, campaignSocialProof2, campaignBenefits2', 
    'Follow-up: {challenge2} solution for {headline}s like you',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'New video: How {headline}s are solving {challenge2}',
    '- Keep it under 50 words total.
    - First line: "Hey {first_name}! Quick follow-up about {challenge1} solutions for {headline}s."
    - [BLANK LINE]
    - Second line: "Made a new video showing how another {title} solved {challenge2}."
    - [BLANK LINE]
    - Third line: "Our approach helped them {campaignSocialProof2} - impressive results."
    - [BLANK LINE]
    - Fourth line: "The video''s just 2 minutes and includes our {campaignBenefits2}. Worth a look?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Skip the formal stuff. Write like you''re texting a colleague.
    - USE VARIABLES: first_name, headline, title, challenge1, challenge2, campaignOffer, campaignSocialProof2, campaignBenefits2',
    'Follow-up: multi-cloud management solution for Technology Leaders like you',
    'Hey Olivia! Quick follow-up about cloud costs solutions for Technology Leaders.

Just spoke with another CTO who also struggled with multi-cloud management complexity.

Our platform helped them reduce cloud admin time by 68% while improving reliability by 45% - thought you might want to know.

We''re offering free multi-cloud audits this month only. Would this help your team?',
    'New video: How Technology Leaders are solving multi-cloud challenges',
    'Hey Olivia! Quick follow-up about cloud costs solutions for Technology Leaders.

Made a new video showing how another CTO solved multi-cloud management headaches.

Our approach helped them reduce cloud admin time by 68% while improving reliability by 45% - impressive results.

The video''s just 2 minutes and includes our multi-cloud optimization framework. Worth a look?',
    'Marcus Brown',
    'Olivia Chen'
),
(
    'default', 
    'Test 11: Follow-up Industry Insight Direct', 
    'Shares new industry data with simple, direct approach',
    '- Keep it under 50 words total.
    - First line: "Hi {first_name}! Following up on {challenge1} data I sent."
    - [BLANK LINE]
    - Second line: "New study just came out on {challenge2} too. It shows [surprising stat]."
    - [BLANK LINE]
    - Third line: "We help firms fix both issues at once. Just helped [company] do this."
    - [BLANK LINE]
    - Fourth line: "Free 30-min {campaignOffer2} this week only? Might help your team."
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: first_name, challenge1, challenge2, campaignOffer2', 
    'New {challenge2} Data You Should See',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Quick Video: Latest {challenge2} Trends',
    '- Keep it under 50 words total.
    - First line: "Hi {first_name}! Following up on {challenge1} data I sent."
    - [BLANK LINE]
    - Second line: "I made a short video about new {challenge2} trends just published."
    - [BLANK LINE]
    - Third line: "The video shows how we fix both issues at once for firms like yours."
    - [BLANK LINE]
    - Fourth line: "It''s just 2 minutes long. Worth a quick look this week?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: first_name, challenge1, challenge2, campaignOffer2',
    'New Talent Engagement Data You Should See',
    'Hi Jason! Following up on Hiring data I sent.

New study just came out on talent engagement too. It shows 58% quit within a year without good onboarding.

We help firms fix both issues at once. Just helped Dropbox do this.

Free 30-min recruitment-to-retention assessment this week only? Might help your team.',
    'Quick Video: Latest Talent Engagement Trends',
    'Hi Jason! Following up on Hiring data I sent.

I made a short video about new talent engagement trends just published.

The video shows how we fix both hiring and retention issues at once for firms like yours.

It''s just 2 minutes long. Worth a quick look this week?',
    'Hannah Kim',
    'Jason Lee'
),
(
    'default', 
    'Test 12: Follow-up Task Focus', 
    'Continues task focus with new time-saving aspect',
    '- Keep it under 50 words total.
    - First line: "Hi {first_name}! Quick follow-up about cutting {responsibilities} time."
    - [BLANK LINE]
    - Second line: "Our tool also cuts {responsibilities2} time by [X]% for {title}s like you."
    - [BLANK LINE]
    - Third line: "Just helped a team at [company name] save [X] hours per week with this."
    - [BLANK LINE]
    - Fourth line: "Free [X]-day test? Takes 10 minutes to set up."
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: first_name, title, responsibilities, responsibilities2', 
    'Cut {responsibilities2} Time By 70% Too',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Quick Video: {responsibilities2} Time-Saving Tools',
    '- Keep it under 50 words total.
    - First line: "Hi {first_name}! Quick follow-up about cutting {responsibilities} time."
    - [BLANK LINE]
    - Second line: "Made a short video about how our tool also cuts {responsibilities2} time by [X]%."
    - [BLANK LINE]
    - Third line: "The video shows how a team like yours saved [X] hours each week."
    - [BLANK LINE]
    - Fourth line: "Just 2 minutes long. Worth a quick look?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: first_name, title, responsibilities, responsibilities2',
    'Cut Approval Workflow Time By 70% Too',
    'Hi Andre! Quick follow-up about cutting compliance checks time.

Our tool also cuts approval workflow time by 70% for CMOs like you.

Just helped a team at Pfizer save 12 hours per week with this.

Free 14-day test? Takes 10 minutes to set up.',
    'Quick Video: Approval Workflow Time-Saving Tools',
    'Hi Andre! Quick follow-up about cutting compliance checks time.

Made a short video about how our tool also cuts approval workflow time by 70%.

The video shows how a team like yours saved 12 hours each week.

Just 2 minutes long. Worth a quick look?',
    'Patricia Wilson',
    'Andre Johnson'
),
(
    'default', 
    'Test 13: Follow-up Career Path Focus', 
    'Builds on career path with peer insight and time-sensitive offer',
    '- Keep it under 50 words total.
    - First line: "Hi {first_name}! Following up on {challenge1} help for {title}s from {employment_history}."
    - [BLANK LINE]
    - Second line: "Just helped another pro with your path solve {challenge2} in [X] days."
    - [BLANK LINE]
    - Third line: "They hit {buyerGoals2} in less than a month with our help."
    - [BLANK LINE]
    - Fourth line: "Free {challenge2} audit this week? Only for pros with your path."
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: first_name, title, challenge1, challenge2, employment_history, buyerGoals2', 
    'For Your Path: {challenge2} Help Too',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Quick Video: {challenge2} Fix For Your Path',
    '- Keep it under 50 words total.
    - First line: "Hi {first_name}! Following up on {challenge1} help for {title}s from {employment_history}."
    - [BLANK LINE]
    - Second line: "Made a quick video about fixing {challenge2} for pros with your path."
    - [BLANK LINE]
    - Third line: "Shows how someone like you hit {buyerGoals2} in less than a month."
    - [BLANK LINE]
    - Fourth line: "Video''s just 2 minutes. Worth a quick look this week?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: first_name, title, challenge1, challenge2, employment_history, buyerGoals2',
    'For Your Path: Data Integration Help Too',
    'Hi Emma! Following up on attribution help for VPs from traditional marketing.

Just helped another pro with your path solve data integration issues in 14 days.

They hit fully automated cross-channel reporting in less than a month with our help.

Free data integration audit this week? Only for pros with your path.',
    'Quick Video: Data Integration Fix For Your Path',
    'Hi Emma! Following up on attribution help for VPs from traditional marketing.

Made a quick video about fixing data integration for pros with your path.

Shows how someone like you hit fully automated cross-channel reporting in less than a month.

Video''s just 2 minutes. Worth a quick look this week?',
    'David Garcia',
    'Emma Johnson'
),
(
    'default', 
    'Test 14: Follow-up Quick Transform', 
    'Shows second quick transformation with simple proof',
    '- Keep it under 50 words total.
    - First line: "Hi {first_name}! Following up about {campaignBenefits} for {companyDetail}."
    - [BLANK LINE]
    - Second line: "We can also give you {campaignBenefits2} that fixes {challenge2}."
    - [BLANK LINE]
    - Third line: "Just did this for [company]. They got [specific result] in [X] days."
    - [BLANK LINE]
    - Fourth line: "Quick chat about both fixes at once? Save you lots of time."
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: first_name, companyDetail, campaignBenefits, campaignBenefits2, challenge2', 
    'Also Get {campaignBenefits2} For {companyDetail}',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Quick Video: {campaignBenefits2} Solution',
    '- Keep it under 50 words total.
    - First line: "Hi {first_name}! Following up about {campaignBenefits} for {companyDetail}."
    - [BLANK LINE]
    - Second line: "Made a quick video about getting {campaignBenefits2} that fixes {challenge2}."
    - [BLANK LINE]
    - Third line: "Video shows how [company] got [specific result] in [X] days."
    - [BLANK LINE]
    - Fourth line: "Just 2 minutes long. Worth a quick look this week?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: first_name, companyDetail, campaignBenefits, campaignBenefits2, challenge2',
    'Also Get 75% Less Code Debt For DevFlow',
    'Hi Miguel! Following up about 45% faster deploys for DevFlow.

We can also give you 75% less code debt that fixes architecture scaling issues.

Just did this for Shopify. They got 4x scalability with 60% less resources in 45 days.

Quick chat about both fixes at once? Save you lots of time.',
    'Quick Video: 75% Less Code Debt Solution',
    'Hi Miguel! Following up about 45% faster deploys for DevFlow.

Made a quick video about getting 75% less code debt that fixes architecture scaling issues.

Video shows how Shopify got 4x scalability with 60% less resources in 45 days.

Just 2 minutes long. Worth a quick look this week?',
    'Sophia Zhang',
    'Miguel Rodriguez'
),
(
    'default', 
    'Test 15: Follow-up Quick Resource', 
    'Offers new resource with direct, time-sensitive approach',
    '- Keep it under 50 words total.
    - First line: "Hi {first_name}! Quick follow-up on {challenge1} guide I mentioned."
    - [BLANK LINE]
    - Second line: "Just made a new guide for {title}s from {employment_history} about {challenge2} too."
    - [BLANK LINE]
    - Third line: "It shows how to get [specific result] in [X] days or less."
    - [BLANK LINE]
    - Fourth line: "Free this week only. Want me to send both guides over?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: first_name, challenge1, challenge2, title, employment_history', 
    'New Guide: {challenge2} For {title}s',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'New Video: {challenge2} Solution For Your Background',
    '- Keep it under 50 words total.
    - First line: "Hi {first_name}! Quick follow-up on {challenge1} guide I mentioned."
    - [BLANK LINE]
    - Second line: "Just made a quick video for {title}s from {employment_history} about {challenge2}."
    - [BLANK LINE]
    - Third line: "Shows how to get [specific result] in [X] days or less."
    - [BLANK LINE]
    - Fourth line: "Video''s just 2 minutes. Worth a quick look this week?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: first_name, challenge1, challenge2, title, employment_history',
    'New Guide: Customer Retention For Founders',
    'Hi Sarah! Quick follow-up on customer acquisition guide I mentioned.

Just made a new guide for Founders from enterprise sales about customer retention too.

It shows how to boost retention by 38% in 60 days or less.

Free this week only. Want me to send both guides over?',
    'New Video: Customer Retention Solution For Your Background',
    'Hi Sarah! Quick follow-up on customer acquisition guide I mentioned.

Just made a quick video for Founders from enterprise sales about customer retention.

Shows how to boost retention by 38% in 60 days or less.

Video''s just 2 minutes. Worth a quick look this week?',
    'Tyler Williams',
    'Sarah Johnson'
),
(
    'default', 
    'Test 16: Follow-up Edge Focus', 
    'Continues competitive edge focus with new advantage',
    '- Keep it under 50 words total.
    - First line: "Hi {first_name}! Following up about {challenge1} edge for {companyDetail}."
    - [BLANK LINE]
    - Second line: "Top firms in your space are now also fixing {challenge2} for even more edge."
    - [BLANK LINE]
    - Third line: "One just got [specific result] in 30 days with our help."
    - [BLANK LINE]
    - Fourth line: "Free check if you have this gap too? Takes just 15 minutes."
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: first_name, challenge1, challenge2, companyDetail', 
    'New Edge: {challenge2} For {companyDetail}',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Quick Video: {challenge2} Competitive Edge',
    '- Keep it under 50 words total.
    - First line: "Hi {first_name}! Following up about {challenge1} edge for {companyDetail}."
    - [BLANK LINE]
    - Second line: "Made a quick video about how top firms also fix {challenge2} for more edge."
    - [BLANK LINE]
    - Third line: "Shows how one got [specific result] in 30 days with our help."
    - [BLANK LINE]
    - Fourth line: "Just 2 minutes long. Worth a quick look?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: first_name, challenge1, challenge2, companyDetail',
    'New Edge: Data Governance For DataEdge',
    'Hi Robert! Following up about AI data speed edge for DataEdge.

Top firms in your space are now also fixing data governance for even more edge.

One just got 74% higher model accuracy scores in 30 days with our help.

Free check if you have this gap too? Takes just 15 minutes.',
    'Quick Video: Data Governance Competitive Edge',
    'Hi Robert! Following up about AI data speed edge for DataEdge.

Made a quick video about how top firms also fix data governance for more edge.

Shows how one got 74% higher model accuracy scores in 30 days with our help.

Just 2 minutes long. Worth a quick look?',
    'Rachel Kim',
    'Robert Chen'
),
(
    'default', 
    'Test 17: Follow-up Background Question', 
    'Continues background focus with time-sensitive peer insights',
    '- Keep it under 50 words total.
    - First line: "Hi {first_name}! Quick follow-up on {challenge1} at {companyDetail}."
    - [BLANK LINE]
    - Second line: "Just talked to three other {title}s from {employment_history} about {challenge2}."
    - [BLANK LINE]
    - Third line: "They shared some great fixes that worked fast for their teams."
    - [BLANK LINE]
    - Fourth line: "Want me to share what they did? These tips are too good to miss."
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: first_name, challenge1, challenge2, companyDetail, title, employment_history', 
    'What Other {employment_history} Pros Do About {challenge2}',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'New Video: {challenge2} Tips From Your Peers',
    '- Keep it under 50 words total.
    - First line: "Hi {first_name}! Quick follow-up on {challenge1} at {companyDetail}."
    - [BLANK LINE]
    - Second line: "Made a video with tips from three {title}s from {employment_history} about {challenge2}."
    - [BLANK LINE]
    - Third line: "Shows the exact fixes that worked best for their teams."
    - [BLANK LINE]
    - Fourth line: "Video''s just 3 minutes. Worth a quick look this week?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: first_name, challenge1, challenge2, companyDetail, title, employment_history',
    'What Other HR Ops Pros Do About Retention Tracking',
    'Hi Jessica! Quick follow-up on remote onboarding at Acme.

Just talked to three other Ops Directors from HR ops about retention tracking.

They shared some great fixes that worked fast for their teams.

Want me to share what they did? These tips are too good to miss.',
    'New Video: Retention Tracking Tips From Your Peers',
    'Hi Jessica! Quick follow-up on remote onboarding at Acme.

Made a video with tips from three Ops Directors from HR ops about retention tracking.

Shows the exact fixes that worked best for their teams.

Video''s just 3 minutes. Worth a quick look this week?',
    'Daniel Park',
    'Jessica Miller'
),
(
    'default', 
    'Test 18: Follow-up Similar Win Focus', 
    'Adds second similar win with time-sensitive offer',
    '- Keep it under 50 words total.
    - First line: "Hi {first_name}! Following up on {challenge1} ROI for {title}s from {employment_history}."
    - [BLANK LINE]
    - Second line: "Just helped another pro with your path fix {challenge2} in record time."
    - [BLANK LINE]
    - Third line: "They got [specific result] in just [X] days with our tool."
    - [BLANK LINE]
    - Fourth line: "We have 3 spots open for a free [offer] this week. Want one?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: first_name, title, challenge1, challenge2, employment_history, companyDetail', 
    'Another Big Win For {employment_history} Pros Like You',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'New Video: {challenge2} Success Story For Your Path',
    '- Keep it under 50 words total.
    - First line: "Hi {first_name}! Following up on {challenge1} ROI for {title}s from {employment_history}."
    - [BLANK LINE]
    - Second line: "Made a short video about helping another pro with your path fix {challenge2}."
    - [BLANK LINE]
    - Third line: "Shows how they got [specific result] in just [X] days."
    - [BLANK LINE]
    - Fourth line: "Video''s just 2 minutes. Worth a quick look this week?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: first_name, title, challenge1, challenge2, employment_history, companyDetail',
    'Another Big Win For Tech Support Pros Like You',
    'Hi James! Following up on ticket automation ROI for CS Directors from tech support.

Just helped another pro with your path fix knowledge base efficiency in record time.

They got 83% self-service resolution and saved $340K in just 30 days with our tool.

We have 3 spots open for a free knowledge base audit this week. Want one?',
    'New Video: Knowledge Base Success Story For Your Path',
    'Hi James! Following up on ticket automation ROI for CS Directors from tech support.

Made a short video about helping another pro with your path fix knowledge base efficiency.

Shows how they got 83% self-service resolution and saved $340K in just 30 days.

Video''s just 2 minutes. Worth a quick look this week?',
    'Andrew Lee',
    'James Wilson'
),
(
    'default', 
    'Test 19: Follow-up Pain to Fix Direct', 
    'Adds second pain with direct solution and limited-time offer',
    '- Keep it under 50 words total.
    - First line: "Hi {first_name}! Quick follow-up about {challenge1} costs at {companyDetail}."
    - [BLANK LINE]
    - Second line: "Most {title}s also find that {challenge2} costs them about [X]% too."
    - [BLANK LINE]
    - Third line: "Our tool fixes both issues at once. Just helped [company] save [X]%."
    - [BLANK LINE]
    - Fourth line: "Free cost audit this week only? Takes just 20 minutes of your time."
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: first_name, challenge1, challenge2, title, companyDetail', 
    'Fix {challenge1} AND {challenge2} Costs At Once',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Quick Video: Double Cost Fix Solution',
    '- Keep it under 50 words total.
    - First line: "Hi {first_name}! Quick follow-up about {challenge1} costs at {companyDetail}."
    - [BLANK LINE]
    - Second line: "Made a short video about how {challenge2} costs {title}s about [X]% too."
    - [BLANK LINE]
    - Third line: "Shows how our tool fixes both issues at once and saved [company] [X]%."
    - [BLANK LINE]
    - Fourth line: "Video''s just 2 minutes. Worth a quick look this week?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: first_name, challenge1, challenge2, title, companyDetail',
    'Fix Inventory Forecast AND Markdown Costs At Once',
    'Hi Brian! Quick follow-up about inventory forecast costs at RetailPlus.

Most Ops Directors also find that markdown management costs them about 17% too.

Our tool fixes both issues at once. Just helped Target save 29% total.

Free cost audit this week only? Takes just 20 minutes of your time.',
    'Quick Video: Double Cost Fix Solution',
    'Hi Brian! Quick follow-up about inventory forecast costs at RetailPlus.

Made a short video about how markdown management costs Ops Directors about 17% too.

Shows how our tool fixes both issues at once and saved Target 29% total.

Video''s just 2 minutes. Worth a quick look this week?',
    'Michelle Thompson',
    'Brian Clark'
),
(
    'default', 
    'Test 20: Follow-up Peer Insight', 
    'Adds urgent peer insight with time-sensitive offer',
    '- Keep it under 50 words total.
    - First line: "Hi {first_name}! Quick follow-up about how {headline}s solve {challenge1}."
    - [BLANK LINE]
    - Second line: "Just found out top {title}s are also fixing {challenge2} at the same time."
    - [BLANK LINE]
    - Third line: "This two-part fix is getting them [specific result] in [X] days or less."
    - [BLANK LINE]
    - Fourth line: "Free check to see if this works for {companyDetail} too? This week only."
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: first_name, title, headline, challenge1, challenge2, companyDetail', 
    'Urgent: Top {headline}s Now Fixing {challenge2} Too',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'New Video: {headline}s Solving {challenge1} AND {challenge2}',
    '- Keep it under 50 words total.
    - First line: "Hi {first_name}! Quick follow-up about how {headline}s solve {challenge1}."
    - [BLANK LINE]
    - Second line: "Made a new video showing how top {title}s also fix {challenge2} at the same time."
    - [BLANK LINE]
    - Third line: "Shows how this two-part fix gets them [specific result] in [X] days."
    - [BLANK LINE]
    - Fourth line: "Video''s just 3 minutes. Worth a quick look for {companyDetail}?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: first_name, title, headline, challenge1, challenge2, companyDetail',
    'Urgent: Top Marketing Leaders Now Fixing Customer Journey Too',
    'Hi Mark! Quick follow-up about how Marketing Leaders solve attribution.

Just found out top CMOs are also fixing customer journey mapping at the same time.

This two-part fix is getting them 63% higher conversions in 45 days or less.

Free check to see if this works for MarketEdge too? This week only.',
    'New Video: Marketing Leaders Solving Attribution AND Customer Journey',
    'Hi Mark! Quick follow-up about how Marketing Leaders solve attribution.

Made a new video showing how top CMOs also fix customer journey mapping at the same time.

Shows how this two-part fix gets them 63% higher conversions in 45 days.

Video''s just 3 minutes. Worth a quick look for MarketEdge?',
    'Amanda Chen',
    'Mark Thompson'
);


INSERT INTO public.email_test_prompts(
    prompt_type, 
    name, 
    description, 
    body_prompt, 
    subject_prompt, 
    cta_preference, 
    email_prompt_type, 
    is_video_email,
    video_subject_prompt,
    video_body_prompt,
    example_subject,
    example_body,
    example_subject_video,
    example_body_video,
    example_sender,
    example_recipient
) 
VALUES
(
    'default', 
    'Test 41: Breakthrough Insight Pattern', 
    'Shares compelling new insight to restart conversation',
    '- Keep it under 50 words total.
    - First line: ''I''ve been thinking more about {challenge1}, {first_name}, and realized something important.''
    - [BLANK LINE]
    - Second line: ONE extremely compelling insight about how your {campaignOffer} delivers {campaignBenefits} - make it impossible to ignore.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Does this perspective resonate with your current priorities?''
    - USE VARIABLES: first_name, challenge1, campaignOffer, campaignBenefits, sender_name, sender_company, sender_title, cta_link', 
    'New insight: {challenge1}',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    '📹 Video: Game-changing insight',
    '- Keep it under 50 words total.
    - First line: ''I''ve been thinking more about {challenge1}, {first_name}, and created a video with an important insight.''
    - [BLANK LINE]
    - Second line: ''The video shares ONE game-changing perspective about how our {campaignOffer} delivers {campaignBenefits} that might change your approach entirely.''
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Does this perspective resonate with your current priorities?''
    - USE VARIABLES: first_name, challenge1, campaignOffer, campaignBenefits, sender_name, sender_company, sender_title, cta_link',
    'New insight: Lead generation',
    'I''ve been thinking more about lead generation, Raja, and realized something important.

Companies using our AI-powered outreach system see 73% higher response rates while reducing SDR workload by 60% - delivering qualified meetings with zero manual prospecting.

John Smith from GrowthBoost.

Does this perspective resonate with your current priorities?',
    '📹 Video: Game-changing insight',
    'I''ve been thinking more about lead generation, Raja, and created a video with an important insight.

The video shares ONE game-changing perspective about how our AI-powered outreach system delivers 73% higher response rates while reducing SDR workload by 60% that might change your approach entirely.

John Smith from GrowthBoost.

Does this perspective resonate with your current priorities?',
    'John Smith',
    'Raja Pradhan'
),
(
    'default', 
    'Test 42: Contrarian Pattern', 
    'Takes bold, contrarian stance to provoke interest',
    '- Keep it under 50 words total.
    - First line: ''Actually, {first_name}, I''ve been wrong in my previous emails about {challenge1}.''
    - [BLANK LINE]
    - Second line: State ONE contrarian or surprising perspective about the traditional approach to {challenge1} versus your {campaignOffer} approach - be bold and thought-provoking.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Am I completely off base here?''
    - USE VARIABLES: first_name, challenge1, campaignOffer, sender_name, sender_company, sender_title, cta_link', 
    'I was wrong about {challenge1}',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    '📹 Video: Why I''ve been wrong',
    '- Keep it under 50 words total.
    - First line: ''Actually, {first_name}, I''ve been wrong in my previous emails about {challenge1}.''
    - [BLANK LINE]
    - Second line: ''I recorded a quick video explaining ONE contrarian perspective about the traditional approach versus our {campaignOffer} approach that might surprise you.''
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Am I completely off base here?''
    - USE VARIABLES: first_name, challenge1, campaignOffer, sender_name, sender_company, sender_title, cta_link',
    'I was wrong about sales automation',
    'Actually, Michael, I''ve been wrong in my previous emails about sales automation.

Most companies focus on automating more touchpoints, but our data shows reducing touchpoints by 40% while making each one hyper-personalized doubles conversion rates with our AI platform.

Sarah Johnson from SalesAI.

Am I completely off base here?',
    '📹 Video: Why I''ve been wrong',
    'Actually, Michael, I''ve been wrong in my previous emails about sales automation.

I recorded a quick video explaining ONE contrarian perspective about the traditional approach versus our AI platform approach that might surprise you.

Sarah Johnson from SalesAI.

Am I completely off base here?',
    'Sarah Johnson',
    'Michael Wong'
),
(
    'default', 
    'Test 43: Fresh Perspective Pattern', 
    'Offers a completely new angle on the challenge',
    '- Keep it under 50 words total.
    - First line: ''{first_name}, may I share a fresh perspective on {challenge1}?''
    - [BLANK LINE]
    - Second line: ''Based on {campaignSocialProof}, I believe our {campaignOffer} could help you achieve [specific result] with [surprising ease/speed/roi].''
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''With your permission, I''d like to share just ONE specific idea. Okay?''
    - USE VARIABLES: first_name, challenge1, campaignSocialProof, campaignOffer, sender_name, sender_company, sender_title, cta_link', 
    'A different approach to {challenge1}',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    '📹 Fresh video perspective',
    '- Keep it under 50 words total.
    - First line: ''{first_name}, may I share a video with a fresh perspective on {challenge1}?''
    - [BLANK LINE]
    - Second line: ''Based on {campaignSocialProof}, I believe our {campaignOffer} could help you achieve [specific result] with [surprising ease/speed/roi].''
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''The video is only 90 seconds and contains just ONE specific idea. Worth a quick look?''
    - USE VARIABLES: first_name, challenge1, campaignSocialProof, campaignOffer, sender_name, sender_company, sender_title, cta_link',
    'A different approach to revenue forecasting',
    'Diane, may I share a fresh perspective on revenue forecasting?

Based on our work with Fortune 500 finance teams, I believe our predictive analytics dashboard could help you reduce forecast variance by 70% with just 2 weeks of implementation.

James Wilson from FinanceAI.

With your permission, I''d like to share just ONE specific idea. Okay?',
    '📹 Fresh video perspective',
    'Diane, may I share a video with a fresh perspective on revenue forecasting?

Based on our work with Fortune 500 finance teams, I believe our predictive analytics dashboard could help you reduce forecast variance by 70% with just 2 weeks of implementation.

James Wilson from FinanceAI.

The video is only 90 seconds and contains just ONE specific idea. Worth a quick look?',
    'James Wilson',
    'Diane Roberts'
),
(
    'default', 
    'Test 44: Surprising Research Pattern', 
    'Shares unexpected industry research',
    '- Keep it under 50 words total.
    - First line: ''{first_name}, I came across some surprising research about {challenge1} and {challenge2} that contradicts what most {title}s believe.''
    - [BLANK LINE]
    - Second line: Share ONE unexpected finding that relates to your {campaignOffer} and {campaignBenefits} - be specific and cite the source.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''This completely changed my perspective. Curious if you''ve seen similar results?''
    - USE VARIABLES: first_name, challenge1, challenge2, title, campaignOffer, campaignBenefits, sender_name, sender_company, sender_title, cta_link', 
    'Unexpected research: {challenge1}',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    '📹 Video: Surprising {challenge1} findings',
    '- Keep it under 50 words total.
    - First line: ''{first_name}, I created a video about surprising research on {challenge1} and {challenge2} that contradicts what most {title}s believe.''
    - [BLANK LINE]
    - Second line: Mention that the video covers ONE unexpected finding about your {campaignOffer} and {campaignBenefits} - be specific and note the research source.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''This completely changed my perspective. Curious if you''ve seen similar results?''
    - USE VARIABLES: first_name, challenge1, challenge2, title, campaignOffer, campaignBenefits, sender_name, sender_company, sender_title, cta_link',
    'Unexpected research: compliance automation',
    'David, I came across some surprising research about compliance automation and implementation time that contradicts what most CISOs believe.

MIT''s recent security study found that companies using AI-powered compliance platforms are 83% less likely to experience breaches, while those focusing only on manual audit controls are 2.7x more vulnerable.

Jennifer Lee from ComplianceAI.

This completely changed my perspective. Curious if you''ve seen similar results?',
    '📹 Video: Surprising compliance findings',
    'David, I created a video about surprising research on compliance automation and implementation time that contradicts what most CISOs believe.

The video covers MIT''s recent security study finding that AI-powered compliance platforms reduce breach likelihood by 83%, while manual audit controls actually increase vulnerability 2.7x.

Jennifer Lee from ComplianceAI.

This completely changed my perspective. Curious if you''ve seen similar results?',
    'Jennifer Lee',
    'David Chen'
),
(
    'default', 
    'Test 45: Brutal Honesty Pattern', 
    'Uses refreshing honesty about industry problems',
    '- Keep it under 50 words total.
    - First line: ''Let''s be brutally honest for a moment, {first_name} - most [solutions/approaches] to {challenge1} fail because [uncomfortable truth].''
    - [BLANK LINE]
    - Second line: Explain how your {campaignOffer} addresses this uncomfortable truth and delivers {campaignBenefits} - be direct and authentic.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''I''d value your thoughts on this - even if you disagree completely.''
    - USE VARIABLES: first_name, challenge1, campaignOffer, campaignBenefits, sender_name, sender_company, sender_title, cta_link', 
    'Brutal honesty about {challenge1}',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    '📹 Candid video: The {challenge1} truth',
    '- Keep it under 50 words total.
    - First line: ''Let''s be brutally honest for a moment, {first_name} - I recorded a candid video about why most [solutions/approaches] to {challenge1} fail.''
    - [BLANK LINE]
    - Second line: Mention that the video explains how your {campaignOffer} addresses this uncomfortable truth and delivers {campaignBenefits} - be direct and authentic.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''I''d value your thoughts on this - even if you disagree completely.''
    - USE VARIABLES: first_name, challenge1, campaignOffer, campaignBenefits, sender_name, sender_company, sender_title, cta_link',
    'Brutal honesty about CAC reduction',
    'Let''s be brutally honest for a moment, Samantha - most approaches to CAC reduction fail because they optimize for cost-cutting rather than matching ideal customer profiles with buying intent signals.

Our AI targeting platform algorithmically identifies prospects with 9x higher conversion probability, delivering 40% lower acquisition costs while actually increasing deal quality.

Alex Rodriguez from ConversionAI.

I''d value your thoughts on this - even if you disagree completely.',
    '📹 Candid video: The CAC reduction truth',
    'Let''s be brutally honest for a moment, Samantha - I recorded a candid video about why most approaches to CAC reduction fail.

The video explains how our AI targeting platform algorithmically identifies prospects with 9x higher conversion probability, delivering 40% lower acquisition costs while actually increasing deal quality.

Alex Rodriguez from ConversionAI.

I''d value your thoughts on this - even if you disagree completely.',
    'Alex Rodriguez',
    'Samantha Park'
),
(
    'default', 
    'Test 46: Valuable Insight Pattern', 
    'Offers genuine value-add insight regardless of purchase',
    '- Keep it under 50 words total.
    - First line: ''{first_name}, I just discovered something about {challenge1} that I think you''ll genuinely find valuable.''
    - [BLANK LINE]
    - Second line: Share ONE unique insight about {challenge1} and {challenge2} that relates to your {campaignOffer} - make it truly valuable even if they never buy.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Hope you find this helpful for your strategy, whether we work together or not.''
    - USE VARIABLES: first_name, challenge1, challenge2, campaignOffer, sender_name, sender_company, sender_title, cta_link', 
    'Valuable insight about {challenge1}',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    '📹 Value-packed video on {challenge1}',
    '- Keep it under 50 words total.
    - First line: ''{first_name}, I just recorded a video with a valuable insight about {challenge1} that I think you''ll find genuinely useful.''
    - [BLANK LINE]
    - Second line: Mention that the video shares ONE unique insight about {challenge1} and {challenge2} that relates to your {campaignOffer} - make it truly valuable even if they never buy.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Hope you find this helpful for your strategy, whether we work together or not.''
    - USE VARIABLES: first_name, challenge1, challenge2, campaignOffer, sender_name, sender_company, sender_title, cta_link',
    'Valuable insight about churn reduction',
    'Tom, I just discovered something about churn reduction that I think you''ll genuinely find valuable.

Our analysis of 1,200+ SaaS companies found that reducing onboarding time from 14 days to 3 days increases 12-month retention by 67% - far more impactful than satisfaction scores or feature adoption.

Kate Miller from RetentionPro.

Hope you find this helpful for your strategy, whether we work together or not.',
    '📹 Value-packed video on churn reduction',
    'Tom, I just recorded a video with a valuable insight about churn reduction that I think you''ll find genuinely useful.

The video shares how our analysis of 1,200+ SaaS companies found that reducing onboarding time from 14 days to 3 days increases 12-month retention by 67% - far more impactful than satisfaction scores.

Kate Miller from RetentionPro.

Hope you find this helpful for your strategy, whether we work together or not.',
    'Kate Miller',
    'Tom Jackson'
),
(
    'default', 
    'Test 47: "What If" Pattern', 
    'Poses thought-provoking what-if scenario',
    '- Keep it under 50 words total.
    - First line: ''What if your approach to {challenge1} is making {challenge2} worse, {first_name}?''
    - [BLANK LINE]
    - Second line: Share ONE counter-intuitive insight about how traditional approaches to {challenge1} can worsen {challenge2}, and how your {campaignOffer} solves this paradox.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Just a thought experiment - does this resonate at all?''
    - USE VARIABLES: first_name, challenge1, challenge2, campaignOffer, sender_name, sender_company, sender_title, cta_link', 
    'What if {challenge1} is making things worse?',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    '📹 Video: The {challenge1} paradox',
    '- Keep it under 50 words total.
    - First line: ''What if your approach to {challenge1} is making {challenge2} worse, {first_name}? I created a quick video on this paradox.''
    - [BLANK LINE]
    - Second line: Mention that the video covers ONE counter-intuitive insight about how traditional approaches backfire, and how your {campaignOffer} solves this problem.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Just a thought experiment - does this resonate at all?''
    - USE VARIABLES: first_name, challenge1, challenge2, campaignOffer, sender_name, sender_company, sender_title, cta_link',
    'What if data security is making things worse?',
    'What if your approach to data security is making compliance requirements worse, Chris?

Most security teams implement controls that generate 3x more documentation and approval steps, actually increasing compliance burden by 40%. Our zero-trust platform reduces both breach risk AND compliance workload by automating documentation.

Melissa Chen from SecureHealth.

Just a thought experiment - does this resonate at all?',
    '📹 Video: The data security paradox',
    'What if your approach to data security is making compliance requirements worse, Chris? I created a quick video on this paradox.

The video covers how most security controls generate 3x more documentation, increasing compliance burden by 40%, while our zero-trust platform reduces both breach risk AND compliance workload.

Melissa Chen from SecureHealth.

Just a thought experiment - does this resonate at all?',
    'Melissa Chen',
    'Chris Taylor'
),
(
    'default', 
    'Test 48: "My CEO Asked" Pattern', 
    'Uses social proof through leadership interest',
    '- Keep it under 50 words total.
    - First line: ''My CEO asked why we haven''t been able to help {first_name} with {challenge1} yet.''
    - [BLANK LINE]
    - Second line: ''I explained that your {title} role faces unique challenges with {challenge2}, and shared how our {campaignOffer} has specifically helped similar leaders achieve {campaignBenefits}.''
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''She suggested I reach out again - is {challenge1} still a priority for you?''
    - USE VARIABLES: first_name, title, challenge1, challenge2, campaignOffer, campaignBenefits, sender_name, sender_company, sender_title, cta_link', 
    'My CEO asked about you',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    '📹 Video: CEO insights on {challenge1}',
    '- Keep it under 50 words total.
    - First line: ''My CEO asked why we haven''t been able to help {first_name} with {challenge1} yet.''
    - [BLANK LINE]
    - Second line: ''I recorded her insights on how our {campaignOffer} has specifically helped other {title}s with {challenge2} to achieve {campaignBenefits}.''
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''She suggested I share this perspective - worth a quick watch?''
    - USE VARIABLES: first_name, title, challenge1, challenge2, campaignOffer, campaignBenefits, sender_name, sender_company, sender_title, cta_link',
    'My CEO asked about you',
    'My CEO asked why we haven''t been able to help Natalie with pipeline visibility yet.

I explained that your Director of Sales role faces unique challenges with revenue attribution, and shared how our sales pipeline platform has specifically helped similar leaders achieve 94% forecast accuracy within 60 days.

Ryan Kim from SalesPipeline.

She suggested I reach out again - is pipeline visibility still a priority for you?',
    '📹 Video: CEO insights on pipeline visibility',
    'My CEO asked why we haven''t been able to help Natalie with pipeline visibility yet.

I recorded her insights on how our sales pipeline platform has specifically helped other Directors of Sales with revenue attribution to achieve 94% forecast accuracy within 60 days.

Ryan Kim from SalesPipeline.

She suggested I share this perspective - worth a quick watch?',
    'Ryan Kim',
    'Natalie Martinez'
),
(
    'default', 
    'Test 49: Million-Dollar Question Pattern', 
    'Poses high-value question to prompt curiosity',
    '- Keep it under 50 words total.
    - First line: ''Here''s my million-dollar question, {first_name}: What would be possible if you could solve both {challenge1} and {challenge2} simultaneously?''
    - [BLANK LINE]
    - Second line: Share ONE specific scenario of what becomes possible with your {campaignOffer} and the resulting {campaignBenefits} - make it vivid and compelling.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''This question has led to some fascinating conversations - any thoughts?''
    - USE VARIABLES: first_name, challenge1, challenge2, campaignOffer, campaignBenefits, sender_name, sender_company, sender_title, cta_link', 
    'Million-dollar question about {challenge1}',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    '📹 Video: The {challenge1} possibility',
    '- Keep it under 50 words total.
    - First line: ''Here''s my million-dollar question, {first_name}: What would be possible if you could solve both {challenge1} and {challenge2} simultaneously?''
    - [BLANK LINE]
    - Second line: ''I created a quick video showing ONE specific scenario of what becomes possible with our {campaignOffer} and the resulting {campaignBenefits}.''
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''This question has led to some fascinating conversations - worth a watch?''
    - USE VARIABLES: first_name, challenge1, challenge2, campaignOffer, campaignBenefits, sender_name, sender_company, sender_title, cta_link',
    'Million-dollar question about faster onboarding',
    'Here''s my million-dollar question, Lisa: What would be possible if you could solve both onboarding time and operational efficiency simultaneously?

Imagine reducing implementation from 8 weeks to 5 days while cutting ongoing maintenance costs by 70% - our clients use those resources to accelerate their product roadmap by 3x, outpacing competitors.

Eric Johnson from OnboardIQ.

This question has led to some fascinating conversations - any thoughts?',
    '📹 Video: The onboarding possibility',
    'Here''s my million-dollar question, Lisa: What would be possible if you could solve both onboarding time and operational efficiency simultaneously?

I created a quick video showing ONE specific scenario of what becomes possible with our onboarding platform and the resulting 5-day implementation with 70% lower maintenance costs.

Eric Johnson from OnboardIQ.

This question has led to some fascinating conversations - worth a watch?',
    'Eric Johnson',
    'Lisa Wagner'
),
(
    'default', 
    'Test 50: Decision Question Pattern', 
    'Asks for explicit decision to prompt action',
    '- Keep it under 50 words total.
    - First line: ''{first_name}, I need your guidance on our conversations regarding {challenge1}.''
    - [BLANK LINE]
    - Second line: ''Our {campaignOffer} has delivered {campaignBenefits} for every {title} we''ve worked with, but I''m not sure if it''s a current priority for you.''
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Could you let me know if I should: A) Pause outreach, B) Try again in 3 months, or C) Share more specific information?''
    - USE VARIABLES: first_name, challenge1, campaignOffer, campaignBenefits, title, sender_name, sender_company, sender_title, cta_link', 
    'Quick guidance needed: {challenge1}',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    '📹 Quick guidance video',
    '- Keep it under 50 words total.
    - First line: ''{first_name}, I need your guidance on our conversations regarding {challenge1}.''
    - [BLANK LINE]
    - Second line: ''I recorded a quick 1-minute video showing how our {campaignOffer} has delivered {campaignBenefits} for every {title} we''ve worked with, but I''m not sure if it''s a current priority for you.''
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Could you let me know if I should: A) Pause outreach, B) Try again in 3 months, or C) Share the video?''
    - USE VARIABLES: first_name, challenge1, campaignOffer, campaignBenefits, title, sender_name, sender_company, sender_title, cta_link',
    'Quick guidance needed: cloud optimization',
    'Olivia, I need your guidance on our conversations regarding cloud cost optimization.

Our cloud platform has delivered 35-40% cost reduction within 90 days for every CTO we''ve worked with, but I''m not sure if it''s a current priority for you.

Marcus Brown from CloudOptimize.

Could you let me know if I should: A) Pause outreach, B) Try again in 3 months, or C) Share more specific information?',
    '📹 Quick guidance video',
    'Olivia, I need your guidance on our conversations regarding cloud cost optimization.

I recorded a quick 1-minute video showing how our cloud platform has delivered 35-40% cost reduction within 90 days for every CTO we''ve worked with, but I''m not sure if it''s a current priority for you.

Marcus Brown from CloudOptimize.

Could you let me know if I should: A) Pause outreach, B) Try again in 3 months, or C) Share the video?',
    'Marcus Brown',
    'Olivia Chen'
),
(
    'default', 
    'Test 51: "I Messed Up" Pattern', 
    'Uses disarming honesty to restart conversation',
    '- Keep it under 50 words total.
    - First line: ''I think I messed up, {first_name}. I''ve been emphasizing the wrong aspects of {challenge1}.''
    - [BLANK LINE]
    - Second line: ''Based on recent conversations with other {title}s, I should have focused on how our {campaignOffer} helps with {challenge2} to deliver {campaignBenefits}.''
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would that angle be more relevant to your current priorities?''
    - USE VARIABLES: first_name, challenge1, challenge2, campaignOffer, campaignBenefits, title, sender_name, sender_company, sender_title, cta_link', 
    'I think I messed up',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    '📹 Video: The better approach',
    '- Keep it under 50 words total.
    - First line: ''I think I messed up, {first_name}. I''ve been emphasizing the wrong aspects of {challenge1}.''
    - [BLANK LINE]
    - Second line: ''I recorded a quick video showing what other {title}s are actually finding valuable - how our {campaignOffer} helps with {challenge2} to deliver {campaignBenefits}.''
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would that angle be more relevant to your current priorities?''
    - USE VARIABLES: first_name, challenge1, challenge2, campaignOffer, campaignBenefits, title, sender_name, sender_company, sender_title, cta_link',
    'I think I messed up',
    'I think I messed up, Jason. I''ve been emphasizing the wrong aspects of talent retention.

Based on recent conversations with other HR Directors, I should have focused on how our talent insights platform helps with engagement metrics to deliver 58% higher identification of flight risks before they update their LinkedIn profiles.

Hannah Kim from TalentInsights.

Would that angle be more relevant to your current priorities?',
    '📹 Video: The better approach',
    'I think I messed up, Jason. I''ve been emphasizing the wrong aspects of talent retention.

I recorded a quick video showing what other HR Directors are actually finding valuable - how our talent insights platform helps with engagement metrics to deliver 58% higher identification of flight risks.

Hannah Kim from TalentInsights.

Would that angle be more relevant to your current priorities?',
    'Hannah Kim',
    'Jason Lee'
),
(
    'default', 
    'Test 52: Competitor Mention Pattern', 
    'Uses appropriate competitor mention to create urgency',
    '- Keep it under 50 words total.
    - First line: ''{first_name}, we just helped one of your competitors solve {challenge1} and {challenge2} simultaneously.''
    - [BLANK LINE]
    - Second line: Describe ONE specific, impressive result they achieved with your {campaignOffer} that delivered {campaignBenefits} - be specific without naming the competitor.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would similar results be valuable to you? Happy to share our approach.''
    - USE VARIABLES: first_name, challenge1, challenge2, campaignOffer, campaignBenefits, sender_name, sender_company, sender_title, cta_link', 
    'Your competitor just solved {challenge1}',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    '📹 Video: Competitor success story',
    '- Keep it under 50 words total.
    - First line: ''{first_name}, I created a video case study about how we just helped one of your competitors solve {challenge1} and {challenge2} simultaneously.''
    - [BLANK LINE]
    - Second line: Mention that the video shows ONE specific, impressive result they achieved with your {campaignOffer} that delivered {campaignBenefits} - be specific without naming the competitor.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would similar results be valuable to you? Happy to share our approach.''
    - USE VARIABLES: first_name, challenge1, challenge2, campaignOffer, campaignBenefits, sender_name, sender_company, sender_title, cta_link',
    'Your competitor just solved compliance challenges',
    'Andre, we just helped one of your competitors solve regulatory compliance and regional variations simultaneously.

Their compliance automation process now adjusts to regulatory changes within 24 hours instead of weeks, reducing compliance-related workforce costs by 62% while improving their audit success rate from 87% to 99.6%.

Patricia Wilson from ComplianceAI.

Would similar results be valuable to you? Happy to share our approach.',
    '📹 Video: Competitor success story',
    'Andre, I created a video case study about how we just helped one of your competitors solve regulatory compliance and regional variations simultaneously.

The video shows how their compliance automation now adjusts to regulatory changes within 24 hours instead of weeks, reducing costs by 62% while improving audit success rate to 99.6%.

Patricia Wilson from ComplianceAI.

Would similar results be valuable to you? Happy to share our approach.',
    'Patricia Wilson',
    'Andre Johnson'
),
(
    'default', 
    'Test 53: Customer Quote Pattern', 
    'Uses powerful customer quote to create credibility',
    '- Keep it under 50 words total.
    - First line: ''"The biggest mistake we made was waiting 6 months to implement {campaignOffer} for our {challenge1} challenges. We could have saved $X00,000." - {title} at [similar company]''
    - [BLANK LINE]
    - Second line: ONE key insight from {campaignSocialProof} about why delay is costly when addressing {challenge1} with your solution.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''{first_name}, I thought you might find this perspective valuable. Worth discussing?''
    - USE VARIABLES: first_name, challenge1, campaignOffer, campaignSocialProof, title, sender_name, sender_company, sender_title, cta_link', 
    'Quote about {challenge1} that resonated',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    '📹 Video: Customer story about {challenge1}',
    '- Keep it under 50 words total.
    - First line: ''I recorded a customer testimonial about their {challenge1} journey: "The biggest mistake we made was waiting 6 months to implement {campaignOffer}. We could have saved $X00,000."''
    - [BLANK LINE]
    - Second line: Mention that the video includes ONE key insight from {campaignSocialProof} about why delay is costly when addressing {challenge1} with your solution.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''{first_name}, I thought you might find this perspective valuable. Worth a watch?''
    - USE VARIABLES: first_name, challenge1, campaignOffer, campaignSocialProof, title, sender_name, sender_company, sender_title, cta_link',
    'Quote about conversion optimization that resonated',
    '"The biggest mistake we made was waiting 6 months to implement attribution platform for our conversion optimization challenges. We could have saved $300,000." - VP of Marketing at FinTech SaaS

Our customers typically find that every month of delayed implementation costs 8% in wasted ad spend and 12% in missed revenue opportunities.

David Garcia from AttributionAI.

Emma, I thought you might find this perspective valuable. Worth discussing?',
    '📹 Video: Customer story about conversion optimization',
    'I recorded a customer testimonial about their conversion optimization journey: "The biggest mistake we made was waiting 6 months to implement attribution platform. We could have saved $300,000."

The video includes key insights from their Marketing VP about why delay costs 8% in wasted ad spend and 12% in missed revenue monthly.

David Garcia from AttributionAI.

Emma, I thought you might find this perspective valuable. Worth a watch?',
    'David Garcia',
    'Emma Johnson'
),
(
    'default', 
    'Test 54: "Quick Question" Pattern', 
    'Uses ultra-brief question to restart dialogue',
    '- Keep it under 30 words total.
    - First line: ''{first_name}, quick question: What''s your biggest challenge with {challenge1} right now?''
    - [BLANK LINE]
    - Second line: ''Our {campaignOffer} is helping {title}s achieve {campaignBenefits} - but I''m curious about your specific situation.''
    - [BLANK LINE]
    - End with: ''{sender_name}, {sender_company}''
    - USE VARIABLES: first_name, challenge1, campaignOffer, campaignBenefits, title, sender_name, sender_company, sender_title, cta_link', 
    'Quick question re: {challenge1}',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    '📹 30-second question',
    '- Keep it under 30 words total.
    - First line: ''{first_name}, I recorded a 30-second video asking: What''s your biggest challenge with {challenge1} right now?''
    - [BLANK LINE]
    - Second line: ''Our {campaignOffer} is helping {title}s achieve {campaignBenefits} - but I''m curious about your specific situation.''
    - [BLANK LINE]
    - End with: ''{sender_name}, {sender_company}. Watch it?''
    - USE VARIABLES: first_name, challenge1, campaignOffer, campaignBenefits, title, sender_name, sender_company, sender_title, cta_link',
    'Quick question re: deployment speed',
    'Miguel, quick question: What''s your biggest challenge with deployment speed right now?

Our DevOps platform is helping CTOs achieve 87% faster deployments with 92% fewer errors - but I''m curious about your specific situation.

Sophia Zhang, DevOpsAI',
    '📹 30-second question',
    'Miguel, I recorded a 30-second video asking: What''s your biggest challenge with deployment speed right now?

Our DevOps platform is helping CTOs achieve 87% faster deployments with 92% fewer errors - but I''m curious about your specific situation.

Sophia Zhang, DevOpsAI. Watch it?',
    'Sophia Zhang',
    'Miguel Rodriguez'
),
(
    'default', 
    'Test 55: "Other Ways I Can Help" Pattern', 
    'Pivots to offer genuine help regardless of purchase',
    '- Keep it under 50 words total.
    - First line: ''{first_name}, I''d like to be helpful to you regardless of whether we work together on {challenge1}.''
    - [BLANK LINE]
    - Second line: Offer ONE genuinely valuable resource, connection, or insight related to {challenge2} that would help them even if they never buy - be specific and no strings attached.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would any of these options be helpful? No sales pitch, I promise.''
    - USE VARIABLES: first_name, challenge1, challenge2, sender_name, sender_company, sender_title, cta_link', 
    'Other ways I can help with {challenge1}',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    '📹 Video: No-strings-attached resources',
    '- Keep it under 50 words total.
    - First line: ''{first_name}, I''d like to be helpful to you regardless of whether we work together on {challenge1}.''
    - [BLANK LINE]
    - Second line: ''I created a quick video sharing ONE genuinely valuable resource, connection, or insight related to {challenge2} that I''m happy to provide with no strings attached.''
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would any of this be helpful? No sales pitch, I promise.''
    - USE VARIABLES: first_name, challenge1, challenge2, sender_name, sender_company, sender_title, cta_link',
    'Other ways I can help with customer acquisition',
    'Sarah, I''d like to be helpful to you regardless of whether we work together on customer acquisition.

I have access to a comprehensive benchmarking study on CAC:LTV ratios across 23 B2B SaaS verticals, including your specific segment. Happy to share the full dataset and our analyst''s interpretation.

Tyler Williams from GrowthMatrix.

Would any of these options be helpful? No sales pitch, I promise.',
    '📹 Video: No-strings-attached resources',
    'Sarah, I''d like to be helpful to you regardless of whether we work together on customer acquisition.

I created a quick video sharing ONE genuinely valuable resource, connection, or insight related to micro-segment targeting that I''m happy to provide with no strings attached.

Tyler Williams from GrowthMatrix.

Would any of this be helpful? No sales pitch, I promise.',
    'Tyler Williams',
    'Sarah Johnson'
),
(
    'default', 
    'Test 56: Pattern Break Email', 
    'Uses completely different format to stand out',
    '- First line: ''From the desk of {sender_name}, {sender_title}''
    - [BLANK LINE]
    - Second line: ''RE: {challenge1} and {challenge2} at {sender_company}''
    - [BLANK LINE]
    - Third line: ''ATTN: {first_name}''
    - [BLANK LINE]
    - Fourth line: ''IMPORTANT UPDATE: Our {campaignOffer} has helped {title}s achieve {campaignBenefits}. I''ve tried to reach you several times about this.''
    - [BLANK LINE]
    - Fifth line: ''DECISION REQUESTED: Is this of interest? A simple yes/no will suffice.''
    - [BLANK LINE]
    - End with: ''Best regards, {sender_name}''
    - USE VARIABLES: first_name, title, challenge1, challenge2, campaignOffer, campaignBenefits, sender_name, sender_company, sender_title, cta_link', 
    'IMPORTANT UPDATE: {challenge1} solution',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    '📹 IMPORTANT VIDEO: {challenge1} solution',
    '- First line: ''From the desk of {sender_name}, {sender_title}''
    - [BLANK LINE]
    - Second line: ''RE: {challenge1} and {challenge2} at {sender_company}''
    - [BLANK LINE]
    - Third line: ''ATTN: {first_name}''
    - [BLANK LINE]
    - Fourth line: ''IMPORTANT UPDATE: I''ve recorded a quick video showing how our {campaignOffer} has helped {title}s achieve {campaignBenefits}.''
    - [BLANK LINE]
    - Fifth line: ''DECISION REQUESTED: Worth a quick watch? A simple yes/no will suffice.''
    - [BLANK LINE]
    - End with: ''Best regards, {sender_name}''
    - USE VARIABLES: first_name, title, challenge1, challenge2, campaignOffer, campaignBenefits, sender_name, sender_company, sender_title, cta_link',
    'IMPORTANT UPDATE: Data processing solution',
    'From the desk of Rachel Kim, Data Scientist

RE: Data processing and predictive analytics at DataGenius

ATTN: Robert

IMPORTANT UPDATE: Our analytics platform has helped Data Analysts achieve 200x faster transaction processing with real-time insights. I''ve tried to reach you several times about this.

DECISION REQUESTED: Is this of interest? A simple yes/no will suffice.

Best regards, Rachel Kim',
    '📹 IMPORTANT VIDEO: Data processing solution',
    'From the desk of Rachel Kim, Data Scientist

RE: Data processing and predictive analytics at DataGenius

ATTN: Robert

IMPORTANT UPDATE: I''ve recorded a quick video showing how our analytics platform has helped Data Analysts achieve 200x faster transaction processing with real-time insights.

DECISION REQUESTED: Worth a quick watch? A simple yes/no will suffice.

Best regards, Rachel Kim',
    'Rachel Kim',
    'Robert Chen'
),
(
    'default', 
    'Test 57: "By the Way" Pattern', 
    'Uses casual approach as pattern interrupt',
    '- Keep it under 50 words total.
    - First line: ''By the way, {first_name}, I forgot to mention something important about {challenge1} in my previous emails.''
    - [BLANK LINE]
    - Second line: Share ONE surprising benefit or use case of your {campaignOffer} that delivers unexpected {campaignBenefits} - something not obvious from previous messages.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Did you know that was possible? Most {title}s don''t.''
    - USE VARIABLES: first_name, challenge1, campaignOffer, campaignBenefits, title, sender_name, sender_company, sender_title, cta_link', 
    'BTW, forgot to mention this...',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    '📹 BTW: Quick video insight',
    '- Keep it under 50 words total.
    - First line: ''By the way, {first_name}, I forgot to mention something important about {challenge1} in my previous emails.''
    - [BLANK LINE]
    - Second line: ''I made a quick video showing ONE surprising benefit of our {campaignOffer} that delivers unexpected {campaignBenefits} - something not obvious from previous messages.''
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Did you know that was possible? Most {title}s don''t.''
    - USE VARIABLES: first_name, challenge1, campaignOffer, campaignBenefits, title, sender_name, sender_company, sender_title, cta_link',
    'BTW, forgot to mention this...',
    'By the way, Jessica, I forgot to mention something important about remote onboarding in my previous emails.

Our onboarding platform also predicts which new hires are most likely to exceed performance expectations based on onboarding engagement patterns - with 78% accuracy at the 30-day mark.

Daniel Park from OnboardingAI.

Did you know that was possible? Most HR Directors don''t.',
    '📹 BTW: Quick video insight',
    'By the way, Jessica, I forgot to mention something important about remote onboarding in my previous emails.

I made a quick video showing ONE surprising benefit of our onboarding platform that delivers unexpected performance prediction - something not obvious from previous messages.

Daniel Park from OnboardingAI.

Did you know that was possible? Most HR Directors don''t.',
    'Daniel Park',
    'Jessica Miller'
),
(
    'default', 
    'Test 58: "The Reason" Pattern', 
    'Explains underlying motivation to create connection',
    '- Keep it under 50 words total.
    - First line: ''The reason I''ve reached out about {challenge1}, {first_name}, is because of what happened with another {title} facing similar challenges.''
    - [BLANK LINE]
    - Second line: Tell ONE brief, specific story from {campaignSocialProof} about a customer who achieved significant {campaignBenefits} with your {campaignOffer} - make it personal and compelling.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Could your team benefit from similar results?''
    - USE VARIABLES: first_name, challenge1, title, campaignSocialProof, campaignBenefits, campaignOffer, sender_name, sender_company, sender_title, cta_link', 
    'The reason for my outreach',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    '📹 Video: Why I keep reaching out',
    '- Keep it under 50 words total.
    - First line: ''The reason I''ve reached out about {challenge1}, {first_name}, is because of what happened with another {title} facing similar challenges.''
    - [BLANK LINE]
    - Second line: ''I created a brief video sharing ONE specific story from {campaignSocialProof} about a customer who achieved significant {campaignBenefits} with our {campaignOffer}.''
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Could your team benefit from similar results?''
    - USE VARIABLES: first_name, challenge1, title, campaignSocialProof, campaignBenefits, campaignOffer, sender_name, sender_company, sender_title, cta_link',
    'The reason for my outreach',
    'The reason I''ve reached out about response time, James, is because of what happened with another Customer Success Director facing similar challenges.

They were losing 9% of customers each quarter until implementing our AI support system, which cut first response time by 78% and reduced churn by 51% in just 60 days - worth $3.7M annually.

Andrew Lee from SupportAI.

Could your team benefit from similar results?',
    '📹 Video: Why I keep reaching out',
    'The reason I''ve reached out about response time, James, is because of what happened with another Customer Success Director facing similar challenges.

I created a brief video sharing ONE specific story from our case studies about a customer who achieved 51% churn reduction in 60 days with our AI support system.

Andrew Lee from SupportAI.

Could your team benefit from similar results?',
    'Andrew Lee',
    'James Wilson'
),
(
    'default', 
    'Test 59: "Before You Decide" Pattern', 
    'Shares important decision criteria',
    '- Keep it under 50 words total.
    - First line: ''Before you decide whether to explore {challenge1} solutions further, {first_name}, there''s something important you should consider.''
    - [BLANK LINE]
    - Second line: Share ONE critical insight about solving {challenge1} and {challenge2} simultaneously that most don''t consider when evaluating solutions like your {campaignOffer}.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''If nothing else, please keep this in mind during your evaluation process. Worth discussing?''
    - USE VARIABLES: first_name, challenge1, challenge2, campaignOffer, sender_name, sender_company, sender_title, cta_link', 
    'Before you decide about {challenge1}',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    '📹 Important video: Decision criteria',
    '- Keep it under 50 words total.
    - First line: ''Before you decide whether to explore {challenge1} solutions further, {first_name}, I recorded an important consideration.''
    - [BLANK LINE]
    - Second line: ''The video shares ONE critical insight about solving {challenge1} and {challenge2} simultaneously that most don''t consider when evaluating solutions like our {campaignOffer}.''
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''If nothing else, please keep this in mind during your evaluation process. Worth a watch?''
    - USE VARIABLES: first_name, challenge1, challenge2, campaignOffer, sender_name, sender_company, sender_title, cta_link',
    'Before you decide about SKU optimization',
    'Before you decide whether to explore SKU optimization solutions further, Brian, there''s something important you should consider.

Most optimization algorithms focus on historical sales data only, missing critical future demand indicators. Our inventory platform includes 37 external demand signals for each SKU, which means 46% fewer stockouts AND 34% less excess inventory.

Michelle Thompson from InventoryAI.

If nothing else, please keep this in mind during your evaluation process. Worth discussing?',
    '📹 Important video: Decision criteria',
    'Before you decide whether to explore SKU optimization solutions further, Brian, I recorded an important consideration.

The video shares ONE critical insight about solving SKU optimization and inventory forecasting simultaneously that most don''t consider when evaluating solutions like our inventory platform.

Michelle Thompson from InventoryAI.

If nothing else, please keep this in mind during your evaluation process. Worth a watch?',
    'Michelle Thompson',
    'Brian Clark'
),
(
    'default', 
    'Test 60: "My Colleague Suggested" Pattern', 
    'Uses internal recommendation to restart conversation',
    '- Keep it under 50 words total.
    - First line: ''My colleague who specializes in {challenge2} suggested I share something different with you, {first_name}.''
    - [BLANK LINE]
    - Second line: Share ONE unique perspective or case study that approaches {challenge1} from a completely different angle using your {campaignOffer} to achieve {campaignBenefits}.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''She thought this might resonate better with you. Does it?''
    - USE VARIABLES: first_name, challenge1, challenge2, campaignOffer, campaignBenefits, sender_name, sender_company, sender_title, cta_link', 
    'Different perspective on {challenge1}',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    '📹 Fresh video angle on {challenge1}',
    '- Keep it under 50 words total.
    - First line: ''My colleague who specializes in {challenge2} suggested I share a different video with you, {first_name}.''
    - [BLANK LINE]
    - Second line: ''I recorded a new approach that looks at {challenge1} from a completely different angle, showing how our {campaignOffer} achieves {campaignBenefits} through an unexpected path.''
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''She thought this might resonate better with you. Does it?''
    - USE VARIABLES: first_name, challenge1, challenge2, campaignOffer, campaignBenefits, sender_name, sender_company, sender_title, cta_link',
    'Different perspective on attribution challenges',
    'My colleague who specializes in omnichannel strategy suggested I share something different with you, Mark.

Instead of focusing on attribution itself, we''ve found CMOs achieve better results by focusing on identifying "invisible conversion triggers" - smaller touchpoints that our attribution platform reveals have 9x more influence than primary channels.

Amanda Chen from AttributionAI.

She thought this might resonate better with you. Does it?',
    '📹 Fresh video angle on attribution challenges',
    'My colleague who specializes in omnichannel strategy suggested I share a different video with you, Mark.

I recorded a new approach that looks at attribution challenges from a completely different angle, showing how our attribution platform achieves full-funnel visibility through identifying "invisible conversion triggers".

Amanda Chen from AttributionAI.

She thought this might resonate better with you. Does it?',
    'Amanda Chen',
    'Mark Thompson'
);


INSERT INTO public.email_test_prompts(
    prompt_type, 
    name, 
    description, 
    body_prompt, 
    subject_prompt, 
    cta_preference, 
    email_prompt_type, 
    is_video_email,
    video_subject_prompt,
    video_body_prompt,
    example_subject,
    example_body,
    example_subject_video,
    example_body_video,
    example_sender,
    example_recipient
) 
VALUES
(
    'default', 
    'Test 61: Ultra-Brief FOMO Pattern', 
    'Creates urgency with limited opportunity that others are taking',
    '- Keep it under 30 words total.
    - First line: ''{first_name}, we only have 3 spots left for our {campaignOffer} that addresses {challenge1}.''
    - [BLANK LINE]
    - Second line: ''Two other {title}s in your industry claimed their spots this week.''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: first_name, campaignOffer, challenge1, title, sender_name', 
    'Only 3 spots left',
    'exclude_first_email',
    'send_email_4',
    FALSE,
    '📹 Only 3 spots left [30-sec video]',
    '- Keep it under 30 words total.
    - First line: ''{first_name}, we only have 3 spots left for our {campaignOffer} that addresses {challenge1}.''
    - [BLANK LINE]
    - Second line: ''I recorded a quick 30-second video about what the other {title}s are seeing.''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: first_name, campaignOffer, challenge1, title, sender_name',
    'Only 3 spots left',
    'Raja, we only have 3 spots left for our AI-powered outreach system that addresses lead generation.

Two other Sales Directors in your industry claimed their spots this week.

John',
    '📹 Only 3 spots left [30-sec video]',
    'Raja, we only have 3 spots left for our AI-powered outreach system that addresses lead generation.

I recorded a quick 30-second video about what the other Sales Directors are seeing.

John',
    'John Smith',
    'Raja Pradhan'
),
(
    'default', 
    'Test 62: Empathy Question Pattern', 
    'Shows understanding of their busy schedule',
    '- Keep it under 30 words total.
    - First line: ''I know you''re swamped, {first_name}. Is {challenge1} even on your radar right now?''
    - [BLANK LINE]
    - Second line: ''A quick yes/no is fine. Just trying to be respectful of your time.''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: first_name, challenge1, sender_name', 
    'Respectfully checking in',
    'exclude_first_email',
    'send_email_4',
    FALSE,
    '📹 Quick check-in [15-sec video]',
    '- Keep it under 30 words total.
    - First line: ''I know you''re swamped, {first_name}. Is {challenge1} even on your radar right now?''
    - [BLANK LINE]
    - Second line: ''Made a 15-second video. A quick yes/no is fine. Just trying to be respectful of your time.''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: first_name, challenge1, sender_name',
    'Respectfully checking in',
    'I know you''re swamped, Michael. Is sales automation even on your radar right now?

A quick yes/no is fine. Just trying to be respectful of your time.

Sarah',
    '📹 Quick check-in [15-sec video]',
    'I know you''re swamped, Michael. Is sales automation even on your radar right now?

Made a 15-second video. A quick yes/no is fine. Just trying to be respectful of your time.

Sarah',
    'Sarah Johnson',
    'Michael Wong'
),
(
    'default', 
    'Test 63: One-Line Question Pattern', 
    'Uses single direct question to encourage response',
    '- Keep it under 20 words total.
    - Single line: ''{first_name}, will you be addressing {challenge1} and {challenge2} in Q3? {sender_name}, {sender_company}''
    - USE VARIABLES: first_name, challenge1, challenge2, sender_name, sender_company', 
    '{challenge1} plans?',
    'exclude_first_email',
    'send_email_4',
    FALSE,
    '📹 {challenge1} plans? [10-sec clip]',
    '- Keep it under 20 words total.
    - Single line: ''{first_name}, I recorded a 10-second video about your {challenge1} and {challenge2} plans for Q3? {sender_name}, {sender_company}''
    - USE VARIABLES: first_name, challenge1, challenge2, sender_name, sender_company',
    'Revenue forecasting plans?',
    'Diane, will you be addressing revenue forecasting and cash flow forecasting in Q3? James, FinanceAI',
    '📹 Revenue forecasting plans? [10-sec clip]',
    'Diane, I recorded a 10-second video about your revenue forecasting and cash flow forecasting plans for Q3? James, FinanceAI',
    'James Wilson',
    'Diane Roberts'
),
(
    'default', 
    'Test 64: Success Story FOMO Pattern', 
    'Creates fear of missing out on success others are seeing',
    '- Keep it under 35 words total.
    - First line: ''{first_name}, a {title} in your industry just achieved {campaignBenefits} using our {campaignOffer}.''
    - [BLANK LINE]
    - Second line: ''Happy to share how they did it if that''s relevant to your {challenge1} goals.''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: first_name, title, campaignBenefits, campaignOffer, challenge1, sender_name', 
    '{title} success story',
    'exclude_first_email',
    'send_email_4',
    FALSE,
    '📹 {title} success story [45-sec video]',
    '- Keep it under 35 words total.
    - First line: ''{first_name}, a {title} in your industry just achieved {campaignBenefits} using our {campaignOffer}.''
    - [BLANK LINE]
    - Second line: ''I made a 45-second video showing exactly how they did it. Relevant to your {challenge1} goals?''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: first_name, title, campaignBenefits, campaignOffer, challenge1, sender_name',
    'CISO success story',
    'David, a CISO in your industry just achieved 83% lower breach risk using our compliance automation platform.

Happy to share how they did it if that''s relevant to your data security goals.

Jennifer',
    '📹 CISO success story [45-sec video]',
    'David, a CISO in your industry just achieved 83% lower breach risk using our compliance automation platform.

I made a 45-second video showing exactly how they did it. Relevant to your data security goals?

Jennifer',
    'Jennifer Lee',
    'David Chen'
),
(
    'default', 
    'Test 65: Subject Matter Interest Pattern', 
    'Asks if topic still interests them at all',
    '- Keep it under 25 words total.
    - First line: ''Quick check, {first_name}: Do you still care about solving {challenge1}?''
    - [BLANK LINE]
    - Second line: ''If not, I won''t bother you again. If yes, I have something specific for you.''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: first_name, challenge1, sender_name', 
    'Still interested in {challenge1}?',
    'exclude_first_email',
    'send_email_4',
    FALSE,
    '📹 Still care about {challenge1}? [25-sec check]',
    '- Keep it under 25 words total.
    - First line: ''Quick check, {first_name}: Do you still care about solving {challenge1}?''
    - [BLANK LINE]
    - Second line: ''Made a 25-second video. If not, I won''t bother you. If yes, I have something specific.''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: first_name, challenge1, sender_name',
    'Still interested in CAC reduction?',
    'Quick check, Samantha: Do you still care about solving CAC reduction?

If not, I won''t bother you again. If yes, I have something specific for you.

Alex',
    '📹 Still care about CAC reduction? [25-sec check]',
    'Quick check, Samantha: Do you still care about solving CAC reduction?

Made a 25-second video. If not, I won''t bother you. If yes, I have something specific.

Alex',
    'Alex Rodriguez',
    'Samantha Park'
),
(
    'default', 
    'Test 66: Competitive Risk Pattern', 
    'Creates fear of falling behind competitors',
    '- Keep it under 30 words total.
    - First line: ''{first_name}, your competitors are already implementing {campaignOffer} for {challenge1} and seeing {campaignBenefits}.''
    - [BLANK LINE]
    - Second line: ''Can we talk for 5 minutes so you don''t fall behind?''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: first_name, campaignOffer, challenge1, campaignBenefits, sender_name', 
    'Your competitors are ahead',
    'exclude_first_email',
    'send_email_4',
    FALSE,
    '📹 Competitive gap [30-sec video]',
    '- Keep it under 30 words total.
    - First line: ''{first_name}, your competitors are already implementing {campaignOffer} for {challenge1} and seeing {campaignBenefits}.''
    - [BLANK LINE]
    - Second line: ''I made a 30-second video showing the gap. Worth watching so you don''t fall behind?''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: first_name, campaignOffer, challenge1, campaignBenefits, sender_name',
    'Your competitors are ahead',
    'Tom, your competitors are already implementing retention platforms for churn reduction and seeing 41% higher satisfaction scores.

Can we talk for 5 minutes so you don''t fall behind?

Kate',
    '📹 Competitive gap [30-sec video]',
    'Tom, your competitors are already implementing retention platforms for churn reduction and seeing 41% higher satisfaction scores.

I made a 30-second video showing the gap. Worth watching so you don''t fall behind?

Kate',
    'Kate Miller',
    'Tom Jackson'
),
(
    'default', 
    'Test 67: Single Line Curiosity Pattern', 
    'Creates curiosity with minimal text',
    '- Keep it under 15 words total.
    - Single line: ''{first_name}, discovered something unexpected about {challenge1} in your industry. Coffee? {sender_name}''
    - USE VARIABLES: first_name, challenge1, sender_name', 
    'Found something unexpected',
    'exclude_first_email',
    'send_email_4',
    FALSE,
    '📹 Unexpected finding [20-sec video]',
    '- Keep it under 15 words total.
    - Single line: ''{first_name}, recorded a 20-sec video about an unexpected {challenge1} finding. Watch it? {sender_name}''
    - USE VARIABLES: first_name, challenge1, sender_name',
    'Found something unexpected',
    'Chris, discovered something unexpected about data security in your industry. Coffee? Melissa',
    '📹 Unexpected finding [20-sec video]',
    'Chris, recorded a 20-sec video about an unexpected data security finding. Watch it? Melissa',
    'Melissa Chen',
    'Chris Taylor'
),
(
    'default', 
    'Test 68: Result Guaranteed Pattern', 
    'Makes bold promise to create response',
    '- Keep it under 30 words total.
    - First line: ''{first_name}, I''ll personally guarantee {campaignBenefits} for your {challenge1} challenges, or you pay nothing.''
    - [BLANK LINE]
    - Second line: ''Can I show you how our {campaignOffer} delivers this guarantee?''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: first_name, campaignBenefits, challenge1, campaignOffer, sender_name', 
    'Guaranteed results or pay nothing',
    'exclude_first_email',
    'send_email_4',
    FALSE,
    '📹 Results guaranteed [25-sec video]',
    '- Keep it under 30 words total.
    - First line: ''{first_name}, I''ll personally guarantee {campaignBenefits} for your {challenge1} challenges, or you pay nothing.''
    - [BLANK LINE]
    - Second line: ''Made a 25-second video showing how our {campaignOffer} delivers this guarantee. Worth a watch?''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: first_name, campaignBenefits, challenge1, campaignOffer, sender_name',
    'Guaranteed results or pay nothing',
    'Natalie, I''ll personally guarantee 94% forecast accuracy for your pipeline visibility challenges, or you pay nothing.

Can I show you how our sales pipeline platform delivers this guarantee?

Ryan',
    '📹 Results guaranteed [25-sec video]',
    'Natalie, I''ll personally guarantee 94% forecast accuracy for your pipeline visibility challenges, or you pay nothing.

Made a 25-second video showing how our sales pipeline platform delivers this guarantee. Worth a watch?

Ryan',
    'Ryan Kim',
    'Natalie Martinez'
),
(
    'default', 
    'Test 69: Empathy Sign-off Pattern', 
    'Shows understanding with brief, empathetic close',
    '- Keep it under 25 words total.
    - First line: ''I realize {challenge1} might not be your top priority right now, {first_name}.''
    - [BLANK LINE]
    - Second line: ''When would be a better time to discuss our {campaignOffer}?''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: first_name, challenge1, campaignOffer, sender_name', 
    'Better timing?',
    'exclude_first_email',
    'send_email_4',
    FALSE,
    '📹 When works better? [20-sec check]',
    '- Keep it under 25 words total.
    - First line: ''I realize {challenge1} might not be your top priority right now, {first_name}.''
    - [BLANK LINE]
    - Second line: ''I made a quick 20-second video about timing. When would be better to discuss our {campaignOffer}?''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: first_name, challenge1, campaignOffer, sender_name',
    'Better timing?',
    'I realize faster onboarding might not be your top priority right now, Lisa.

When would be a better time to discuss our onboarding platform?

Eric',
    '📹 When works better? [20-sec check]',
    'I realize faster onboarding might not be your top priority right now, Lisa.

I made a quick 20-second video about timing. When would be better to discuss our onboarding platform?

Eric',
    'Eric Johnson',
    'Lisa Wagner'
),
(
    'default', 
    'Test 70: Requested Update Pattern', 
    'Implies others asked for more information',
    '- Keep it under 30 words total.
    - First line: ''Since I last reached out about {challenge1}, multiple {title}s have asked for more information about our {campaignOffer}.''
    - [BLANK LINE]
    - Second line: ''Would a brief overview be helpful to you too, {first_name}?''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: first_name, challenge1, title, campaignOffer, sender_name', 
    'Others requested this',
    'exclude_first_email',
    'send_email_4',
    FALSE,
    '📹 Popular request video',
    '- Keep it under 30 words total.
    - First line: ''Since I last reached out about {challenge1}, multiple {title}s have asked for more information about our {campaignOffer}.''
    - [BLANK LINE]
    - Second line: ''I made a quick video overview. Would this be helpful to you too, {first_name}?''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: first_name, challenge1, title, campaignOffer, sender_name',
    'Others requested this',
    'Since I last reached out about cloud optimization, multiple CTOs have asked for more information about our cloud platform.

Would a brief overview be helpful to you too, Olivia?

Marcus',
    '📹 Popular request video',
    'Since I last reached out about cloud optimization, multiple CTOs have asked for more information about our cloud platform.

I made a quick video overview. Would this be helpful to you too, Olivia?

Marcus',
    'Marcus Brown',
    'Olivia Chen'
),
(
    'default', 
    'Test 71: Risk Visualization Pattern', 
    'Creates mental image of problem cost',
    '- Keep it under 35 words total.
    - First line: ''{first_name}, what would it cost your business if {challenge1} remains unsolved for another 6 months?''
    - [BLANK LINE]
    - Second line: ''Our {campaignOffer} has saved companies like yours ${X}M annually. Worth a conversation?''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: first_name, challenge1, campaignOffer, sender_name', 
    'The cost of waiting',
    'exclude_first_email',
    'send_email_4',
    FALSE,
    '📹 Cost analysis [40-sec video]',
    '- Keep it under 35 words total.
    - First line: ''{first_name}, what would it cost your business if {challenge1} remains unsolved for another 6 months?''
    - [BLANK LINE]
    - Second line: ''Made a 40-second video showing how our {campaignOffer} has saved companies like yours ${X}M annually. Worth watching?''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: first_name, challenge1, campaignOffer, sender_name',
    'The cost of waiting',
    'Jason, what would it cost your business if talent retention remains unsolved for another 6 months?

Our talent insights platform has saved companies like yours $2.7M annually. Worth a conversation?

Hannah',
    '📹 Cost analysis [40-sec video]',
    'Jason, what would it cost your business if talent retention remains unsolved for another 6 months?

Made a 40-second video showing how our talent insights platform has saved companies like yours $2.7M annually. Worth watching?

Hannah',
    'Hannah Kim',
    'Jason Lee'
),
(
    'default', 
    'Test 72: Single Line Goodbye Pattern', 
    'Creates sense of closing but with option to respond',
    '- Keep it under 15 words total.
    - Single line: ''{first_name}, should I close your file on {challenge1} solutions? {sender_name}''
    - USE VARIABLES: first_name, challenge1, sender_name', 
    'Closing your file',
    'exclude_first_email',
    'send_email_4',
    FALSE,
    '📹 Quick check [10-sec video]',
    '- Keep it under 15 words total.
    - Single line: ''{first_name}, made a 10-sec video about closing your {challenge1} solutions file. Watch it? {sender_name}''
    - USE VARIABLES: first_name, challenge1, sender_name',
    'Closing your file',
    'Andre, should I close your file on regulatory compliance solutions? Patricia',
    '📹 Quick check [10-sec video]',
    'Andre, made a 10-sec video about closing your regulatory compliance solutions file. Watch it? Patricia',
    'Patricia Wilson',
    'Andre Johnson'
),
(
    'default', 
    'Test 73: Mystery Result Pattern', 
    'Creates curiosity about specific results',
    '- Keep it under 25 words total.
    - First line: ''{first_name}, guess what happened when we solved {challenge1} for another {title}?''
    - [BLANK LINE]
    - Second line: ''Hint: It involved a {X}% increase in {campaignBenefits}. Want to know more?''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: first_name, challenge1, title, campaignBenefits, sender_name', 
    'Guess what happened?',
    'exclude_first_email',
    'send_email_4',
    FALSE,
    '📹 Surprising result [30-sec story]',
    '- Keep it under 25 words total.
    - First line: ''{first_name}, guess what happened when we solved {challenge1} for another {title}?''
    - [BLANK LINE]
    - Second line: ''Made a 30-second video revealing how they saw a {X}% increase in {campaignBenefits}. Watch it?''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: first_name, challenge1, title, campaignBenefits, sender_name',
    'Guess what happened?',
    'Emma, guess what happened when we solved conversion optimization for another VP of Marketing?

Hint: It involved a 57% increase in dynamic content personalization. Want to know more?

David',
    '📹 Surprising result [30-sec story]',
    'Emma, guess what happened when we solved conversion optimization for another VP of Marketing?

Made a 30-second video revealing how they saw a 57% increase in dynamic content personalization. Watch it?

David',
    'David Garcia',
    'Emma Johnson'
),
(
    'default', 
    'Test 74: "I Give Up" Reverse Psychology Pattern', 
    'Uses reverse psychology to prompt response',
    '- Keep it under 25 words total.
    - First line: ''You win, {first_name}. I give up trying to help with {challenge1}.''
    - [BLANK LINE]
    - Second line: ''If you ever decide you want our {campaignOffer} after all, just let me know.''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: first_name, challenge1, campaignOffer, sender_name', 
    'You win',
    'exclude_first_email',
    'send_email_4',
    FALSE,
    '📹 One last thought [15-sec video]',
    '- Keep it under 25 words total.
    - First line: ''You win, {first_name}. I give up trying to help with {challenge1}.''
    - [BLANK LINE]
    - Second line: ''Made a 15-second farewell video about our {campaignOffer}. If you ever change your mind, let me know.''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: first_name, challenge1, campaignOffer, sender_name',
    'You win',
    'You win, Miguel. I give up trying to help with deployment speed.

If you ever decide you want our DevOps platform after all, just let me know.

Sophia',
    '📹 One last thought [15-sec video]',
    'You win, Miguel. I give up trying to help with deployment speed.

Made a 15-second farewell video about our DevOps platform. If you ever change your mind, let me know.

Sophia',
    'Sophia Zhang',
    'Miguel Rodriguez'
),
(
    'default', 
    'Test 75: Blunt Question Pattern', 
    'Uses direct, almost confrontational approach to get response',
    '- Keep it under 20 words total.
    - First line: ''Are you ignoring me, {first_name}, or are you just not interested in solving {challenge1}?''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: first_name, challenge1, sender_name', 
    'Am I being ignored?',
    'exclude_first_email',
    'send_email_4',
    FALSE,
    '📹 Just asking [10-sec video]',
    '- Keep it under 20 words total.
    - First line: ''Are you ignoring me, {first_name}, or are you just not interested in solving {challenge1}?''
    - [BLANK LINE]
    - Second line: ''Made a 10-second video. Just want clarity.''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: first_name, challenge1, sender_name',
    'Am I being ignored?',
    'Are you ignoring me, Sarah, or are you just not interested in solving customer acquisition?

Tyler',
    '📹 Just asking [10-sec video]',
    'Are you ignoring me, Sarah, or are you just not interested in solving customer acquisition?

Made a 10-second video. Just want clarity.

Tyler',
    'Tyler Williams',
    'Sarah Johnson'
),
(
    'default', 
    'Test 76: Benchmark Gap Pattern', 
    'Shows data comparing them to industry',
    '- Keep it under 35 words total.
    - First line: ''{first_name}, based on public data, you''re lagging industry benchmarks for {challenge1} by approximately {X}%.''
    - [BLANK LINE]
    - Second line: ''Our {campaignOffer} closes this gap in 90 days. Interested in how?''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: first_name, challenge1, campaignOffer, sender_name', 
    'Industry benchmark gap',
    'exclude_first_email',
    'send_email_4',
    FALSE,
    '📹 Gap analysis [30-sec video]',
    '- Keep it under 35 words total.
    - First line: ''{first_name}, based on public data, you''re lagging industry benchmarks for {challenge1} by approximately {X}%.''
    - [BLANK LINE]
    - Second line: ''I made a 30-second video showing how our {campaignOffer} closes this gap in 90 days. Watch it?''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: first_name, challenge1, campaignOffer, sender_name',
    'Industry benchmark gap',
    'Robert, based on public data, you''re lagging industry benchmarks for data processing by approximately 40%.

Our analytics platform closes this gap in 90 days. Interested in how?

Rachel',
    '📹 Gap analysis [30-sec video]',
    'Robert, based on public data, you''re lagging industry benchmarks for data processing by approximately 40%.

I made a 30-second video showing how our analytics platform closes this gap in 90 days. Watch it?

Rachel',
    'Rachel Kim',
    'Robert Chen'
),
(
    'default', 
    'Test 77: Emotional Appeal Pattern', 
    'Makes genuine emotional connection',
    '- Keep it under 30 words total.
    - First line: ''I''m genuinely trying to help, {first_name}. {challenge1} is hurting businesses like yours every day.''
    - [BLANK LINE]
    - Second line: ''Our {campaignOffer} has made a real difference for others. Can it help you too?''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: first_name, challenge1, campaignOffer, sender_name', 
    'Genuinely trying to help',
    'exclude_first_email',
    'send_email_4',
    FALSE,
    '📹 Heartfelt message [30-sec video]',
    '- Keep it under 30 words total.
    - First line: ''I''m genuinely trying to help, {first_name}. {challenge1} is hurting businesses like yours every day.''
    - [BLANK LINE]
    - Second line: ''I recorded a heartfelt 30-second video about how our {campaignOffer} has made a real difference. Watch it?''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: first_name, challenge1, campaignOffer, sender_name',
    'Genuinely trying to help',
    'I''m genuinely trying to help, Mark. Attribution challenges are hurting businesses like yours every day.

Our attribution platform has made a real difference for others. Can it help you too?

Amanda',
    '📹 Heartfelt message [30-sec video]',
    'I''m genuinely trying to help, Mark. Attribution challenges are hurting businesses like yours every day.

I recorded a heartfelt 30-second video about how our attribution platform has made a real difference. Watch it?

Amanda',
    'Amanda Chen',
    'Mark Thompson'
),
(
    'default', 
    'Test 78: Calendar Block Pattern', 
    'Shows specific time-based offer',
    '- Keep it under 25 words total.
    - First line: ''{first_name}, I have 15 minutes tomorrow at [specific time] to discuss {challenge1}.''
    - [BLANK LINE]
    - Second line: ''Can I block it on your calendar? Will only keep it if you confirm.''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: first_name, challenge1, sender_name', 
    '15 min tomorrow?',
    'exclude_first_email',
    'send_email_4',
    FALSE,
    '📹 Tomorrow availability [15-sec video]',
    '- Keep it under 25 words total.
    - First line: ''{first_name}, I have 15 minutes tomorrow at [specific time] to discuss {challenge1}.''
    - [BLANK LINE]
    - Second line: ''Made a 15-second video about my availability. Can I block your calendar?''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: first_name, challenge1, sender_name',
    '15 min tomorrow?',
    'Brian, I have 15 minutes tomorrow at 2:30 PM to discuss SKU optimization.

Can I block it on your calendar? Will only keep it if you confirm.

Michelle',
    '📹 Tomorrow availability [15-sec video]',
    'Brian, I have 15 minutes tomorrow at 2:30 PM to discuss SKU optimization.

Made a 15-second video about my availability. Can I block your calendar?

Michelle',
    'Michelle Thompson',
    'Brian Clark'
),
(
    'default', 
    'Test 79: Goodbye with Door Open Pattern', 
    'Softly closes conversation but leaves opening',
    '- Keep it under 30 words total.
    - First line: ''I get it, {first_name}. It seems like {challenge1} isn''t a priority right now.''
    - [BLANK LINE]
    - Second line: ''I''ll stop reaching out, but please contact me when you''re ready to explore our {campaignOffer}.''
    - [BLANK LINE]
    - End with: ''All the best, {sender_name}''
    - USE VARIABLES: first_name, challenge1, campaignOffer, sender_name', 
    'Moving on',
    'exclude_first_email',
    'send_email_4',
    FALSE,
    '📹 Goodbye for now [20-sec video]',
    '- Keep it under 30 words total.
    - First line: ''I get it, {first_name}. It seems like {challenge1} isn''t a priority right now.''
    - [BLANK LINE]
    - Second line: ''I recorded a 20-second goodbye video, but please contact me when you''re ready to explore our {campaignOffer}.''
    - [BLANK LINE]
    - End with: ''All the best, {sender_name}''
    - USE VARIABLES: first_name, challenge1, campaignOffer, sender_name',
    'Moving on',
    'I get it, James. It seems like response time isn''t a priority right now.

I''ll stop reaching out, but please contact me when you''re ready to explore our AI support system.

All the best, Andrew',
    '📹 Goodbye for now [20-sec video]',
    'I get it, James. It seems like response time isn''t a priority right now.

I recorded a 20-second goodbye video, but please contact me when you''re ready to explore our AI support system.

All the best, Andrew',
    'Andrew Lee',
    'James Wilson'
),
(
    'default', 
    'Test 80: Empathetic Mind Reading Pattern', 
    'Shows understanding of their thought process',
    '- Keep it under 30 words total.
    - First line: ''I know what you''re thinking, {first_name}: "Not another email about {challenge1}..."''
    - [BLANK LINE]
    - Second line: ''I promise this is worth your time. Our {campaignOffer} delivers {campaignBenefits}.''
    - [BLANK LINE]
    - End with: ''Just give me 5 minutes? {sender_name}''
    - USE VARIABLES: first_name, challenge1, campaignOffer, campaignBenefits, sender_name', 
    'I know what you''re thinking...',
    'exclude_first_email',
    'send_email_4',
    FALSE,
    '📹 I get it [25-sec video]',
    '- Keep it under 30 words total.
    - First line: ''I know what you''re thinking, {first_name}: "Not another email about {challenge1}..."''
    - [BLANK LINE]
    - Second line: ''Made a 25-second video showing why our {campaignOffer} that delivers {campaignBenefits} is worth your time.''
    - [BLANK LINE]
    - End with: ''Just give me 5 minutes? {sender_name}''
    - USE VARIABLES: first_name, challenge1, campaignOffer, campaignBenefits, sender_name',
    'I know what you''re thinking...',
    'I know what you''re thinking, Raja: "Not another email about lead generation..."

I promise this is worth your time. Our AI-powered outreach system delivers 73% higher response rates.

Just give me 5 minutes? John',
    '📹 I get it [25-sec video]',
    'I know what you''re thinking, Raja: "Not another email about lead generation..."

Made a 25-second video showing why our AI-powered outreach system that delivers 73% higher response rates is worth your time.

Just give me 5 minutes? John',
    'John Smith',
    'Raja Pradhan'
);