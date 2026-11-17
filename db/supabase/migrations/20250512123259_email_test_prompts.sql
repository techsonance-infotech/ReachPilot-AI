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
    'Test 1: Direct Challenge Question', 
    'Direct question about their specific challenge',
    '- Keep it under 50 words total.
    - First line: Ask ''{first_name}'' a direct question about their specific ''{challenge1}'' - be direct and interesting.
    - [BLANK LINE]
    - Second line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - Third line: ONE specific result from {campaignSocialProof} related to this challenge (with numbers).
    - [BLANK LINE]
    - End with: ''Want to learn how we did it?''
    - AVOID PHRASES: ''I noticed'', ''I saw'', ''I found'', ''Looking at your profile'', etc.
    - USE VARIABLES: first_name, challenge1, sender_name, sender_company, campaignSocialProof, sender_title, cta_link', 
    '{challenge1} solution?',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '📹 Watch: {challenge1} solution',
    '- Keep it under 50 words total.
    - First line: Ask ''{first_name}'' a direct question about their specific ''{challenge1}'' - be direct and interesting.
    - [BLANK LINE]
    - Second line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - Third line: ''I recorded a quick video showing how {campaignSocialProof} achieved [specific result with numbers].''
    - [BLANK LINE]
    - End with: ''Watch the video to see how we did it.''
    - AVOID PHRASES: ''I noticed'', ''I saw'', ''I found'', ''Looking at your profile'', etc.
    - USE VARIABLES: first_name, challenge1, sender_name, sender_company, campaignSocialProof, sender_title, cta_link',
    'Lead generation solution?',
    'Raja, are you struggling with consistent lead generation?

John Smith from GrowthBoost.

We helped a SaaS company increase qualified leads by 47% in just 30 days.

Want to learn how we did it?',
    '📹 Watch: Lead generation solution',
    'Raja, are you struggling with consistent lead generation?

John Smith from GrowthBoost.

I recorded a quick video showing how we helped a SaaS company increase qualified leads by 47% in just 30 days.

Watch the video to see how we did it.',
    'John Smith',
    'Raja Pradhan'
),
(
    'default', 
    'Test 2: LinkedIn Research Hook', 
    'Uses LinkedIn insights without saying ''I noticed''',
    '- Keep it under 50 words total.
    - First line: Reference their ''{headline}'' or experience from their ''{employment_history}'' as if it''s common knowledge, not something you researched.
    - [BLANK LINE]
    - Second line: Connect this to how it relates to {challenge1} challenges that professionals with their background often face.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company} - we help {title}s with {campaignOffer}.''
    - [BLANK LINE]
    - End with: ''Is {challenge1} a priority for you right now?''
    - AVOID PHRASES: ''I noticed'', ''I saw'', ''I found'', ''Looking at your profile'', etc.
    - USE VARIABLES: headline, employment_history, challenge1, sender_name, sender_company, title, campaignOffer, sender_title, cta_link', 
    '{challenge1} experts',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '📹 Video: {challenge1} experts',
    '- Keep it under 50 words total.
    - First line: Reference their ''{headline}'' or experience from their ''{employment_history}'' as if it''s common knowledge, not something you researched.
    - [BLANK LINE]
    - Second line: Connect this to how it relates to {challenge1} challenges that professionals with their background often face.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company} - I created a quick video about how we help {title}s with {campaignOffer}.''
    - [BLANK LINE]
    - End with: ''Is {challenge1} enough of a priority to watch a 2-minute video about it?''
    - AVOID PHRASES: ''I noticed'', ''I saw'', ''I found'', ''Looking at your profile'', etc.
    - USE VARIABLES: headline, employment_history, challenge1, sender_name, sender_company, title, campaignOffer, sender_title, cta_link',
    'Sales automation experts',
    'Your focus on building scalable sales systems at TechGrowth since your time at SalesForce shows a strong commitment to operational efficiency.

This background often leads to questions about automating prospect outreach while maintaining personalization as teams scale.

Sarah Johnson from SalesAI - we help Sales Directors with our AI-powered personalization platform.

Is sales automation a priority for you right now?',
    '📹 Video: Sales automation experts',
    'Your focus on building scalable sales systems at TechGrowth since your time at SalesForce shows a strong commitment to operational efficiency.

This background often leads to questions about automating prospect outreach while maintaining personalization as teams scale.

Sarah Johnson from SalesAI - I created a quick video about how we help Sales Directors with our AI-powered personalization platform.

Is sales automation enough of a priority to watch a 2-minute video about it?',
    'Sarah Johnson',
    'Michael Wong'
),
(
    'default', 
    'Test 3: Career Path Approach', 
    'Connects their career journey to specific challenges',
    '- Keep it under 50 words total.
    - First line: Connect their ''{employment_history}'' to common {challenge1} challenges professionals with similar career paths face.
    - [BLANK LINE]
    - Second line: How your {campaignOffer} helps with this specific challenge for people with their background - be specific.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would a 10-minute call be helpful?''
    - AVOID PHRASES: ''I noticed'', ''I saw'', ''I found'', ''Looking at your profile'', etc.
    - USE VARIABLES: employment_history, challenge1, campaignOffer, sender_name, sender_company, sender_title, cta_link', 
    'Help with {challenge1}, {first_name}?',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '📹 Video: Making {challenge1} easier',
    '- Keep it under 50 words total.
    - First line: Connect their ''{employment_history}'' to common {challenge1} challenges professionals with similar career paths face.
    - [BLANK LINE]
    - Second line: ''I made a quick video showing how our {campaignOffer} helps with this specific challenge for people with your background.''
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would watching this 2-minute video be worth your time?''
    - AVOID PHRASES: ''I noticed'', ''I saw'', ''I found'', ''Looking at your profile'', etc.
    - USE VARIABLES: employment_history, challenge1, campaignOffer, sender_name, sender_company, sender_title, cta_link',
    'Help with revenue forecasting, Diane?',
    'Finance leaders who''ve moved from consulting to in-house CFO roles typically face more complex revenue forecasting challenges with fewer resources.

Our predictive analytics dashboard reduces this to under 3 hours while improving accuracy by 34%, even for teams without dedicated data scientists.

James Wilson from FinanceAI.

Would a 10-minute call be helpful?',
    '📹 Video: Making revenue forecasting easier',
    'Finance leaders who''ve moved from consulting to in-house CFO roles typically face more complex revenue forecasting challenges with fewer resources.

I made a quick video showing how our predictive analytics dashboard helps with this specific challenge for people with your background.

James Wilson from FinanceAI.

Would watching this 2-minute video be worth your time?',
    'James Wilson',
    'Diane Roberts'
),
(
    'default', 
    'Test 4: Professional Evolution Match', 
    'Connects their professional evolution to your solution',
    '- Keep it under 40 words total.
    - First line: Acknowledge the progression shown in their ''{employment_history}'' and how this evolution often brings new challenges.
    - [BLANK LINE]
    - Second line: How your {campaignOffer} specifically addresses these evolution-related challenges - be insightful.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Interested in learning more?''
    - AVOID PHRASES: ''I noticed'', ''I saw'', ''I found'', ''Looking at your profile'', etc.
    - USE VARIABLES: employment_history, campaignOffer, sender_name, sender_company, sender_title, cta_link', 
    'Solution for evolving challenges',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '📹 Watch: Evolution-focused solutions',
    '- Keep it under 40 words total.
    - First line: Acknowledge the progression shown in their ''{employment_history}'' and how this evolution often brings new challenges.
    - [BLANK LINE]
    - Second line: ''I created a 90-second video explaining how our {campaignOffer} specifically addresses these evolution-related challenges.''
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Interested in watching?''
    - AVOID PHRASES: ''I noticed'', ''I saw'', ''I found'', ''Looking at your profile'', etc.
    - USE VARIABLES: employment_history, campaignOffer, sender_name, sender_company, sender_title, cta_link',
    'Solution for evolving challenges',
    'The progression from security specialist to CISO often brings the challenge of balancing enterprise-grade security with compliance requirements.

Our compliance automation platform was designed specifically for security leaders making this transition, addressing both tactical and strategic needs.

Jennifer Lee from ComplianceAI.

Interested in learning more?',
    '📹 Watch: Evolution-focused solutions',
    'The progression from security specialist to CISO often brings the challenge of balancing enterprise-grade security with compliance requirements.

I created a 90-second video explaining how our compliance automation platform specifically addresses these evolution-related challenges.

Jennifer Lee from ComplianceAI.

Interested in watching?',
    'Jennifer Lee',
    'David Chen'
),
(
    'default', 
    'Test 5: Goal Achievement Email', 
    'Focuses on helping them reach specific goals',
    '- Keep it under 50 words total.
    - First line: Ask if they''re looking to achieve {buyerGoals} at {companyDetail} - be direct.
    - [BLANK LINE]
    - Second line: How your {campaignOffer} helps achieve this specific goal - be specific and compelling.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Want to see how we''ve helped others achieve this?''
    - AVOID PHRASES: ''I noticed'', ''I saw'', ''I found'', ''Looking at your profile'', etc.
    - USE VARIABLES: buyerGoals, companyDetail, campaignOffer, sender_name, sender_company, sender_title, cta_link', 
    'Achieving {buyerGoals} at {companyDetail}',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '📹 Video: Achieving {buyerGoals}',
    '- Keep it under 50 words total.
    - First line: Ask if they''re looking to achieve {buyerGoals} at {companyDetail} - be direct.
    - [BLANK LINE]
    - Second line: ''I recorded a quick video showing how our {campaignOffer} helps companies achieve this goal.''
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would you like to watch how we''ve helped others achieve this?''
    - AVOID PHRASES: ''I noticed'', ''I saw'', ''I found'', ''Looking at your profile'', etc.
    - USE VARIABLES: buyerGoals, companyDetail, campaignOffer, sender_name, sender_company, sender_title, cta_link',
    'Achieving 30% CAC reduction at TechStream',
    'Are you looking to reduce customer acquisition costs by 25-30% at TechStream this quarter?

Our AI targeting platform helps identify high-conversion prospects before they enter the market, reducing ad spend waste by 40%.

Alex Rodriguez from ConversionAI.

Want to see how we''ve helped others achieve this?',
    '📹 Video: Achieving 30% CAC reduction',
    'Are you looking to reduce customer acquisition costs by 25-30% at TechStream this quarter?

I recorded a quick video showing how our AI targeting platform helps companies achieve this goal.

Alex Rodriguez from ConversionAI.

Would you like to watch how we''ve helped others achieve this?',
    'Alex Rodriguez',
    'Samantha Park'
),
(
    'default', 
    'Test 6: Ultra-Brief Challenge', 
    'Extremely short, challenge-focused email',
    '- Keep the entire email under 30 words.
    - First line: ''{first_name}, struggling with {challenge1}?'' - be direct.
    - [BLANK LINE]
    - Second line: ''{sender_name} from {sender_company}. Our {campaignOffer} solves this.''
    - [BLANK LINE]
    - End with: ''Want to see how?''
    - AVOID PHRASES: ''I noticed'', ''I saw'', ''I found'', ''Looking at your profile'', etc.
    - USE VARIABLES: first_name, challenge1, sender_name, sender_company, campaignOffer, sender_title, cta_link', 
    'Quick fix',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '📹 Quick video solution',
    '- Keep the entire email under 30 words.
    - First line: ''{first_name}, struggling with {challenge1}?'' - be direct.
    - [BLANK LINE]
    - Second line: ''{sender_name} from {sender_company}. I made a 1-minute video about our {campaignOffer}.''
    - [BLANK LINE]
    - End with: ''Want to watch it?''
    - AVOID PHRASES: ''I noticed'', ''I saw'', ''I found'', ''Looking at your profile'', etc.
    - USE VARIABLES: first_name, challenge1, sender_name, sender_company, campaignOffer, sender_title, cta_link',
    'Quick fix',
    'Tom, struggling with churn reduction?

Kate Miller from RetentionPro. Our retention platform solves this.

Want to see how?',
    '📹 Quick video solution',
    'Tom, struggling with churn reduction?

Kate Miller from RetentionPro. I made a 1-minute video about our retention platform.

Want to watch it?',
    'Kate Miller',
    'Tom Jackson'
),
(
    'default', 
    'Test 7: Multi-Challenge Approach', 
    'Addresses multiple specific challenges',
    '- Keep it under 50 words total.
    - First line: Ask if they''re dealing with {challenge1} or {challenge2} at {companyDetail} - be direct.
    - [BLANK LINE]
    - Second line: How {campaignOffer} addresses these specific challenges - be specific and compelling.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would you like to learn more?''
    - AVOID PHRASES: ''I noticed'', ''I saw'', ''I found'', ''Looking at your profile'', etc.
    - USE VARIABLES: challenge1, challenge2, companyDetail, campaignOffer, sender_name, sender_company, sender_title, cta_link', 
    '{first_name}, about {challenge1} and {challenge2}',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '📹 Video: Solving {challenge1} and {challenge2}',
    '- Keep it under 50 words total.
    - First line: Ask if they''re dealing with {challenge1} or {challenge2} at {companyDetail} - be direct.
    - [BLANK LINE]
    - Second line: ''I created a short video showing how our {campaignOffer} addresses both challenges.''
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would you like to watch it?''
    - AVOID PHRASES: ''I noticed'', ''I saw'', ''I found'', ''Looking at your profile'', etc.
    - USE VARIABLES: challenge1, challenge2, companyDetail, campaignOffer, sender_name, sender_company, sender_title, cta_link',
    'Chris, about data security and compliance',
    'Are you dealing with data security concerns or compliance requirements at HealthTech?

Our zero-trust security platform addresses both challenges with automated compliance reporting and real-time threat detection.

Melissa Chen from SecureHealth.

Would you like to learn more?',
    '📹 Video: Solving data security and compliance',
    'Are you dealing with data security concerns or compliance requirements at HealthTech?

I created a short video showing how our zero-trust security platform addresses both challenges.

Melissa Chen from SecureHealth.

Would you like to watch it?',
    'Melissa Chen',
    'Chris Taylor'
),
(
    'default', 
    'Test 8: Professional Background Match', 
    'Uses their professional background for tailored social proof',
    '- Keep it under 50 words total.
    - First line: Mention helping a {title} with a similar background to their ''{employment_history}'' solve {challenge1} - be specific but don''t mention the specific companies.
    - [BLANK LINE]
    - Second line: Share ONE specific result from {campaignSocialProof} - use numbers.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Want to hear how we did it?''
    - AVOID PHRASES: ''I noticed'', ''I saw'', ''I found'', ''Looking at your profile'', etc.
    - USE VARIABLES: title, challenge1, employment_history, campaignSocialProof, sender_name, sender_company, sender_title, cta_link', 
    'How we solved {challenge1} for someone with your background',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '📹 Video case study: {challenge1} solution',
    '- Keep it under 50 words total.
    - First line: Mention helping a {title} with a similar background to their ''{employment_history}'' solve {challenge1} - be specific but don''t mention the specific companies.
    - [BLANK LINE]
    - Second line: ''I created a quick video case study showing how we achieved [specific result with numbers] for someone with your professional background.''
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Want to watch it?''
    - AVOID PHRASES: ''I noticed'', ''I saw'', ''I found'', ''Looking at your profile'', etc.
    - USE VARIABLES: title, challenge1, employment_history, campaignSocialProof, sender_name, sender_company, sender_title, cta_link',
    'How we solved pipeline visibility for someone with your background',
    'We helped a Director of Sales who also transitioned from a field sales role to a leadership position improve their sales pipeline visibility.

Their forecast variance decreased from 32% to just 8% within one quarter of implementation.

Ryan Kim from SalesPipeline.

Want to hear how we did it?',
    '📹 Video case study: Pipeline visibility solution',
    'We helped a Director of Sales who also transitioned from a field sales role to a leadership position improve their sales pipeline visibility.

I created a quick video case study showing how we decreased their forecast variance from 32% to just 8% within one quarter for someone with your professional background.

Ryan Kim from SalesPipeline.

Want to watch it?',
    'Ryan Kim',
    'Natalie Martinez'
),
(
    'default', 
    'Test 9: Benefit-Focused Approach', 
    'Emphasizes specific benefits for them',
    '- Keep it under 50 words total.
    - First line: Ask if {companyDetail} would benefit from {campaignBenefits} - be direct and intriguing.
    - [BLANK LINE]
    - Second line: ONE sentence on how this specifically addresses {challenge1} - be insightful.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Interested in learning more?''
    - AVOID PHRASES: ''I noticed'', ''I saw'', ''I found'', ''Looking at your profile'', etc.
    - USE VARIABLES: first_name, companyDetail, campaignBenefits, challenge1, sender_name, sender_company, sender_title, last_name, fullname, cta_link', 
    '{campaignBenefits}?',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '📹 Video: {campaignBenefits} in action',
    '- Keep it under 50 words total.
    - First line: Ask if {companyDetail} would benefit from {campaignBenefits} - be direct and intriguing.
    - [BLANK LINE]
    - Second line: ''I recorded a 90-second video showing how this specifically addresses {challenge1}.''
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Interested in watching?''
    - AVOID PHRASES: ''I noticed'', ''I saw'', ''I found'', ''Looking at your profile'', etc.
    - USE VARIABLES: first_name, companyDetail, campaignBenefits, challenge1, sender_name, sender_company, sender_title, last_name, fullname, cta_link',
    '40% faster onboarding?',
    'Would GreenTech benefit from 40% faster customer onboarding with 70% less engineering resources?

This directly addresses the implementation bottlenecks causing your extended sales cycles and customer frustration.

Eric Johnson from OnboardIQ.

Interested in learning more?',
    '📹 Video: 40% faster onboarding in action',
    'Would GreenTech benefit from 40% faster customer onboarding with 70% less engineering resources?

I recorded a 90-second video showing how this specifically addresses implementation bottlenecks in your sales cycles.

Eric Johnson from OnboardIQ.

Interested in watching?',
    'Eric Johnson',
    'Lisa Wagner'
),
(
    'default', 
    'Test 10: Headline-Based Permission Pattern', 
    'Respectfully asks permission with personalization based on headline',
    '- Keep it under 40 words total.
    - First line: ''{first_name}, as a {headline}, may I share how we help {title}s with {challenge1}?'' - be direct but respectful.
    - [BLANK LINE]
    - Second line: ONE sentence about how our {campaignOffer} provides {campaignBenefits} - be compelling.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would a brief conversation be helpful?''
    - AVOID PHRASES: ''I noticed'', ''I saw'', ''I found'', ''Looking at your profile'', etc.
    - USE VARIABLES: first_name, headline, title, challenge1, campaignOffer, campaignBenefits, sender_name, sender_company, sender_title, fullname, cta_link', 
    'Quick question for a {headline}',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '📹 May I share a video?',
    '- Keep it under 40 words total.
    - First line: ''{first_name}, as a {headline}, may I share a quick video about how we help {title}s with {challenge1}?'' - be direct but respectful.
    - [BLANK LINE]
    - Second line: ONE sentence about how our {campaignOffer} provides {campaignBenefits} - be compelling.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would watching this 2-minute video be helpful?''
    - AVOID PHRASES: ''I noticed'', ''I saw'', ''I found'', ''Looking at your profile'', etc.
    - USE VARIABLES: first_name, headline, title, challenge1, campaignOffer, campaignBenefits, sender_name, sender_company, sender_title, fullname, cta_link',
    'Quick question for a Technology Leader',
    'Olivia, as a Technology Leader, may I share how we help CTOs with cloud cost optimization?

Our platform typically reduces AWS/Azure spend by 30-40% while maintaining or improving application performance.

Marcus Brown from CloudOptimize.

Would a brief conversation be helpful?',
    '📹 May I share a video?',
    'Olivia, as a Technology Leader, may I share a quick video about how we help CTOs with cloud cost optimization?

Our platform typically reduces AWS/Azure spend by 30-40% while maintaining or improving application performance.

Marcus Brown from CloudOptimize.

Would watching this 2-minute video be helpful?',
    'Marcus Brown',
    'Olivia Chen'
),
(
    'default', 
    'Test 11: Industry Insight Personalized', 
    'Shares insight relevant to their specific challenges',
    '- Keep it under 50 words total.
    - First line: State a specific statistic about {challenge1} in their industry - be insightful.
    - [BLANK LINE]
    - Second line: How this trend affects companies like {companyDetail} and how {campaignOffer} addresses this - be specific.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Have you seen this affecting your team? {campaignSocialProof} has.''
    - AVOID PHRASES: ''I noticed'', ''I saw'', ''I found'', ''Looking at your profile'', etc.
    - USE VARIABLES: challenge1, companyDetail, campaignOffer, campaignSocialProof, sender_name, sender_company, sender_title, cta_link', 
    '{challenge1} trends affecting {companyDetail}',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '📹 Video: {challenge1} industry trends',
    '- Keep it under 50 words total.
    - First line: ''I created a short video about a key statistic regarding {challenge1} in your industry.''
    - [BLANK LINE]
    - Second line: ONE sentence about how this trend affects companies like {companyDetail} and how our {campaignOffer} helps - be specific.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would you like to watch it? {campaignSocialProof} found it valuable.''
    - AVOID PHRASES: ''I noticed'', ''I saw'', ''I found'', ''Looking at your profile'', etc.
    - USE VARIABLES: challenge1, companyDetail, campaignOffer, campaignSocialProof, sender_name, sender_company, sender_title, cta_link',
    'Talent retention trends affecting TalentBridge',
    '67% of tech employees now prioritize learning opportunities over base compensation when considering job offers.

This shift means companies like TalentBridge need to rethink their benefits packages to remain competitive in the current hiring market.

Hannah Kim from TalentInsights.

Have you seen this affecting your team?',
    '📹 Video: Talent retention industry trends',
    'I created a short video about a key statistic: 67% of tech employees now prioritize learning opportunities over base compensation.

This shift means companies like TalentBridge need to rethink their benefits packages to remain competitive in hiring.

Hannah Kim from TalentInsights.

Would you like to watch it?',
    'Hannah Kim',
    'Jason Lee'
),
(
    'default', 
    'Test 12: Responsibility Pattern', 
    'Focused on specific job responsibilities',
    '- Keep it under 40 words total.
    - First line: State how {title}s struggle with {responsibilities} - be insightful, not presumptuous.
    - [BLANK LINE]
    - Second line: How {campaign_offer} helps with this specific responsibility and delivers {campaignBenefits} - be specific.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Is this something you''re dealing with?''
    - AVOID PHRASES: ''I noticed'', ''I saw'', ''I found'', ''Looking at your profile'', etc.
    - USE VARIABLES: title, responsibilities, campaign_offer, campaignBenefits, sender_name, sender_company, sender_title, cta_link', 
    '{responsibilities} simplified, {first_name}?',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '📹 Video: Simplifying {responsibilities}',
    '- Keep it under 40 words total.
    - First line: State how {title}s struggle with {responsibilities} - be insightful, not presumptuous.
    - [BLANK LINE]
    - Second line: ''I recorded a quick video showing how our {campaign_offer} helps with this specific responsibility and delivers {campaignBenefits}.''
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would you like to watch it?''
    - AVOID PHRASES: ''I noticed'', ''I saw'', ''I found'', ''Looking at your profile'', etc.
    - USE VARIABLES: title, responsibilities, campaign_offer, campaignBenefits, sender_name, sender_company, sender_title, cta_link',
    'Regulatory compliance simplified, Andre?',
    'Most CMOs spend up to 30% of their marketing budget on regulatory compliance for healthcare content.

Our compliance automation platform reduces this to under 10% while improving approval times by 65%.

Patricia Wilson from ComplianceAI.

Is this something you''re dealing with?',
    '📹 Video: Simplifying regulatory compliance',
    'Most CMOs spend up to 30% of their marketing budget on regulatory compliance for healthcare content.

I recorded a quick video showing how our compliance automation platform reduces this to under 10%.

Patricia Wilson from ComplianceAI.

Would you like to watch it?',
    'Patricia Wilson',
    'Andre Johnson'
),
(
    'default', 
    'Test 13: Career-Path Transformation', 
    'Shows transformation using their career background',
    '- Keep it under 50 words total.
    - First line: Reference how {title}s with a background like ''{employment_history}'' typically struggle with {challenge1} - be insightful.
    - [BLANK LINE]
    - Second line: ''After implementing {campaign_offer}, they achieve {buyerGoals}.'' - be specific with results.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Want to learn how?''
    - AVOID PHRASES: ''I noticed'', ''I saw'', ''I found'', ''Looking at your profile'', etc.
    - USE VARIABLES: title, challenge1, employment_history, campaign_offer, buyerGoals, sender_name, sender_company, sender_title, fullname, cta_link', 
    '{buyerGoals} success for {title}s',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '📹 Video: Achieving {buyerGoals}',
    '- Keep it under 50 words total.
    - First line: Reference how {title}s with a background like ''{employment_history}'' typically struggle with {challenge1} - be insightful.
    - [BLANK LINE]
    - Second line: ''I created a 2-minute video showing how implementing {campaign_offer} helps them achieve {buyerGoals}.''
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Want to watch it?''
    - AVOID PHRASES: ''I noticed'', ''I saw'', ''I found'', ''Looking at your profile'', etc.
    - USE VARIABLES: title, challenge1, employment_history, campaign_offer, buyerGoals, sender_name, sender_company, sender_title, fullname, cta_link',
    'Full-funnel visibility success for VPs of Marketing',
    'VPs of Marketing who have moved from traditional marketing into digital leadership roles typically struggle with attributing conversion optimization to actual revenue impact.

After implementing our attribution platform, they achieve full-funnel visibility and 28% higher marketing ROI within 90 days.

David Garcia from AttributionAI.

Want to learn how?',
    '📹 Video: Achieving full-funnel visibility',
    'VPs of Marketing who have moved from traditional marketing into digital leadership roles typically struggle with attributing conversion optimization to actual revenue impact.

I created a 2-minute video showing how implementing our attribution platform helps them achieve full-funnel visibility and 28% higher ROI.

David Garcia from AttributionAI.

Want to watch it?',
    'David Garcia',
    'Emma Johnson'
),
(
    'default', 
    'Test 14: Benefit Transformation', 
    'Shows specific benefit transformation',
    '- Keep it under 50 words total.
    - First line: ''Imagine achieving {campaignBenefits} at {companyDetail}, {first_name}.'' - be compelling.
    - [BLANK LINE]
    - Second line: How this specifically addresses {challenge1} - be insightful.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Want to see how we make this happen?''
    - AVOID PHRASES: ''I noticed'', ''I saw'', ''I found'', ''Looking at your profile'', etc.
    - USE VARIABLES: campaignBenefits, companyDetail, first_name, challenge1, sender_name, sender_company, sender_title, cta_link', 
    'Achieving {campaignBenefits} at {companyDetail}',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '📹 Video: {campaignBenefits} in action',
    '- Keep it under 50 words total.
    - First line: ''Imagine achieving {campaignBenefits} at {companyDetail}, {first_name}.'' - be compelling.
    - [BLANK LINE]
    - Second line: ''I recorded a video showing how this directly addresses {challenge1}.''
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Want to watch how we make this happen?''
    - AVOID PHRASES: ''I noticed'', ''I saw'', ''I found'', ''Looking at your profile'', etc.
    - USE VARIABLES: campaignBenefits, companyDetail, first_name, challenge1, sender_name, sender_company, sender_title, cta_link',
    'Achieving 45% faster deployment at DevFlow',
    'Imagine achieving 45% faster deployment cycles with 60% fewer production bugs at DevFlow, Miguel.

This directly addresses the technical debt challenges slowing down your feature releases and causing customer friction.

Sophia Zhang from DevOpsAI.

Want to see how we make this happen?',
    '📹 Video: 45% faster deployment in action',
    'Imagine achieving 45% faster deployment cycles with 60% fewer production bugs at DevFlow, Miguel.

I recorded a video showing how this directly addresses the technical debt challenges slowing your releases.

Sophia Zhang from DevOpsAI.

Want to watch how we make this happen?',
    'Sophia Zhang',
    'Miguel Rodriguez'
),
(
    'default', 
    'Test 15: Career-Relevant Resource', 
    'Offers specific resource for their professional background',
    '- Keep it under 40 words total.
    - First line: Mention a [specific resource] about solving {challenge1} specifically for {title}s with a background in ''{employment_history}'' - be compelling.
    - [BLANK LINE]
    - Second line: ONE specific insight they''ll learn from it - be specific.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Want me to share it?''
    - AVOID PHRASES: ''I noticed'', ''I saw'', ''I found'', ''Looking at your profile'', etc.
    - USE VARIABLES: challenge1, title, employment_history, campaignOffer, sender_name, sender_company, sender_title, fullname, cta_link', 
    'Free resource for your background',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '📹 Video resource: Solving {challenge1}',
    '- Keep it under 40 words total.
    - First line: ''I created a quick video tutorial about solving {challenge1} specifically for {title}s with a background in ''{employment_history}''.''
    - [BLANK LINE]
    - Second line: ONE specific insight they''ll learn from the video - be specific.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Want me to share it?''
    - AVOID PHRASES: ''I noticed'', ''I saw'', ''I found'', ''Looking at your profile'', etc.
    - USE VARIABLES: challenge1, title, employment_history, campaignOffer, sender_name, sender_company, sender_title, fullname, cta_link',
    'Free resource for your background',
    'We created a detailed playbook about solving customer acquisition challenges specifically for B2B SaaS Founders with a background in enterprise sales.

You''ll learn the exact targeting framework that helped our clients reduce CAC by 37% while scaling their acquisition channels.

Tyler Williams from GrowthMatrix.

Want me to share it?',
    '📹 Video resource: Solving customer acquisition',
    'I created a quick video tutorial about solving customer acquisition challenges specifically for B2B SaaS Founders with a background in enterprise sales.

You''ll learn the exact targeting framework that helped our clients reduce CAC by 37% while scaling acquisition.

Tyler Williams from GrowthMatrix.

Want me to share it?',
    'Tyler Williams',
    'Sarah Johnson'
),
(
    'default', 
    'Test 16: Competitive Edge', 
    'Focuses on giving them competitive advantage',
    '- Keep it under 50 words total.
    - First line: Ask if gaining an edge over competitors with {challenge1} would help {companyDetail} - be direct.
    - [BLANK LINE]
    - Second line: How {campaign_offer} provides this competitive advantage and delivers {campaignBenefits} - be specific.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Interested in learning more?''
    - AVOID PHRASES: ''I noticed'', ''I saw'', ''I found'', ''Looking at your profile'', etc.
    - USE VARIABLES: challenge1, companyDetail, campaign_offer, campaignBenefits, sender_name, sender_company, sender_title, cta_link', 
    'Competitive edge for {companyDetail}',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '📹 Video: Competitive advantage',
    '- Keep it under 50 words total.
    - First line: Ask if gaining an edge over competitors with {challenge1} would help {companyDetail} - be direct.
    - [BLANK LINE]
    - Second line: ''I recorded a short video showing how our {campaign_offer} provides this competitive advantage and delivers {campaignBenefits}.''
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Interested in watching?''
    - AVOID PHRASES: ''I noticed'', ''I saw'', ''I found'', ''Looking at your profile'', etc.
    - USE VARIABLES: challenge1, companyDetail, campaign_offer, campaignBenefits, sender_name, sender_company, sender_title, cta_link',
    'Competitive edge for DataEdge',
    'Would gaining an edge over competitors with AI-powered data processing help DataEdge in the financial services market?

Our real-time analytics platform processes transactions 200x faster than industry averages, enabling insights your competitors miss entirely.

Rachel Kim from DataGenius.

Interested in learning more?',
    '📹 Video: Competitive advantage',
    'Would gaining an edge over competitors with AI-powered data processing help DataEdge in the financial services market?

I recorded a short video showing how our real-time analytics platform provides this competitive advantage.

Rachel Kim from DataGenius.

Interested in watching?',
    'Rachel Kim',
    'Robert Chen'
),
(
    'default', 
    'Test 17: Background-Informed Question', 
    'Asks thoughtful question based on their background',
    '- Keep it under 40 words total.
    - First line: ''{first_name}, with your background in ''{employment_history}'', how is {companyDetail} currently handling {challenge1}?'' - be direct.
    - [BLANK LINE]
    - Second line: Why you''re asking based on industry trends and how {campaignOffer} relates - be insightful, not presumptuous.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would you mind sharing your approach?''
    - AVOID PHRASES: ''I noticed'', ''I saw'', ''I found'', ''Looking at your profile'', etc.
    - USE VARIABLES: first_name, employment_history, companyDetail, challenge1, campaignOffer, sender_name, sender_company, sender_title, cta_link', 
    'Your approach to {challenge1}, {first_name}?',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '📹 Video: Question about {challenge1}',
    '- Keep it under 40 words total.
    - First line: ''{first_name}, with your background in ''{employment_history}'', I created a video asking how {companyDetail} is handling {challenge1}.'' - be direct.
    - [BLANK LINE]
    - Second line: Why you''re asking this specific question based on industry trends and how {campaignOffer} relates - be insightful.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would you be willing to watch and share your thoughts?''
    - AVOID PHRASES: ''I noticed'', ''I saw'', ''I found'', ''Looking at your profile'', etc.
    - USE VARIABLES: first_name, employment_history, companyDetail, challenge1, campaignOffer, sender_name, sender_company, sender_title, cta_link',
    'Your approach to remote onboarding, Jessica?',
    'Jessica, with your background in HR operations, how is Acme Corp currently handling remote employee onboarding?

83% of companies with similar operational structures are redesigning these processes to address the 34% higher churn rate among remote employees in their first 90 days.

Daniel Park from OnboardingAI.

Would you mind sharing your approach?',
    '📹 Video: Question about remote onboarding',
    'Jessica, with your background in HR operations, I created a video asking how Acme Corp is handling remote employee onboarding.

83% of companies with similar operational structures are redesigning these processes to address the 34% higher churn rate among remote employees in their first 90 days.

Daniel Park from OnboardingAI.

Would you be willing to watch and share your thoughts?',
    'Daniel Park',
    'Jessica Miller'
),
(
    'default', 
    'Test 18: Background-Matched ROI', 
    'Focuses on ROI with background-specific social proof',
    '- Keep it under 50 words total.
    - First line: State how you helped a {title} with a similar background in ''{employment_history}'' achieve [specific ROI] by solving {challenge1} - be specific.
    - [BLANK LINE]
    - Second line: ONE sentence from {campaignSocialProof} - use a compelling quote or statistic.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Interested in similar results?''
    - AVOID PHRASES: ''I noticed'', ''I saw'', ''I found'', ''Looking at your profile'', etc.
    - USE VARIABLES: title, challenge1, employment_history, campaignSocialProof, sender_name, sender_company, sender_title, cta_link', 
    '[Specific ROI] for {challenge1}',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '📹 Video: [Specific ROI] case study',
    '- Keep it under 50 words total.
    - First line: ''I recorded a video case study showing how we helped a {title} with a similar background in ''{employment_history}'' achieve [specific ROI] by solving {challenge1}.''
    - [BLANK LINE]
    - Second line: ONE sentence about how this relates to your specific situation with a quote from {campaignSocialProof} - be compelling.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Interested in watching?''
    - AVOID PHRASES: ''I noticed'', ''I saw'', ''I found'', ''Looking at your profile'', etc.
    - USE VARIABLES: title, challenge1, employment_history, campaignSocialProof, sender_name, sender_company, sender_title, cta_link',
    '230% ROI for customer support automation',
    'We helped a Customer Success Director with a similar background in technical support leadership achieve 230% ROI by solving their support ticket automation challenges.

''Their AI system reduced our resolution time by 68% while handling 3x the ticket volume'' - Maria Chen, Director of CS.

Andrew Lee from SupportAI.

Interested in similar results?',
    '📹 Video: 230% ROI case study',
    'I recorded a video case study showing how we helped a Customer Success Director with a similar background in technical support leadership achieve 230% ROI by solving their support ticket automation challenges.

The case shares how we addressed similar ticket backlog and resolution time challenges that those with your background often face.

Andrew Lee from SupportAI.

Interested in watching?',
    'Andrew Lee',
    'James Wilson'
),
(
    'default', 
    'Test 19: Pain-to-Solution Direct', 
    'Direct focus on pain point to solution',
    '- Keep it under 40 words total.
    - First line: State how ''{challenge1} creates [specific negative outcome] for many {title}s at companies like {companyDetail}.'' - be insightful.
    - [BLANK LINE]
    - Second line: How {campaign_offer} specifically solves this and provides {campaignBenefits} - be compelling.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Want to learn more?''
    - AVOID PHRASES: ''I noticed'', ''I saw'', ''I found'', ''Looking at your profile'', etc.
    - USE VARIABLES: challenge1, title, campaign_offer, campaignBenefits, companyDetail, sender_name, sender_company, sender_title, cta_link', 
    'Solving {challenge1} for {companyDetail}',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '📹 Video: {challenge1} solution',
    '- Keep it under 40 words total.
    - First line: State how ''{challenge1} creates [specific negative outcome] for many {title}s at companies like {companyDetail}.'' - be insightful.
    - [BLANK LINE]
    - Second line: ''I recorded a quick video showing how our {campaign_offer} specifically solves this and delivers {campaignBenefits}.''
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Want to watch it?''
    - AVOID PHRASES: ''I noticed'', ''I saw'', ''I found'', ''Looking at your profile'', etc.
    - USE VARIABLES: challenge1, title, campaign_offer, campaignBenefits, companyDetail, sender_name, sender_company, sender_title, cta_link',
    'Solving inventory forecasting for RetailPlus',
    'Inaccurate inventory forecasting creates 23% higher carrying costs and frequent stockouts for many Retail Operations Directors.

Our predictive AI platform reduces forecasting errors by 78% while cutting carrying costs by 31%.

Michelle Thompson from InventoryAI.

Want to learn more?',
    '📹 Video: Inventory forecasting solution',
    'Inaccurate inventory forecasting creates 23% higher carrying costs and frequent stockouts for many Retail Operations Directors.

I recorded a quick video showing how our predictive AI platform specifically solves this.

Michelle Thompson from InventoryAI.

Want to watch it?',
    'Michelle Thompson',
    'Brian Clark'
),
(
    'default', 
    'Test 20: Headline-Based Peer Insight', 
    'Shares how peers with similar headline are handling challenges',
    '- Keep it under 50 words total.
    - First line: State how many {title}s with the headline ''{headline}'' are tackling {challenge1} by [approach] - be insightful.
    - [BLANK LINE]
    - Second line: How {campaign_offer} enhances this approach, as validated by {campaignSocialProof} - be specific.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Curious how you''re handling this at {companyDetail}?''
    - AVOID PHRASES: ''I noticed'', ''I saw'', ''I found'', ''Looking at your profile'', etc.
    - USE VARIABLES: title, headline, challenge1, campaign_offer, campaignSocialProof, sender_name, sender_company, sender_title, cta_link, companyDetail', 
    'How {headline}s are solving {challenge1}',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '📹 Video: How peers tackle {challenge1}',
    '- Keep it under 50 words total.
    - First line: ''I recorded a video about how leading {title}s with the headline ''{headline}'' are tackling {challenge1} by [approach].''
    - [BLANK LINE]
    - Second line: ONE sentence about how your {campaign_offer} enhances this approach, with evidence from {campaignSocialProof} - be specific.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Curious to get your thoughts after watching?''
    - AVOID PHRASES: ''I noticed'', ''I saw'', ''I found'', ''Looking at your profile'', etc.
    - USE VARIABLES: title, headline, challenge1, campaign_offer, campaignSocialProof, sender_name, sender_company, sender_title, cta_link, companyDetail',
    'How Marketing Leaders are solving attribution challenges',
    'Forward-thinking CMOs who describe themselves as Marketing Leaders are tackling attribution challenges by implementing cross-channel tracking instead of relying on platform-specific metrics.

Our unified attribution platform enhances this approach by connecting offline and online touchpoints with 94% accuracy using AI pattern recognition.

Amanda Chen from AttributionAI.

Curious how you''re handling this at MarketEdge?',
    '📹 Video: How peers tackle attribution challenges',
    'I recorded a video about how leading CMOs who describe themselves as Marketing Leaders are tackling attribution challenges by implementing cross-channel tracking instead of platform-specific metrics.

Our unified attribution platform enhances this by connecting offline and online touchpoints with 94% accuracy across diverse marketing channels.

Amanda Chen from AttributionAI.

Curious to get your thoughts after watching?',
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
    'Test 21: Direct Challenge Follow-up', 
    'Brief follow-up with different challenge focus',
    '- Keep it under 40 words total.
    - First line: ''{first_name}, I''m following up on my previous email about {challenge1}.''
    - [BLANK LINE]
    - Second line: Ask a direct question about {challenge2} and how {campaignOffer} could help - make it different from the first email.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would this be more relevant to your current priorities?''
    - USE VARIABLES: first_name, challenge1, challenge2, campaignOffer, sender_name, sender_company, sender_title, cta_link', 
    'Re: {challenge2} question',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    '📹 Re: Quick video about {challenge2}',
    '- Keep it under 40 words total.
    - First line: ''{first_name}, I''m following up on my previous email about {challenge1}.''
    - [BLANK LINE]
    - Second line: ''I recorded a new 1-minute video specifically about how our {campaignOffer} addresses {challenge2}.''
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would you prefer to watch this instead?''
    - USE VARIABLES: first_name, challenge1, challenge2, campaignOffer, sender_name, sender_company, sender_title, cta_link',
    'Re: Customer retention question',
    'Raja, I''m following up on my previous email about lead generation.

Are you also dealing with customer retention challenges in your current go-to-market strategy?

John Smith from GrowthBoost.

Would this be more relevant to your current priorities?',
    '📹 Re: Quick video about customer retention',
    'Raja, I''m following up on my previous email about lead generation.

I recorded a new 1-minute video specifically about customer retention strategies.

John Smith from GrowthBoost.

Would you prefer to watch this instead?',
    'John Smith',
    'Raja Pradhan'
),
(
    'default', 
    'Test 22: New Insight Follow-up', 
    'Offers fresh industry insight as follow-up',
    '- Keep it under 40 words total.
    - First line: ''Just checking in about my last email regarding {challenge1}, {first_name}. I found an interesting insight about {challenge2} related to our {campaignOffer}.''
    - [BLANK LINE]
    - Second line: Share ONE specific statistic or trend related to {challenge2} - be specific and compelling.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would this be more relevant to discuss?''
    - USE VARIABLES: first_name, challenge1, challenge2, campaignOffer, sender_name, sender_company, sender_title, cta_link', 
    'New insight: {challenge2}',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    '📹 Video: New insight on {challenge2}',
    '- Keep it under 40 words total.
    - First line: ''Following up about {challenge1}, {first_name}. I created a quick video with a new insight about how our {campaignOffer} addresses {challenge2}.''
    - [BLANK LINE]
    - Second line: ONE sentence describing what they''ll learn from the video - be specific and compelling.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would you like to watch it?''
    - USE VARIABLES: first_name, challenge1, challenge2, campaignOffer, sender_name, sender_company, sender_title, cta_link',
    'New insight: Sales pipeline optimization',
    'Just checking in about my last email regarding sales automation, Michael. I found an interesting insight about sales pipeline optimization related to our AI-powered personalization platform.

Companies that implement pipeline health scoring see 28% shorter sales cycles and 35% higher win rates than those using traditional stage-based forecasting.

Sarah Johnson from SalesAI.

Would this be more relevant to discuss?',
    '📹 Video: New insight on sales pipeline optimization',
    'Following up about sales automation, Michael. I created a quick video with a new insight about how our AI-powered personalization platform addresses sales pipeline optimization.

The video shows how our clients use pipeline health scoring to achieve 28% shorter sales cycles and 35% higher win rates.

Sarah Johnson from SalesAI.

Would you like to watch it?',
    'Sarah Johnson',
    'Michael Wong'
),
(
    'default', 
    'Test 23: Benefit-Focused Follow-up', 
    'Highlights different benefit in follow-up',
    '- Keep it under 40 words total.
    - First line: ''I wanted to follow up on my email about {challenge1}, {first_name}. Our {campaignOffer} also addresses {challenge2} with {campaignBenefits}.''
    - [BLANK LINE]
    - Second line: ONE specific result clients have seen related to {challenge2} - use numbers.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would this be of more interest to you?''
    - USE VARIABLES: first_name, challenge1, challenge2, campaignOffer, campaignBenefits, sender_name, sender_company, sender_title, cta_link', 
    'Also helps with {challenge2}',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    '📹 Video: How we solve {challenge2}',
    '- Keep it under 40 words total.
    - First line: ''Just checking in about {challenge1}, {first_name}. I recorded a video showing how our {campaignOffer} also addresses {challenge2} with {campaignBenefits}.''
    - [BLANK LINE]
    - Second line: ONE specific result clients have seen related to {challenge2} - use numbers.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would you like to watch it?''
    - USE VARIABLES: first_name, challenge1, challenge2, campaignOffer, campaignBenefits, sender_name, sender_company, sender_title, cta_link',
    'Also helps with cash flow forecasting',
    'I wanted to follow up on my email about revenue forecasting, Diane. Our predictive analytics dashboard also addresses cash flow forecasting with real-time financial modeling.

Our clients have reduced working capital requirements by 22% while maintaining the same operational capacity.

James Wilson from FinanceAI.

Would this be of more interest to you?',
    '📹 Video: How we solve cash flow forecasting',
    'Just checking in about revenue forecasting, Diane. I recorded a video showing how our predictive analytics dashboard also addresses cash flow forecasting with real-time financial modeling.

Our clients have reduced working capital requirements by 22% while maintaining the same operational capacity.

James Wilson from FinanceAI.

Would you like to watch it?',
    'James Wilson',
    'Diane Roberts'
),
(
    'default', 
    'Test 24: Different Persona Follow-up', 
    'Targets a different job role in follow-up',
    '- Keep it under 40 words total.
    - First line: ''I''m circling back regarding my email about how {title}s benefit from our {campaignOffer}. Many {challenge2} professionals also see significant results.''
    - [BLANK LINE]
    - Second line: Share ONE specific result for this different persona - be specific.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Is this closer to your current focus, {first_name}?''
    - USE VARIABLES: first_name, title, challenge1, challenge2, campaignOffer, sender_name, sender_company, sender_title, cta_link', 
    '{challenge2} results',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    '📹 Video: {challenge2} results',
    '- Keep it under 40 words total.
    - First line: ''Following up about how {title}s benefit from our {campaignOffer}, {first_name}. I created a quick video about how {challenge2} professionals also see significant results.''
    - [BLANK LINE]
    - Second line: Share ONE specific result for this different persona - be specific.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would you like to watch it?''
    - USE VARIABLES: first_name, title, challenge1, challenge2, campaignOffer, sender_name, sender_company, sender_title, cta_link',
    'Data security implementation results',
    'I''m circling back regarding my email about how CISOs benefit from our compliance automation platform. Many data security implementation professionals also see significant results.

Security teams reduced implementation time by 64% while achieving higher compliance scores across all regulatory frameworks.

Jennifer Lee from ComplianceAI.

Is this closer to your current focus, David?',
    '📹 Video: Data security implementation results',
    'Following up about how CISOs benefit from our compliance automation platform, David. I created a quick video about how data security implementation professionals also see significant results.

Security teams reduced implementation time by 64% while achieving higher compliance scores across all regulatory frameworks.

Jennifer Lee from ComplianceAI.

Would you like to watch it?',
    'Jennifer Lee',
    'David Chen'
),
(
    'default', 
    'Test 25: Case Study Follow-up', 
    'Shares relevant case study in follow-up',
    '- Keep it under 40 words total.
    - First line: ''Just checking in about my email regarding our {campaignOffer}, {first_name}. I thought you might be interested in how we helped a company in your industry with {challenge2}.''
    - [BLANK LINE]
    - Second line: ONE specific, impressive result from {campaignSocialProof} - use numbers.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would you like to see the full case study?''
    - USE VARIABLES: first_name, campaignOffer, challenge2, campaignSocialProof, sender_name, sender_company, sender_title, cta_link', 
    'Case study: {challenge2} success',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    '📹 Video case study: {challenge2}',
    '- Keep it under 40 words total.
    - First line: ''Following up on my email about our {campaignOffer}, {first_name}. I created a video case study showing how we helped a company in your industry with {challenge2}.''
    - [BLANK LINE]
    - Second line: ONE specific, impressive result from {campaignSocialProof} - use numbers.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would you like to watch it?''
    - USE VARIABLES: first_name, campaignOffer, challenge2, campaignSocialProof, sender_name, sender_company, sender_title, cta_link',
    'Case study: LTV optimization success',
    'Just checking in about my email regarding our AI targeting platform, Samantha. I thought you might be interested in how we helped a company in your industry with customer lifetime value optimization.

They increased average customer LTV by 47% within 6 months through targeted engagement strategies, as highlighted in our case studies.

Alex Rodriguez from ConversionAI.

Would you like to see the full case study?',
    '📹 Video case study: LTV optimization',
    'Following up on my email about our AI targeting platform, Samantha. I created a video case study showing how we helped a company in your industry with customer lifetime value optimization.

They increased average customer LTV by 47% within 6 months through targeted engagement strategies, as highlighted in our case studies.

Alex Rodriguez from ConversionAI.

Would you like to watch it?',
    'Alex Rodriguez',
    'Samantha Park'
),
(
    'default', 
    'Test 26: Ultra-Brief Reminder', 
    'Extremely short follow-up with new angle',
    '- Keep the entire email under 30 words.
    - First line: ''Just checking in, {first_name} - still interested in solving {challenge1} with our {campaignOffer}?''
    - [BLANK LINE]
    - Second line: ''We also help with {challenge2} - [specific result with numbers].''
    - [BLANK LINE]
    - End with: ''{sender_name} from {sender_company}.''
    - USE VARIABLES: first_name, challenge1, challenge2, campaignOffer, sender_name, sender_company, sender_title, cta_link', 
    'Re: Quick solution',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    '📹 Quick video: {challenge2}',
    '- Keep the entire email under 30 words.
    - First line: ''Following up, {first_name} - still interested in my video about {challenge1} and our {campaignOffer}?''
    - [BLANK LINE]
    - Second line: ''I made a new one about {challenge2} - [specific result with numbers].''
    - [BLANK LINE]
    - End with: ''{sender_name} from {sender_company}. Want to watch it?''
    - USE VARIABLES: first_name, challenge1, challenge2, campaignOffer, sender_name, sender_company, sender_title, cta_link',
    'Re: Quick solution',
    'Just checking in, Tom - still interested in solving churn reduction with our retention platform?

We also help with customer experience optimization - 41% higher satisfaction scores in 60 days.

Kate Miller from RetentionPro.',
    '📹 Quick video: Customer experience',
    'Following up, Tom - still interested in my video about churn reduction and our retention platform?

I made a new one about customer experience optimization - 41% higher satisfaction scores in 60 days.

Kate Miller from RetentionPro. Want to watch it?',
    'Kate Miller',
    'Tom Jackson'
),
(
    'default', 
    'Test 27: Timely Event Follow-up', 
    'References upcoming event/deadline as follow-up',
    '- Keep it under 40 words total.
    - First line: ''I''m circling back regarding my previous email, {first_name}. With [relevant industry event/deadline] approaching, I wanted to follow up about how our {campaignOffer} addresses both {challenge1} and {challenge2}.''
    - [BLANK LINE]
    - Second line: ONE specific way your solution helps with the upcoming event/deadline - be specific.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would it be helpful to connect before [event/deadline]?''
    - USE VARIABLES: first_name, challenge1, challenge2, campaignOffer, sender_name, sender_company, sender_title, cta_link', 
    '[Upcoming event] preparation',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    '📹 Video: [Event] preparation',
    '- Keep it under 40 words total.
    - First line: ''Just checking in about my previous message, {first_name}. With [relevant industry event/deadline] approaching, I created a video showing how our {campaignOffer} addresses both {challenge1} and {challenge2} in time for this deadline.''
    - [BLANK LINE]
    - Second line: ONE specific way your solution helps with the upcoming event/deadline - be specific.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would you like to watch it before [event/deadline]?''
    - USE VARIABLES: first_name, challenge1, challenge2, campaignOffer, sender_name, sender_company, sender_title, cta_link',
    'GDPR compliance deadline preparation',
    'I''m circling back regarding my previous email, Chris. With the updated GDPR compliance deadline approaching, I wanted to follow up about how our security platform addresses both data security and compliance reporting.

Our platform can implement the new requirements within 2 weeks, compared to the typical 2-3 month timeframe.

Melissa Chen from SecureHealth.

Would it be helpful to connect before the May deadline?',
    '📹 Video: GDPR preparation',
    'Just checking in about my previous message, Chris. With the updated GDPR compliance deadline approaching, I created a video showing how our security platform addresses both data security and compliance reporting in time for this deadline.

Our platform can implement the new requirements within 2 weeks, compared to the typical 2-3 month timeframe.

Melissa Chen from SecureHealth.

Would you like to watch it before the May deadline?',
    'Melissa Chen',
    'Chris Taylor'
),
(
    'default', 
    'Test 28: New Feature Follow-up', 
    'Introduces new feature that addresses different challenge',
    '- Keep it under 40 words total.
    - First line: ''Following up on my previous email, {first_name}. We just released a new feature in our {campaignOffer} that addresses {challenge2}, in addition to the {challenge1} solution I mentioned previously.''
    - [BLANK LINE]
    - Second line: ONE specific benefit of this new feature - be compelling.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would you like to learn more about it?''
    - USE VARIABLES: first_name, challenge1, challenge2, campaignOffer, sender_name, sender_company, sender_title, cta_link', 
    'New: {challenge2} solution',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    '📹 Video: New {challenge2} feature',
    '- Keep it under 40 words total.
    - First line: ''Just checking in about my previous email, {first_name}. We just released a new feature in our {campaignOffer} that addresses {challenge2}, in addition to the {challenge1} solution I mentioned before.''
    - [BLANK LINE]
    - Second line: ''I recorded a quick demo showing how it works and the results our beta users are seeing.''
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would you like to watch it?''
    - USE VARIABLES: first_name, challenge1, challenge2, campaignOffer, sender_name, sender_company, sender_title, cta_link',
    'New: Revenue attribution solution',
    'Following up on my previous email, Natalie. We just released a new feature in our sales pipeline platform that addresses revenue attribution challenges, in addition to the pipeline visibility solution I mentioned previously.

This feature connects marketing activities to closed revenue with 97% accuracy, ending the typical sales vs. marketing attribution debates.

Ryan Kim from SalesPipeline.

Would you like to learn more about it?',
    '📹 Video: New revenue attribution feature',
    'Just checking in about my previous email, Natalie. We just released a new feature in our sales pipeline platform that addresses revenue attribution challenges, in addition to the pipeline visibility solution I mentioned before.

I recorded a quick demo showing how it works and the results our beta users are seeing.

Ryan Kim from SalesPipeline.

Would you like to watch it?',
    'Ryan Kim',
    'Natalie Martinez'
),
(
    'default', 
    'Test 29: ROI-Focused Follow-up', 
    'Highlights different ROI angle in follow-up',
    '- Keep it under 40 words total.
    - First line: ''I''m circling back about my previous email, {first_name}. Beyond the {campaignBenefits} I mentioned, many clients also see significant ROI through {challenge2} improvements with our {campaignOffer}.''
    - [BLANK LINE]
    - Second line: ONE specific ROI statistic related to {challenge2} - use numbers.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would this be more aligned with your current objectives?''
    - USE VARIABLES: first_name, campaignBenefits, challenge2, campaignOffer, sender_name, sender_company, sender_title, cta_link', 
    'Additional ROI: {challenge2}',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    '📹 Video: {challenge2} ROI',
    '- Keep it under 40 words total.
    - First line: ''Following up on my previous message, {first_name}. Beyond the {campaignBenefits} I mentioned, I created a video showing the significant ROI our clients see through {challenge2} improvements with our {campaignOffer}.''
    - [BLANK LINE]
    - Second line: ONE specific ROI statistic related to {challenge2} - use numbers.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would you like to watch it?''
    - USE VARIABLES: first_name, campaignBenefits, challenge2, campaignOffer, sender_name, sender_company, sender_title, cta_link',
    'Additional ROI: Operational efficiency',
    'I''m circling back about my previous email, Lisa. Beyond the faster onboarding I mentioned, many clients also see significant ROI through operational efficiency improvements with our onboarding platform.

On average, they reduce ongoing maintenance costs by 32% while decreasing time spent on repetitive implementation tasks by 71%.

Eric Johnson from OnboardIQ.

Would this be more aligned with your current objectives?',
    '📹 Video: Operational efficiency ROI',
    'Following up on my previous message, Lisa. Beyond the faster onboarding I mentioned, I created a video showing the significant ROI our clients see through operational efficiency improvements with our onboarding platform.

On average, they reduce ongoing maintenance costs by 32% while decreasing time spent on repetitive implementation tasks by 71%.

Eric Johnson from OnboardIQ.

Would you like to watch it?',
    'Eric Johnson',
    'Lisa Wagner'
),
(
    'default', 
    'Test 30: Resource Offer Follow-up', 
    'Offers a different valuable resource',
    '- Keep it under 40 words total.
    - First line: ''Just checking in about my previous email, {first_name}. Instead of discussing {challenge1} directly, would a free [specific resource type] about {challenge2} and our {campaignOffer} be more helpful?''
    - [BLANK LINE]
    - Second line: ONE specific insight they''ll gain from the resource - be compelling.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''I can send it right away if you''re interested.''
    - USE VARIABLES: first_name, challenge1, challenge2, campaignOffer, sender_name, sender_company, sender_title, cta_link', 
    'Free resource: {challenge2}',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    '📹 New video resource: {challenge2}',
    '- Keep it under 40 words total.
    - First line: ''Following up on my previous message, {first_name}. Instead of the {challenge1} video, would a new video tutorial about {challenge2} and our {campaignOffer} be more helpful?''
    - [BLANK LINE]
    - Second line: ONE specific insight they''ll gain from watching - be compelling.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''I can send it right away if you''re interested.''
    - USE VARIABLES: first_name, challenge1, challenge2, campaignOffer, sender_name, sender_company, sender_title, cta_link',
    'Free resource: Infrastructure optimization',
    'Just checking in about my previous email, Olivia. Instead of discussing cloud cost optimization directly, would a free infrastructure assessment template about infrastructure optimization and our cloud platform be more helpful?

It includes the exact methodology our clients use to identify 35-40% in hidden cloud resource waste without impacting performance.

Marcus Brown from CloudOptimize.

I can send it right away if you''re interested.',
    '📹 New video resource: Infrastructure optimization',
    'Following up on my previous message, Olivia. Instead of the cloud cost optimization video, would a new video tutorial about infrastructure optimization and our cloud platform be more helpful?

It shows the exact methodology our clients use to identify 35-40% in hidden cloud resource waste without impacting performance.

Marcus Brown from CloudOptimize.

I can send it right away if you''re interested.',
    'Marcus Brown',
    'Olivia Chen'
),
(
    'default', 
    'Test 31: Question-Based Follow-up', 
    'Asks a different thoughtful question',
    '- Keep it under 40 words total.
    - First line: ''I''m following up on my email about {challenge1} with a different question, {first_name}.''
    - [BLANK LINE]
    - Second line: Ask ONE thoughtful question about {challenge2} related to {campaignOffer} - make it specific and insightful.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Your perspective would be valuable.''
    - USE VARIABLES: first_name, challenge1, challenge2, campaignOffer, sender_name, sender_company, sender_title, cta_link', 
    'Question about {challenge2}',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    '📹 Video question: {challenge2}',
    '- Keep it under 40 words total.
    - First line: ''Just checking in since my email about {challenge1}, {first_name}. I created a short video with a different question about our {campaignOffer}.''
    - [BLANK LINE]
    - Second line: Mention that the video asks about {challenge2} and why it might be important to their business.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would you like to watch and share your thoughts?''
    - USE VARIABLES: first_name, challenge1, challenge2, campaignOffer, sender_name, sender_company, sender_title, cta_link',
    'Question about engagement metrics',
    'I''m following up on my email about talent retention with a different question, Jason.

Has your organization found correlations between specific engagement metrics and future retention likelihood that might be addressed by our talent insights platform?

Hannah Kim from TalentInsights.

Your perspective would be valuable.',
    '📹 Video question: Engagement metrics',
    'Just checking in since my email about talent retention, Jason. I created a short video with a different question about our talent insights platform.

The video asks about unexpected correlations between engagement metrics and retention likelihood that might be impacting your talent strategy.

Hannah Kim from TalentInsights.

Would you like to watch and share your thoughts?',
    'Hannah Kim',
    'Jason Lee'
),
(
    'default', 
    'Test 32: Specific Pain Point Follow-up', 
    'Addresses more specific pain point in follow-up',
    '- Keep it under 40 words total.
    - First line: ''I''m following up regarding {challenge1} from my previous email, {first_name}. I realized a more specific pain point might be {challenge2}.''
    - [BLANK LINE]
    - Second line: ONE specific way your {campaignOffer} addresses this more specific pain point - be compelling.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Is this closer to your current challenge?''
    - USE VARIABLES: first_name, challenge1, challenge2, campaignOffer, sender_name, sender_company, sender_title, cta_link', 
    'About {challenge2} specifically',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    '📹 Video: Solving {challenge2}',
    '- Keep it under 40 words total.
    - First line: ''Just checking in about {challenge1} from my previous email, {first_name}. I created a video about a more specific pain point: {challenge2}.''
    - [BLANK LINE]
    - Second line: ONE specific way your {campaignOffer} addresses this more specific pain point - be compelling.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would you like to watch it?''
    - USE VARIABLES: first_name, challenge1, challenge2, campaignOffer, sender_name, sender_company, sender_title, cta_link',
    'About regional compliance specifically',
    'I''m following up regarding regulatory compliance from my previous email, Andre. I realized a more specific pain point might be regional compliance variations.

Our compliance automation platform automatically adapts to 43 different regional frameworks and updates them in real-time as regulations change.

Patricia Wilson from ComplianceAI.

Is this closer to your current challenge?',
    '📹 Video: Solving regional compliance',
    'Just checking in about regulatory compliance from my previous email, Andre. I created a video about a more specific pain point: regional compliance variations.

Our compliance automation platform automatically adapts to 43 different regional frameworks and updates them in real-time as regulations change.

Patricia Wilson from ComplianceAI.

Would you like to watch it?',
    'Patricia Wilson',
    'Andre Johnson'
),
(
    'default', 
    'Test 33: Value Expansion Follow-up', 
    'Expands on value proposition with new goal',
    '- Keep it under 40 words total.
    - First line: ''I''m circling back about my previous message, {first_name}. In addition to {buyerGoals}, which I mentioned previously, our {campaignOffer} also helps clients achieve {challenge2} improvements.''
    - [BLANK LINE]
    - Second line: ONE specific, impressive result from {campaignSocialProof} related to this additional goal - use numbers.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would this added value be relevant to your goals?''
    - USE VARIABLES: first_name, buyerGoals, challenge2, campaignOffer, campaignSocialProof, sender_name, sender_company, sender_title, cta_link', 
    'Additional value: {challenge2}',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    '📹 Video: Additional {challenge2} value',
    '- Keep it under 40 words total.
    - First line: ''Following up on my last email, {first_name}. In addition to {buyerGoals}, I created a video showing how our {campaignOffer} also helps clients achieve {challenge2} improvements.''
    - [BLANK LINE]
    - Second line: ONE specific, impressive result from {campaignSocialProof} related to this additional goal - use numbers.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would you like to watch it?''
    - USE VARIABLES: first_name, buyerGoals, challenge2, campaignOffer, campaignSocialProof, sender_name, sender_company, sender_title, cta_link',
    'Additional value: Content personalization',
    'I''m circling back about my previous message, Emma. In addition to conversion optimization, which I mentioned previously, our attribution platform also helps clients achieve content personalization improvements.

One client saw a 57% increase in engagement metrics when implementing our dynamic content personalization algorithms, as noted in our case studies.

David Garcia from AttributionAI.

Would this added value be relevant to your goals?',
    '📹 Video: Additional content personalization value',
    'Following up on my last email, Emma. In addition to conversion optimization, I created a video showing how our attribution platform also helps clients achieve content personalization improvements.

One client saw a 57% increase in engagement metrics when implementing our dynamic content personalization algorithms, as noted in our case studies.

David Garcia from AttributionAI.

Would you like to watch it?',
    'David Garcia',
    'Emma Johnson'
),
(
    'default', 
    'Test 34: Testimonial-Based Follow-up', 
    'Shares different client testimonial as follow-up',
    '- Keep it under 40 words total.
    - First line: ''Just checking in since my email about {challenge1}, {first_name}. I thought you might be interested in what another {title} said about our {campaignOffer} for {challenge2}.''
    - [BLANK LINE]
    - Second line: ONE brief, powerful quote from {campaignSocialProof} about {challenge2} - make it compelling.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would this be more relevant to your situation?''
    - USE VARIABLES: first_name, challenge1, challenge2, title, campaignOffer, campaignSocialProof, sender_name, sender_company, sender_title, cta_link', 
    'What another {title} said about {challenge2}',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    '📹 Video testimonial: {challenge2}',
    '- Keep it under 40 words total.
    - First line: ''Following up on my email about {challenge1}, {first_name}. I wanted to share a video testimonial from another {title} about our {campaignOffer} for {challenge2}.''
    - [BLANK LINE]
    - Second line: ONE brief description of what the {campaignSocialProof} testimonial covers - make it compelling.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would you like to watch it?''
    - USE VARIABLES: first_name, challenge1, challenge2, title, campaignOffer, campaignSocialProof, sender_name, sender_company, sender_title, cta_link',
    'What another CTO said about deployment speed',
    'Just checking in since my email about technical debt, Miguel. I thought you might be interested in what another CTO said about our DevOps platform for deployment speed.

"We went from 2-week deployment cycles to multiple daily deployments while decreasing our error rate by 87%" - Jamie Chen, CTO at TechFlow

Sophia Zhang from DevOpsAI.

Would this be more relevant to your situation?',
    '📹 Video testimonial: Deployment speed',
    'Following up on my email about technical debt, Miguel. I wanted to share a video testimonial from another CTO about our DevOps platform for deployment speed.

The CTO of TechFlow explains how they went from 2-week cycles to multiple daily deployments while decreasing errors by 87%.

Sophia Zhang from DevOpsAI.

Would you like to watch it?',
    'Sophia Zhang',
    'Miguel Rodriguez'
),
(
    'default', 
    'Test 35: Alternative Approach Follow-up', 
    'Suggests different approach to the same challenge',
    '- Keep it under 40 words total.
    - First line: ''I''m following up about {challenge1}, {first_name}. I realized there might be a different approach using our {campaignOffer} that aligns better with your industry.''
    - [BLANK LINE]
    - Second line: Brief description of the alternative approach with {campaignBenefits} - make it specific and compelling.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would this approach be more interesting to explore?''
    - USE VARIABLES: first_name, challenge1, campaignOffer, campaignBenefits, sender_name, sender_company, sender_title, cta_link', 
    'Alternative approach for your company',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    '📹 Video: Alternative approach',
    '- Keep it under 40 words total.
    - First line: ''Just checking in about {challenge1}, {first_name}. I created a video about a different approach using our {campaignOffer} that might align better with your industry.''
    - [BLANK LINE]
    - Second line: Brief description of the alternative approach with {campaignBenefits} - make it specific and compelling.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would you like to watch it?''
    - USE VARIABLES: first_name, challenge1, campaignOffer, campaignBenefits, sender_name, sender_company, sender_title, cta_link',
    'Alternative approach for your company',
    'I''m following up about customer acquisition challenges, Sarah. I realized there might be a different approach using our targeting platform that aligns better with your industry.

Rather than traditional funnel optimization, our micro-segment targeting provides 42% lower CAC within 45 days for B2B SaaS companies.

Tyler Williams from GrowthMatrix.

Would this approach be more interesting to explore?',
    '📹 Video: Alternative approach',
    'Just checking in about customer acquisition challenges, Sarah. I created a video about a different approach using our targeting platform that might align better with your industry.

Rather than traditional funnel optimization, our micro-segment targeting provides 42% lower CAC within 45 days for B2B SaaS companies.

Tyler Williams from GrowthMatrix.

Would you like to watch it?',
    'Tyler Williams',
    'Sarah Johnson'
),
(
    'default', 
    'Test 36: Urgent Opportunity Follow-up', 
    'Creates urgency with limited opportunity',
    '- Keep it under 40 words total.
    - First line: ''I''m following up about my previous email, {first_name}. We''re launching a limited opportunity with our {campaignOffer} that addresses both {challenge1} and {challenge2} simultaneously.''
    - [BLANK LINE]
    - Second line: Brief description of the limited opportunity and its {campaignBenefits} - be specific.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would you like details before [specific deadline]?''
    - USE VARIABLES: first_name, challenge1, challenge2, campaignOffer, campaignBenefits, sender_name, sender_company, sender_title, cta_link', 
    'Limited opportunity: Solve both challenges',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    '📹 Video: Limited opportunity',
    '- Keep it under 40 words total.
    - First line: ''Just checking in about my previous message, {first_name}. I recorded a quick video about a limited opportunity with our {campaignOffer} that addresses both {challenge1} and {challenge2} simultaneously.''
    - [BLANK LINE]
    - Second line: Brief description of the limited opportunity and its {campaignBenefits} - be specific.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would you like to watch it before [specific deadline]?''
    - USE VARIABLES: first_name, challenge1, challenge2, campaignOffer, campaignBenefits, sender_name, sender_company, sender_title, cta_link',
    'Limited opportunity: Solve both challenges',
    'I''m following up about my previous email, Robert. We''re launching a limited opportunity with our analytics platform that addresses both data processing and predictive analytics simultaneously.

Our Q2 Pilot Program gives you full platform access plus custom model development for 50% of standard implementation costs (only 5 spots available).

Rachel Kim from DataGenius.

Would you like details before April 15th?',
    '📹 Video: Limited opportunity',
    'Just checking in about my previous message, Robert. I recorded a quick video about a limited opportunity with our analytics platform that addresses both data processing and predictive analytics simultaneously.

Our Q2 Pilot Program gives you full platform access plus custom model development for 50% of standard implementation costs (only 5 spots).

Rachel Kim from DataGenius.

Would you like to watch it before April 15th?',
    'Rachel Kim',
    'Robert Chen'
),
(
    'default', 
    'Test 37: Peer Insight Follow-up', 
    'Shares what peers are doing differently',
    '- Keep it under 40 words total.
    - First line: ''Following up on my email about {challenge1}, {first_name}. I thought you might be interested in how other {title}s are using our {campaignOffer} to approach {challenge2}.''
    - [BLANK LINE]
    - Second line: ONE specific, interesting approach from {campaignSocialProof} - be insightful.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Is this something you''re exploring as well?''
    - USE VARIABLES: first_name, challenge1, challenge2, title, campaignOffer, campaignSocialProof, sender_name, sender_company, sender_title, cta_link', 
    'How other {title}s approach {challenge2}',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    '📹 Video: Peer approaches to {challenge2}',
    '- Keep it under 40 words total.
    - First line: ''Just checking in about {challenge1}, {first_name}. I created a video showing how other {title}s are using our {campaignOffer} to approach {challenge2}.''
    - [BLANK LINE]
    - Second line: ONE specific, interesting approach from {campaignSocialProof} - be insightful.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would you like to watch it?''
    - USE VARIABLES: first_name, challenge1, challenge2, title, campaignOffer, campaignSocialProof, sender_name, sender_company, sender_title, cta_link',
    'How other HR Directors approach recruitment automation',
    'Following up on my email about remote onboarding, Jessica. I thought you might be interested in how other HR Directors are using our onboarding platform to approach recruitment automation.

Many are adopting skill-based assessments over resume screenings, reducing time-to-hire by 61% while increasing quality-of-hire metrics by 34%.

Daniel Park from OnboardingAI.

Is this something you''re exploring as well?',
    '📹 Video: Peer approaches to recruitment automation',
    'Just checking in about remote onboarding, Jessica. I created a video showing how other HR Directors are using our onboarding platform to approach recruitment automation.

Many are adopting skill-based assessments over resume screenings, reducing time-to-hire by 61% while increasing quality-of-hire metrics by 34%.

Daniel Park from OnboardingAI.

Would you like to watch it?',
    'Daniel Park',
    'Jessica Miller'
),
(
    'default', 
    'Test 38: Surprising Stat Follow-up', 
    'Shares surprising statistic as follow-up hook',
    '- Keep it under 40 words total.
    - First line: ''I''m following up about {challenge1}, {first_name}, with a surprising statistic about how our {campaignOffer} addresses {challenge2}: [surprising statistic].''
    - [BLANK LINE]
    - Second line: Brief explanation of why this matters to their business and relates to {campaignBenefits} - be insightful.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Thought this might be relevant to your strategy.''
    - USE VARIABLES: first_name, challenge1, challenge2, campaignOffer, campaignBenefits, sender_name, sender_company, sender_title, cta_link', 
    'Surprising stat about {challenge2}',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    '📹 Video: Surprising {challenge2} data',
    '- Keep it under 40 words total.
    - First line: ''Just checking in since my email about {challenge1}, {first_name}. I created a video about a surprising statistic on how our {campaignOffer} addresses {challenge2}: [surprising statistic].''
    - [BLANK LINE]
    - Second line: Brief explanation of why this matters to their business and relates to {campaignBenefits} - be insightful.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would you like to watch the full analysis?''
    - USE VARIABLES: first_name, challenge1, challenge2, campaignOffer, campaignBenefits, sender_name, sender_company, sender_title, cta_link',
    'Surprising stat about first response time',
    'I''m following up about support ticket automation, James, with a surprising statistic about how our AI support system addresses response time: Companies that reduce first response time by just 30 minutes see a 70% increase in customer satisfaction.

This directly impacts retention rates and expansion revenue for SaaS businesses in your segment, supporting our automated support benefits.

Andrew Lee from SupportAI.

Thought this might be relevant to your strategy.',
    '📹 Video: Surprising first response time data',
    'Just checking in since my email about support ticket automation, James. I created a video about a surprising statistic on how our AI support system addresses response time: Companies that reduce first response time by just 30 minutes see a 70% increase in customer satisfaction.

This directly impacts retention rates and expansion revenue for SaaS businesses in your segment, supporting our automated support benefits.

Andrew Lee from SupportAI.

Would you like to watch the full analysis?',
    'Andrew Lee',
    'James Wilson'
),
(
    'default', 
    'Test 39: Competitive Analysis Follow-up', 
    'Offers competitive analysis as follow-up',
    '- Keep it under 40 words total.
    - First line: ''I''m circling back since I didn''t hear from you about {challenge1}, {first_name}. I thought a competitive analysis on how our {campaignOffer} addresses {challenge2} in your industry might be more valuable.''
    - [BLANK LINE]
    - Second line: ONE specific insight from the analysis that relates to {campaignBenefits} - make it compelling.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would you like to see the full analysis?''
    - USE VARIABLES: first_name, challenge1, challenge2, campaignOffer, campaignBenefits, sender_name, sender_company, sender_title, cta_link', 
    'Industry analysis: {challenge2} trends',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    '📹 Video analysis: {challenge2} trends',
    '- Keep it under 40 words total.
    - First line: ''Just following up since I didn''t hear back about {challenge1}, {first_name}. I created a video with competitive analysis on how our {campaignOffer} addresses {challenge2} in your industry.''
    - [BLANK LINE]
    - Second line: ONE specific insight from the analysis that relates to {campaignBenefits} - make it compelling.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would you like to watch it?''
    - USE VARIABLES: first_name, challenge1, challenge2, campaignOffer, campaignBenefits, sender_name, sender_company, sender_title, cta_link',
    'Industry analysis: SKU optimization trends',
    'I''m circling back since I didn''t hear from you about inventory forecasting, Brian. I thought a competitive analysis on how our inventory platform addresses SKU optimization in your industry might be more valuable.

Leading retailers are reducing their overall SKU count by 30% while increasing revenue by implementing AI-driven product mix optimization, aligning with our efficiency benefits.

Michelle Thompson from InventoryAI.

Would you like to see the full analysis?',
    '📹 Video analysis: SKU optimization trends',
    'Just following up since I didn''t hear back about inventory forecasting, Brian. I created a video with competitive analysis on how our inventory platform addresses SKU optimization in your industry.

Leading retailers are reducing their overall SKU count by 30% while increasing revenue by implementing AI-driven product mix optimization, aligning with our efficiency benefits.

Michelle Thompson from InventoryAI.

Would you like to watch it?',
    'Michelle Thompson',
    'Brian Clark'
),
(
    'default', 
    'Test 40: Direct Question Follow-up', 
    'Asks direct yes/no question as follow-up',
    '- Keep it under 30 words total.
    - First line: ''Just checking in about my email regarding {challenge1}, {first_name}:''
    - [BLANK LINE]
    - Second line: Ask a direct yes/no question about whether {challenge2} is a priority for them this quarter with our {campaignOffer}.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - USE VARIABLES: first_name, challenge1, challenge2, campaignOffer, sender_name, sender_company, sender_title, cta_link', 
    'Quick question re: {challenge2}',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    '📹 Quick video question',
    '- Keep it under 30 words total.
    - First line: ''Following up on my email about {challenge1}, {first_name}:''
    - [BLANK LINE]
    - Second line: ''I recorded a 30-second video asking whether {challenge2} is a priority for you this quarter and how our {campaignOffer} could help.''
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}. Want to watch it?''
    - USE VARIABLES: first_name, challenge1, challenge2, campaignOffer, sender_name, sender_company, sender_title, cta_link',
    'Quick question re: omnichannel strategy',
    'Just checking in about my email regarding attribution challenges, Mark:

Is implementing a true omnichannel marketing strategy with our attribution platform a priority for MarketEdge this quarter?

Amanda Chen from AttributionAI.',
    '📹 Quick video question',
    'Following up on my email about attribution challenges, Mark:

I recorded a 30-second video asking whether omnichannel marketing strategy is a priority for you this quarter and how our attribution platform could help.

Amanda Chen from AttributionAI. Want to watch it?',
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