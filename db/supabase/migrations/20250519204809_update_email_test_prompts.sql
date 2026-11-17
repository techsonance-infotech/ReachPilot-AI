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
    - Begin with a personal greeting: "Hey {recipient_first_name}! I noticed {recipient_company} might be facing some challenges with {challenge1}."
    - Continue by acknowledging their specific situation: "Many companies in your industry struggle with this exact issue, and I thought I might be able to help."
    - Introduce yourself clearly: "I''m {sender_name} from {sender_company}, and we specialize in solving {challenge1} for businesses like yours."
    - Add credibility with specific results: "We recently helped {campaign_social_proof1} with impressive metrics that really made a difference."
    - Close with a compelling, low-friction offer: "Would you be interested in a quick conversation about {tantalizing_offer1}? It could be valuable for {recipient_company}."
    - WRITING RULES: Use concise language. Create a natural flow between sentences. Maintain a friendly, professional tone. Ensure each part logically connects to the next.', 
    '{recipient_first_name}, a proven solution for {recipient_company}''s {challenge1}',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recipient_first_name}, see how we solved {challenge1} for companies like {recipient_company}',
    '- Keep it under 50 words total.
    - Begin with a personal greeting: "Hey {recipient_first_name}! I noticed {recipient_company} might be facing some challenges with {challenge1}."
    - Continue by acknowledging their specific situation: "Many companies in your industry struggle with this exact issue, and I thought I might be able to help."
    - Introduce yourself clearly: "I''m {sender_name} from {sender_company}, and we specialize in solving {challenge1} for businesses like yours."
    - Reference the video directly: "I''ve made a quick video showing exactly how {solution1} has helped companies similar to {recipient_company}."
    - Close with a compelling offer: "The video demonstrates {campaign_social_proof1} and shows {tantalizing_offer1} - worth a quick look?"
    - WRITING RULES: Use concise language. Create a natural flow between sentences. Maintain a friendly, professional tone. Ensure each part logically connects to the next.',
    'Raja, a proven solution for TechFirm''s lead challenges',
    'Hey Raja! I noticed TechFirm might be facing some challenges with lead generation.

Many companies in your industry struggle with this exact issue, and I thought I might be able to help.

I''m John from GrowthBoost, and we specialize in solving lead generation challenges for businesses like yours.

We recently helped Acme boost qualified leads by 47% while cutting their cost per lead by 28% in just 30 days with impressive results that really made a difference.

Would you be interested in a quick 15-minute conversation about how we could implement similar strategies? It could be valuable for TechFirm: {cta_url}',
    'Raja, see how we solved lead challenges for companies like TechFirm',
    'Hey Raja! I noticed TechFirm might be facing some challenges with lead generation.

Many companies in your industry struggle with this exact issue, and I thought I might be able to help.

I''m John from GrowthBoost, and we specialize in solving lead generation challenges for businesses like yours.

I''ve made a quick video showing exactly how our platform has helped companies similar to TechFirm.

The video demonstrates how we helped Acme boost qualified leads by 47% while cutting cost per lead by 28% in just 30 days - worth a quick 90-second look? {cta_url}',
    'John Smith',
    'Raja Pradhan'
),
(
    'default', 
    'Test 2: Authority-Based Proof', 
    'Establishes authority through their expertise and credible social proof',
    '- Keep it under 50 words total.
    - Begin with a personalized connection: "Hey {recipient_first_name}! I was impressed by your background and role at {recipient_company}."
    - Identify a common challenge: "I''ve noticed many companies in your industry are struggling with {challenge1}, which can impact growth and efficiency."
    - Introduce yourself with credibility: "I''m {sender_name} from {sender_company}. {solution1} is what we do best."
    - Establish authority with specific results: "We''ve successfully helped {campaign_social_proof1}, delivering measurable improvements that made a real difference."
    - Close with a tailored invitation: "I''d love to share how {tantalizing_offer1} could work specifically for {recipient_company}. Would you be open to a brief conversation?"
    - WRITING RULES: Ensure each sentence flows naturally to the next. Maintain a confident but approachable tone. Use specific metrics where possible.', 
    '{recipient_first_name}, addressing {challenge1} at {recipient_company}',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recipient_first_name}, a solution video for {recipient_company}''s {challenge1} challenges',
    '- Keep it under 50 words total.
    - Begin with a personalized connection: "Hey {recipient_first_name}! I was impressed by your background and role at {recipient_company}."
    - Identify a common challenge: "I''ve noticed many companies in your industry are struggling with {challenge1}, which can impact growth and efficiency."
    - Introduce yourself with credibility: "I''m {sender_name} from {sender_company}. {solution1} is what we do best."
    - Reference the video directly: "I''ve created a quick video showing how we''ve helped companies achieve {campaign_social_proof1} with impressive results."
    - Close with a tailored invitation: "The video demonstrates {tantalizing_offer1} specifically relevant to {recipient_company}. Worth a quick look?"
    - WRITING RULES: Ensure each sentence flows naturally to the next. Maintain a confident but approachable tone. Use specific metrics where possible.',
    'Michael, addressing outreach scaling at TechGrowth',
    'Hey Michael! I was impressed by your background and role at TechGrowth.

I''ve noticed many companies in your industry are struggling with keeping emails personal while scaling outreach, which can impact growth and efficiency.

I''m Sarah from SalesAI. Our AI platform lets you personalize thousands of emails in minutes is what we do best.

We''ve successfully helped teams at Salesforce, HubSpot, and Twilio boost response rates by 52% while sending 3x more emails, delivering measurable improvements that made a real difference.

I''d love to share how these strategies could work specifically for TechGrowth. Would you be open to a brief conversation? {cta_url}',
    'Michael, a solution video for TechGrowth''s outreach scaling challenges',
    'Hey Michael! I was impressed by your background and role at TechGrowth.

I''ve noticed many companies in your industry are struggling with keeping emails personal while scaling outreach, which can impact growth and efficiency.

I''m Sarah from SalesAI. Our AI platform lets you personalize thousands of emails in minutes is what we do best.

I''ve created a quick video showing how we''ve helped companies achieve 52% higher response rates while sending 3x more emails with impressive results.

The video demonstrates strategies specifically relevant to TechGrowth. Worth a quick 2-minute look? {cta_url}',
    'Sarah Johnson',
    'Michael Wong'
),
(
    'default', 
    'Test 3: Career-Journey Solution', 
    'Connects their career path to solutions with tangible results',
    '- Keep it under 50 words total.
    - Begin with sincere recognition: "Hey {recipient_first_name}! Your career journey and current role at {recipient_company} are truly impressive."
    - Identify specific challenge: "I imagine that with your background, {challenge1} might be a particularly important focus for you right now."
    - Introduce yourself with a tailored solution: "I''m {sender_name} from {sender_company}, and we''ve developed {solution1} specifically for professionals with your experience."
    - Add credibility with specific results: "We recently helped {campaign_social_proof1}, achieving remarkable outcomes that directly addressed this challenge."
    - Close with a personalized offer: "I''d love to share {tantalizing_offer1} that''s especially valuable for {recipient_company}. Would a brief conversation be helpful?"
    - WRITING RULES: Create a seamless flow between sentences. Use language that acknowledges their expertise. Be specific about results. Make every sentence build on the previous one.', 
    '{recipient_first_name}, a tailored {challenge1} solution for {recipient_company}',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recipient_first_name}, a personalized video on solving {challenge1} at {recipient_company}',
    '- Keep it under 50 words total.
    - Begin with sincere recognition: "Hey {recipient_first_name}! Your career journey and current role at {recipient_company} are truly impressive."
    - Identify specific challenge: "I imagine that with your background, {challenge1} might be a particularly important focus for you right now."
    - Introduce yourself with a tailored solution: "I''m {sender_name} from {sender_company}, and we''ve developed {solution1} specifically for professionals with your experience."
    - Reference the video directly: "I''ve created a quick video showing how we''ve helped companies achieve {campaign_social_proof1} with remarkable results."
    - Close with a personalized offer: "The video highlights {tantalizing_offer1} especially relevant to {recipient_company}. Worth a few minutes of your time?"
    - WRITING RULES: Create a seamless flow between sentences. Use language that acknowledges their expertise. Be specific about results. Make every sentence build on the previous one.',
    'Diane, a tailored forecasting solution for your company',
    'Hey Diane! Your career journey and current role at your company are truly impressive.

I imagine that with your background, complex forecasting might be a particularly important focus for you right now.

I''m James from FinanceAI, and we''ve developed a predictive dashboard specifically for professionals with your experience.

We recently helped a former Deloitte consultant cut forecast time from 20 hours to just 3 hours with 34% better accuracy, achieving remarkable outcomes that directly addressed this challenge.

I''d love to share how these same approaches could benefit your specific situation. Would a brief 15-minute conversation be helpful? {cta_url}',
    'Diane, a personalized video on solving forecasting challenges at your company',
    'Hey Diane! Your career journey and current role at your company are truly impressive.

I imagine that with your background, complex forecasting might be a particularly important focus for you right now.

I''m James from FinanceAI, and we''ve developed a predictive dashboard specifically for professionals with your experience.

I''ve created a quick video showing how we''ve helped a former Deloitte consultant cut forecast time by 85% with remarkable results.

The video highlights features especially valuable to people with your exact background. Worth a 2-minute look? {cta_url}',
    'James Wilson',
    'Diane Roberts'
),
(
    'default', 
    'Test 4: Role Transition Solution', 
    'Addresses specific challenges from their recent role change',
    '- Keep it under 50 words total.
    - Begin with acknowledging transition: "Hey {recipient_first_name}! Congratulations on your role at {recipient_company} - transitions always bring both opportunities and challenges."
    - Identify specific challenge: "I''ve worked with many professionals facing {challenge1} as they adapt to similar positions."
    - Introduce yourself with relevant solution: "I''m {sender_name} from {sender_company}, and {solution1} is our specialty, designed for exactly this transition."
    - Add credibility with specific results: "We recently helped {campaign_social_proof1}, creating measurable improvements that made the transition significantly smoother."
    - Close with a helpful, low-pressure offer: "I''d be happy to share {tantalizing_offer1} that could be valuable for {recipient_company}. Would that be useful?"
    - WRITING RULES: Create natural transitions between sentences. Be empathetic about their situation. Focus on practical help rather than selling. Show genuine understanding of their challenges.', 
    '{recipient_first_name}, solving {challenge1} at {recipient_company}',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recipient_first_name}, a helpful video for your {challenge1} challenges at {recipient_company}',
    '- Keep it under 50 words total.
    - Begin with acknowledging transition: "Hey {recipient_first_name}! Congratulations on your role at {recipient_company} - transitions always bring both opportunities and challenges."
    - Identify specific challenge: "I''ve worked with many professionals facing {challenge1} as they adapt to similar positions."
    - Introduce yourself with relevant solution: "I''m {sender_name} from {sender_company}, and {solution1} is our specialty, designed for exactly this transition."
    - Reference the video directly: "I''ve created a brief video showing how we''ve helped achieve {campaign_social_proof1} for professionals in your situation."
    - Close with a helpful, low-pressure offer: "The video demonstrates {tantalizing_offer1} specifically for your situation. Worth a quick look?"
    - WRITING RULES: Create natural transitions between sentences. Be empathetic about their situation. Focus on practical help rather than selling. Show genuine understanding of their challenges.',
    'David, solving board reporting challenges at your company',
    'Hey David! Congratulations on your role at your company - transitions always bring both opportunities and challenges.

I''ve worked with many professionals facing the balance between hands-on security and executive reporting as they adapt to similar positions.

I''m Jennifer from ComplianceAI, and our platform that handles both technical needs and board-level reporting in one tool is our specialty, designed for exactly this transition.

We recently helped a CISO from PayPal cut reporting time by 65% while improving board satisfaction scores by 40%, creating measurable improvements that made the transition significantly smoother.

I''d be happy to share the exact reporting templates that worked for them. Would that be useful? {cta_url}',
    'David, a helpful video for your board reporting challenges at your company',
    'Hey David! Congratulations on your role at your company - transitions always bring both opportunities and challenges.

I''ve worked with many professionals facing the balance between hands-on security and executive reporting as they adapt to similar positions.

I''m Jennifer from ComplianceAI, and our platform that handles both technical needs and board-level reporting in one tool is our specialty, designed for exactly this transition.

I''ve created a brief video showing how we''ve helped one CISO cut reporting time by 65% while improving board engagement by 40% for professionals in your situation.

The video demonstrates approaches specifically focused on the specialist-to-CISO transition. Worth a quick 2-minute look? {cta_url}',
    'Jennifer Lee',
    'David Chen'
),
(
    'default', 
    'Test 5: Goal Achievement Focus', 
    'Focuses on helping them reach their specific KPIs and goals',
    '- Keep it under 50 words total.
    - Begin with timely context: "Hey {recipient_first_name}! As we approach the end of the quarter, I wanted to reach out about a common challenge facing {recipient_company}."
    - Identify specific goal: "Many companies in your industry are currently focused on {challenge1}, and I imagine this might be a priority for you as well."
    - Introduce yourself with relevant solution: "I''m {sender_name} from {sender_company}, and {solution1} is how we help companies achieve this goal efficiently."
    - Add credibility with specific results: "We recently helped {campaign_social_proof1}, delivering impressive results within a tight timeframe."
    - Close with a timely, valuable offer: "I''d love to discuss {tantalizing_offer1} that could help {recipient_company} meet its targets. Would a brief conversation be valuable?"
    - WRITING RULES: Create a sense of urgency without being pushy. Focus on their goals, not your product. Make each sentence flow naturally to the next. Use metrics that matter to their role.', 
    '{recipient_first_name}, achieving {challenge1} goals at {recipient_company}',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recipient_first_name}, a video on meeting {recipient_company}''s {challenge1} targets',
    '- Keep it under 50 words total.
    - Begin with timely context: "Hey {recipient_first_name}! As we approach the end of the quarter, I wanted to reach out about a common challenge facing {recipient_company}."
    - Identify specific goal: "Many companies in your industry are currently focused on {challenge1}, and I imagine this might be a priority for you as well."
    - Introduce yourself with relevant solution: "I''m {sender_name} from {sender_company}, and {solution1} is how we help companies achieve this goal efficiently."
    - Reference the video directly: "I''ve created a quick video showing how we''ve helped achieve {campaign_social_proof1} for companies with similar goals."
    - Close with a timely, valuable offer: "The video outlines {tantalizing_offer1} that could help {recipient_company} meet its targets. Worth a quick look?"
    - WRITING RULES: Create a sense of urgency without being pushy. Focus on their goals, not your product. Make each sentence flow naturally to the next. Use metrics that matter to their role.',
    'Samantha, achieving CAC reduction goals at TechStream',
    'Hey Samantha! As we approach the end of the quarter, I wanted to reach out about a common challenge facing TechStream.

Many companies in your industry are currently focused on reducing customer acquisition costs by 25-30%, and I imagine this might be a priority for you as well.

I''m Alex from ConversionAI, and our AI targeting platform that identifies high-value prospects before they enter the market is how we help companies achieve this goal efficiently.

We recently helped Shopify cut their CAC by 40% in just 45 days while maintaining the same lead volume, delivering impressive results within a tight timeframe.

I''d love to discuss how we could hit similar numbers for TechStream in the next 30 days. Would a brief conversation be valuable? {cta_url}',
    'Samantha, a video on meeting TechStream''s CAC reduction targets',
    'Hey Samantha! As we approach the end of the quarter, I wanted to reach out about a common challenge facing TechStream.

Many companies in your industry are currently focused on reducing customer acquisition costs by 25-30%, and I imagine this might be a priority for you as well.

I''m Alex from ConversionAI, and our AI targeting platform that identifies high-value prospects before they enter the market is how we help companies achieve this goal efficiently.

I''ve created a quick video showing how we''ve helped Shopify cut their CAC by 40% in just 45 days for companies with similar goals.

The video outlines the exact 3-step process we could implement at TechStream. Worth a quick 2-minute look? {cta_url}',
    'Alex Rodriguez',
    'Samantha Park'
),
(
    'default', 
    'Test 6: Ultra-Brief Problem-Solution', 
    'Super short message with clear problem and proven solution',
    '- Keep it under 30 words total.
    - Begin with a friendly greeting: "Hey {recipient_first_name}! Quick question about {challenge1} at {recipient_company}."
    - Identify problem directly: "Are you finding this challenging right now? Many companies like yours are."
    - Introduce yourself with immediate value: "I''m {sender_name} from {sender_company}. We helped {campaign_social_proof1} with impressive results."
    - Close with a simple, low-friction offer: "Would you be interested in {tantalizing_offer1}? It could be valuable for {recipient_company}."
    - WRITING RULES: Use extremely concise language. Make every word count. Create a natural conversation flow. Be direct but friendly. Ensure each sentence leads logically to the next.', 
    '{recipient_first_name}, quick {challenge1} solution for {recipient_company}',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recipient_first_name}, 1-minute video on solving {challenge1} at {recipient_company}',
    '- Keep it under 30 words total.
    - Begin with a friendly greeting: "Hey {recipient_first_name}! Quick question about {challenge1} at {recipient_company}."
    - Identify problem directly: "Are you finding this challenging right now? Many companies like yours are."
    - Introduce yourself with reference to video: "I''m {sender_name} from {sender_company}. I made a quick video showing {campaign_social_proof1}."
    - Close with a simple offer: "It''s just 60 seconds on {tantalizing_offer1}. Worth a quick look for {recipient_company}?"
    - WRITING RULES: Use extremely concise language. Make every word count. Create a natural conversation flow. Be direct but friendly. Ensure each sentence leads logically to the next.',
    'Tom, quick customer churn solution for your company',
    'Hey Tom! Quick question about customer churn at your company.

Are you finding this challenging right now? Many companies like yours are.

I''m Kate from RetentionPro. We helped Dropbox cut churn by 32% in 90 days with impressive results.

Would you be interested in a quick chat about your specific churn issues? It could be valuable for your company. {cta_url}',
    'Tom, 1-minute video on solving customer churn at your company',
    'Hey Tom! Quick question about customer churn at your company.

Are you finding this challenging right now? Many companies like yours are.

I''m Kate from RetentionPro. I made a quick video showing how we cut churn by 32% for SaaS companies.

It''s just 60 seconds on predicting which customers might leave before they do. Worth a quick look? {cta_url}',
    'Kate Miller',
    'Tom Jackson'
),
(
    'default', 
    'Test 7: Dual Challenge Solution', 
    'Addresses two connected problems with one elegant solution',
    '- Keep it under 50 words total.
    - Begin with a question about priorities: "Hey {recipient_first_name}! I''ve been researching {recipient_company} and was curious about your current priorities."
    - Identify connected challenges: "From my experience, companies in your industry often struggle with balancing {challenge1} with {solution1} simultaneously."
    - Introduce yourself with relevant expertise: "I''m {sender_name} from {sender_company}, and we''ve developed an approach that addresses both challenges together."
    - Add credibility with specific results: "We recently helped {campaign_social_proof1}, creating significant improvements in both areas simultaneously."
    - Close with an insightful offer: "I''d love to share {tantalizing_offer1} that could benefit {recipient_company}. Would a brief conversation be valuable?"
    - WRITING RULES: Show understanding of the relationship between challenges. Create a natural flow between sentences. Focus on the combined solution. Be specific about dual benefits.', 
    '{recipient_first_name}, solving interconnected challenges at {recipient_company}',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recipient_first_name}, video on addressing multiple challenges at {recipient_company}',
    '- Keep it under 50 words total.
    - Begin with a question about priorities: "Hey {recipient_first_name}! I''ve been researching {recipient_company} and was curious about your current priorities."
    - Identify connected challenges: "From my experience, companies in your industry often struggle with balancing {challenge1} with {solution1} simultaneously."
    - Introduce yourself with relevant expertise: "I''m {sender_name} from {sender_company}, and we''ve developed an approach that addresses both challenges together."
    - Reference the video directly: "I''ve created a quick video showing how we''ve helped achieve {campaign_social_proof1} by tackling both issues at once."
    - Close with an insightful offer: "The video demonstrates {tantalizing_offer1} specifically for {recipient_company}. Worth a quick look?"
    - WRITING RULES: Show understanding of the relationship between challenges. Create a natural flow between sentences. Focus on the combined solution. Be specific about dual benefits.',
    'Chris, solving interconnected challenges at HealthTech',
    'Hey Chris! I''ve been researching HealthTech and was curious about your current priorities.

From my experience, companies in your industry often struggle with balancing data security with compliance requirements simultaneously.

I''m Melissa from SecureHealth, and we''ve developed an approach that addresses both challenges together.

We recently helped Boston Medical cut security incidents by 78% while automating 92% of their HIPAA reporting work, creating significant improvements in both areas simultaneously.

I''d love to share insights on how these challenges connect that could benefit HealthTech. Would a brief conversation be valuable? {cta_url}',
    'Chris, video on addressing multiple challenges at HealthTech',
    'Hey Chris! I''ve been researching HealthTech and was curious about your current priorities.

From my experience, companies in your industry often struggle with balancing data security with compliance requirements simultaneously.

I''m Melissa from SecureHealth, and we''ve developed an approach that addresses both challenges together.

I''ve created a quick video showing how we''ve helped cut security incidents by 78% while automating 92% of compliance reporting by tackling both issues at once.

The video demonstrates the exact connection between these challenges that most security teams miss. Worth a quick look? {cta_url}',
    'Melissa Chen',
    'Chris Taylor'
),
(
    'default', 
    'Test 8: Similar Background Success', 
    'Highlights success from someone with identical background to create connection',
    '- Keep it under 50 words total.
    - Begin with a relevant connection: "Hey {recipient_first_name}! I reached out because I frequently work with professionals at {recipient_company} who have similar backgrounds to yours."
    - Share a specific success story: "Recently, we helped someone with your exact expertise overcome {challenge1} using a tailored approach."
    - Introduce yourself with context: "I''m {sender_name} from {sender_company}, and {solution1} is our specialty for professionals with your background."
    - Add credibility with specific results: "The results were impressive: {campaign_social_proof1}, creating substantial improvements where others had struggled."
    - Close with an exclusive offer: "I''d love to share {tantalizing_offer1} specifically designed for {recipient_company}. Would that be valuable?"
    - WRITING RULES: Create a natural conversation flow. Emphasize similarity in background and challenges. Be specific about results. Make the offer feel exclusive.', 
    '{recipient_first_name}, solving {challenge1} for professionals like you at {recipient_company}',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recipient_first_name}, a tailored video on {challenge1} for your specific background at {recipient_company}',
    '- Keep it under 50 words total.
    - Begin with a relevant connection: "Hey {recipient_first_name}! I reached out because I frequently work with professionals at {recipient_company} who have similar backgrounds to yours."
    - Share a specific success story: "Recently, we helped someone with your exact expertise overcome {challenge1} using a tailored approach."
    - Introduce yourself with context: "I''m {sender_name} from {sender_company}, and {solution1} is our specialty for professionals with your background."
    - Reference the video directly: "I''ve created a video case study showing how we achieved {campaign_social_proof1} for someone in your position."
    - Close with an exclusive offer: "The video includes {tantalizing_offer1} specifically for professionals with your background. Worth a quick look?"
    - WRITING RULES: Create a natural conversation flow. Emphasize similarity in background and challenges. Be specific about results. Make the offer feel exclusive.',
    'Natalie, solving pipeline visibility for professionals like you at your company',
    'Hey Natalie! I reached out because I frequently work with professionals at your company who have similar backgrounds to yours.

Recently, we helped someone with your exact expertise overcome pipeline visibility problems using a tailored approach.

I''m Ryan from SalesPipeline, and our platform specifically addressing forecasting challenges that former field reps face is our specialty for professionals with your background.

The results were impressive: forecast accuracy jumped from 68% to 92% in one quarter, and their team now trusts the numbers completely, creating substantial improvements where others had struggled.

I''d love to share some field-sales-to-director-specific forecasting tricks specifically designed for your company. Would that be valuable? {cta_url}',
    'Natalie, a tailored video on pipeline visibility for your specific background at your company',
    'Hey Natalie! I reached out because I frequently work with professionals at your company who have similar backgrounds to yours.

Recently, we helped someone with your exact expertise overcome pipeline visibility problems using a tailored approach.

I''m Ryan from SalesPipeline, and our platform specifically addressing forecasting challenges that former field reps face is our specialty for professionals with your background.

I''ve created a video case study showing how we improved forecast accuracy from 68% to 92% in just one quarter for someone in your position.

The video includes field-sales-specific tactics that most Sales Directors never discover. Worth a quick 2-minute look? {cta_url}',
    'Ryan Kim',
    'Natalie Martinez'
),
(
    'default', 
    'Test 9: Benefit Direct', 
    'Emphasizes specific benefits with simple, clear language',
    '- Keep it under 50 words total.
    - Begin with an industry observation: "Hey {recipient_first_name}! I''ve been following trends in your industry and noticed something relevant to {recipient_company}."
    - Offer a specific benefit: "Would you be interested in {challenge1} without the usual complexity and effort? Many companies like yours are looking for this."
    - Explain one practical impact: "This approach has helped {solution1} at companies similar to {recipient_company}, creating significant efficiencies."
    - Introduce yourself with credibility: "I''m {sender_name} from {sender_company}, and we''ve implemented this for {campaign_social_proof1} with measurable success."
    - Close with a simple offer: "I''d be happy to share {tantalizing_offer1} that could be valuable for your team. Would that be helpful?"
    - WRITING RULES: Use clear, simple language. Focus on benefits, not features. Create a natural conversation flow. Be specific about impact. Make the offer easy to accept.', 
    '{recipient_first_name}, a streamlined approach to {challenge1} for {recipient_company}',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recipient_first_name}, a quick video on simplifying {challenge1} at {recipient_company}',
    '- Keep it under 50 words total.
    - Begin with an industry observation: "Hey {recipient_first_name}! I''ve been following trends in your industry and noticed something relevant to {recipient_company}."
    - Offer a specific benefit: "Would you be interested in {challenge1} without the usual complexity and effort? Many companies like yours are looking for this."
    - Reference the video directly: "I''ve created a brief video showing how this approach has helped {solution1} at companies similar to yours."
    - Introduce yourself with credibility: "I''m {sender_name} from {sender_company}, and we''ve implemented this for {campaign_social_proof1} with measurable success."
    - Close with a simple offer: "The video demonstrates {tantalizing_offer1} specifically for your situation. Worth a quick look?"
    - WRITING RULES: Use clear, simple language. Focus on benefits, not features. Create a natural conversation flow. Be specific about impact. Make the offer easy to accept.',
    'Lisa, a streamlined approach to client setup for GreenTech',
    'Hey Lisa! I''ve been following trends in your industry and noticed something relevant to GreenTech.

Would you be interested in 40% faster client setup with 70% less coding work? Many companies like yours are looking for this.

This approach has helped move setup tasks from your dev team to your CS team with simple no-code tools at companies similar to GreenTech, creating significant efficiencies.

I''m Eric from OnboardIQ, and we''ve implemented this for 45 companies just like yours with measurable success.

I''d be happy to share how this works that could be valuable for your team. Would that be helpful?',
    'Lisa, a quick video on simplifying client setup at GreenTech',
    'Hey Lisa! I''ve been following trends in your industry and noticed something relevant to GreenTech.

Would you be interested in 40% faster client setup with 70% less coding work? Many companies like yours are looking for this.

I''ve created a brief video showing how this approach has helped move setup tasks from dev teams to CS teams with simple no-code tools at companies similar to yours.

I''m Eric from OnboardIQ, and we''ve implemented this for 45 companies just like yours with measurable success.

The video demonstrates practical solutions specifically for your situation. Worth a quick 2-minute look?',
    'Eric Johnson',
    'Lisa Wagner'
),
(
    'default', 
    'Test 10: Role-Based Approach', 
    'Asks permission with role-based value focus',
    '- Keep it under 50 words total.
    - Begin with an industry observation: "Hey {recipient_first_name}! I''ve been researching trends affecting {recipient_company} and wanted to share a relevant insight."
    - Connect to their role: "In my work with professionals in your position, I''ve noticed {challenge1} is often a significant challenge requiring specific approaches."
    - Introduce yourself with focused solution: "I''m {sender_name} from {sender_company}, and we specialize in {solution1} designed specifically for your role."
    - Add credibility with specific results: "We''ve helped {campaign_social_proof1} achieve remarkable improvements with minimal disruption."
    - Close with a role-specific offer: "I''d be happy to share {tantalizing_offer1} that could be valuable for {recipient_company}. Would that be useful?"
    - WRITING RULES: Focus on solutions specific to their role. Create a natural conversation flow. Be respectful of their expertise. Make each sentence build on the previous one.', 
    '{recipient_first_name}, role-specific solutions for {challenge1} at {recipient_company}',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recipient_first_name}, a targeted video on {challenge1} for your role at {recipient_company}',
    '- Keep it under 50 words total.
    - Begin with an industry observation: "Hey {recipient_first_name}! I''ve been researching trends affecting {recipient_company} and wanted to share a relevant insight."
    - Connect to their role: "In my work with professionals in your position, I''ve noticed {challenge1} is often a significant challenge requiring specific approaches."
    - Introduce yourself with focused solution: "I''m {sender_name} from {sender_company}, and we specialize in {solution1} designed specifically for your role."
    - Reference the video directly: "I''ve created a brief video showing how we''ve helped achieve {campaign_social_proof1} for professionals in your position."
    - Close with a role-specific offer: "The video demonstrates {tantalizing_offer1} specifically for {recipient_company}. Worth a quick look?"
    - WRITING RULES: Focus on solutions specific to their role. Create a natural conversation flow. Be respectful of their expertise. Make each sentence build on the previous one.',
    'Olivia, role-specific solutions for cloud costs at your company',
    'Hey Olivia! I''ve been researching trends affecting your company and wanted to share a relevant insight.

In my work with professionals in your position, I''ve noticed cloud costs is often a significant challenge requiring specific approaches.

I''m Marcus from CloudOptimize, and we specialize in cutting cloud bills by 35% while your apps still run perfectly fine designed specifically for your role.

We''ve helped other CTOs achieve remarkable improvements with minimal disruption.

I''d be happy to share what''s working that could be valuable for your company. Would that be useful?',
    'Olivia, a targeted video on cloud costs for your role at your company',
    'Hey Olivia! I''ve been researching trends affecting your company and wanted to share a relevant insight.

In my work with professionals in your position, I''ve noticed cloud costs is often a significant challenge requiring specific approaches.

I''m Marcus from CloudOptimize, and we specialize in cutting cloud bills by 35% while your apps still run perfectly fine designed specifically for your role.

I''ve created a brief video showing how we''ve helped achieve 35% savings for professionals in your position.

The video demonstrates solutions specifically for your company. Worth a quick 2-minute look?',
    'Marcus Brown',
    'Olivia Chen'
),
(
    'default', 
    'Test 11: Industry Insight Direct', 
    'Shares valuable industry insight with simple, personal approach',
    '- Keep it under 50 words total.
    - Begin with a timely context: "Hey {recipient_first_name}! A new study about {challenge1} caught my attention and seems relevant to {recipient_company}."
    - Share a specific insight: "The research shows this issue is affecting companies in your industry more significantly than previously thought."
    - Explain practical impact: "Our {solution1} has helped similar companies address this challenge effectively and efficiently."
    - Introduce yourself with credibility: "I''m {sender_name} from {sender_company}, and we''ve helped {campaign_social_proof1} overcome this exact issue."
    - Close with a mention of tantalizing offer and a thoughtful question: "We are offering {tantalizing_offer1} specifically for {recipient_company}. What do you think? 
    - WRITING RULES: Use simple, clear language. Focus on the insight, not the product. Create a natural conversation flow. Be genuinely helpful. Make the offer easy to accept.', 
    '{recipient_first_name}, new insights on {challenge1} for {recipient_company}',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recipient_first_name}, a video on addressing {challenge1} at {recipient_company}',
    '- Keep it under 50 words total.
    - Begin with a timely context: "Hey {recipient_first_name}! A new study about {challenge1} caught my attention and seems relevant to {recipient_company}."
    - Share a specific insight: "The research shows this issue is affecting companies in your industry more significantly than previously thought."
    - Reference the video directly: "I''ve created a short video outlining how our {solution1} has helped similar companies address this challenge."
    - Introduce yourself with credibility: "I''m {sender_name} from {sender_company}, and we''ve helped {campaign_social_proof1} overcome this exact issue."
    - Close with a mention of tantalizing offer and a thoughtful question: "We are offering {tantalizing_offer1} specifically for {recipient_company}. What do you think? 
    - WRITING RULES: Use simple, clear language. Focus on the insight, not the product. Create a natural conversation flow. Be genuinely helpful. Make the offer easy to accept.',
    'Jason, new insights on hiring challenges for TalentBridge',
    'Hey Jason! A new study about hiring challenges caught my attention and seems relevant to TalentBridge.

The research shows this issue is affecting companies in your industry more significantly than previously thought.

Our talent platform has helped similar companies address this challenge effectively and efficiently.

I''m Hannah from TalentInsights, and we''ve helped firms fix job posts to stress growth not just pay overcome this exact issue.

Is this something TalentBridge is experiencing as well? I''d be happy to share more details if helpful.',
    'Jason, a video on addressing hiring challenges at TalentBridge',
    'Hey Jason! A new study about hiring challenges caught my attention and seems relevant to TalentBridge.

The research shows 67% of tech staff pick learning over pay in job offers.

I''ve created a short video outlining how our talent platform has helped similar companies address this challenge.

I''m Hannah from TalentInsights, and we''ve helped firms fix this exact issue.

The video is just 2 minutes and might be helpful for TalentBridge. Worth a quick look?',
    'Hannah Kim',
    'Jason Lee'
),
(
    'default', 
    'Test 12: Task Focus', 
    'Focused on specific task optimization with simple, direct language',
    '- Keep it under 50 words total.
    - Begin with an industry observation: "Hey {recipient_first_name}! I''ve been studying how companies like {recipient_company} handle {challenge1}."
    - Identify a common pain point: "Many companies in your position report this process takes too much time and resources, creating inefficiencies."
    - Introduce solution with specific impact: "Our {solution1} has helped similar organizations reduce time spent by over 65% while improving quality."
    - Add credibility with experience: "I''m {sender_name} from {sender_company}, and we''ve successfully implemented this for {campaign_social_proof1}."
    - Mention tantalizing offer: "We are offering {tantalizing_offer1} specifically for {recipient_company}. 
    - Close with a thoughtful question: "Is this an area {recipient_company} is looking to improve? I''d be happy to share more specific details if helpful."
    - WRITING RULES: Focus on the task, not the product. Use simple, clear language. Create a natural conversation flow. Be specific about impact. Make the offer easy to accept.', 
    '{recipient_first_name}, streamlining {challenge1} at {recipient_company}',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recipient_first_name}, a video on optimizing {challenge1} processes at {recipient_company}',
    '- Keep it under 50 words total.
    - Begin with an industry observation: "Hey {recipient_first_name}! I''ve been studying how companies like {recipient_company} handle {challenge1}."
    - Identify a common pain point: "Many companies in your position report this process takes too much time and resources, creating inefficiencies."
    - Reference the video directly: "I''ve created a brief video showing how our {solution1} has reduced this workload by 65% for similar organizations."
    - Add credibility with experience: "I''m {sender_name} from {sender_company}, and we''ve successfully implemented this for {campaign_social_proof1}."
    - Mention tantalizing offer: "We are offering {tantalizing_offer1} specifically for {recipient_company}. 
    - Close with a simple offer: "The video is just 2 minutes and might be helpful for {recipient_company}. Worth a quick look?"
    - WRITING RULES: Focus on the task, not the product. Use simple, clear language. Create a natural conversation flow. Be specific about impact. Make the offer easy to accept.',
    'Andre, streamlining compliance checks at your company',
    'Hey Andre! I''ve been studying how companies like your company handle compliance checks.

Many companies in your position report this process takes too much time and resources, creating inefficiencies.

Our platform has helped similar organizations reduce time spent by over 65% while improving quality.

I''m Patricia at ComplianceAI, and we''ve successfully implemented this for 80 teams.

Is this an area your company is looking to improve? I''d be happy to share more specific details if helpful.',
    'Andre, a video on optimizing compliance processes at your company',
    'Hey Andre! I''ve been studying how companies like your company handle compliance checks.

Many companies in your position report this process takes too much time and resources, creating inefficiencies.

I''ve created a brief video showing how our platform has reduced this workload by 65% for similar organizations.

I''m Patricia at ComplianceAI, and we''ve successfully implemented this for 80 teams.

The video is just 2 minutes and might be helpful for your company. Worth a quick look?',
    'Patricia Wilson',
    'Andre Johnson'
),
(
    'default', 
    'Test 13: Career Path Focus', 
    'Connects career path to specific solution with direct approach',
    '- Keep it under 50 words total.
    - Begin with a professional observation: "Hey {recipient_first_name}! I''ve worked with many professionals at {recipient_company} with similar career paths to yours."
    - Identify a specific challenge: "I''ve noticed that {challenge1} often becomes more complex for people in your position due to your unique perspective and responsibilities."
    - Introduce solution with targeted impact: "Our {solution1} was designed specifically for professionals with your background and has helped them achieve {campaign_social_proof1}."
    - Add credibility with specific expertise: "I''m {sender_name} from {sender_company}, and we specialize in supporting professionals with your specific career trajectory."
    - Close with a tailored offer: "I''d be happy to share {tantalizing_offer1} that''s particularly relevant to {recipient_company}. Would that be valuable?"
    - WRITING RULES: Focus on their career journey. Use simple, clear language. Create a natural conversation flow. Be specific about relevance to their background. Make the offer feel exclusive.', 
    '{recipient_first_name}, tailored {challenge1} solutions for your background at {recipient_company}',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recipient_first_name}, a video on {challenge1} solutions for your career path at {recipient_company}',
    '- Keep it under 50 words total.
    - Begin with a professional observation: "Hey {recipient_first_name}! I''ve worked with many professionals at {recipient_company} with similar career paths to yours."
    - Identify a specific challenge: "I''ve noticed that {challenge1} often becomes more complex for people in your position due to your unique perspective and responsibilities."
    - Reference the video directly: "I''ve created a brief video showing how our {solution1} has helped professionals with your background achieve significant results."
    - Add credibility with specific expertise: "I''m {sender_name} from {sender_company}, and we specialize in supporting professionals with your specific career trajectory."
    - Close with a tailored offer: "The video highlights {tantalizing_offer1} specifically for {recipient_company}. Worth a quick look?"
    - WRITING RULES: Focus on their career journey. Use simple, clear language. Create a natural conversation flow. Be specific about relevance to their background. Make the offer feel exclusive.',
    'Emma, tailored attribution solutions for your background at your company',
    'Hey Emma! I''ve worked with many professionals at your company with similar career paths to yours.

I''ve noticed that attribution often becomes more complex for people in your position due to your unique perspective and responsibilities.

Our platform was designed specifically for professionals with your background and has helped them achieve full-funnel tracking and 28% higher ROI in 90 days.

I''m David at AttributionAI, and we specialize in supporting professionals with your specific career trajectory.

I''d be happy to share how we''ve helped others like you that''s particularly relevant to your company. Would that be valuable?',
    'Emma, a video on attribution solutions for your career path at your company',
    'Hey Emma! I''ve worked with many professionals at your company with similar career paths to yours.

I''ve noticed that attribution often becomes more complex for people in your position due to your unique perspective and responsibilities.

I''ve created a brief video showing how our platform has helped professionals with your background achieve significant results.

I''m David at AttributionAI, and we specialize in supporting professionals with your specific career trajectory.

The video highlights approaches specifically for your company. Worth a quick 2-minute look?',
    'David Garcia',
    'Emma Johnson'
),
(
    'default', 
    'Test 14: Quick Transform', 
    'Shows clear competitive advantage with direct, simple language',
    '- Keep it under 50 words total.
    - Begin with an industry insight: "Hey {recipient_first_name}! I''ve been researching how companies like {recipient_company} are handling {challenge1}."
    - Offer an intriguing possibility: "What if you could achieve {solution1} without disrupting your current systems or requiring extensive resources?"
    - Explain immediate impact: "This approach has helped similar organizations improve {campaign_social_proof1} significantly while maintaining operational stability."
    - Introduce yourself with relevant experience: "I''m {sender_name} from {sender_company}, and we''ve successfully implemented this for companies facing similar challenges."
    - Close with a simple offer: "I''d be happy to share {tantalizing_offer1} that could be valuable for {recipient_company}. Would that be helpful?"
    - WRITING RULES: Focus on transformation with minimal disruption. Use simple, clear language. Create a natural conversation flow. Be specific about impact. Make the offer easy to accept.', 
    '{recipient_first_name}, simple {challenge1} transformation for {recipient_company}',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recipient_first_name}, a video on effortless {challenge1} improvement at {recipient_company}',
    '- Keep it under 50 words total.
    - Begin with an industry insight: "Hey {recipient_first_name}! I''ve been researching how companies like {recipient_company} are handling {challenge1}."
    - Offer an intriguing possibility: "What if you could achieve {solution1} without disrupting your current systems or requiring extensive resources?"
    - Reference the video directly: "I''ve created a short video showing how this approach has helped similar organizations improve significantly."
    - Introduce yourself with relevant experience: "I''m {sender_name} from {sender_company}, and we''ve successfully implemented this for {campaign_social_proof1}."
    - Close with a simple offer: "The video demonstrates {tantalizing_offer1} specifically for {recipient_company}. Worth a quick look?"
    - WRITING RULES: Focus on transformation with minimal disruption. Use simple, clear language. Create a natural conversation flow. Be specific about impact. Make the offer easy to accept.',
    'Miguel, simple tech debt transformation for DevFlow',
    'Hey Miguel! I''ve been researching how companies like DevFlow are handling tech debt.

What if you could achieve 45% faster deploy with 60% fewer bugs without disrupting your current systems or requiring extensive resources?

This approach has helped similar organizations improve by cutting tech debt by checking code quality early with smart test tools significantly while maintaining operational stability.

I''m Sophia at DevOpsAI, and we''ve successfully implemented this for companies facing similar challenges.

I''d be happy to share how this works that could be valuable for DevFlow. Would that be helpful?',
    'Miguel, a video on effortless tech debt improvement at DevFlow',
    'Hey Miguel! I''ve been researching how companies like DevFlow are handling tech debt.

What if you could achieve 45% faster deploy with 60% fewer bugs without disrupting your current systems or requiring extensive resources?

I''ve created a short video showing how this approach has helped similar organizations improve significantly.

I''m Sophia at DevOpsAI, and we''ve successfully implemented this for 65 teams like yours.

The video demonstrates practical solutions specifically for DevFlow. Worth a quick 2-minute look?',
    'Sophia Zhang',
    'Miguel Rodriguez'
),
(
    'default', 
    'Test 15: Quick Resource', 
    'Offers specific resource with direct, simple approach',
    '- Keep it under 50 words total.
    - Begin with an industry observation: "Hey {recipient_first_name}! I''ve created a resource specifically for professionals at companies like {recipient_company}."
    - Describe the resource clearly: "It''s a concise guide on solving {challenge1} that''s tailored for people with your background and responsibilities."
    - Explain specific value: "The guide includes {solution1} that has helped similar organizations achieve {campaign_social_proof1} with minimal disruption."
    - Introduce yourself with relevant expertise: "I''m {sender_name} from {sender_company}, and we''ve helped many professionals in your position implement these approaches."
    - Close with a simple offer: "Would you like me to share {tantalizing_offer1} with you? It could be valuable for {recipient_company}."
    - WRITING RULES: Focus on the resource, not a sales pitch. Use simple, clear language. Create a natural conversation flow. Be specific about value. Make the offer easy to accept.', 
    '{recipient_first_name}, a {challenge1} resource for {recipient_company}',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recipient_first_name}, a video resource on {challenge1} for {recipient_company}',
    '- Keep it under 50 words total.
    - Begin with an industry observation: "Hey {recipient_first_name}! I''ve created a resource specifically for professionals at companies like {recipient_company}."
    - Describe the resource clearly: "It''s a brief video on solving {challenge1} that''s tailored for people with your background and responsibilities."
    - Explain specific value: "The video showcases {solution1} that has helped achieve {campaign_social_proof1} for similar organizations."
    - Introduce yourself with relevant expertise: "I''m {sender_name} from {sender_company}, and we''ve helped many professionals in your position implement these approaches."
    - Close with a simple offer: "The video is just 2 minutes on {tantalizing_offer1}. Would it be helpful for {recipient_company}?"
    - WRITING RULES: Focus on the resource, not a sales pitch. Use simple, clear language. Create a natural conversation flow. Be specific about value. Make the offer easy to accept.',
    'Sarah, a customer acquisition resource for your company',
    'Hey Sarah! I''ve created a resource specifically for professionals at companies like your company.

It''s a concise guide on solving customer acquisition that''s tailored for people with your background and responsibilities.

The guide includes our proven method that cut CAC by 37% while still scaling up fast that has helped similar organizations achieve with minimal disruption.

I''m Tyler at GrowthMatrix, and we''ve helped many professionals in your position implement these approaches.

Would you like me to share this guide with you? It could be valuable for your company.',
    'Sarah, a video resource on customer acquisition for your company',
    'Hey Sarah! I''ve created a resource specifically for professionals at companies like your company.

It''s a brief video on solving customer acquisition that''s tailored for people with your background and responsibilities.

The video showcases our proven method that has helped achieve a 37% reduction in CAC while still scaling fast for similar organizations.

I''m Tyler at GrowthMatrix, and we''ve helped 85 pros like you implement these approaches.

The video is just 2 minutes on practical strategies. Would it be helpful for your company?',
    'Tyler Williams',
    'Sarah Johnson'
),
(
    'default', 
    'Test 16: Edge Focus', 
    'Shows clear competitive advantage with direct, simple language',
    '- Keep it under 50 words total.
    - Begin with an industry trend: "Hey {recipient_first_name}! I''ve been researching how industry leaders are gaining advantages over companies like {recipient_company}."
    - Identify a competitive gap: "Many are pulling ahead specifically in {challenge1}, creating significant performance differences that are becoming harder to close."
    - Introduce solution with competitive impact: "Our {solution1} has helped similar organizations not just catch up but move ahead of competitors with {campaign_social_proof1}."
    - Add credibility with specific expertise: "I''m {sender_name} from {sender_company}, and we''ve helped many companies secure this competitive advantage."
    - Close with a valuable offer: "I''d be happy to share {tantalizing_offer1} that could give {recipient_company} an edge. Would that be useful?"
    - WRITING RULES: Focus on competitive advantage. Use simple, clear language. Create a natural conversation flow. Be specific about differentiation. Make the offer compelling.', 
    '{recipient_first_name}, gaining a competitive edge for {recipient_company}',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recipient_first_name}, a video on outpacing competitors at {recipient_company}',
    '- Keep it under 50 words total.
    - Begin with an industry trend: "Hey {recipient_first_name}! I''ve been researching how industry leaders are gaining advantages over companies like {recipient_company}."
    - Identify a competitive gap: "Many are pulling ahead specifically in {challenge1}, creating significant performance differences that are becoming harder to close."
    - Reference the video directly: "I''ve created a brief video showing how our {solution1} has helped similar organizations gain a competitive edge."
    - Add credibility with specific expertise: "I''m {sender_name} from {sender_company}, and we''ve helped {campaign_social_proof1} secure this advantage."
    - Close with a valuable offer: "The video demonstrates {tantalizing_offer1} that could give {recipient_company} an edge. Worth a quick look?"
    - WRITING RULES: Focus on competitive advantage. Use simple, clear language. Create a natural conversation flow. Be specific about differentiation. Make the offer compelling.',
    'Robert, gaining a competitive edge for DataEdge',
    'Hey Robert! I''ve been researching how industry leaders are gaining advantages over companies like DataEdge.

Many are pulling ahead specifically in AI data speed, creating significant performance differences that are becoming harder to close.

Our platform runs 200x faster has helped similar organizations not just catch up but move ahead of competitors with so your team sees trends others miss.

I''m Rachel at DataGenius, and we''ve helped many companies secure this competitive advantage.

I''d be happy to share some real cases that could give DataEdge an edge. Would that be useful?',
    'Robert, a video on outpacing competitors at DataEdge',
    'Hey Robert! I''ve been researching how industry leaders are gaining advantages over companies like DataEdge.

Many are pulling ahead specifically in AI data speed, creating significant performance differences that are becoming harder to close.

I''ve created a brief video showing how our platform has helped similar organizations gain a competitive edge.

I''m Rachel at DataGenius, and we''ve helped 40 firms secure this advantage.

The video demonstrates practical solutions that could give DataEdge an edge. Worth a quick 2-minute look?',
    'Rachel Kim',
    'Robert Chen'
),
(
    'default', 
    'Test 17: Background Question', 
    'Asks thoughtful question with direct, simple approach',
    '- Keep it under 50 words total.
    - Begin with a personal observation: "Hey {recipient_first_name}! I''ve been researching companies like {recipient_company} and had a question about your approach."
    - Ask a thoughtful, background-related question: "Given your experience, I was curious how you''re currently handling {challenge1} - it''s becoming increasingly important in your industry."
    - Provide context for your question: "I''ve noticed a trend where companies are changing their strategies in this area due to {solution1} creating new opportunities."
    - Introduce yourself with relevant expertise: "I''m {sender_name} from {sender_company}, and we''ve helped {campaign_social_proof1} adapt to these changes effectively."
    - Close with an open invitation: "Would you be open to a brief conversation about {tantalizing_offer1}? It could be valuable for {recipient_company}."
    - WRITING RULES: Focus on genuine curiosity. Use simple, clear language. Create a natural conversation flow. Be respectful of their expertise. Make the offer collaborative.', 
    '{recipient_first_name}, a question about {recipient_company}''s approach to {challenge1}',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recipient_first_name}, a video on evolving {challenge1} strategies for {recipient_company}',
    '- Keep it under 50 words total.
    - Begin with a personal observation: "Hey {recipient_first_name}! I''ve been researching companies like {recipient_company} and wanted to share something relevant."
    - Reference the video directly: "I''ve created a brief video discussing how companies are evolving their {challenge1} strategies based on emerging trends."
    - Provide context for the video: "It explores approaches that are gaining traction due to {solution1} creating new opportunities in your industry."
    - Introduce yourself with relevant expertise: "I''m {sender_name} from {sender_company}, and we''ve helped {campaign_social_proof1} adapt to these changes effectively."
    - Close with a simple offer: "The video highlights {tantalizing_offer1} that might be relevant to {recipient_company}. Worth a quick look?"
    - WRITING RULES: Focus on sharing valuable insights. Use simple, clear language. Create a natural conversation flow. Be respectful of their expertise. Make the offer helpful.',
    'Jessica, a question about your company''s approach to remote onboarding',
    'Hey Jessica! I''ve been researching companies like your company and had a question about your approach.

Given your experience, I was curious how you''re currently handling remote onboarding - it''s becoming increasingly important in your industry.

I''ve noticed a trend where companies are changing their strategies in this area due to the 34% higher churn in first 90 days creating new opportunities.

I''m Daniel at OnboardingAI, and we''ve helped firms fix this adapt to these changes effectively.

Would you be open to a brief conversation about this? It could be valuable for your company.',
    'Jessica, a video on evolving remote onboarding strategies for your company',
    'Hey Jessica! I''ve been researching companies like your company and wanted to share something relevant.

I''ve created a brief video discussing how companies are evolving their remote onboarding strategies based on emerging trends.

It explores approaches that are gaining traction due to the 34% higher churn in first 90 days creating new opportunities in your industry.

I''m Daniel at OnboardingAI, and we''ve helped 83% of firms adapt to these changes effectively.

The video highlights practical solutions that might be relevant to your company. Worth a quick 2-minute look?',
    'Daniel Park',
    'Jessica Miller'
),
(
    'default', 
    'Test 18: Similar Win Focus', 
    'Focuses on specific ROI for similar background with direct approach',
    '- Keep it under 50 words total.
    - Begin with an industry context: "Hey {recipient_first_name}! I recently worked with a company similar to {recipient_company} that was facing challenges with {challenge1}."
    - Share a specific success story: "They achieved a remarkable 230% ROI by implementing {solution1} that was tailored to their specific situation."
    - Highlight key metrics: "The most impressive result was {campaign_social_proof1}, which directly impacted their bottom line and operational efficiency."
    - Introduce yourself with relevant expertise: "I''m {sender_name} from {sender_company}, and we specialize in helping companies like yours achieve similar outcomes."
    - Close with a tailored offer: "I''d be happy to share {tantalizing_offer1} that could be valuable for {recipient_company}. Would that be helpful?"
    - WRITING RULES: Focus on the specific success story. Use simple, clear language. Create a natural conversation flow. Be specific about results. Make the offer relevant to their situation.', 
    '{recipient_first_name}, similar {challenge1} success for {recipient_company}',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recipient_first_name}, a video on {challenge1} ROI for {recipient_company}',
    '- Keep it under 50 words total.
    - Begin with an industry context: "Hey {recipient_first_name}! I recently worked with a company similar to {recipient_company} that was facing challenges with {challenge1}."
    - Share a specific success story: "They achieved a remarkable 230% ROI by implementing {solution1} that was tailored to their specific situation."
    - Reference the video directly: "I''ve created a brief case study video showing exactly how they achieved these results."
    - Introduce yourself with relevant expertise: "I''m {sender_name} from {sender_company}, and we specialize in helping companies achieve {campaign_social_proof1}."
    - Close with a tailored offer: "The video demonstrates {tantalizing_offer1} specifically for {recipient_company}. Worth a quick look?"
    - WRITING RULES: Focus on the specific success story. Use simple, clear language. Create a natural conversation flow. Be specific about results. Make the offer relevant to their situation.',
    'James, similar ticket automation success for your company',
    'Hey James! I recently worked with a company similar to your company that was facing challenges with ticket automation.

They achieved a remarkable 230% ROI by implementing our platform that was tailored to their specific situation.

The most impressive result was their team now solves tickets 68% faster while still keeping CSAT above 95%, which directly impacted their bottom line and operational efficiency.

I''m Andrew at SupportAI, and we specialize in helping companies like yours achieve similar outcomes.

I''d be happy to share if we can do this for your company too that could be valuable for your company. Would that be helpful?',
    'James, a video on ticket automation ROI for your company',
    'Hey James! I recently worked with a company similar to your company that was facing challenges with ticket automation.

They achieved a remarkable 230% ROI by implementing our platform that was tailored to their specific situation.

I''ve created a brief case study video showing exactly how they achieved these results.

I''m Andrew at SupportAI, and we specialize in helping companies achieve 68% faster ticket resolution while maintaining high CSAT scores.

The video demonstrates practical approaches specifically for your company. Worth a quick 2-minute look?',
    'Andrew Lee',
    'James Wilson'
),
(
    'default', 
    'Test 19: Pain to Fix Direct', 
    'Direct focus on pain point with simple solution path',
    '- Keep it under 50 words total.
    - Begin with an industry observation: "Hey {recipient_first_name}! I''ve been researching how {challenge1} impacts companies like {recipient_company}."
    - Identify a specific cost: "Our research shows this issue typically costs organizations in your industry about 23% in lost revenue and operational efficiency."
    - Introduce solution with measurable impact: "Our {solution1} has helped similar companies reduce this impact by {campaign_social_proof1} within a relatively short timeframe."
    - Add credibility with specific expertise: "I''m {sender_name} from {sender_company}, and we''ve successfully resolved this issue for numerous organizations facing similar challenges."
    - Close with a simple offer: "I''d be happy to share {tantalizing_offer1} that could be valuable for {recipient_company}. Would that be helpful?"
    - WRITING RULES: Focus directly on the pain point and solution. Use simple, clear language. Create a natural conversation flow. Be specific about impact. Make the offer easy to accept.', 
    '{recipient_first_name}, addressing {challenge1} costs at {recipient_company}',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recipient_first_name}, a video on reducing {challenge1} impact at {recipient_company}',
    '- Keep it under 50 words total.
    - Begin with an industry observation: "Hey {recipient_first_name}! I''ve been researching how {challenge1} impacts companies like {recipient_company}."
    - Identify a specific cost: "Our research shows this issue typically costs organizations in your industry about 23% in lost revenue and operational efficiency."
    - Reference the video directly: "I''ve created a brief video showing how our {solution1} has helped similar companies reduce this impact significantly."
    - Add credibility with specific expertise: "I''m {sender_name} from {sender_company}, and we''ve successfully implemented this solution for {campaign_social_proof1}."
    - Close with a simple offer: "The video demonstrates {tantalizing_offer1} specifically for {recipient_company}. Worth a quick look?"
    - WRITING RULES: Focus directly on the pain point and solution. Use simple, clear language. Create a natural conversation flow. Be specific about impact. Make the offer easy to accept.',
    'Brian, addressing inventory forecast costs at RetailPlus',
    'Hey Brian! I''ve been researching how bad stock forecasts impacts companies like RetailPlus.

Our research shows this issue typically costs organizations in your industry about 23% in lost revenue and operational efficiency.

Our AI has helped similar companies reduce this impact by cutting forecast errors by 78% and lowers stock costs by 31% in 90 days within a relatively short timeframe.

I''m Michelle at InventoryAI, and we''ve successfully resolved this issue for numerous organizations facing similar challenges.

I''d be happy to share more details that could be valuable for RetailPlus. Would that be helpful?',
    'Brian, a video on reducing inventory forecast impact at RetailPlus',
    'Hey Brian! I''ve been researching how bad stock forecasts impacts companies like RetailPlus.

Our research shows this issue typically costs organizations in your industry about 23% in lost revenue and operational efficiency.

I''ve created a brief video showing how our AI has helped similar companies reduce this impact significantly.

I''m Michelle at InventoryAI, and we''ve successfully implemented this solution for 65 firms.

The video demonstrates practical approaches specifically for RetailPlus. Worth a quick 2-minute look?',
    'Michelle Thompson',
    'Brian Clark'
),
(
    'default', 
    'Test 20: Peer Insight', 
    'Shares how peers handle challenges with direct, simple approach',
    '- Keep it under 50 words total.
    - Begin with a peer-based insight: "Hey {recipient_first_name}! I''ve been studying how leading companies like {recipient_company} are tackling {challenge1} this year."
    - Share a specific trend: "We''ve noticed a clear pattern among top performers who are implementing {solution1} with remarkable results."
    - Highlight specific outcomes: "These approaches have helped similar organizations achieve {campaign_social_proof1}, creating significant competitive advantages."
    - Introduce yourself with relevant expertise: "I''m {sender_name} from {sender_company}, and we help companies implement these best practices effectively."
    - Mention tantalizing offer: "We are offering {tantalizing_offer1} specifically for {recipient_company}. 
    - Close with a thoughtful question: "I''m curious how {recipient_company} is approaching this challenge currently. Would it be valuable to discuss what''s working for your peers?"
    - WRITING RULES: Focus on peer insights, not selling. Use simple, clear language. Create a natural conversation flow. Be specific about trends. Make the offer collaborative.', 
    '{recipient_first_name}, how top companies are solving {challenge1} at {recipient_company}',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recipient_first_name}, a video on {challenge1} best practices for {recipient_company}',
    '- Keep it under 50 words total.
    - Begin with a peer-based insight: "Hey {recipient_first_name}! I''ve been studying how leading companies like {recipient_company} are tackling {challenge1} this year."
    - Share a specific trend: "We''ve noticed a clear pattern among top performers who are implementing {solution1} with remarkable results."
    - Reference the video directly: "I''ve created a brief video highlighting how these approaches have helped achieve {campaign_social_proof1} for similar organizations."
    - Introduce yourself with relevant expertise: "I''m {sender_name} from {sender_company}, and we help companies implement these best practices effectively."
    - Close with a simple offer: "The video demonstrates {tantalizing_offer1} that could be valuable for {recipient_company}. Worth a quick look?"
    - WRITING RULES: Focus on peer insights, not selling. Use simple, clear language. Create a natural conversation flow. Be specific about trends. Make the offer collaborative.',
    'Mark, how top companies are solving attribution at MarketEdge',
    'Hey Mark! I''ve been studying how leading companies like MarketEdge are tackling attribution this year.

We''ve noticed a clear pattern among top performers who are implementing our platform links all touch points with 94% accuracy with remarkable results.

These approaches have helped similar organizations achieve boosted ROI by 37% at Accenture, creating significant competitive advantages.

I''m Amanda at AttributionAI, and we help companies implement these best practices effectively.

I''m curious how MarketEdge is approaching this challenge currently. Would it be valuable to discuss what''s working for your peers?',
    'Mark, a video on attribution best practices for MarketEdge',
    'Hey Mark! I''ve been studying how leading companies like MarketEdge are tackling attribution this year.

We''ve noticed a clear pattern among top performers who are implementing advanced attribution techniques with remarkable results.

I''ve created a brief video highlighting how these approaches have helped achieve a 37% ROI boost at Accenture for similar organizations.

I''m Amanda at AttributionAI, and we help companies implement these best practices effectively.

The video demonstrates practical strategies that could be valuable for MarketEdge. Worth a quick 3-minute look?',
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
    'Test 21: Gentle Value Add', 
    'Follows up with genuine value and gentle reminder',
    '- Keep it under 50 words total.
    - Begin with a friendly follow-up: "Hey {recipient_first_name}, I wanted to follow up on my previous message about helping {recipient_company} with {challenge2}."
    - Add new value: "Since then, I''ve come across some research showing this challenge is costing companies in your industry an average of 24% in lost efficiency."
    - Reinforce solution briefly: "Our {solution2} continues to help similar businesses overcome this with measurable results."
    - Add credibility with specific results: "Just last week, we helped {campaign_social_proof2}, which they''ve been trying to achieve for months."
    - Close with a low-pressure invitation: "Would {tantalizing_offer2} still be valuable for your team at {recipient_company}? Always happy to help."
    - WRITING RULES: Keep tone warm and helpful, not pushy. Add genuine new value beyond the first email. Make it conversational and easy to respond to.', 
    'Following up: {challenge2} solutions for {recipient_company}',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Quick video follow-up: {challenge2} solutions for {recipient_company}',
    '- Keep it under 50 words total.
    - Begin with a friendly follow-up: "Hey {recipient_first_name}, I wanted to follow up on my previous message about helping {recipient_company} with {challenge2}."
    - Add new value: "Since then, I''ve come across some research showing this challenge is costing companies in your industry an average of 24% in lost efficiency."
    - Reference the video directly: "I''ve created a quick follow-up video showing how our {solution2} is helping similar businesses overcome this challenge."
    - Add credibility with specific results: "The video includes how we helped {campaign_social_proof2}, which they''ve been trying to achieve for months."
    - Close with a low-pressure invitation: "Would {tantalizing_offer2} still be valuable for your team at {recipient_company}? The video is worth a quick look."
    - WRITING RULES: Keep tone warm and helpful, not pushy. Add genuine new value beyond the first email. Make it conversational and easy to respond to.',
    'Following up: lead generation solutions for TechFirm',
    'Hey Raja, I wanted to follow up on my previous message about helping TechFirm with lead generation.

Since then, I''ve come across some research showing this challenge is costing companies in your industry an average of 24% in lost efficiency.

Our AI-powered lead scoring platform continues to help similar businesses overcome this with measurable results.

Just last week, we helped Zendesk boost qualified leads by 42% while reducing acquisition costs, which they''ve been trying to achieve for months.

Would a quick demo of our platform still be valuable for your team at TechFirm? Always happy to help. {cta_url}',
    'Quick video follow-up: lead generation solutions for TechFirm',
    'Hey Raja, I wanted to follow up on my previous message about helping TechFirm with lead generation.

Since then, I''ve come across some research showing this challenge is costing companies in your industry an average of 24% in lost efficiency.

I''ve created a quick follow-up video showing how our AI-powered lead scoring platform is helping similar businesses overcome this challenge.

The video includes how we helped Zendesk boost qualified leads by 42% while reducing acquisition costs, which they''ve been trying to achieve for months.

Would a quick demo of our platform still be valuable for your team at TechFirm? The video is worth a quick look. {cta_url}',
    'John Smith',
    'Raja Pradhan'
),
(
    'default', 
    'Test 22: New Industry Insight', 
    'Shares fresh industry insight to reignite interest',
    '- Keep it under 50 words total.
    - Begin with a new insight: "Hey {recipient_first_name}, I just came across a new industry report about {challenge2} that made me think of {recipient_company}."
    - Share specific finding: "The report revealed that companies addressing this challenge effectively are seeing a 37% advantage over competitors."
    - Connect to previous message: "I had reached out earlier about our {solution2} and thought this new information might be relevant to your current priorities."
    - Add credibility with new data: "We recently worked with {campaign_social_proof2}, and these findings align perfectly with what we''re seeing in practice."
    - Close with a helpful question: "Has {challenge2} become more of a priority for {recipient_company} since we last connected? I''d be happy to share {tantalizing_offer2}."
    - WRITING RULES: Focus on sharing genuinely helpful new information. Keep it conversational and non-pressuring. Provide clear value first before asking for a response.', 
    'New insights on {challenge2} for {recipient_company}',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'New video insights on {challenge2} for {recipient_company}',
    '- Keep it under 50 words total.
    - Begin with a new insight: "Hey {recipient_first_name}, I just came across a new industry report about {challenge2} that made me think of {recipient_company}."
    - Share specific finding: "The report revealed that companies addressing this challenge effectively are seeing a 37% advantage over competitors."
    - Reference the video: "I''ve created a quick video highlighting how our {solution2} connects to these findings."
    - Add credibility with new data: "The video includes our recent work with {campaign_social_proof2}, showing how these insights apply in practice."
    - Close with a helpful question: "Has {challenge2} become more of a priority for {recipient_company}? The video offers {tantalizing_offer2} worth a quick look."
    - WRITING RULES: Focus on sharing genuinely helpful new information. Keep it conversational and non-pressuring. Provide clear value first before asking for a response.',
    'New insights on outreach scaling for TechGrowth',
    'Hey Michael, I just came across a new industry report about outreach scaling that made me think of TechGrowth.

The report revealed that companies addressing this challenge effectively are seeing a 37% advantage over competitors.

I had reached out earlier about our AI-driven personalization engine and thought this new information might be relevant to your current priorities.

We recently worked with Atlassian to achieve 3x email volume with 58% higher engagement rates, and these findings align perfectly with what we''re seeing in practice.

Has outreach scaling become more of a priority for TechGrowth since we last connected? I''d be happy to share the full report. {cta_url}',
    'New video insights on outreach scaling for TechGrowth',
    'Hey Michael, I just came across a new industry report about outreach scaling that made me think of TechGrowth.

The report revealed that companies addressing this challenge effectively are seeing a 37% advantage over competitors.

I''ve created a quick video highlighting how our AI-driven personalization engine connects to these findings.

The video includes our recent work with Atlassian to achieve 3x email volume with 58% higher engagement rates, showing how these insights apply in practice.

Has outreach scaling become more of a priority for TechGrowth? The video offers practical scaling tactics worth a quick look. {cta_url}',
    'Sarah Johnson',
    'Michael Wong'
),
(
    'default', 
    'Test 23: Case Study Follow-up', 
    'Shares relevant new case study to provide proof',
    '- Keep it under 50 words total.
    - Begin with new case study: "Hey {recipient_first_name}, I wanted to share a fresh case study that reminded me of {recipient_company}''s situation with {challenge2}."
    - Highlight specific results: "This company in your industry achieved a 43% improvement after implementing our {solution2}, with ROI in just 45 days."
    - Connect to previous message: "I had reached out previously about how we could help {recipient_company} address similar challenges."
    - Add specific details: "What impressed me most was how they {campaign_social_proof2} almost immediately after implementation."
    - Close with a simple question: "Would you be interested in {tantalizing_offer2} to see if these results could apply to {recipient_company} as well?"
    - WRITING RULES: Focus on the case study results, not on "following up." Be conversational and specific. Make the case study feel specially selected for them.', 
    'Case study: {challenge2} results that apply to {recipient_company}',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Video case study: {challenge2} results for {recipient_company}',
    '- Keep it under 50 words total.
    - Begin with new case study: "Hey {recipient_first_name}, I wanted to share a fresh video case study that reminded me of {recipient_company}''s situation with {challenge2}."
    - Highlight specific results: "This company in your industry achieved a 43% improvement after implementing our {solution2}, with ROI in just 45 days."
    - Reference the video: "I''ve created a brief video walkthrough showing exactly how they achieved these results."
    - Add specific details: "The video highlights how they {campaign_social_proof2} almost immediately after implementation."
    - Close with a simple question: "Would you be interested in {tantalizing_offer2} to see if these results could apply to {recipient_company} as well? The video is worth a quick look."
    - WRITING RULES: Focus on the case study results, not on "following up." Be conversational and specific. Make the case study feel specially selected for them.',
    'Case study: forecasting results that apply to your company',
    'Hey Diane, I wanted to share a fresh case study that reminded me of your company''s situation with forecasting challenges.

This company in your industry achieved a 43% improvement after implementing our predictive dashboard, with ROI in just 45 days.

I had reached out previously about how we could help your company address similar challenges.

What impressed me most was how they reduced forecast errors by 66% while cutting analysis time in half almost immediately after implementation.

Would you be interested in seeing the exact process we used to see if these results could apply to your company as well? {cta_url}',
    'Video case study: forecasting results for your company',
    'Hey Diane, I wanted to share a fresh video case study that reminded me of your company''s situation with forecasting challenges.

This company in your industry achieved a 43% improvement after implementing our predictive dashboard, with ROI in just 45 days.

I''ve created a brief video walkthrough showing exactly how they achieved these results.

The video highlights how they reduced forecast errors by 66% while cutting analysis time in half almost immediately after implementation.

Would you be interested in seeing the exact process we used to see if these results could apply to your company as well? The video is worth a quick look. {cta_url}',
    'James Wilson',
    'Diane Roberts'
),
(
    'default', 
    'Test 24: Value-First Reminder', 
    'Prioritizes new value before mentioning previous outreach',
    '- Keep it under 50 words total.
    - Begin with immediate value: "Hey {recipient_first_name}, our team just published a comprehensive guide on solving {challenge2} that seems relevant to {recipient_company}."
    - Offer specific benefit: "The guide includes 3 proven strategies that have helped similar companies achieve 31% better results with fewer resources."
    - Reference previous contact briefly: "I had reached out last week about our {solution2}, and thought this resource might be helpful regardless."
    - Add credibility with specific example: "The methods outlined helped {campaign_social_proof2}, which created significant advantages."
    - Close with a no-pressure offer: "Would {tantalizing_offer2} be useful for your team at {recipient_company}? Happy to share if so."
    - WRITING RULES: Lead with genuine value. Keep the follow-up reference brief and secondary. Be specific about benefits. Make the offer easy to accept with minimal commitment.', 
    'Resource for {recipient_company}: Guide to solving {challenge2}',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Video resource for {recipient_company}: Solving {challenge2}',
    '- Keep it under 50 words total.
    - Begin with immediate value: "Hey {recipient_first_name}, our team just published a comprehensive video guide on solving {challenge2} that seems relevant to {recipient_company}."
    - Offer specific benefit: "The video includes 3 proven strategies that have helped similar companies achieve 31% better results with fewer resources."
    - Reference previous contact briefly: "I had reached out last week about our {solution2}, and thought this resource might be helpful regardless."
    - Reference the video content: "In just 3 minutes, the video shows how {campaign_social_proof2}, which created significant advantages."
    - Close with a no-pressure offer: "Would {tantalizing_offer2} be useful for your team at {recipient_company}? The video is worth a quick look if so."
    - WRITING RULES: Lead with genuine value. Keep the follow-up reference brief and secondary. Be specific about benefits. Make the offer easy to accept with minimal commitment.',
    'Resource for your company: Guide to solving board reporting challenges',
    'Hey David, our team just published a comprehensive guide on solving board reporting challenges that seems relevant to your company.

The guide includes 3 proven strategies that have helped similar companies achieve 31% better results with fewer resources.

I had reached out last week about our unified security dashboard, and thought this resource might be helpful regardless.

The methods outlined helped a Fortune 500 CISO reduce report creation time by 60% while improving board engagement, which created significant advantages.

Would a walkthrough of the dashboard be useful for your team at your company? Happy to share if so. {cta_url}',
    'Video resource for your company: Solving board reporting challenges',
    'Hey David, our team just published a comprehensive video guide on solving board reporting challenges that seems relevant to your company.

The video includes 3 proven strategies that have helped similar companies achieve 31% better results with fewer resources.

I had reached out last week about our unified security dashboard, and thought this resource might be helpful regardless.

In just 3 minutes, the video shows how a Fortune 500 CISO reduced report creation time by 60% while improving board engagement, which created significant advantages.

Would a walkthrough of the dashboard be useful for your team at your company? The video is worth a quick look if so. {cta_url}',
    'Jennifer Lee',
    'David Chen'
),
(
    'default', 
    'Test 25: Question-Based Follow-up', 
    'Uses thoughtful question to reconnect without pushing',
    '- Keep it under 50 words total.
    - Begin with a genuine question: "Hey {recipient_first_name}, I''ve been curious - what approach is {recipient_company} currently using to address {challenge2}?"
    - Add context to the question: "I''ve noticed companies in your industry are trying different strategies with varying success rates."
    - Reference previous message briefly: "I had reached out about our {solution2} and was wondering if that aligned with your current approach."
    - Add credibility with specific example: "We recently helped {campaign_social_proof2}, but every company''s situation is unique."
    - Close with an open invitation: "If you''re open to discussing {tantalizing_offer2}, I''d be interested in learning about your specific challenges at {recipient_company}."
    - WRITING RULES: Make the question genuine and non-leading. Show real interest in their approach. Keep follow-up reference brief. Make response feel optional but valuable.', 
    'Question about {recipient_company}''s approach to {challenge2}',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Video insights on {challenge2} approaches for {recipient_company}',
    '- Keep it under 50 words total.
    - Begin with a genuine question: "Hey {recipient_first_name}, I''ve been curious - what approach is {recipient_company} currently using to address {challenge2}?"
    - Add context to the question: "I''ve noticed companies in your industry are trying different strategies with varying success rates."
    - Reference the video: "I''ve created a quick video analyzing the three most common approaches and their typical results."
    - Add credibility with specific example: "The video includes how we helped {campaign_social_proof2}, though every company''s situation is unique."
    - Close with an open invitation: "If you''re interested in {tantalizing_offer2}, the video might offer some valuable insights for {recipient_company}."
    - WRITING RULES: Make the question genuine and non-leading. Show real interest in their approach. Keep the video reference helpful, not pushy. Make response feel optional but valuable.',
    'Question about TechStream''s approach to CAC reduction',
    'Hey Samantha, I''ve been curious - what approach is TechStream currently using to address customer acquisition costs?

I''ve noticed companies in your industry are trying different strategies with varying success rates.

I had reached out about our AI targeting platform and was wondering if that aligned with your current approach.

We recently helped Stripe identify high-intent prospects 2 weeks earlier than previous methods, but every company''s situation is unique.

If you''re open to discussing what''s working for other companies in your space, I''d be interested in learning about your specific challenges at TechStream. {cta_url}',
    'Video insights on CAC reduction approaches for TechStream',
    'Hey Samantha, I''ve been curious - what approach is TechStream currently using to address customer acquisition costs?

I''ve noticed companies in your industry are trying different strategies with varying success rates.

I''ve created a quick video analyzing the three most common approaches and their typical results.

The video includes how we helped Stripe identify high-intent prospects 2 weeks earlier than previous methods, though every company''s situation is unique.

If you''re interested in what''s working for other companies in your space, the video might offer some valuable insights for TechStream. {cta_url}',
    'Alex Rodriguez',
    'Samantha Park'
),
(
    'default', 
    'Test 26: Time-Based Follow-up', 
    'Uses timing element to create gentle urgency',
    '- Keep it under 50 words total.
    - Begin with a timing element: "Hey {recipient_first_name}, Q3 planning is right around the corner, and I wanted to check if {challenge2} is on {recipient_company}''s radar."
    - Add context to timing: "Many companies in your industry are finalizing their approach to this challenge for the coming quarter."
    - Reference previous message briefly: "I had reached out about our {solution2} and how it''s helping similar organizations."
    - Add credibility with specific example: "We just helped {campaign_social_proof2} right before their quarterly planning, with immediate impact."
    - Close with a time-sensitive offer: "If addressing this is on your roadmap, would {tantalizing_offer2} be helpful for {recipient_company} in the next few weeks?"
    - WRITING RULES: Use authentic timing elements, not false urgency. Be helpful about planning cycles. Keep tone conversational and respectful. Make offer relevant to timing.', 
    'Q3 planning: {challenge2} solutions for {recipient_company}',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Planning video: {challenge2} solutions for {recipient_company}',
    '- Keep it under 50 words total.
    - Begin with a timing element: "Hey {recipient_first_name}, Q3 planning is right around the corner, and I wanted to check if {challenge2} is on {recipient_company}''s radar."
    - Add context to timing: "Many companies in your industry are finalizing their approach to this challenge for the coming quarter."
    - Reference the video: "I''ve created a quick planning video showing how our {solution2} is helping similar organizations prepare."
    - Add credibility with specific example: "The video includes how we helped {campaign_social_proof2} right before their quarterly planning, with immediate impact."
    - Close with a time-sensitive offer: "If addressing this is on your roadmap, {tantalizing_offer2} could be valuable for {recipient_company} in the next few weeks."
    - WRITING RULES: Use authentic timing elements, not false urgency. Be helpful about planning cycles. Keep tone conversational and respectful. Make offer relevant to timing.',
    'Q3 planning: customer churn solutions for your company',
    'Hey Tom, Q3 planning is right around the corner, and I wanted to check if customer churn is on your company''s radar.

Many companies in your industry are finalizing their approach to this challenge for the coming quarter.

I had reached out about our predictive retention platform and how it''s helping similar organizations.

We just helped Intercom identify 68% of at-risk accounts before they showed any obvious signs of churning right before their quarterly planning, with immediate impact.

If addressing this is on your roadmap, would a quick demo of our early warning system be helpful for your company in the next few weeks? {cta_url}',
    'Planning video: customer churn solutions for your company',
    'Hey Tom, Q3 planning is right around the corner, and I wanted to check if customer churn is on your company''s radar.

Many companies in your industry are finalizing their approach to this challenge for the coming quarter.

I''ve created a quick planning video showing how our predictive retention platform is helping similar organizations prepare.

The video includes how we helped Intercom identify 68% of at-risk accounts before they showed any obvious signs of churning right before their quarterly planning, with immediate impact.

If addressing this is on your roadmap, the video featuring our early warning system could be valuable for your company in the next few weeks. {cta_url}',
    'Kate Miller',
    'Tom Jackson'
),
(
    'default', 
    'Test 27: Benefit Reinforcement', 
    'Emphasizes specific benefits with credibility reinforcement',
    '- Keep it under 50 words total.
    - Begin with specific benefit: "Hey {recipient_first_name}, when we analyzed companies similar to {recipient_company}, we found they reduced {challenge2} costs by an average of 34%."
    - Add context to benefit: "This translated to approximately $245K in annual savings while improving quality metrics."
    - Reference previous message briefly: "I had reached out about our {solution2}, which is specifically designed to deliver these results."
    - Add credibility with specific example: "Just last month, we helped {campaign_social_proof2}, exceeding their initial expectations."
    - Close with a direct question: "Would a 15-minute conversation about {tantalizing_offer2} be valuable for {recipient_company}? I promise to keep it focused and practical."
    - WRITING RULES: Focus on specific, quantifiable benefits. Use real numbers where possible. Keep follow-up reference brief. Be direct but respectful about next steps.', 
    '34% reduction in {challenge2} costs for {recipient_company}',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Video: 34% reduction in {challenge2} costs for {recipient_company}',
    '- Keep it under 50 words total.
    - Begin with specific benefit: "Hey {recipient_first_name}, when we analyzed companies similar to {recipient_company}, we found they reduced {challenge2} costs by an average of 34%."
    - Add context to benefit: "This translated to approximately $245K in annual savings while improving quality metrics."
    - Reference the video: "I''ve created a quick video showing how our {solution2} delivers these specific results."
    - Add credibility with specific example: "The video includes how we helped {campaign_social_proof2}, exceeding their initial expectations."
    - Close with a direct question: "Would {tantalizing_offer2} be valuable for {recipient_company}? The video takes just 2 minutes to watch."
    - WRITING RULES: Focus on specific, quantifiable benefits. Use real numbers where possible. Keep video reference concise. Be direct but respectful about next steps.',
    '34% reduction in data security costs for HealthTech',
    'Hey Chris, when we analyzed companies similar to HealthTech, we found they reduced data security costs by an average of 34%.

This translated to approximately $245K in annual savings while improving quality metrics.

I had reached out about our unified security and compliance platform, which is specifically designed to deliver these results.

Just last month, we helped Cigna reduce security incidents by 82% while automating 94% of HIPAA reporting, exceeding their initial expectations.

Would a 15-minute conversation about how we could implement similar automation at HealthTech be valuable for HealthTech? I promise to keep it focused and practical. {cta_url}',
    'Video: 34% reduction in data security costs for HealthTech',
    'Hey Chris, when we analyzed companies similar to HealthTech, we found they reduced data security costs by an average of 34%.

This translated to approximately $245K in annual savings while improving quality metrics.

I''ve created a quick video showing how our unified security and compliance platform delivers these specific results.

The video includes how we helped Cigna reduce security incidents by 82% while automating 94% of HIPAA reporting, exceeding their initial expectations.

Would a demo of how we could implement similar automation at HealthTech be valuable for HealthTech? The video takes just 2 minutes to watch. {cta_url}',
    'Melissa Chen',
    'Chris Taylor'
),
(
    'default', 
    'Test 28: New Problem Introduction', 
    'Introduces related new problem to reignite interest',
    '- Keep it under 50 words total.
    - Begin with a new problem: "Hey {recipient_first_name}, we''ve noticed a new trend affecting companies like {recipient_company} - {challenge2} is now often complicated by data integration issues."
    - Explain impact of combined problems: "When these challenges occur together, they typically increase costs by 47% and create significant operational bottlenecks."
    - Reference previous message briefly: "I had reached out about our {solution2}, which actually addresses both issues simultaneously."
    - Add credibility with specific example: "We recently helped {campaign_social_proof2}, solving both challenges with one integrated approach."
    - Close with a helpful question: "Has {recipient_company} been experiencing these combined challenges? I''d be happy to share {tantalizing_offer2} if helpful."
    - WRITING RULES: Focus on the new problem, not the follow-up. Provide valuable insights. Keep tone helpful and consultative. Make response feel beneficial to them.', 
    'New trend affecting {challenge2} at {recipient_company}',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Video: New trend affecting {challenge2} at {recipient_company}',
    '- Keep it under 50 words total.
    - Begin with a new problem: "Hey {recipient_first_name}, we''ve noticed a new trend affecting companies like {recipient_company} - {challenge2} is now often complicated by data integration issues."
    - Explain impact of combined problems: "When these challenges occur together, they typically increase costs by 47% and create significant operational bottlenecks."
    - Reference the video: "I''ve created a quick video showing how our {solution2} addresses both issues simultaneously."
    - Add credibility with specific example: "The video demonstrates how we helped {campaign_social_proof2}, solving both challenges with one integrated approach."
    - Close with a helpful question: "Has {recipient_company} been experiencing these combined challenges? The video explaining {tantalizing_offer2} might be useful."
    - WRITING RULES: Focus on the new problem, not the follow-up. Provide valuable insights. Keep tone helpful and consultative. Make response feel beneficial to them.',
    'New trend affecting pipeline visibility at your company',
    'Hey Natalie, we''ve noticed a new trend affecting companies like your company - pipeline visibility is now often complicated by data integration issues.

When these challenges occur together, they typically increase costs by 47% and create significant operational bottlenecks.

I had reached out about our pipeline forecasting platform, which actually addresses both issues simultaneously.

We recently helped Workday improve forecast accuracy by 43% while cutting data preparation time by 67%, solving both challenges with one integrated approach.

Has your company been experiencing these combined challenges? I''d be happy to share some specific solutions we''ve implemented if helpful. {cta_url}',
    'Video: New trend affecting pipeline visibility at your company',
    'Hey Natalie, we''ve noticed a new trend affecting companies like your company - pipeline visibility is now often complicated by data integration issues.

When these challenges occur together, they typically increase costs by 47% and create significant operational bottlenecks.

I''ve created a quick video showing how our pipeline forecasting platform addresses both issues simultaneously.

The video demonstrates how we helped Workday improve forecast accuracy by 43% while cutting data preparation time by 67%, solving both challenges with one integrated approach.

Has your company been experiencing these combined challenges? The video explaining our integrated solution might be useful. {cta_url}',
    'Ryan Kim',
    'Natalie Martinez'
),
(
    'default', 
    'Test 29: Social Proof Enhancement', 
    'Adds strong new social proof to reinforce credibility',
    '- Keep it under 50 words total.
    - Begin with new social proof: "Hey {recipient_first_name}, I thought you''d be interested to know that [Major Company] just became our client after facing similar {challenge2} challenges to {recipient_company}."
    - Share specific results: "Within just 30 days, they''ve seen a 41% improvement and are now expanding the implementation across their organization."
    - Reference previous message briefly: "I had reached out about our {solution2} and how it might help {recipient_company} in similar ways."
    - Add more specific credibility: "They''re particularly impressed with how quickly they {campaign_social_proof2}, which was their main priority."
    - Close with a simple question: "Would you be interested in {tantalizing_offer2} to see if we could deliver similar results for {recipient_company}?"
    - WRITING RULES: Focus on the impressive new client, not the follow-up. Be specific about results. Keep tone informative and helpful. Make the offer feel more validated by new proof.', 
    '[Major Company] results: Solving {challenge2} like {recipient_company}',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Video: [Major Company] solving {challenge2} like {recipient_company}',
    '- Keep it under 50 words total.
    - Begin with new social proof: "Hey {recipient_first_name}, I thought you''d be interested to know that [Major Company] just became our client after facing similar {challenge2} challenges to {recipient_company}."
    - Share specific results: "Within just 30 days, they''ve seen a 41% improvement and are now expanding the implementation across their organization."
    - Reference the video: "I''ve created a quick video case study showing exactly how our {solution2} delivered these results."
    - Add more specific credibility: "The video shows how they {campaign_social_proof2}, which was their main priority."
    - Close with a simple question: "Would you be interested in {tantalizing_offer2} to see if we could deliver similar results for {recipient_company}? The video is worth a quick look."
    - WRITING RULES: Focus on the impressive new client, not the follow-up. Be specific about results. Keep tone informative and helpful. Make the offer feel more validated by new proof.',
    'Salesforce results: Solving client setup like GreenTech',
    'Hey Lisa, I thought you''d be interested to know that Salesforce just became our client after facing similar client setup challenges to GreenTech.

Within just 30 days, they''ve seen a 41% improvement and are now expanding the implementation across their organization.

I had reached out about our no-code implementation platform and how it might help GreenTech in similar ways.

They''re particularly impressed with how quickly they reduced setup time by 72% while eliminating 90% of developer tickets, which was their main priority.

Would you be interested in seeing exactly how they configured their workflow to see if we could deliver similar results for GreenTech? {cta_url}',
    'Video: Salesforce solving client setup like GreenTech',
    'Hey Lisa, I thought you''d be interested to know that Salesforce just became our client after facing similar client setup challenges to GreenTech.

Within just 30 days, they''ve seen a 41% improvement and are now expanding the implementation across their organization.

I''ve created a quick video case study showing exactly how our no-code implementation platform delivered these results.

The video shows how they reduced setup time by 72% while eliminating 90% of developer tickets, which was their main priority.

Would you be interested in seeing exactly how they configured their workflow to see if we could deliver similar results for GreenTech? The video is worth a quick look. {cta_url}',
    'Eric Johnson',
    'Lisa Wagner'
),
(
    'default', 
    'Test 30: Brief Check-in', 
    'Ultra-short check-in that respects time with clear value',
    '- Keep it under 30 words total.
    - Begin with brief check-in: "Hey {recipient_first_name}, just a quick check-in about {challenge2} at {recipient_company}."
    - Add immediate value: "We just helped another company in your industry {solution2} with impressive results."
    - Reference context succinctly: "They achieved {campaign_social_proof2} in just 45 days."
    - Close directly with clear value: "Would {tantalizing_offer2} be helpful for your team? Happy to share details if interested."
    - WRITING RULES: Be extremely concise. Respect their time visibly. Add genuine value in few words. Make response incredibly easy and low-friction.', 
    'Quick check-in: {challenge2} solutions for {recipient_company}',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Quick video: {challenge2} solutions for {recipient_company}',
    '- Keep it under 30 words total.
    - Begin with brief check-in: "Hey {recipient_first_name}, just a quick check-in about {challenge2} at {recipient_company}."
    - Reference the video succinctly: "Created a 1-minute video showing how we helped another company {solution2}."
    - Add immediate value: "They achieved {campaign_social_proof2} in just 45 days."
    - Close directly with clear value: "Would {tantalizing_offer2} be helpful? The video shows exactly how."
    - WRITING RULES: Be extremely concise. Respect their time visibly. Add genuine value in few words. Make response incredibly easy and low-friction.',
    'Quick check-in: cloud costs solutions for your company',
    'Hey Olivia, just a quick check-in about cloud costs at your company.

We just helped another company in your industry cut AWS spend by 42% without performance impact with impressive results.

They achieved $430K in annual savings while maintaining all performance metrics in just 45 days.

Would a brief review of your current setup be helpful for your team? Happy to share details if interested. {cta_url}',
    'Quick video: cloud costs solutions for your company',
    'Hey Olivia, just a quick check-in about cloud costs at your company.

Created a 1-minute video showing how we helped another company cut AWS spend by 42% without performance impact.

They achieved $430K in annual savings while maintaining all performance metrics in just 45 days.

Would a brief review of your current setup be helpful? The video shows exactly how. {cta_url}',
    'Marcus Brown',
    'Olivia Chen'
),
(
    'default', 
    'Test 31: Resource Invitation', 
    'Invites to specific resource with direct value',
    '- Keep it under 50 words total.
    - Begin with resource invitation: "Hey {recipient_first_name}, I''m inviting a small group of {recipient_company}-like companies to an exclusive workshop on solving {challenge2} effectively."
    - Explain specific value: "The session will cover our proven approach to {solution2}, with practical takeaways you can implement immediately."
    - Reference previous message briefly: "I had reached out about helping {recipient_company} with this challenge, and thought this might be a low-pressure way to explore the topic."
    - Add credibility with specific example: "Our last workshop helped attendees {campaign_social_proof2} within weeks of applying the methods."
    - Close with simple RSVP: "Would you be interested in {tantalizing_offer2}? Spots are limited, but I''d be happy to reserve one for {recipient_company}."
    - WRITING RULES: Make the resource feel exclusive but accessible. Keep follow-up reference minimal. Focus on practical value. Make RSVP easy and low-pressure.', 
    'Invitation: Exclusive {challenge2} workshop for {recipient_company}',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Video invitation: {challenge2} workshop for {recipient_company}',
    '- Keep it under 50 words total.
    - Begin with resource invitation: "Hey {recipient_first_name}, I''m inviting a small group of {recipient_company}-like companies to an exclusive workshop on solving {challenge2} effectively."
    - Reference the video: "I''ve created a quick preview video showing the exact strategies we''ll cover for {solution2}."
    - Explain specific value: "The video includes practical takeaways you can implement immediately, even if you don''t attend."
    - Add credibility with specific example: "Our approach has helped companies {campaign_social_proof2} within weeks of applying the methods."
    - Close with simple RSVP: "Would you be interested in {tantalizing_offer2}? The video gives you a taste of what to expect."
    - WRITING RULES: Make the resource feel exclusive but accessible. Focus on practical value. Make the video a helpful preview. Make RSVP easy and low-pressure.',
    'Invitation: Exclusive hiring challenges workshop for TalentBridge',
    'Hey Jason, I''m inviting a small group of TalentBridge-like companies to an exclusive workshop on solving hiring challenges effectively.

The session will cover our proven approach to crafting hiring content focused on growth and development rather than just compensation, with practical takeaways you can implement immediately.

I had reached out about helping TalentBridge with this challenge, and thought this might be a low-pressure way to explore the topic.

Our last workshop helped attendees increase quality applications by 35% within weeks of applying the methods.

Would you be interested in joining us next Thursday? Spots are limited, but I''d be happy to reserve one for TalentBridge. {cta_url}',
    'Video invitation: hiring challenges workshop for TalentBridge',
    'Hey Jason, I''m inviting a small group of TalentBridge-like companies to an exclusive workshop on solving hiring challenges effectively.

I''ve created a quick preview video showing the exact strategies we''ll cover for crafting hiring content focused on growth and development rather than just compensation.

The video includes practical takeaways you can implement immediately, even if you don''t attend.

Our approach has helped companies increase quality applications by 35% within weeks of applying the methods.

Would you be interested in joining us next Thursday? The video gives you a taste of what to expect. {cta_url}',
    'Hannah Kim',
    'Jason Lee'
),
(
    'default', 
    'Test 32: Direct Question Reminder', 
    'Asks direct question with clear commitment to value',
    '- Keep it under 50 words total.
    - Begin with direct question: "Hey {recipient_first_name}, I''m curious - is {challenge2} still a priority for {recipient_company} this quarter?"
    - Add context to question: "We''ve seen this rise to the top of the priority list for many companies in your industry recently."
    - Reference previous message briefly: "I had reached out about our {solution2} and was wondering if timing might be better now."
    - Add credibility with specific commitment: "I''m committed to helping you {campaign_social_proof2} - we''ve done this successfully for similar companies."
    - Close with clear value proposition: "Would {tantalizing_offer2} be valuable? I promise to keep it focused on your specific situation at {recipient_company}."
    - WRITING RULES: Make the question genuine and non-pressuring. Show authentic interest. Keep the follow-up reference minimal. Focus on their priorities, not yours.', 
    'Question: Is {challenge2} a priority for {recipient_company} now?',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Video: Is {challenge2} a priority for {recipient_company} now?',
    '- Keep it under 50 words total.
    - Begin with direct question: "Hey {recipient_first_name}, I''m curious - is {challenge2} still a priority for {recipient_company} this quarter?"
    - Add context to question: "We''ve seen this rise to the top of the priority list for many companies in your industry recently."
    - Reference the video: "I''ve created a quick video showing how our {solution2} is helping similar companies right now."
    - Add credibility with specific commitment: "The video demonstrates exactly how we''ve helped others {campaign_social_proof2} successfully."
    - Close with clear value proposition: "Would {tantalizing_offer2} be valuable? The video is tailored to companies like {recipient_company}."
    - WRITING RULES: Make the question genuine and non-pressuring. Show authentic interest. Keep the video reference helpful. Focus on their priorities, not yours.',
    'Question: Is compliance checking a priority for your company now?',
    'Hey Andre, I''m curious - is compliance checking still a priority for your company this quarter?

We''ve seen this rise to the top of the priority list for many companies in your industry recently.

I had reached out about our automated compliance platform and was wondering if timing might be better now.

I''m committed to helping you cut compliance checks by 60% while improving accuracy significantly - we''ve done this successfully for similar companies.

Would a quick demo focused on your specific compliance requirements be valuable? I promise to keep it focused on your specific situation at your company. {cta_url}',
    'Video: Is compliance checking a priority for your company now?',
    'Hey Andre, I''m curious - is compliance checking still a priority for your company this quarter?

We''ve seen this rise to the top of the priority list for many companies in your industry recently.

I''ve created a quick video showing how our automated compliance platform is helping similar companies right now.

The video demonstrates exactly how we''ve helped others cut compliance checks by 60% while improving accuracy significantly successfully.

Would a quick demo focused on your specific compliance requirements be valuable? The video is tailored to companies like your company. {cta_url}',
    'Patricia Wilson',
    'Andre Johnson'
),
(
    'default', 
    'Test 33: Alternative Solution Offer', 
    'Offers different approach to same problem',
    '- Keep it under 50 words total.
    - Begin with alternative approach: "Hey {recipient_first_name}, since I last reached out, we''ve developed a different approach to solving {challenge2} for companies like {recipient_company}."
    - Explain new solution briefly: "Instead of our full platform, our new {solution2} is perfect for teams that want to start smaller and expand later."
    - Add specific benefit: "This approach has helped similar organizations {campaign_social_proof2} with less upfront commitment."
    - Highlight flexibility: "It''s designed to be more flexible and adaptable to your specific needs at {recipient_company}."
    - Close with simple option: "Would {tantalizing_offer2} be a better fit for your current situation? Happy to share details if so."
    - WRITING RULES: Focus on the new option, not the follow-up. Emphasize flexibility and lower commitment. Keep tone helpful and understanding. Make response feel like choosing their best path.', 
    'Alternative approach to {challenge2} for {recipient_company}',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Video: Alternative approach to {challenge2} for {recipient_company}',
    '- Keep it under 50 words total.
    - Begin with alternative approach: "Hey {recipient_first_name}, since I last reached out, we''ve developed a different approach to solving {challenge2} for companies like {recipient_company}."
    - Explain new solution briefly: "Instead of our full platform, our new {solution2} is perfect for teams that want to start smaller and expand later."
    - Reference the video: "I''ve created a quick video demoing this streamlined approach in action."
    - Add specific benefit: "The video shows how this has helped similar organizations {campaign_social_proof2} with less upfront commitment."
    - Close with simple option: "Would {tantalizing_offer2} be a better fit for your current situation? The video is just 2 minutes long."
    - WRITING RULES: Focus on the new option, not the follow-up. Emphasize flexibility and lower commitment. Keep tone helpful and understanding. Make response feel like choosing their best path.',
    'Alternative approach to attribution for your company',
    'Hey Emma, since I last reached out, we''ve developed a different approach to solving attribution for companies like your company.

Instead of our full platform, our new attribution starter kit is perfect for teams that want to start smaller and expand later.

This approach has helped similar organizations get 80% of the insights with just 30% of the implementation effort with less upfront commitment.

It''s designed to be more flexible and adaptable to your specific needs at your company.

Would a lighter-touch implementation be a better fit for your current situation? Happy to share details if so. {cta_url}',
    'Video: Alternative approach to attribution for your company',
    'Hey Emma, since I last reached out, we''ve developed a different approach to solving attribution for companies like your company.

Instead of our full platform, our new attribution starter kit is perfect for teams that want to start smaller and expand later.

I''ve created a quick video demoing this streamlined approach in action.

The video shows how this has helped similar organizations get 80% of the insights with just 30% of the implementation effort with less upfront commitment.

Would a lighter-touch implementation be a better fit for your current situation? The video is just 2 minutes long. {cta_url}',
    'David Garcia',
    'Emma Johnson'
),
(
    'default', 
    'Test 34: Industry News Hook', 
    'Uses recent news to reconnect with relevance',
    '- Keep it under 50 words total.
    - Begin with industry news: "Hey {recipient_first_name}, I saw the recent industry news about [relevant regulatory change/technology shift] and immediately thought about {recipient_company}''s {challenge2} situation."
    - Connect news to their challenge: "This development will likely impact how companies in your space approach this challenge going forward."
    - Reference previous message briefly: "I had reached out about our {solution2}, which is already designed to address these new requirements."
    - Add credibility with specific example: "We''re helping several companies {campaign_social_proof2} in light of these changes."
    - Close with helpful offer: "Would {tantalizing_offer2} be valuable for {recipient_company} given this new development? Happy to discuss the implications."
    - WRITING RULES: Use genuine, recent news that truly affects them. Focus on helping them navigate the change. Keep follow-up reference minimal. Make offer directly relevant to the news.', 
    'Industry news impact on {recipient_company}''s {challenge2} approach',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Video: Industry changes affecting {recipient_company}''s {challenge2}',
    '- Keep it under 50 words total.
    - Begin with industry news: "Hey {recipient_first_name}, I saw the recent industry news about [relevant regulatory change/technology shift] and immediately thought about {recipient_company}''s {challenge2} situation."
    - Connect news to their challenge: "This development will likely impact how companies in your space approach this challenge going forward."
    - Reference the video: "I''ve created a quick video analysis of how our {solution2} addresses these new requirements."
    - Add credibility with specific example: "The video shows how we''re helping several companies {campaign_social_proof2} in light of these changes."
    - Close with helpful offer: "Would {tantalizing_offer2} be valuable for {recipient_company} given this new development? The video explains the key implications."
    - WRITING RULES: Use genuine, recent news that truly affects them. Focus on helping them navigate the change. Keep the video focused on valuable insights. Make offer directly relevant to the news.',
    'Industry news impact on your company''s customer acquisition approach',
    'Hey Sarah, I saw the recent industry news about Google''s cookie deprecation timeline and immediately thought about your company''s customer acquisition situation.

This development will likely impact how companies in your space approach this challenge going forward.

I had reached out about our zero-party data platform, which is already designed to address these new requirements.

We''re helping several companies maintain acquisition performance while reducing third-party data dependence by 85% in light of these changes.

Would a strategy session on adapting to the cookieless future be valuable for your company given this new development? Happy to discuss the implications. {cta_url}',
    'Video: Industry changes affecting your company''s customer acquisition',
    'Hey Sarah, I saw the recent industry news about Google''s cookie deprecation timeline and immediately thought about your company''s customer acquisition situation.

This development will likely impact how companies in your space approach this challenge going forward.

I''ve created a quick video analysis of how our zero-party data platform addresses these new requirements.

The video shows how we''re helping several companies maintain acquisition performance while reducing third-party data dependence by 85% in light of these changes.

Would a strategy session on adapting to the cookieless future be valuable for your company given this new development? The video explains the key implications. {cta_url}',
    'Tyler Williams',
    'Sarah Johnson'
),
(
    'default', 
    'Test 35: Simple Reminder', 
    'Ultra-friendly reminder with clear value and openness',
    '- Keep it under 50 words total.
    - Begin with friendly reminder: "Hey {recipient_first_name}, just floating this back to your inbox in case it got buried - I had reached out about {challenge2} solutions for {recipient_company}."
    - Add immediate value: "We''ve continued to refine our {solution2} and are seeing even better results for companies in your industry."
    - Include specific result: "Recent implementations have helped similar organizations {campaign_social_proof2} with minimal disruption."
    - Express understanding: "I know you''re busy, and timing might not have been right before."
    - Close with open-ended question: "Would {tantalizing_offer2} be more relevant now? Or is there a better time to reconnect about this?"
    - WRITING RULES: Be extremely friendly and understanding. Acknowledge their busy schedule. Add genuine new value. Make response options completely open-ended.', 
    'Floating back: {challenge2} solutions for {recipient_company}',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Quick video reminder: {challenge2} solutions for {recipient_company}',
    '- Keep it under 50 words total.
    - Begin with friendly reminder: "Hey {recipient_first_name}, just floating this back to your inbox in case it got buried - I had reached out about {challenge2} solutions for {recipient_company}."
    - Reference the video: "I''ve created a brief 2-minute video showing our latest {solution2} improvements and results."
    - Include specific result: "The video demonstrates how recent implementations have helped similar organizations {campaign_social_proof2}."
    - Express understanding: "I know you''re busy, and timing might not have been right before."
    - Close with open-ended question: "Would {tantalizing_offer2} be more relevant now? The video requires minimal time commitment."
    - WRITING RULES: Be extremely friendly and understanding. Acknowledge their busy schedule. Add genuine new value. Make response options completely open-ended.',
    'Floating back: AI data speed solutions for DataEdge',
    'Hey Robert, just floating this back to your inbox in case it got buried - I had reached out about AI data speed solutions for DataEdge.

We''ve continued to refine our ultra-fast analytics platform and are seeing even better results for companies in your industry.

Recent implementations have helped similar organizations process key models 300% faster while using 40% less computing resources with minimal disruption.

I know you''re busy, and timing might not have been right before.

Would a quick demo of the platform be more relevant now? Or is there a better time to reconnect about this? {cta_url}',
    'Quick video reminder: AI data speed solutions for DataEdge',
    'Hey Robert, just floating this back to your inbox in case it got buried - I had reached out about AI data speed solutions for DataEdge.

I''ve created a brief 2-minute video showing our latest ultra-fast analytics platform improvements and results.

The video demonstrates how recent implementations have helped similar organizations process key models 300% faster while using 40% less computing resources.

I know you''re busy, and timing might not have been right before.

Would a quick demo of the platform be more relevant now? The video requires minimal time commitment. {cta_url}',
    'Rachel Kim',
    'Robert Chen'
),
(
    'default', 
    'Test 36: Helpful Content', 
    'Shares free helpful content with subtle reconnection',
    '- Keep it under 50 words total.
    - Begin with helpful content: "Hey {recipient_first_name}, I just published a guide on solving {challenge2} that I thought might be helpful for {recipient_company}."
    - Explain specific value: "It includes 5 practical strategies that don''t require any special tools or significant resources to implement."
    - Add immediate proof: "One company using just the first strategy experienced {campaign_social_proof2} in less than 30 days."
    - Make it completely free: "I''m sharing this guide freely with no obligations - it''s packed with actionable advice regardless of whether you use our {solution2}."
    - Close with genuine offer: "Would {tantalizing_offer2} be useful for your team? Happy to send it your way if so."
    - WRITING RULES: Focus entirely on the genuinely helpful content. Make it truly free with no strings attached. Keep any mention of previous outreach minimal or absent. Make it easy to say yes.', 
    'Free guide: Solving {challenge2} for companies like {recipient_company}',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Free video guide: Solving {challenge2} for {recipient_company}',
    '- Keep it under 50 words total.
    - Begin with helpful content: "Hey {recipient_first_name}, I just published a video guide on solving {challenge2} that I thought might be helpful for {recipient_company}."
    - Explain specific value: "The 4-minute video includes 5 practical strategies that don''t require any special tools or significant resources."
    - Reference the video content: "I demonstrate how one company using just the first strategy experienced {campaign_social_proof2} in less than 30 days."
    - Make it completely free: "I''m sharing this video freely with no obligations - it''s packed with actionable advice regardless of whether you use our {solution2}."
    - Close with genuine offer: "Would {tantalizing_offer2} be useful for your team? Just let me know and I''ll send it right over."
    - WRITING RULES: Focus entirely on the genuinely helpful content. Make it truly free with no strings attached. Keep any mention of previous outreach minimal or absent. Make it easy to say yes.',
    'Free guide: Solving remote onboarding for companies like your company',
    'Hey Jessica, I just published a guide on solving remote onboarding that I thought might be helpful for your company.

It includes 5 practical strategies that don''t require any special tools or significant resources to implement.

One company using just the first strategy experienced a 48% improvement in new hire productivity by week 4 in less than 30 days.

I''m sharing this guide freely with no obligations - it''s packed with actionable advice regardless of whether you use our digital onboarding platform.

Would this guide be useful for your team? Happy to send it your way if so. {cta_url}',
    'Free video guide: Solving remote onboarding for your company',
    'Hey Jessica, I just published a video guide on solving remote onboarding that I thought might be helpful for your company.

The 4-minute video includes 5 practical strategies that don''t require any special tools or significant resources.

I demonstrate how one company using just the first strategy experienced a 48% improvement in new hire productivity by week 4 in less than 30 days.

I''m sharing this video freely with no obligations - it''s packed with actionable advice regardless of whether you use our digital onboarding platform.

Would this video guide be useful for your team? Just let me know and I''ll send it right over. {cta_url}',
    'Daniel Park',
    'Jessica Miller'
),
(
    'default', 
    'Test 37: Testimonial Share', 
    'Shares powerful testimonial with reconnection',
    '- Keep it under 50 words total.
    - Begin with testimonial quote: "Hey {recipient_first_name}, "Their solution cut our {challenge2} challenges by 58% in just 6 weeks" - that''s what the [Role] at [Similar Company] just told us about our work together."
    - Add context to quote: "They were facing challenges very similar to what {recipient_company} might be experiencing."
    - Reference solution briefly: "Our {solution2} helped them {campaign_social_proof2} with minimal disruption to their workflow."
    - Express helpful intent: "I''m not sure if {recipient_company} is still working through similar challenges."
    - Close with simple offer: "Would {tantalizing_offer2} be valuable? Happy to share the full case study if you''re interested."
    - WRITING RULES: Lead with the actual testimonial quote. Focus on the similar company''s success, not on following up. Make the testimonial specific and credible. Keep tone helpful.', 
    'How [Similar Company] solved their {challenge2} challenges',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Video: How [Similar Company] solved their {challenge2} challenges',
    '- Keep it under 50 words total.
    - Begin with testimonial quote: "Hey {recipient_first_name}, "Their solution cut our {challenge2} challenges by 58% in just 6 weeks" - that''s what the [Role] at [Similar Company] just told us about our work together."
    - Add context to quote: "They were facing challenges very similar to what {recipient_company} might be experiencing."
    - Reference the video: "I''ve created a quick 2-minute video walkthrough of how our {solution2} delivered these results."
    - Add specific result: "The video shows exactly how they {campaign_social_proof2} with minimal workflow disruption."
    - Close with simple offer: "Would {tantalizing_offer2} be valuable for {recipient_company}? The video case study is quite insightful."
    - WRITING RULES: Lead with the actual testimonial quote. Focus on the similar company''s success, not on following up. Make the testimonial specific and credible. Keep tone helpful.',
    'How Atlassian solved their ticket automation challenges',
    'Hey James, "Their solution cut our ticket automation challenges by 58% in just 6 weeks" - that''s what the Head of Support at Atlassian just told us about our work together.

They were facing challenges very similar to what your company might be experiencing.

Our AI ticketing platform helped them resolve support issues 72% faster while maintaining 98% customer satisfaction with minimal disruption to their workflow.

I''m not sure if your company is still working through similar challenges.

Would a quick demo of how they configured the system be valuable? Happy to share the full case study if you''re interested. {cta_url}',
    'Video: How Atlassian solved their ticket automation challenges',
    'Hey James, "Their solution cut our ticket automation challenges by 58% in just 6 weeks" - that''s what the Head of Support at Atlassian just told us about our work together.

They were facing challenges very similar to what your company might be experiencing.

I''ve created a quick 2-minute video walkthrough of how our AI ticketing platform delivered these results.

The video shows exactly how they resolve support issues 72% faster while maintaining 98% customer satisfaction with minimal workflow disruption.

Would a quick demo of how they configured the system be valuable for your company? The video case study is quite insightful. {cta_url}',
    'Andrew Lee',
    'James Wilson'
),
(
    'default', 
    'Test 38: Problem Expansion', 
    'Expands understanding of the problem to create new interest',
    '- Keep it under 50 words total.
    - Begin with problem insight: "Hey {recipient_first_name}, I''ve been researching {challenge2} more deeply and discovered something interesting about how it impacts companies like {recipient_company}."
    - Share expanded understanding: "Most organizations only see the obvious symptoms, but our research shows the hidden effects actually cost 3.4x more in lost opportunities."
    - Reference previous message briefly: "I had reached out about our {solution2}, which addresses both the visible and hidden aspects of this challenge."
    - Add credibility with specific example: "We recently helped a similar company {campaign_social_proof2} by targeting these hidden factors first."
    - Close with helpful question: "Would {tantalizing_offer2} be valuable for {recipient_company}? I believe you''d find the expanded perspective useful."
    - WRITING RULES: Focus on genuinely enlightening problem expansion. Provide real insights about the problem. Keep follow-up reference minimal. Make offer directly tied to new understanding.', 
    'Hidden costs of {challenge2} at {recipient_company}',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Video: Hidden costs of {challenge2} at {recipient_company}',
    '- Keep it under 50 words total.
    - Begin with problem insight: "Hey {recipient_first_name}, I''ve been researching {challenge2} more deeply and discovered something interesting about how it impacts companies like {recipient_company}."
    - Share expanded understanding: "Most organizations only see the obvious symptoms, but our research shows the hidden effects actually cost 3.4x more in lost opportunities."
    - Reference the video: "I''ve created a quick video analysis explaining how our {solution2} addresses both visible and hidden aspects."
    - Add credibility with specific example: "The video shows how we helped a similar company {campaign_social_proof2} by targeting these hidden factors."
    - Close with helpful question: "Would {tantalizing_offer2} be valuable for {recipient_company}? The video offers an expanded perspective."
    - WRITING RULES: Focus on genuinely enlightening problem expansion. Provide real insights about the problem. Keep the video educational. Make offer directly tied to new understanding.',
    'Hidden costs of inventory forecasting at RetailPlus',
    'Hey Brian, I''ve been researching inventory forecasting more deeply and discovered something interesting about how it impacts companies like RetailPlus.

Most organizations only see the obvious symptoms, but our research shows the hidden effects actually cost 3.4x more in lost opportunities.

I had reached out about our predictive inventory system, which addresses both the visible and hidden aspects of this challenge.

We recently helped a similar company improve overall revenue by 7.2% while reducing inventory costs by 31% by targeting these hidden factors first.

Would a focused analysis of these hidden costs be valuable for RetailPlus? I believe you''d find the expanded perspective useful. {cta_url}',
    'Video: Hidden costs of inventory forecasting at RetailPlus',
    'Hey Brian, I''ve been researching inventory forecasting more deeply and discovered something interesting about how it impacts companies like RetailPlus.

Most organizations only see the obvious symptoms, but our research shows the hidden effects actually cost 3.4x more in lost opportunities.

I''ve created a quick video analysis explaining how our predictive inventory system addresses both visible and hidden aspects.

The video shows how we helped a similar company improve overall revenue by 7.2% while reducing inventory costs by 31% by targeting these hidden factors.

Would a focused analysis of these hidden costs be valuable for RetailPlus? The video offers an expanded perspective. {cta_url}',
    'Michelle Thompson',
    'Brian Clark'
),
(
    'default', 
    'Test 39: Final Value Offer', 
    'Provides exceptional value with natural closing',
    '- Keep it under 50 words total.
    - Begin with closing context: "Hey {recipient_first_name}, I''ll stop following up after this, but wanted to offer something valuable for {recipient_company} regarding {challenge2}."
    - Make exceptional offer: "I''ve prepared a custom 2-page analysis of how your specific industry is handling this challenge, with benchmarks and best practices."
    - Add specific value: "It includes exactly how top performers are achieving {campaign_social_proof2} while companies with similar profiles to {recipient_company} typically struggle."
    - Emphasize no obligation: "This analysis is yours to keep regardless of whether our {solution2} is relevant right now."
    - Close with simple question: "Would {tantalizing_offer2} be helpful? If not, I completely understand and wish you all the best."
    - WRITING RULES: Make the value offer exceptional and tailored. Be gracious about ending follow-up. Avoid any pressure. Make the free offer genuinely valuable regardless of response.', 
    'Final note: Custom {challenge2} analysis for {recipient_company}',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Final video: Custom {challenge2} analysis for {recipient_company}',
    '- Keep it under 50 words total.
    - Begin with closing context: "Hey {recipient_first_name}, I''ll stop following up after this, but wanted to offer something valuable for {recipient_company} regarding {challenge2}."
    - Reference the video: "I''ve created a custom 4-minute video analysis of how your specific industry is handling this challenge."
    - Add specific value: "The video shows exactly how top performers are achieving {campaign_social_proof2} while companies like {recipient_company} typically struggle."
    - Emphasize no obligation: "This analysis is yours regardless of whether our {solution2} is relevant right now."
    - Close with simple question: "Would {tantalizing_offer2} be helpful? If not, I completely understand and wish you all the best."
    - WRITING RULES: Make the value offer exceptional and tailored. Be gracious about ending follow-up. Avoid any pressure. Make the free video genuinely valuable regardless of response.',
    'Final note: Custom attribution analysis for MarketEdge',
    'Hey Mark, I''ll stop following up after this, but wanted to offer something valuable for MarketEdge regarding attribution.

I''ve prepared a custom 2-page analysis of how your specific industry is handling this challenge, with benchmarks and best practices.

It includes exactly how top performers are achieving 47% higher marketing ROI through advanced attribution while companies with similar profiles to MarketEdge typically struggle.

This analysis is yours to keep regardless of whether our multi-touch attribution platform is relevant right now.

Would a brief call to walk through the findings be helpful? If not, I completely understand and wish you all the best. {cta_url}',
    'Final video: Custom attribution analysis for MarketEdge',
    'Hey Mark, I''ll stop following up after this, but wanted to offer something valuable for MarketEdge regarding attribution.

I''ve created a custom 4-minute video analysis of how your specific industry is handling this challenge.

The video shows exactly how top performers are achieving 47% higher marketing ROI through advanced attribution while companies like MarketEdge typically struggle.

This analysis is yours regardless of whether our multi-touch attribution platform is relevant right now.

Would a brief call to walk through the findings be helpful? If not, I completely understand and wish you all the best. {cta_url}',
    'Amanda Chen',
    'Mark Thompson'
),
(
    'default', 
    'Test 40: Availability Update', 
    'Creates soft urgency with timing update',
    '- Keep it under 50 words total.
    - Begin with availability update: "Hey {recipient_first_name}, I wanted to let you know I have 3 openings next week to help companies like {recipient_company} with {challenge2}."
    - Explain specific timing: "Based on current demand, these might be the last slots available this quarter for our complimentary strategy sessions."
    - Reference solution value briefly: "These sessions focus on implementing our {solution2} to achieve results like {campaign_social_proof2}."
    - Add credibility with timing context: "I''m reaching out now because these sessions have been filling up quickly, and I wanted to ensure {recipient_company} had the opportunity."
    - Close with simple timing question: "Would you be interested in {tantalizing_offer2} while spots are still available? I''ve set aside Tuesday at 2pm specifically."
    - WRITING RULES: Make availability limit real and non-pressuring. Focus on helping them, not selling to them. Keep tone helpful and considerate. Make the timing specific but flexible.', 
    'Limited slots: {challenge2} session for {recipient_company}',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Video + limited slots: {challenge2} session for {recipient_company}',
    '- Keep it under 50 words total.
    - Begin with availability update: "Hey {recipient_first_name}, I wanted to let you know I have 3 openings next week to help companies like {recipient_company} with {challenge2}."
    - Reference the video: "I''ve created a quick 2-minute video showing exactly what we cover in these complimentary strategy sessions."
    - Explain specific value: "The video demonstrates how our {solution2} helps companies achieve results like {campaign_social_proof2}."
    - Add credibility with timing context: "These sessions have been filling up quickly, and I wanted to ensure {recipient_company} had the opportunity."
    - Close with simple timing question: "Would you be interested in {tantalizing_offer2} while spots are still available? The video gives you a preview of what to expect."
    - WRITING RULES: Make availability limit real and non-pressuring. Focus on helping them, not selling to them. Keep tone helpful and considerate. Make the timing specific but flexible.',
    'Limited slots: customer churn session for your company',
    'Hey Tom, I wanted to let you know I have 3 openings next week to help companies like your company with customer churn.

Based on current demand, these might be the last slots available this quarter for our complimentary strategy sessions.

These sessions focus on implementing our predictive churn platform to achieve results like identifying 78% of at-risk customers before they show visible warning signs.

I''m reaching out now because these sessions have been filling up quickly, and I wanted to ensure your company had the opportunity.

Would you be interested in a 30-minute session while spots are still available? I''ve set aside Tuesday at 2pm specifically. {cta_url}',
    'Video + limited slots: customer churn session for your company',
    'Hey Tom, I wanted to let you know I have 3 openings next week to help companies like your company with customer churn.

I''ve created a quick 2-minute video showing exactly what we cover in these complimentary strategy sessions.

The video demonstrates how our predictive churn platform helps companies achieve results like identifying 78% of at-risk customers before they show visible warning signs.

These sessions have been filling up quickly, and I wanted to ensure your company had the opportunity.

Would you be interested in a 30-minute session while spots are still available? The video gives you a preview of what to expect. {cta_url}',
    'Kate Miller',
    'Tom Jackson'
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
    'Test 41: Value Reinforcement', 
    'Reinforces ROI value with recent data',
    '- Keep it under 50 words total.
    - Begin with ROI value: "Hey {recipient_first_name}, I wanted to share that companies implementing our {solution3} for {challenge3} are now seeing 63% ROI within 90 days."
    - Add specific data point: "This is a 28% improvement from our previous metrics when I reached out earlier about similar challenges at {recipient_company}."
    - Highlight recent improvement: "Our latest platform update has accelerated results significantly through improved implementation."
    - Add credibility with specific example: "One client recently {campaign_social_proof3} - a record time-to-value for this solution."
    - Close with clear value question: "Would you be open to {tantalizing_offer3} to see if these accelerated results are achievable for {recipient_company}?"
    - WRITING RULES: Focus on improved results since last contact. Use specific numbers. Keep tone informative and value-focused. Make response easy with clear next steps.', 
    'Updated ROI data: 63% returns on {challenge3} solutions',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    'Video: 63% ROI on {challenge3} solutions within 90 days',
    '- Keep it under 50 words total.
    - Begin with ROI value: "Hey {recipient_first_name}, I wanted to share that companies implementing our {solution3} for {challenge3} are now seeing 63% ROI within 90 days."
    - Add specific data point: "This is a 28% improvement from our previous metrics when I reached out about similar challenges at {recipient_company}."
    - Reference the video: "I''ve created a quick video showing how our latest platform update has accelerated these results."
    - Add credibility with specific example: "The video includes how one client {campaign_social_proof3} - a record time-to-value for this solution."
    - Close with clear value question: "Would you be open to {tantalizing_offer3} to see if these accelerated results are achievable for {recipient_company}?"
    - WRITING RULES: Focus on improved results since last contact. Use specific numbers. Keep tone informative and value-focused. Make response easy with clear next steps.',
    'Updated ROI data: 63% returns on customer retention solutions',
    'Hey Michael, I wanted to share that companies implementing our predictive analytics platform for customer retention are now seeing 63% ROI within 90 days.

This is a 28% improvement from our previous metrics when I reached out earlier about similar challenges at TechGrowth.

Our latest platform update has accelerated results significantly through improved implementation.

One client recently reduced churn by 42% in just 6 weeks - a record time-to-value for this solution.

Would you be open to a quick demo to see if these accelerated results are achievable for TechGrowth? {cta_url}',
    'Video: 63% ROI on customer retention solutions within 90 days',
    'Hey Michael, I wanted to share that companies implementing our predictive analytics platform for customer retention are now seeing 63% ROI within 90 days.

This is a 28% improvement from our previous metrics when I reached out about similar challenges at TechGrowth.

I''ve created a quick video showing how our latest platform update has accelerated these results.

The video includes how one client reduced churn by 42% in just 6 weeks - a record time-to-value for this solution.

Would you be open to a quick demo to see if these accelerated results are achievable for TechGrowth? {cta_url}',
    'Sarah Johnson',
    'Michael Wong'
),
(
    'default', 
    'Test 42: Third-Party Validation', 
    'Uses analyst recognition to reinforce credibility',
    '- Keep it under 50 words total.
    - Begin with third-party validation: "Hey {recipient_first_name}, our {solution3} for {challenge3} was just recognized by [Gartner/Forrester/industry analyst] as a top performer in this category."
    - Share key recognition point: "They specifically highlighted our ability to help companies like {recipient_company} achieve results 37% faster than alternatives."
    - Reference previous outreach briefly: "I had reached out previously about how we could help with your specific challenges in this area."
    - Add credibility with analyst quote: "The analysis specifically noted that our clients {campaign_social_proof3} much more consistently than with competitive solutions."
    - Close with validated offer: "Would {tantalizing_offer3} be valuable to see what earned us this recognition? I can share the full report."
    - WRITING RULES: Focus on the third-party validation, not on following up. Use specific recognition details. Keep tone professional and factual. Make the offer directly tied to the validation.', 
    '[Analyst firm] recognizes our {challenge3} solution',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    'Video: [Analyst firm] recognition of our {challenge3} solution',
    '- Keep it under 50 words total.
    - Begin with third-party validation: "Hey {recipient_first_name}, our {solution3} for {challenge3} was just recognized by [Gartner/Forrester/industry analyst] as a top performer in this category."
    - Share key recognition point: "They specifically highlighted our ability to help companies like {recipient_company} achieve results 37% faster than alternatives."
    - Reference the video: "I''ve created a quick video highlighting the key findings from their analysis about our solution."
    - Add credibility with analyst finding: "The video covers how our clients {campaign_social_proof3} much more consistently than with competitive solutions."
    - Close with validated offer: "Would {tantalizing_offer3} be valuable? I can also share the full report."
    - WRITING RULES: Focus on the third-party validation, not on following up. Use specific recognition details. Keep tone professional and factual. Make the offer directly tied to the validation.',
    'Gartner recognizes our security dashboard solution',
    'Hey David, our unified security dashboard for board reporting challenges was just recognized by Gartner as a top performer in this category.

They specifically highlighted our ability to help companies like your company achieve results 37% faster than alternatives.

I had reached out previously about how we could help with your specific challenges in this area.

The analysis specifically noted that our clients reduce report creation time by 60% while improving board engagement much more consistently than with competitive solutions.

Would a brief walk-through of the dashboard be valuable to see what earned us this recognition? I can share the full report. {cta_url}',
    'Video: Gartner recognition of our security dashboard solution',
    'Hey David, our unified security dashboard for board reporting challenges was just recognized by Gartner as a top performer in this category.

They specifically highlighted our ability to help companies like your company achieve results 37% faster than alternatives.

I''ve created a quick video highlighting the key findings from their analysis about our solution.

The video covers how our clients reduce report creation time by 60% while improving board engagement much more consistently than with competitive solutions.

Would a brief walk-through of the dashboard be valuable? I can also share the full report. {cta_url}',
    'Jennifer Lee',
    'David Chen'
),
(
    'default', 
    'Test 43: Direct Question', 
    'Uses direct, targeted question to prompt response',
    '- Keep it under 50 words total.
    - Begin with direct question: "Hey {recipient_first_name}, which aspect of {challenge3} is currently the biggest pain point for {recipient_company}: Implementation time, accuracy, or cost efficiency?"
    - Add context to the question: "I''m curious because each company prioritizes these differently, and our {solution3} can be tailored accordingly."
    - Keep follow-up reference minimal: "I''ve reached out previously, but wanted to understand your specific priorities better."
    - Add credibility with specific customization: "For example, when a client prioritized implementation speed, we helped them {campaign_social_proof3} by adjusting our approach."
    - Close with clear purpose: "Would {tantalizing_offer3} make sense once I understand which aspect matters most to {recipient_company}?"
    - WRITING RULES: Make the question specific enough to prompt a substantive response. Limit options to 3-4 choices for easier reply. Show genuine interest in their priorities. Keep tone conversational.', 
    'Question about your {challenge3} priorities at {recipient_company}',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    'Video + Question: Your {challenge3} priorities at {recipient_company}',
    '- Keep it under 50 words total.
    - Begin with direct question: "Hey {recipient_first_name}, which aspect of {challenge3} is currently the biggest pain point for {recipient_company}: Implementation time, accuracy, or cost efficiency?"
    - Add context to the video: "I''ve created a short video showing how our {solution3} addresses each of these priorities differently."
    - Keep follow-up reference minimal: "I''ve reached out previously, but wanted to provide more targeted insights based on your specific needs."
    - Add specific customization example: "The video shows how when a client prioritized implementation speed, we helped them {campaign_social_proof3} by adjusting our approach."
    - Close with clear purpose: "Would {tantalizing_offer3} make sense once I understand which aspect matters most to {recipient_company}?"
    - WRITING RULES: Make the question specific enough to prompt a substantive response. Limit options to 3-4 choices for easier reply. Show genuine interest in their priorities. Keep tone conversational.',
    'Question about your CAC reduction priorities at TechStream',
    'Hey Samantha, which aspect of customer acquisition costs is currently the biggest pain point for TechStream: Targeting accuracy, conversion rates, or channel efficiency?

I''m curious because each company prioritizes these differently, and our AI targeting platform can be tailored accordingly.

I''ve reached out previously, but wanted to understand your specific priorities better.

For example, when a client prioritized targeting accuracy, we helped them identify high-intent prospects 3x earlier in the buying journey by adjusting our approach.

Would a conversation about what''s working for other companies in your space make sense once I understand which aspect matters most to TechStream? {cta_url}',
    'Video + Question: Your CAC reduction priorities at TechStream',
    'Hey Samantha, which aspect of customer acquisition costs is currently the biggest pain point for TechStream: Targeting accuracy, conversion rates, or channel efficiency?

I''ve created a short video showing how our AI targeting platform addresses each of these priorities differently.

I''ve reached out previously, but wanted to provide more targeted insights based on your specific needs.

The video shows how when a client prioritized targeting accuracy, we helped them identify high-intent prospects 3x earlier in the buying journey by adjusting our approach.

Would a conversation about what''s working for other companies in your space make sense once I understand which aspect matters most to TechStream? {cta_url}',
    'Alex Rodriguez',
    'Samantha Park'
),
(
    'default', 
    'Test 44: Recap Offer', 
    'Clear recap with simplified next steps',
    '- Keep it under 50 words total.
    - Begin with helpful recap: "Hey {recipient_first_name}, to recap my previous messages: Our {solution3} helps companies like {recipient_company} solve {challenge3} with measurable results."
    - Simplify the value proposition: "The bottom line: Our clients typically see 42% improvement within 90 days with minimal disruption to existing workflows."
    - Focus on one key benefit: "What sets us apart is our ability to help organizations {campaign_social_proof3}, which creates lasting benefits."
    - Make next step extremely easy: "I''ve simplified next steps: Just reply ''interested'' and I''ll send over {tantalizing_offer3} - no meeting required."
    - Close with understanding: "Does this approach to {challenge3} sound relevant to your goals at {recipient_company}?"
    - WRITING RULES: Be super concise in recapping previous messages. Make response ridiculously easy. Remove all friction from next steps. Keep tone helpful and accommodating.', 
    'Recap: {challenge3} solution for {recipient_company}',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    'Video recap: {challenge3} solution for {recipient_company}',
    '- Keep it under 50 words total.
    - Begin with helpful recap: "Hey {recipient_first_name}, to recap my previous messages: Our {solution3} helps companies like {recipient_company} solve {challenge3} with measurable results."
    - Reference the video: "I''ve created a quick 2-minute video that shows exactly how this works."
    - Focus on one key benefit: "The video highlights our ability to help organizations {campaign_social_proof3}, which creates lasting benefits."
    - Make next step extremely easy: "I''ve simplified next steps: Just reply ''interested'' and I''ll send over {tantalizing_offer3} - no meeting required."
    - Close with understanding: "Does this approach to {challenge3} sound relevant to your goals at {recipient_company}?"
    - WRITING RULES: Be super concise in recapping previous messages. Make response ridiculously easy. Remove all friction from next steps. Keep tone helpful and accommodating.',
    'Recap: customer churn solution for your company',
    'Hey Tom, to recap my previous messages: Our predictive retention platform helps companies like your company solve customer churn with measurable results.

The bottom line: Our clients typically see 42% improvement within 90 days with minimal disruption to existing workflows.

What sets us apart is our ability to help organizations identify 68% of at-risk accounts before they show any obvious signs of churning, which creates lasting benefits.

I''ve simplified next steps: Just reply ''interested'' and I''ll send over a quick demo of our early warning system - no meeting required.

Does this approach to customer churn sound relevant to your goals at your company? {cta_url}',
    'Video recap: customer churn solution for your company',
    'Hey Tom, to recap my previous messages: Our predictive retention platform helps companies like your company solve customer churn with measurable results.

I''ve created a quick 2-minute video that shows exactly how this works.

The video highlights our ability to help organizations identify 68% of at-risk accounts before they show any obvious signs of churning, which creates lasting benefits.

I''ve simplified next steps: Just reply ''interested'' and I''ll send over a quick demo of our early warning system - no meeting required.

Does this approach to customer churn sound relevant to your goals at your company? {cta_url}',
    'Kate Miller',
    'Tom Jackson'
),
(
    'default', 
    'Test 45: Final Resource Share', 
    'Offers valuable final resource with no strings',
    '- Keep it under 50 words total.
    - Begin with resource offer: "Hey {recipient_first_name}, as my final outreach, I''ve created a custom one-page guide for {recipient_company} on solving {challenge3} effectively."
    - Explain specific value: "It includes the 3 most successful approaches we''ve seen work for your industry, completely actionable without any special tools."
    - Make it truly free: "The guide is yours to keep with absolutely no obligation - it doesn''t even mention our {solution3}."
    - Add credibility with specific example: "One approach in the guide recently helped a similar organization {campaign_social_proof3} using internal resources."
    - Close with simple ask: "Would you like me to send over {tantalizing_offer3}? Just reply ''yes'' and I''ll share it right away, then stop following up."
    - WRITING RULES: Make the resource genuinely valuable. Be explicit about ending outreach. Remove all sales pressure. Make the request incredibly easy to fulfill. Keep tone helpful and consultative.', 
    'Custom {challenge3} guide for {recipient_company} (final outreach)',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    'Final video resource: Solving {challenge3} at {recipient_company}',
    '- Keep it under 50 words total.
    - Begin with resource offer: "Hey {recipient_first_name}, as my final outreach, I''ve created a custom 3-minute video guide for {recipient_company} on solving {challenge3} effectively."
    - Explain specific value: "The video covers the 3 most successful approaches we''ve seen work for your industry, completely actionable without any special tools."
    - Make it truly free: "This resource is yours with absolutely no obligation - it doesn''t even mention our {solution3}."
    - Add credibility with specific example: "One approach in the video recently helped a similar organization {campaign_social_proof3} using internal resources."
    - Close with simple ask: "Would you like me to send over {tantalizing_offer3}? Just reply ''yes'' and I''ll share it right away, then stop following up."
    - WRITING RULES: Make the resource genuinely valuable. Be explicit about ending outreach. Remove all sales pressure. Make the request incredibly easy to fulfill. Keep tone helpful and consultative.',
    'Custom data security guide for HealthTech (final outreach)',
    'Hey Chris, as my final outreach, I''ve created a custom one-page guide for HealthTech on solving data security costs effectively.

It includes the 3 most successful approaches we''ve seen work for your industry, completely actionable without any special tools.

The guide is yours to keep with absolutely no obligation - it doesn''t even mention our unified security and compliance platform.

One approach in the guide recently helped a similar organization reduce security incidents by 82% while automating 94% of HIPAA reporting using internal resources.

Would you like me to send over the implementation guide? Just reply ''yes'' and I''ll share it right away, then stop following up. {cta_url}',
    'Final video resource: Solving data security at HealthTech',
    'Hey Chris, as my final outreach, I''ve created a custom 3-minute video guide for HealthTech on solving data security costs effectively.

The video covers the 3 most successful approaches we''ve seen work for your industry, completely actionable without any special tools.

This resource is yours with absolutely no obligation - it doesn''t even mention our unified security and compliance platform.

One approach in the video recently helped a similar organization reduce security incidents by 82% while automating 94% of HIPAA reporting using internal resources.

Would you like me to send over the implementation guide? Just reply ''yes'' and I''ll share it right away, then stop following up. {cta_url}',
    'Melissa Chen',
    'Chris Taylor'
),
(
    'default', 
    'Test 46: Breaking News', 
    'Shares breaking industry news with direct implications',
    '- Keep it under 50 words total.
    - Begin with breaking news: "Hey {recipient_first_name}, breaking news: [Industry Publication] just released a report showing {challenge3} costs have increased 47% across your industry in the past 6 months."
    - Share immediate implications: "Companies like {recipient_company} are now spending an average of $280K more annually on this challenge than last year."
    - Reference solution briefly: "Our {solution3} is specifically designed to offset these rising costs through automation and optimization."
    - Add credibility with specific example: "Our clients are actually seeing costs decrease, with one recently {campaign_social_proof3} despite industry trends."
    - Close with timely offer: "Would you like {tantalizing_offer3} to see how these findings apply specifically to {recipient_company}? I can share the full report."
    - WRITING RULES: Use genuine, recent news relevant to their business. Focus on the implications, not on following up. Keep tone informative and helpful. Make offer directly tied to the news.', 
    'Breaking: {challenge3} costs up 47% across your industry',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    'Video: Breaking {challenge3} news affecting {recipient_company}',
    '- Keep it under 50 words total.
    - Begin with breaking news: "Hey {recipient_first_name}, breaking news: [Industry Publication] just released a report showing {challenge3} costs have increased 47% across your industry in the past 6 months."
    - Share immediate implications: "Companies like {recipient_company} are now spending an average of $280K more annually on this challenge than last year."
    - Reference the video: "I''ve created a quick video analysis showing how our {solution3} offsets these rising costs."
    - Add credibility with specific example: "The video explains how our clients are seeing costs decrease, with one recently {campaign_social_proof3} despite industry trends."
    - Close with timely offer: "Would you like {tantalizing_offer3} to see how these findings apply to {recipient_company}? I can also share the full report."
    - WRITING RULES: Use genuine, recent news relevant to their business. Focus on the implications, not on following up. Keep tone informative and helpful. Make offer directly tied to the news.',
    'Breaking: pipeline visibility costs up 47% across your industry',
    'Hey Natalie, breaking news: Forrester just released a report showing pipeline visibility costs have increased 47% across your industry in the past 6 months.

Companies like your company are now spending an average of $280K more annually on this challenge than last year.

Our pipeline forecasting platform is specifically designed to offset these rising costs through automation and optimization.

Our clients are actually seeing costs decrease, with one recently improving forecast accuracy by 43% while cutting data preparation time by 67% despite industry trends.

Would you like to see specific solutions we''ve implemented to see how these findings apply specifically to your company? I can share the full report. {cta_url}',
    'Video: Breaking pipeline visibility news affecting your company',
    'Hey Natalie, breaking news: Forrester just released a report showing pipeline visibility costs have increased 47% across your industry in the past 6 months.

Companies like your company are now spending an average of $280K more annually on this challenge than last year.

I''ve created a quick video analysis showing how our pipeline forecasting platform offsets these rising costs.

The video explains how our clients are seeing costs decrease, with one recently improving forecast accuracy by 43% while cutting data preparation time by 67% despite industry trends.

Would you like to see specific solutions we''ve implemented to see how these findings apply to your company? I can also share the full report. {cta_url}',
    'Ryan Kim',
    'Natalie Martinez'
),
(
    'default', 
    'Test 47: Short Video Demo', 
    'Offers custom 90-second video demo',
    '- Keep it under 50 words total.
    - Begin with video offer: "Hey {recipient_first_name}, I''ve created a 90-second video showing exactly how {recipient_company} could solve {challenge3} using our approach."
    - Explain video specificity: "The video is customized for your industry and shows the 3 key components that deliver the quickest ROI."
    - Add immediate value: "Even if our {solution3} isn''t right for you, the video outlines a framework you can apply with any solution."
    - Add credibility with specific example: "It includes the exact process that helped another client {campaign_social_proof3}, adapted for your specific situation."
    - Close with no-pressure ask: "Would {tantalizing_offer3} be helpful? Just reply ''send it'' and I''ll share the video instantly - no meeting required."
    - WRITING RULES: Make the video offer feel custom and high-value. Keep it extremely short (90 seconds). Remove all friction from response. Focus on helping, not selling. Make reply incredibly easy.', 
    '90-second custom video: Solving {challenge3} at {recipient_company}',
    'exclude_first_email',
    'send_email_3',
    TRUE,
    '90-second custom video: Solving {challenge3} at {recipient_company}',
    '- Keep it under 50 words total.
    - Begin with video offer: "Hey {recipient_first_name}, I''ve created a 90-second video showing exactly how {recipient_company} could solve {challenge3} using our approach."
    - Explain video specificity: "The video is customized for your industry and shows the 3 key components that deliver the quickest ROI."
    - Add immediate value: "Even if our {solution3} isn''t right for you, the video outlines a framework you can apply with any solution."
    - Add credibility with specific example: "It includes the exact process that helped another client {campaign_social_proof3}, adapted for your specific situation."
    - Close with no-pressure ask: "Would {tantalizing_offer3} be helpful? Just reply ''send it'' and I''ll share the video instantly - no meeting required."
    - WRITING RULES: Make the video offer feel custom and high-value. Keep it extremely short (90 seconds). Remove all friction from response. Focus on helping, not selling. Make reply incredibly easy.',
    '90-second custom video: Solving outreach scaling at TechGrowth',
    'Hey Michael, I''ve created a 90-second video showing exactly how TechGrowth could solve outreach scaling using our approach.

The video is customized for your industry and shows the 3 key components that deliver the quickest ROI.

Even if our AI-driven personalization engine isn''t right for you, the video outlines a framework you can apply with any solution.

It includes the exact process that helped another client achieve 3x email volume with 58% higher engagement rates, adapted for your specific situation.

Would the full report on outreach scaling be helpful? Just reply ''send it'' and I''ll share the video instantly - no meeting required. {cta_url}',
    '90-second custom video: Solving outreach scaling at TechGrowth',
    'Hey Michael, I''ve created a 90-second video showing exactly how TechGrowth could solve outreach scaling using our approach.

The video is customized for your industry and shows the 3 key components that deliver the quickest ROI.

Even if our AI-driven personalization engine isn''t right for you, the video outlines a framework you can apply with any solution.

It includes the exact process that helped another client achieve 3x email volume with 58% higher engagement rates, adapted for your specific situation.

Would the full report on outreach scaling be helpful? Just reply ''send it'' and I''ll share the video instantly - no meeting required. {cta_url}',
    'Sarah Johnson',
    'Michael Wong'
),
(
    'default', 
    'Test 48: Competitor Success', 
    'Mentions unnamed competitor success to create curiosity',
    '- Keep it under 50 words total.
    - Begin with competitor mention: "Hey {recipient_first_name}, one of {recipient_company}''s competitors just implemented our {solution3} to address {challenge3} with impressive results."
    - Keep competitor unnamed: "I can''t name them specifically, but they''re in your direct market segment and were facing very similar challenges."
    - Add specific results: "Within just 60 days, they''ve {campaign_social_proof3}, which has already translated to measurable market advantage."
    - Show respect for competition: "I respect that every company has different priorities, but thought you should know about this development."
    - Close with simple question: "Would {tantalizing_offer3} be valuable to understand how they achieved these results and if similar outcomes are possible for {recipient_company}?"
    - WRITING RULES: Be truthful but discrete about competitor. Use specific result metrics. Create legitimate curiosity without making false claims. Keep tone professional and respectful. Focus on outcomes, not on following up.', 
    'Your competitor''s success with {challenge3} solutions',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    'Video: How your competitor solved {challenge3}',
    '- Keep it under 50 words total.
    - Begin with competitor mention: "Hey {recipient_first_name}, one of {recipient_company}''s competitors just implemented our {solution3} to address {challenge3} with impressive results."
    - Keep competitor unnamed: "I can''t name them specifically in this video, but they''re in your direct market segment and were facing very similar challenges."
    - Reference the video: "I''ve created a short video demonstrating their implementation process and results (with sensitive details removed)."
    - Add specific results: "The video shows how within just 60 days, they''ve {campaign_social_proof3}, creating measurable market advantage."
    - Close with simple question: "Would {tantalizing_offer3} be valuable to see if similar outcomes are possible for {recipient_company}?"
    - WRITING RULES: Be truthful but discrete about competitor. Use specific result metrics. Create legitimate curiosity without making false claims. Keep tone professional and respectful. Focus on outcomes, not on following up.',
    'Your competitor''s success with forecasting solutions',
    'Hey Diane, one of your company''s competitors just implemented our predictive dashboard to address forecasting challenges with impressive results.

I can''t name them specifically, but they''re in your direct market segment and were facing very similar challenges.

Within just 60 days, they''ve reduced forecast errors by 66% while cutting analysis time in half, which has already translated to measurable market advantage.

I respect that every company has different priorities, but thought you should know about this development.

Would seeing the exact process we used be valuable to understand how they achieved these results and if similar outcomes are possible for your company? {cta_url}',
    'Video: How your competitor solved forecasting challenges',
    'Hey Diane, one of your company''s competitors just implemented our predictive dashboard to address forecasting challenges with impressive results.

I can''t name them specifically in this video, but they''re in your direct market segment and were facing very similar challenges.

I''ve created a short video demonstrating their implementation process and results (with sensitive details removed).

The video shows how within just 60 days, they''ve reduced forecast errors by 66% while cutting analysis time in half, creating measurable market advantage.

Would seeing the exact process we used be valuable to see if similar outcomes are possible for your company? {cta_url}',
    'James Wilson',
    'Diane Roberts'
),
(
    'default', 
    'Test 49: Problem Evolution', 
    'Explains how the problem has evolved to create urgency',
    '- Keep it under 50 words total.
    - Begin with problem evolution: "Hey {recipient_first_name}, {challenge3} has fundamentally changed since we first connected - what worked last year is now creating 52% more inefficiency for companies like {recipient_company}."
    - Explain key shift: "The critical shift is that these challenges now compound month-over-month rather than remaining static."
    - Reference solution evolution: "Our {solution3} has evolved accordingly, now focusing on prevention rather than just mitigation."
    - Add credibility with specific example: "This updated approach recently helped a similar organization {campaign_social_proof3}, something not possible with previous methods."
    - Close with timely question: "Has {recipient_company} experienced these changing dynamics? I''d be happy to share {tantalizing_offer3} to help navigate this evolution."
    - WRITING RULES: Focus on the genuine evolution of the problem. Use specific metrics about changing landscape. Keep tone educational and helpful. Make offer directly relevant to the evolution.', 
    '{challenge3} has evolved - new approach for {recipient_company}',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    'Video: How {challenge3} has evolved in 2025',
    '- Keep it under 50 words total.
    - Begin with problem evolution: "Hey {recipient_first_name}, {challenge3} has fundamentally changed since we first connected - what worked last year is now creating 52% more inefficiency for companies like {recipient_company}."
    - Explain key shift: "The critical shift is that these challenges now compound month-over-month rather than remaining static."
    - Reference the video: "I''ve created a quick video explaining how our {solution3} has evolved to address these new dynamics."
    - Add credibility with specific example: "The video shows how this updated approach recently helped a similar organization {campaign_social_proof3}, something not possible with previous methods."
    - Close with timely question: "Has {recipient_company} experienced these changing dynamics? I''d be happy to share {tantalizing_offer3} to help navigate this evolution."
    - WRITING RULES: Focus on the genuine evolution of the problem. Use specific metrics about changing landscape. Keep tone educational and helpful. Make offer directly relevant to the evolution.',
    'Lead generation has evolved - new approach for TechFirm',
    'Hey Raja, lead generation has fundamentally changed since we first connected - what worked last year is now creating 52% more inefficiency for companies like TechFirm.

The critical shift is that these challenges now compound month-over-month rather than remaining static.

Our AI-powered lead scoring platform has evolved accordingly, now focusing on prevention rather than just mitigation.

This updated approach recently helped a similar organization boost qualified leads by 42% while reducing acquisition costs, something not possible with previous methods.

Has TechFirm experienced these changing dynamics? I''d be happy to share a quick demo of our platform to help navigate this evolution. {cta_url}',
    'Video: How lead generation has evolved in 2025',
    'Hey Raja, lead generation has fundamentally changed since we first connected - what worked last year is now creating 52% more inefficiency for companies like TechFirm.

The critical shift is that these challenges now compound month-over-month rather than remaining static.

I''ve created a quick video explaining how our AI-powered lead scoring platform has evolved to address these new dynamics.

The video shows how this updated approach recently helped a similar organization boost qualified leads by 42% while reducing acquisition costs, something not possible with previous methods.

Has TechFirm experienced these changing dynamics? I''d be happy to share a quick demo of our platform to help navigate this evolution. {cta_url}',
    'John Smith',
    'Raja Pradhan'
),
(
    'default', 
    'Test 50: Timeboxed Offer', 
    'Limited-time special offer with clear deadline',
    '- Keep it under 50 words total.
    - Begin with special offer: "Hey {recipient_first_name}, I''ve secured approval to offer {recipient_company} our premium {solution3} package at 40% off standard pricing for {challenge3} solutions."
    - Add clear time limit: "This special pricing is available until Friday only as part of our Q2 client acquisition targets."
    - Reference additional value: "The premium package includes implementation support that has helped companies {campaign_social_proof3} in record time."
    - Keep follow-up reference minimal: "I know we''ve connected before about these challenges, but wanted to ensure you had access to this limited opportunity."
    - Close with simple deadline: "Would {tantalizing_offer3} be valuable to explore this offer before it expires? Just a quick reply is needed to reserve this pricing."
    - WRITING RULES: Use genuine, legitimate offers only. Be specific about the value and deadline. Keep follow-up reference minimal. Make response extremely easy. Focus on the special opportunity, not on selling.', 
    'Special offer expires Friday: {challenge3} solution for {recipient_company}',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    'Video + Special offer: {challenge3} solution for {recipient_company}',
    '- Keep it under 50 words total.
    - Begin with special offer: "Hey {recipient_first_name}, I''ve secured approval to offer {recipient_company} our premium {solution3} package at 40% off standard pricing for {challenge3} solutions."
    - Add clear time limit: "This special pricing is available until Friday only as part of our Q2 client acquisition targets."
    - Reference the video: "I''ve created a quick video showing exactly what''s included in this premium package."
    - Add value context: "The video demonstrates how this implementation support has helped companies {campaign_social_proof3} in record time."
    - Close with simple deadline: "Would {tantalizing_offer3} be valuable to explore this offer before it expires? Just a quick reply reserves this pricing."
    - WRITING RULES: Use genuine, legitimate offers only. Be specific about the value and deadline. Keep the video informative about what''s included. Make response extremely easy. Focus on the special opportunity, not on selling.',
    'Special offer expires Friday: cloud costs solution for your company',
    'Hey Olivia, I''ve secured approval to offer your company our premium AWS cost optimization package at 40% off standard pricing for cloud costs solutions.

This special pricing is available until Friday only as part of our Q2 client acquisition targets.

The premium package includes implementation support that has helped companies achieve $430K in annual savings while maintaining all performance metrics in record time.

I know we''ve connected before about these challenges, but wanted to ensure you had access to this limited opportunity.

Would a brief review of your current setup be valuable to explore this offer before it expires? Just a quick reply is needed to reserve this pricing. {cta_url}',
    'Video + Special offer: cloud costs solution for your company',
    'Hey Olivia, I''ve secured approval to offer your company our premium AWS cost optimization package at 40% off standard pricing for cloud costs solutions.

This special pricing is available until Friday only as part of our Q2 client acquisition targets.

I''ve created a quick video showing exactly what''s included in this premium package.

The video demonstrates how this implementation support has helped companies achieve $430K in annual savings while maintaining all performance metrics in record time.

Would a brief review of your current setup be valuable to explore this offer before it expires? Just a quick reply reserves this pricing. {cta_url}',
    'Marcus Brown',
    'Olivia Chen'
),
(
    'default', 
    'Test 51: Quick Survey', 
    'Offers insights in exchange for brief survey completion',
    '- Keep it under 50 words total.
    - Begin with survey request: "Hey {recipient_first_name}, I''m gathering insights on {challenge3} trends in your industry and would value {recipient_company}''s perspective in a 3-question survey."
    - Offer valuable exchange: "In return, I''ll send you our complete benchmark report showing how your peers are addressing this challenge (normally $2,500)."
    - Keep survey ultra-brief: "The questions take less than 60 seconds to answer and focus on your current approach to this challenge."
    - Add credibility with specific insight: "The report includes exactly how top companies {campaign_social_proof3} through strategic adjustments."
    - Close with simple response options: "Would {tantalizing_offer3} be a fair exchange for your insights? Just reply ''1'' for yes or ''2'' for no."
    - WRITING RULES: Make the survey request extremely easy. Offer genuinely valuable information in return. Keep follow-up references absent entirely. Make response as simple as typing a single number. Focus on mutual value exchange.', 
    '3 questions = complete {challenge3} benchmark report',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    'Video insights for 3-question {challenge3} survey',
    '- Keep it under 50 words total.
    - Begin with survey request: "Hey {recipient_first_name}, I''m gathering insights on {challenge3} trends in your industry and would value {recipient_company}''s perspective in a 3-question survey."
    - Offer valuable exchange: "In return, I''ll send you our complete video benchmark report showing how your peers are addressing this challenge (normally $2,500)."
    - Keep survey ultra-brief: "The questions take less than 60 seconds to answer and focus on your current approach to this challenge."
    - Add credibility with specific insight: "The video report shows exactly how top companies {campaign_social_proof3} through strategic adjustments."
    - Close with simple response options: "Would {tantalizing_offer3} be a fair exchange for your insights? Just reply ''1'' for yes or ''2'' for no."
    - WRITING RULES: Make the survey request extremely easy. Offer genuinely valuable information in return. Keep follow-up references absent entirely. Make response as simple as typing a single number. Focus on mutual value exchange.',
    '3 questions = complete hiring challenges benchmark report',
    'Hey Jason, I''m gathering insights on hiring challenges trends in your industry and would value TalentBridge''s perspective in a 3-question survey.

In return, I''ll send you our complete benchmark report showing how your peers are addressing this challenge (normally $2,500).

The questions take less than 60 seconds to answer and focus on your current approach to this challenge.

The report includes exactly how top companies increase quality applications by 35% through strategic adjustments.

Would joining us next Thursday be a fair exchange for your insights? Just reply ''1'' for yes or ''2'' for no. {cta_url}',
    'Video insights for 3-question hiring challenges survey',
    'Hey Jason, I''m gathering insights on hiring challenges trends in your industry and would value TalentBridge''s perspective in a 3-question survey.

In return, I''ll send you our complete video benchmark report showing how your peers are addressing this challenge (normally $2,500).

The questions take less than 60 seconds to answer and focus on your current approach to this challenge.

The video report shows exactly how top companies increase quality applications by 35% through strategic adjustments.

Would joining us next Thursday be a fair exchange for your insights? Just reply ''1'' for yes or ''2'' for no. {cta_url}',
    'Hannah Kim',
    'Jason Lee'
),
(
    'default', 
    'Test 52: Upcoming Event', 
    'Invites to relevant industry event for networking',
    '- Keep it under 50 words total.
    - Begin with event invitation: "Hey {recipient_first_name}, I''d like to invite you to an exclusive industry roundtable on solving {challenge3} that I''m hosting next Thursday."
    - Explain event value: "Only 12 leaders from companies like {recipient_company} will be discussing proven strategies and benchmarking approaches."
    - Add specific agenda highlight: "One session focuses specifically on how companies have {campaign_social_proof3} through innovative approaches."
    - Emphasize networking value: "The real value comes from connecting with peers facing identical challenges and sharing what''s working."
    - Close with simple RSVP: "Would {tantalizing_offer3} be valuable for you or someone else at {recipient_company}? I can hold a spot with just your initial response."
    - WRITING RULES: Make the event feel exclusive but valuable. Focus on peer networking, not on selling. Keep sales pitches entirely absent. Make RSVP incredibly easy. Focus on solving their challenges through connections.', 
    'Invitation: {challenge3} roundtable for {recipient_company}',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    'Video invitation: {challenge3} roundtable for {recipient_company}',
    '- Keep it under 50 words total.
    - Begin with event invitation: "Hey {recipient_first_name}, I''d like to invite you to an exclusive industry roundtable on solving {challenge3} that I''m hosting next Thursday."
    - Explain event value: "Only 12 leaders from companies like {recipient_company} will be discussing proven strategies and benchmarking approaches."
    - Reference the video: "I''ve created a quick video showing highlights from our previous roundtable and what to expect."
    - Add specific agenda highlight: "The video previews the session focusing on how companies have {campaign_social_proof3} through innovative approaches."
    - Close with simple RSVP: "Would {tantalizing_offer3} be valuable for you or someone else at {recipient_company}? I can hold a spot with just your initial response."
    - WRITING RULES: Make the event feel exclusive but valuable. Focus on peer networking, not on selling. Keep sales pitches entirely absent. Make RSVP incredibly easy. Focus on solving their challenges through connections.',
    'Invitation: board reporting roundtable for your company',
    'Hey David, I''d like to invite you to an exclusive industry roundtable on solving board reporting challenges that I''m hosting next Thursday.

Only 12 leaders from companies like your company will be discussing proven strategies and benchmarking approaches.

One session focuses specifically on how companies have reduced report creation time by 60% while improving board engagement through innovative approaches.

The real value comes from connecting with peers facing identical challenges and sharing what''s working.

Would a walkthrough of the dashboard be valuable for you or someone else at your company? I can hold a spot with just your initial response. {cta_url}',
    'Video invitation: board reporting roundtable for your company',
    'Hey David, I''d like to invite you to an exclusive industry roundtable on solving board reporting challenges that I''m hosting next Thursday.

Only 12 leaders from companies like your company will be discussing proven strategies and benchmarking approaches.

I''ve created a quick video showing highlights from our previous roundtable and what to expect.

The video previews the session focusing on how companies have reduced report creation time by 60% while improving board engagement through innovative approaches.

Would a walkthrough of the dashboard be valuable for you or someone else at your company? I can hold a spot with just your initial response. {cta_url}',
    'Jennifer Lee',
    'David Chen'
),
(
    'default', 
    'Test 53: Direct Outreach', 
    'Straightforward question about interest level',
    '- Keep it under 50 words total.
    - Begin with direct question: "Hey {recipient_first_name}, I''ll be direct: Is {recipient_company} actively looking for better solutions to {challenge3} right now, or is this a lower priority currently?"
    - Add context for question: "I''ve reached out several times about our {solution3}, but want to respect your inbox and time."
    - Express genuine understanding: "I completely understand if this isn''t a focus area or if you''re satisfied with your current approach."
    - Add credibility with brief value: "We''ve been helping similar companies {campaign_social_proof3}, but recognize timing is everything."
    - Close with clear options: "Would {tantalizing_offer3} be valuable, or should I touch base again in 6 months? A quick 1-2 word reply is all I need."
    - WRITING RULES: Be refreshingly direct and honest. Acknowledge previous messages briefly. Make response incredibly easy (1-2 words). Show genuine understanding for all possible answers. Keep it conversational and human.', 
    'Quick question about {challenge3} priorities at {recipient_company}',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    'Quick video + question about {challenge3} at {recipient_company}',
    '- Keep it under 50 words total.
    - Begin with direct question: "Hey {recipient_first_name}, I''ll be direct: Is {recipient_company} actively looking for better solutions to {challenge3} right now, or is this a lower priority currently?"
    - Add context for question: "I''ve reached out several times about our {solution3}, but want to respect your inbox and time."
    - Reference the video briefly: "I''ve created a 90-second video showing exactly how we help companies {campaign_social_proof3}."
    - Express genuine understanding: "I completely understand if this isn''t a focus area or if you''re satisfied with your current approach."
    - Close with clear options: "Would {tantalizing_offer3} be valuable, or should I touch base again in 6 months? A quick 1-2 word reply is all I need."
    - WRITING RULES: Be refreshingly direct and honest. Acknowledge previous messages briefly. Make response incredibly easy (1-2 words). Show genuine understanding for all possible answers. Keep it conversational and human.',
    'Quick question about attribution priorities at MarketEdge',
    'Hey Mark, I''ll be direct: Is MarketEdge actively looking for better solutions to attribution right now, or is this a lower priority currently?

I''ve reached out several times about our multi-touch attribution platform, but want to respect your inbox and time.

I completely understand if this isn''t a focus area or if you''re satisfied with your current approach.

We''ve been helping similar companies achieve 47% higher marketing ROI through advanced attribution, but recognize timing is everything.

Would a brief call to walk through the findings be valuable, or should I touch base again in 6 months? A quick 1-2 word reply is all I need. {cta_url}',
    'Quick video + question about attribution at MarketEdge',
    'Hey Mark, I''ll be direct: Is MarketEdge actively looking for better solutions to attribution right now, or is this a lower priority currently?

I''ve reached out several times about our multi-touch attribution platform, but want to respect your inbox and time.

I''ve created a 90-second video showing exactly how we help companies achieve 47% higher marketing ROI through advanced attribution.

I completely understand if this isn''t a focus area or if you''re satisfied with your current approach.

Would a brief call to walk through the findings be valuable, or should I touch base again in 6 months? A quick 1-2 word reply is all I need. {cta_url}',
    'Amanda Chen',
    'Mark Thompson'
),
(
    'default', 
    'Test 54: Recent Success Milestone', 
    'Shares exciting company milestone to renew interest',
    '- Keep it under 50 words total.
    - Begin with milestone announcement: "Hey {recipient_first_name}, exciting news to share: Our {solution3} for {challenge3} just hit a major milestone of helping 500 companies save a combined $175M!"
    - Share specific achievement metric: "The latest platform improvements have accelerated average results by 37% compared to when I first reached out."
    - Keep follow-up reference minimal: "I wanted to make sure {recipient_company} was aware of these enhanced capabilities."
    - Add credibility with specific result: "One recent implementation helped a company {campaign_social_proof3} in just their first 90 days."
    - Close with celebratory offer: "To celebrate this milestone, would {tantalizing_offer3} be valuable for your team? Available for a limited time."
    - WRITING RULES: Focus on genuine, impressive milestones. Use specific, truthful metrics. Keep tone excited but professional. Make the offer feel special due to the milestone. Keep any follow-up reference minimal.', 
    'Milestone achieved: 500 companies solving {challenge3}',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    'Video celebration: 500 companies solving {challenge3}',
    '- Keep it under 50 words total.
    - Begin with milestone announcement: "Hey {recipient_first_name}, exciting news to share: Our {solution3} for {challenge3} just hit a major milestone of helping 500 companies save a combined $175M!"
    - Share specific achievement metric: "The latest platform improvements have accelerated average results by 37% compared to when I first reached out."
    - Reference the video: "I''ve created a quick celebration video showcasing these enhanced capabilities and results."
    - Add credibility with specific result: "The video highlights how one recent implementation helped a company {campaign_social_proof3} in just their first 90 days."
    - Close with celebratory offer: "To celebrate this milestone, would {tantalizing_offer3} be valuable for your team? Available for a limited time."
    - WRITING RULES: Focus on genuine, impressive milestones. Use specific, truthful metrics. Keep tone excited but professional. Make the offer feel special due to the milestone. Keep any follow-up reference minimal.',
    'Milestone achieved: 500 companies solving client setup',
    'Hey Lisa, exciting news to share: Our no-code implementation platform for client setup just hit a major milestone of helping 500 companies save a combined $175M!

The latest platform improvements have accelerated average results by 37% compared to when I first reached out.

I wanted to make sure GreenTech was aware of these enhanced capabilities.

One recent implementation helped a company reduce setup time by 72% while eliminating 90% of developer tickets in just their first 90 days.

To celebrate this milestone, would seeing exactly how they configured their workflow be valuable for your team? Available for a limited time. {cta_url}',
    'Video celebration: 500 companies solving client setup',
    'Hey Lisa, exciting news to share: Our no-code implementation platform for client setup just hit a major milestone of helping 500 companies save a combined $175M!

The latest platform improvements have accelerated average results by 37% compared to when I first reached out.

I''ve created a quick celebration video showcasing these enhanced capabilities and results.

The video highlights how one recent implementation helped a company reduce setup time by 72% while eliminating 90% of developer tickets in just their first 90 days.

To celebrate this milestone, would seeing exactly how they configured their workflow be valuable for your team? Available for a limited time. {cta_url}',
    'Eric Johnson',
    'Lisa Wagner'
),
(
    'default', 
    'Test 55: Personal Connection', 
    'Finds genuine common ground to establish connection',
    '- Keep it under 50 words total.
    - Begin with genuine connection: "Hey {recipient_first_name}, I noticed we both [shared connection point - education, LinkedIn group, industry background] and thought I''d reach out one more time about helping {recipient_company} with {challenge3}."
    - Keep connection authentic: "I''ve found that our shared background often leads to more productive conversations about industry challenges."
    - Reference solution briefly: "Our {solution3} has been particularly effective for leaders with similar perspectives."
    - Add credibility with specific example: "We recently helped another [shared connection] professional {campaign_social_proof3} by leveraging these shared insights."
    - Close with personal touch: "Would {tantalizing_offer3} be valuable for your team at {recipient_company}? I''d appreciate the chance to connect with a fellow [connection point]."
    - WRITING RULES: Use only genuine, researched connections. Never fabricate common ground. Keep tone warm and collegiate. Make the connection relevant to the business challenge. Focus on authentic relationship building.', 
    'Our [connection point] connection and {challenge3} solutions',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    'Video for a fellow [connection point]: Solving {challenge3}',
    '- Keep it under 50 words total.
    - Begin with genuine connection: "Hey {recipient_first_name}, I noticed we both [shared connection point - education, LinkedIn group, industry background] and thought I''d reach out one more time about helping {recipient_company} with {challenge3}."
    - Keep connection authentic: "I''ve found that our shared background often leads to more productive conversations about industry challenges."
    - Reference the video: "I''ve created a quick video overview of our {solution3} specifically for fellow [connection point] professionals."
    - Add credibility with specific example: "The video shows how we recently helped another [shared connection] leader {campaign_social_proof3} by leveraging these shared insights."
    - Close with personal touch: "Would {tantalizing_offer3} be valuable for {recipient_company}? I''d appreciate connecting with a fellow [connection point]."
    - WRITING RULES: Use only genuine, researched connections. Never fabricate common ground. Keep tone warm and collegiate. Make the connection relevant to the business challenge. Focus on authentic relationship building.',
    'Our Stanford connection and inventory forecasting solutions',
    'Hey Brian, I noticed we both attended Stanford University and thought I''d reach out one more time about helping RetailPlus with inventory forecasting.

I''ve found that our shared background often leads to more productive conversations about industry challenges.

Our predictive inventory system has been particularly effective for leaders with similar perspectives.

We recently helped another Stanford alum improve overall revenue by 7.2% while reducing inventory costs by 31% by leveraging these shared insights.

Would a focused analysis of these hidden costs be valuable for your team at RetailPlus? I''d appreciate the chance to connect with a fellow Cardinal. {cta_url}',
    'Video for a fellow Stanford alum: Solving inventory forecasting',
    'Hey Brian, I noticed we both attended Stanford University and thought I''d reach out one more time about helping RetailPlus with inventory forecasting.

I''ve found that our shared background often leads to more productive conversations about industry challenges.

I''ve created a quick video overview of our predictive inventory system specifically for fellow Stanford alumni professionals.

The video shows how we recently helped another Stanford alum improve overall revenue by 7.2% while reducing inventory costs by 31% by leveraging these shared insights.

Would a focused analysis of these hidden costs be valuable for RetailPlus? I''d appreciate connecting with a fellow Cardinal. {cta_url}',
    'Michelle Thompson',
    'Brian Clark'
),
(
    'default', 
    'Test 56: Exclusive New Feature', 
    'Offers early access to new capability',
    '- Keep it under 50 words total.
    - Begin with exclusive access: "Hey {recipient_first_name}, I''d like to offer {recipient_company} early access to our brand new {solution3} feature that addresses {challenge3} in a completely new way."
    - Explain unique advantage: "This capability won''t be available to the general market for 90 days, but I can provide immediate access to select companies."
    - Add specific improvement: "Beta users are seeing an additional 47% improvement over our standard solution, which already outperforms alternatives."
    - Add credibility with specific example: "One early adopter has already {campaign_social_proof3} using this new approach."
    - Close with exclusive invitation: "Would {tantalizing_offer3} be valuable to see this new capability before your competitors? I have 3 early access spots remaining."
    - WRITING RULES: Focus on the genuine exclusivity. Use specific, truthful metrics about the new feature. Keep tone excited but professional. Make the offer feel truly special and limited. Remove any pressure elements while maintaining exclusivity.', 
    'Early access: New {challenge3} solution for {recipient_company}',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    'Video preview: New {challenge3} solution for {recipient_company}',
    '- Keep it under 50 words total.
    - Begin with exclusive access: "Hey {recipient_first_name}, I''d like to offer {recipient_company} early access to our brand new {solution3} feature that addresses {challenge3} in a completely new way."
    - Explain unique advantage: "This capability won''t be available to the general market for 90 days, but I can provide immediate access to select companies."
    - Reference the video: "I''ve created an exclusive preview video demonstrating this new capability in action."
    - Add credibility with specific example: "The video shows how one early adopter has already {campaign_social_proof3} using this new approach."
    - Close with exclusive invitation: "Would {tantalizing_offer3} be valuable to see this feature before your competitors? I have 3 early access spots remaining."
    - WRITING RULES: Focus on the genuine exclusivity. Use specific, truthful metrics about the new feature. Keep tone excited but professional. Make the offer feel truly special and limited. Remove any pressure elements while maintaining exclusivity.',
    'Early access: New AI targeting solution for TechStream',
    'Hey Samantha, I''d like to offer TechStream early access to our brand new AI targeting platform feature that addresses customer acquisition costs in a completely new way.

This capability won''t be available to the general market for 90 days, but I can provide immediate access to select companies.

Beta users are seeing an additional 47% improvement over our standard solution, which already outperforms alternatives.

One early adopter has already identified high-intent prospects 2 weeks earlier than previous methods using this new approach.

Would a conversation about what''s working for other companies in your space be valuable to see this new capability before your competitors? I have 3 early access spots remaining. {cta_url}',
    'Video preview: New AI targeting solution for TechStream',
    'Hey Samantha, I''d like to offer TechStream early access to our brand new AI targeting platform feature that addresses customer acquisition costs in a completely new way.

This capability won''t be available to the general market for 90 days, but I can provide immediate access to select companies.

I''ve created an exclusive preview video demonstrating this new capability in action.

The video shows how one early adopter has already identified high-intent prospects 2 weeks earlier than previous methods using this new approach.

Would a conversation about what''s working for other companies in your space be valuable to see this feature before your competitors? I have 3 early access spots remaining. {cta_url}',
    'Alex Rodriguez',
    'Samantha Park'
),
(
    'default', 
    'Test 57: Cost of Inaction', 
    'Quantifies the real cost of delaying action',
    '- Keep it under 50 words total.
    - Begin with cost framing: "Hey {recipient_first_name}, I was calculating the typical cost of delaying {challenge3} solutions for companies like {recipient_company}."
    - Share specific cost metric: "Based on industry benchmarks, every month of delay costs organizations your size approximately $83,000 in lost efficiency and opportunity costs."
    - Reference solution ROI briefly: "Our {solution3} typically pays for itself within 47 days through immediate optimizations."
    - Add credibility with specific example: "One company that postponed implementation for 6 months calculated they had lost $498,000 before finally {campaign_social_proof3}."
    - Close with helpful question: "Would {tantalizing_offer3} be valuable to see if these calculations apply to {recipient_company}''s specific situation?"
    - WRITING RULES: Use genuine, realistic cost metrics. Focus on opportunity cost, not pressure. Keep tone analytical and helpful. Make the math clear and credible. Avoid any manipulative pressure tactics while showing real value of action.', 
    'The $83,000 monthly cost of delaying {challenge3} solutions',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    'Video: The cost of delaying {challenge3} solutions',
    '- Keep it under 50 words total.
    - Begin with cost framing: "Hey {recipient_first_name}, I was calculating the typical cost of delaying {challenge3} solutions for companies like {recipient_company}."
    - Share specific cost metric: "Based on industry benchmarks, every month of delay costs organizations your size approximately $83,000 in lost efficiency and opportunity costs."
    - Reference the video: "I''ve created a quick video breaking down these costs and showing how our {solution3} delivers fast ROI."
    - Add credibility with specific example: "The video includes how one company that postponed implementation calculated they had lost $498,000 before finally {campaign_social_proof3}."
    - Close with helpful question: "Would {tantalizing_offer3} be valuable to see if these calculations apply to {recipient_company}''s specific situation?"
    - WRITING RULES: Use genuine, realistic cost metrics. Focus on opportunity cost, not pressure. Keep tone analytical and helpful. Make the math clear and credible. Avoid any manipulative pressure tactics while showing real value of action.',
    'The $83,000 monthly cost of delaying customer churn solutions',
    'Hey Tom, I was calculating the typical cost of delaying customer churn solutions for companies like your company.

Based on industry benchmarks, every month of delay costs organizations your size approximately $83,000 in lost efficiency and opportunity costs.

Our predictive retention platform typically pays for itself within 47 days through immediate optimizations.

One company that postponed implementation for 6 months calculated they had lost $498,000 before finally identifying 68% of at-risk accounts before they showed any obvious signs of churning.

Would a 30-minute session be valuable to see if these calculations apply to your company''s specific situation? {cta_url}',
    'Video: The cost of delaying customer churn solutions',
    'Hey Tom, I was calculating the typical cost of delaying customer churn solutions for companies like your company.

Based on industry benchmarks, every month of delay costs organizations your size approximately $83,000 in lost efficiency and opportunity costs.

I''ve created a quick video breaking down these costs and showing how our predictive retention platform delivers fast ROI.

The video includes how one company that postponed implementation calculated they had lost $498,000 before finally identifying 68% of at-risk accounts before they showed any obvious signs of churning.

Would a 30-minute session be valuable to see if these calculations apply to your company''s specific situation? {cta_url}',
    'Kate Miller',
    'Tom Jackson'
),
(
    'default', 
    'Test 58: Alternative Contact', 
    'Asks politely for right person to contact',
    '- Keep it under 50 words total.
    - Begin with polite inquiry: "Hey {recipient_first_name}, I''ve reached out several times about helping {recipient_company} with {challenge3} solutions, but perhaps you''re not the right contact for this topic?"
    - Show respectful understanding: "I completely understand if this isn''t in your area of responsibility or if timing isn''t right."
    - Reference solution value briefly: "Our {solution3} has been helping similar companies {campaign_social_proof3}, and I''d still love to share these results with {recipient_company}."
    - Make referral request extremely easy: "Could you point me to the right person who oversees this area? Just a name is perfect - I can find their contact details."
    - Close with appreciation: "Thanks for any guidance you can provide about {tantalizing_offer3} - I appreciate your help directing this to the right person."
    - WRITING RULES: Be extremely respectful of their time. Make referral incredibly easy to provide. Show genuine appreciation. Keep tone helpful and understanding. Remove all pressure while making the value clear.', 
    'Quick question: Who handles {challenge3} at {recipient_company}?',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    'Video request: Who handles {challenge3} at {recipient_company}?',
    '- Keep it under 50 words total.
    - Begin with polite inquiry: "Hey {recipient_first_name}, I''ve reached out several times about helping {recipient_company} with {challenge3} solutions, but perhaps you''re not the right contact for this topic?"
    - Show respectful understanding: "I completely understand if this isn''t in your area of responsibility or if timing isn''t right."
    - Reference the video briefly: "I''ve created a quick video showing how our {solution3} helps companies {campaign_social_proof3}."
    - Make referral request extremely easy: "Could you point me to the right person who oversees this area? Just a name is perfect - I can find their contact details."
    - Close with appreciation: "Thanks for any guidance you can provide about {tantalizing_offer3} - I appreciate your help directing this to the right person."
    - WRITING RULES: Be extremely respectful of their time. Make referral incredibly easy to provide. Show genuine appreciation. Keep tone helpful and understanding. Remove all pressure while making the value clear.',
    'Quick question: Who handles data security at HealthTech?',
    'Hey Chris, I''ve reached out several times about helping HealthTech with data security costs solutions, but perhaps you''re not the right contact for this topic?

I completely understand if this isn''t in your area of responsibility or if timing isn''t right.

Our unified security and compliance platform has been helping similar companies reduce security incidents by 82% while automating 94% of HIPAA reporting, and I''d still love to share these results with HealthTech.

Could you point me to the right person who oversees this area? Just a name is perfect - I can find their contact details.

Thanks for any guidance you can provide about the implementation guide - I appreciate your help directing this to the right person. {cta_url}',
    'Video request: Who handles data security at HealthTech?',
    'Hey Chris, I''ve reached out several times about helping HealthTech with data security costs solutions, but perhaps you''re not the right contact for this topic?

I completely understand if this isn''t in your area of responsibility or if timing isn''t right.

I''ve created a quick video showing how our unified security and compliance platform helps companies reduce security incidents by 82% while automating 94% of HIPAA reporting.

Could you point me to the right person who oversees this area? Just a name is perfect - I can find their contact details.

Thanks for any guidance you can provide about the implementation guide - I appreciate your help directing this to the right person. {cta_url}',
    'Melissa Chen',
    'Chris Taylor'
),
(
    'default', 
    'Test 59: Permission to Close', 
    'Professionally seeks permission to end outreach',
    '- Keep it under 50 words total.
    - Begin with respectful closure: "Hey {recipient_first_name}, after reaching out several times about {challenge3} solutions for {recipient_company}, I wanted to respectfully check if I should close your file."
    - Show understanding of priorities: "I understand you have many priorities, and our {solution3} may not be a fit right now."
    - Reference what they''d miss briefly: "We''ve continued helping companies {campaign_social_proof3}, but I don''t want to fill your inbox if the timing isn''t right."
    - Make response options crystal clear: "Could you let me know which is best? 1) Yes, I''m interested in learning more 2) Not now, try again in 6 months 3) Please close my file"
    - Close with appreciation: "Thank you for considering {tantalizing_offer3} - I appreciate your time regardless of the direction."
    - WRITING RULES: Be extremely professional and respectful. Show genuine understanding. Make response ridiculously easy (numbered options). Express appreciation regardless of outcome. Keep tone warm and helpful.', 
    'Should I close your file on {challenge3} solutions?',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    'Final video: Should I close your {challenge3} file?',
    '- Keep it under 50 words total.
    - Begin with respectful closure: "Hey {recipient_first_name}, after reaching out several times about {challenge3} solutions for {recipient_company}, I wanted to respectfully check if I should close your file."
    - Show understanding of priorities: "I understand you have many priorities, and our {solution3} may not be a fit right now."
    - Reference the video briefly: "I''ve created a final quick video showing what you''d miss - how we''ve been helping companies {campaign_social_proof3}."
    - Make response options crystal clear: "Could you let me know which is best? 1) Yes, I''m interested in learning more 2) Not now, try again in 6 months 3) Please close my file"
    - Close with appreciation: "Thank you for considering {tantalizing_offer3} - I appreciate your time regardless of the direction."
    - WRITING RULES: Be extremely professional and respectful. Show genuine understanding. Make response ridiculously easy (numbered options). Express appreciation regardless of outcome. Keep tone warm and helpful.',
    'Should I close your file on cloud costs solutions?',
    'Hey Olivia, after reaching out several times about cloud costs solutions for your company, I wanted to respectfully check if I should close your file.

I understand you have many priorities, and our AWS cost optimization solution may not be a fit right now.

We''ve continued helping companies achieve $430K in annual savings while maintaining all performance metrics, but I don''t want to fill your inbox if the timing isn''t right.

Could you let me know which is best? 1) Yes, I''m interested in learning more 2) Not now, try again in 6 months 3) Please close my file

Thank you for considering a brief review of your current setup - I appreciate your time regardless of the direction. {cta_url}',
    'Final video: Should I close your cloud costs file?',
    'Hey Olivia, after reaching out several times about cloud costs solutions for your company, I wanted to respectfully check if I should close your file.

I understand you have many priorities, and our AWS cost optimization solution may not be a fit right now.

I''ve created a final quick video showing what you''d miss - how we''ve been helping companies achieve $430K in annual savings while maintaining all performance metrics.

Could you let me know which is best? 1) Yes, I''m interested in learning more 2) Not now, try again in 6 months 3) Please close my file

Thank you for considering a brief review of your current setup - I appreciate your time regardless of the direction. {cta_url}',
    'Marcus Brown',
    'Olivia Chen'
),
(
    'default', 
    'Test 60: Micro Case Study', 
    'Ultra-brief success story to inspire action',
    '- Keep it under 50 words total.
    - Begin with micro case: "Hey {recipient_first_name}, 30-second case study: [Company in your industry] faced identical {challenge3} challenges to {recipient_company}."
    - Focus on their journey briefly: "They were skeptical about our {solution3} until seeing our 3-step implementation process and 60-day guarantee."
    - Add specific, tangible results: "Result: They {campaign_social_proof3} in 38 days, and have expanded the solution across their organization."
    - Make ROI crystal clear: "Total implementation: 2 weeks. ROI achieved: 6 weeks. Total first-year value: $762K."
    - Close with simple parallel: "Would {tantalizing_offer3} be valuable to see if similar results are possible for {recipient_company}? I''ve set aside time this week."
    - WRITING RULES: Make the case study ultra-concise but specific. Use real numbers and tangible details. Keep follow-up references absent. Focus on their journey and results, not on your solution features. Make the parallel to their situation clear but not presumptuous.', 
    '30-second case study: Solving {challenge3} in your industry',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    '30-second video case: Solving {challenge3} in your industry',
    '- Keep it under 50 words total.
    - Begin with micro case: "Hey {recipient_first_name}, 30-second case study: [Company in your industry] faced identical {challenge3} challenges to {recipient_company}."
    - Focus on their journey briefly: "They were skeptical about our {solution3} until seeing our 3-step implementation process and 60-day guarantee."
    - Reference the video: "I''ve created a quick 30-second video showing exactly how they {campaign_social_proof3} in 38 days."
    - Make ROI crystal clear: "The video breaks down their timeline: 2-week implementation, 6-week ROI, $762K first-year value."
    - Close with simple parallel: "Would {tantalizing_offer3} be valuable to see if similar results are possible for {recipient_company}? I''ve set aside time this week."
    - WRITING RULES: Make the case study ultra-concise but specific. Use real numbers and tangible details. Keep follow-up references absent. Focus on their journey and results, not on your solution features. Make the parallel to their situation clear but not presumptuous.',
    '30-second case study: Solving hiring challenges in your industry',
    'Hey Jason, 30-second case study: Workday faced identical hiring challenges to TalentBridge.

They were skeptical about our content-focused hiring strategy until seeing our 3-step implementation process and 60-day guarantee.

Result: They increased quality applications by 35% in 38 days, and have expanded the solution across their organization.

Total implementation: 2 weeks. ROI achieved: 6 weeks. Total first-year value: $762K.

Would joining us next Thursday be valuable to see if similar results are possible for TalentBridge? I''ve set aside time this week. {cta_url}',
    '30-second video case: Solving hiring challenges in your industry',
    'Hey Jason, 30-second case study: Workday faced identical hiring challenges to TalentBridge.

They were skeptical about our content-focused hiring strategy until seeing our 3-step implementation process and 60-day guarantee.

I''ve created a quick 30-second video showing exactly how they increased quality applications by 35% in 38 days.

The video breaks down their timeline: 2-week implementation, 6-week ROI, $762K first-year value.

Would joining us next Thursday be valuable to see if similar results are possible for TalentBridge? I''ve set aside time this week. {cta_url}',
    'Hannah Kim',
    'Jason Lee'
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
    'Test 61: The Permission Close', 
    'Explicitly asks for permission to stop contacting',
    '- Keep it under 40 words total.
    - Begin with clear close: "Hey {recipient_first_name}, I promised myself I wouldn''t become that person who keeps emailing without a response."
    - Add understanding: "I respect that {recipient_company} may not need help with {challenge3} right now."
    - Add small value: "Our {solution3} continues helping companies achieve significant results, but timing is everything."
    - Close with permission request: "Is it okay if I close your file and stop reaching out? Just reply ''yes'' or ''not yet'' - I''ll respect either choice."
    - WRITING RULES: Be completely genuine. Remove all sales pressure. Make it easy to respond with a single word. Accept either outcome graciously. Keep tone warm and respectful.', 
    'Permission to close your file?',
    'exclude_first_email',
    'send_email_4',
    FALSE,
    'Quick video before closing your file',
    '- Keep it under 40 words total.
    - Begin with clear close: "Hey {recipient_first_name}, I promised myself I wouldn''t become that person who keeps emailing without a response."
    - Add understanding: "I respect that {recipient_company} may not need help with {challenge3} right now."
    - Add video reference: "Before closing your file, I made a 30-second video with our most valuable {solution3} insight."
    - Close with permission request: "Is it okay if I stop reaching out? Just reply ''yes'' or ''not yet'' - I''ll respect either choice."
    - WRITING RULES: Be completely genuine. Remove all sales pressure. Make it easy to respond with a single word. Accept either outcome graciously. Keep tone warm and respectful.',
    'Permission to close your file?',
    'Hey Michael, I promised myself I wouldn''t become that person who keeps emailing without a response.

I respect that TechGrowth may not need help with customer retention right now.

Our predictive analytics platform continues helping companies achieve significant results, but timing is everything.

Is it okay if I close your file and stop reaching out? Just reply ''yes'' or ''not yet'' - I''ll respect either choice. {cta_url}',
    'Quick video before closing your file',
    'Hey Michael, I promised myself I wouldn''t become that person who keeps emailing without a response.

I respect that TechGrowth may not need help with customer retention right now.

Before closing your file, I made a 30-second video with our most valuable predictive analytics platform insight.

Is it okay if I stop reaching out? Just reply ''yes'' or ''not yet'' - I''ll respect either choice. {cta_url}',
    'Sarah Johnson',
    'Michael Wong'
),
(
    'default', 
    'Test 62: The Curious Question', 
    'Uses genuine curiosity to spark engagement',
    '- Keep it under 40 words total.
    - Begin with genuine curiosity: "Hey {recipient_first_name}, I''m genuinely curious - what approach is {recipient_company} currently using for {challenge3}?"
    - Add brief context: "After helping several companies in your industry with our {solution3}, I''ve discovered there are many different strategies."
    - Add specific learning: "I''ve learned that even small shifts in approach can create dramatically different outcomes."
    - Close with open curiosity: "What''s working well for you and what isn''t? I''d love to hear your perspective, even if we never work together."
    - WRITING RULES: Show authentic curiosity about their approach. Make it clear you value their input regardless of business outcome. Avoid any hint of selling. Focus entirely on learning from them. Keep tone conversational and collegial.', 
    'Curious about your approach to {challenge3}',
    'exclude_first_email',
    'send_email_4',
    FALSE,
    'Video question: Your approach to {challenge3}?',
    '- Keep it under 40 words total.
    - Begin with genuine curiosity: "Hey {recipient_first_name}, I''m genuinely curious - what approach is {recipient_company} currently using for {challenge3}?"
    - Add brief context: "After helping several companies with our {solution3}, I''ve created a quick video showing the 3 most common strategies I''ve seen."
    - Add specific learning: "The video highlights how even small shifts in approach create dramatically different outcomes."
    - Close with open curiosity: "What''s working well for you and what isn''t? I''d love to hear your perspective, even if we never work together."
    - WRITING RULES: Show authentic curiosity about their approach. Make it clear you value their input regardless of business outcome. Avoid any hint of selling. Focus entirely on learning from them. Keep tone conversational and collegial.',
    'Curious about your approach to board reporting',
    'Hey David, I''m genuinely curious - what approach is your company currently using for board reporting challenges?

After helping several companies in your industry with our unified security dashboard, I''ve discovered there are many different strategies.

I''ve learned that even small shifts in approach can create dramatically different outcomes.

What''s working well for you and what isn''t? I''d love to hear your perspective, even if we never work together. {cta_url}',
    'Video question: Your approach to board reporting?',
    'Hey David, I''m genuinely curious - what approach is your company currently using for board reporting challenges?

After helping several companies with our unified security dashboard, I''ve created a quick video showing the 3 most common strategies I''ve seen.

The video highlights how even small shifts in approach create dramatically different outcomes.

What''s working well for you and what isn''t? I''d love to hear your perspective, even if we never work together. {cta_url}',
    'Jennifer Lee',
    'David Chen'
),
(
    'default', 
    'Test 63: The Gift Offer', 
    'Offers valuable resource with no strings attached',
    '- Keep it under 40 words total.
    - Begin with gift framing: "Hey {recipient_first_name}, I''ve prepared a valuable resource for {recipient_company} and wanted to give it to you whether we work together or not."
    - Explain specific gift: "It''s a one-page guide with the 3 most effective strategies for {challenge3} that we''ve discovered through our work with similar companies."
    - Add genuine value: "One strategy alone helped a client {campaign_social_proof3} with minimal implementation effort."
    - Close with gift offer: "Would you like me to send it over? No strings attached - just reply ''yes'' and it''s yours, then I''ll close your file."
    - WRITING RULES: Make the gift genuinely valuable. Remove all obligations. Make accepting incredibly easy. Be clear this is the final outreach. Keep tone generous and helpful.', 
    'Gift for you: No-strings {challenge3} guide',
    'exclude_first_email',
    'send_email_4',
    FALSE,
    'Free video guide: Solving {challenge3} efficiently',
    '- Keep it under 40 words total.
    - Begin with gift framing: "Hey {recipient_first_name}, I''ve created a valuable video guide for {recipient_company} and wanted to give it to you whether we work together or not."
    - Explain specific gift: "It''s a 3-minute video showing the 3 most effective strategies for {challenge3} that we''ve discovered through our work with similar companies."
    - Add genuine value: "One strategy alone helped a client {campaign_social_proof3} with minimal implementation effort."
    - Close with gift offer: "Would you like me to send it over? No strings attached - just reply ''yes'' and it''s yours, then I''ll close your file."
    - WRITING RULES: Make the gift genuinely valuable. Remove all obligations. Make accepting incredibly easy. Be clear this is the final outreach. Keep tone generous and helpful.',
    'Gift for you: No-strings customer acquisition costs guide',
    'Hey Samantha, I''ve prepared a valuable resource for TechStream and wanted to give it to you whether we work together or not.

It''s a one-page guide with the 3 most effective strategies for customer acquisition costs that we''ve discovered through our work with similar companies.

One strategy alone helped a client identify high-intent prospects 2 weeks earlier than previous methods with minimal implementation effort.

Would you like me to send it over? No strings attached - just reply ''yes'' and it''s yours, then I''ll close your file. {cta_url}',
    'Free video guide: Solving customer acquisition costs efficiently',
    'Hey Samantha, I''ve created a valuable video guide for TechStream and wanted to give it to you whether we work together or not.

It''s a 3-minute video showing the 3 most effective strategies for customer acquisition costs that we''ve discovered through our work with similar companies.

One strategy alone helped a client identify high-intent prospects 2 weeks earlier than previous methods with minimal implementation effort.

Would you like me to send it over? No strings attached - just reply ''yes'' and it''s yours, then I''ll close your file. {cta_url}',
    'Alex Rodriguez',
    'Samantha Park'
),
(
    'default', 
    'Test 64: The Goodbye Method', 
    'Uses simple goodbye to trigger response',
    '- Keep it under 40 words total.
    - Begin with genuine goodbye: "Hey {recipient_first_name}, I wanted to say a proper goodbye and let you know this will be my final message about helping {recipient_company} with {challenge3}."
    - Add brief context: "I know how busy you are running your business, and I respect that our {solution3} might not be a priority right now."
    - Share simple insight: "If your priorities ever shift, the companies seeing the best results start with {simple strategic insight about their challenge}."
    - Close with concise farewell: "All the best to you and the team at {recipient_company} - wishing you continued success."
    - WRITING RULES: Be completely genuine in your goodbye. Remove all calls to action. Avoid any pressure to respond. Share one valuable insight as a parting gift. Keep tone warm and appreciative.', 
    'Wishing you all the best',
    'exclude_first_email',
    'send_email_4',
    FALSE,
    'A quick goodbye video',
    '- Keep it under 40 words total.
    - Begin with genuine goodbye: "Hey {recipient_first_name}, I wanted to say a proper goodbye and let you know this will be my final message about helping {recipient_company} with {challenge3}."
    - Add brief context: "I know how busy you are running your business, and I respect that our {solution3} might not be a priority right now."
    - Reference the video: "I''ve created a quick 45-second farewell video with one valuable insight about {challenge3} that you might find useful someday."
    - Close with concise farewell: "All the best to you and the team at {recipient_company} - wishing you continued success."
    - WRITING RULES: Be completely genuine in your goodbye. Remove all calls to action. Avoid any pressure to respond. Share one valuable insight as a parting gift. Keep tone warm and appreciative.',
    'Wishing you all the best',
    'Hey Tom, I wanted to say a proper goodbye and let you know this will be my final message about helping your company with customer churn.

I know how busy you are running your business, and I respect that our predictive retention platform might not be a priority right now.

If your priorities ever shift, the companies seeing the best results start with early identification of subtle behavior pattern changes.

All the best to you and the team at your company - wishing you continued success. {cta_url}',
    'A quick goodbye video',
    'Hey Tom, I wanted to say a proper goodbye and let you know this will be my final message about helping your company with customer churn.

I know how busy you are running your business, and I respect that our predictive retention platform might not be a priority right now.

I''ve created a quick 45-second farewell video with one valuable insight about customer churn that you might find useful someday.

All the best to you and the team at your company - wishing you continued success. {cta_url}',
    'Kate Miller',
    'Tom Jackson'
),
(
    'default', 
    'Test 65: The Reverse Psychology', 
    'Uses subtle reverse psychology to prompt action',
    '- Keep it under 40 words total.
    - Begin with honest observation: "Hey {recipient_first_name}, after several attempts to connect about {challenge3}, I''ve realized {recipient_company} probably already has a great solution in place."
    - Add subtle reverse angle: "You must be among the 12% of companies in your industry who have already solved this challenge effectively."
    - Reference solution indirectly: "Our {solution3} has been helping the other 88% {campaign_social_proof3}, but you''ve likely found another approach."
    - Close with assumption: "I''ll assume you''re all set and close your file, but feel free to correct me if I''m wrong - I''m genuinely curious about your approach."
    - WRITING RULES: Use subtle, non-manipulative reverse psychology. Focus on genuine curiosity about their success. Avoid sounding negative or passive-aggressive. Keep tone conversational and respectful. Create mild fear of missing out without being pushy.', 
    'You''ve probably already solved {challenge3}',
    'exclude_first_email',
    'send_email_4',
    FALSE,
    'Quick video: You''ve solved {challenge3} already?',
    '- Keep it under 40 words total.
    - Begin with honest observation: "Hey {recipient_first_name}, after several attempts to connect about {challenge3}, I''ve realized {recipient_company} probably already has a great solution in place."
    - Add subtle reverse angle: "You must be among the 12% of companies in your industry who have already solved this challenge effectively."
    - Reference the video: "I''ve created a brief video showing how our {solution3} helps the other 88% {campaign_social_proof3}, but you''ve likely found another approach."
    - Close with assumption: "I''ll assume you''re all set and close your file, but feel free to correct me if I''m wrong - I''m genuinely curious about your approach."
    - WRITING RULES: Use subtle, non-manipulative reverse psychology. Focus on genuine curiosity about their success. Avoid sounding negative or passive-aggressive. Keep tone conversational and respectful. Create mild fear of missing out without being pushy.',
    'You''ve probably already solved inventory forecasting',
    'Hey Brian, after several attempts to connect about inventory forecasting, I''ve realized RetailPlus probably already has a great solution in place.

You must be among the 12% of companies in your industry who have already solved this challenge effectively.

Our predictive inventory system has been helping the other 88% improve overall revenue by 7.2% while reducing inventory costs by 31%, but you''ve likely found another approach.

I''ll assume you''re all set and close your file, but feel free to correct me if I''m wrong - I''m genuinely curious about your approach. {cta_url}',
    'Quick video: You''ve solved inventory forecasting already?',
    'Hey Brian, after several attempts to connect about inventory forecasting, I''ve realized RetailPlus probably already has a great solution in place.

You must be among the 12% of companies in your industry who have already solved this challenge effectively.

I''ve created a brief video showing how our predictive inventory system helps the other 88% improve overall revenue by 7.2% while reducing inventory costs by 31%, but you''ve likely found another approach.

I''ll assume you''re all set and close your file, but feel free to correct me if I''m wrong - I''m genuinely curious about your approach. {cta_url}',
    'Michelle Thompson',
    'Brian Clark'
),
(
    'default', 
    'Test 66: The Gratitude Close', 
    'Uses genuine gratitude to create reciprocity',
    '- Keep it under 40 words total.
    - Begin with genuine gratitude: "Hey {recipient_first_name}, I just wanted to express my genuine gratitude for your time - even though we haven''t connected about {recipient_company}''s {challenge3} challenges."
    - Add specific appreciation: "Your work at {recipient_company} has been impressive, and I respect how busy industry leaders like you are."
    - Share brief value: "For what it''s worth, our {solution3} has been helping similar companies {campaign_social_proof3}."
    - Close with sincere thanks: "Thank you again for your consideration. If you ever want to discuss these solutions, just reply to any of my messages and I''ll be happy to help."
    - WRITING RULES: Express authentic gratitude. Focus on them, not on yourself. Offer value with no pressure. Make any future engagement entirely in their control. Keep tone warm and sincerely appreciative.', 
    'Thank you, {recipient_first_name}',
    'exclude_first_email',
    'send_email_4',
    FALSE,
    'A quick thank you video',
    '- Keep it under 40 words total.
    - Begin with genuine gratitude: "Hey {recipient_first_name}, I just wanted to express my genuine gratitude for your time - even though we haven''t connected about {recipient_company}''s {challenge3} challenges."
    - Add specific appreciation: "I''ve created a quick 30-second video to personally thank you for your consideration."
    - Share brief value: "The video also mentions how our {solution3} has been helping similar companies {campaign_social_proof3}, in case it''s ever relevant."
    - Close with sincere thanks: "Thank you again for your consideration. If you ever want to discuss these solutions, just reply to any of my messages and I''ll be happy to help."
    - WRITING RULES: Express authentic gratitude. Focus on them, not on yourself. Offer value with no pressure. Make any future engagement entirely in their control. Keep tone warm and sincerely appreciative.',
    'Thank you, Chris',
    'Hey Chris, I just wanted to express my genuine gratitude for your time - even though we haven''t connected about HealthTech''s data security costs challenges.

Your work at HealthTech has been impressive, and I respect how busy industry leaders like you are.

For what it''s worth, our unified security and compliance platform has been helping similar companies reduce security incidents by 82% while automating 94% of HIPAA reporting.

Thank you again for your consideration. If you ever want to discuss these solutions, just reply to any of my messages and I''ll be happy to help. {cta_url}',
    'A quick thank you video',
    'Hey Chris, I just wanted to express my genuine gratitude for your time - even though we haven''t connected about HealthTech''s data security costs challenges.

I''ve created a quick 30-second video to personally thank you for your consideration.

The video also mentions how our unified security and compliance platform has been helping similar companies reduce security incidents by 82% while automating 94% of HIPAA reporting, in case it''s ever relevant.

Thank you again for your consideration. If you ever want to discuss these solutions, just reply to any of my messages and I''ll be happy to help. {cta_url}',
    'Melissa Chen',
    'Chris Taylor'
),
(
    'default', 
    'Test 67: The 9-Word Email', 
    'Uses ultra-brief message to cut through inbox noise',
    '- Keep it under 15 words total.
    - Use a single question of approximately 9 words: "Hey {recipient_first_name}, are you still looking for {challenge3} solutions for {recipient_company}?"
    - No additional content, no explanation, no context, no follow up reference, no signature.
    - WRITING RULES: Keep it shockingly brief. Use question that assumes previous interest. Remove all pressure and explanation. Make responding incredibly easy. Let the brevity itself create curiosity and prompt response. Ensure the question is exactly around 9 words.', 
    'Quick question',
    'exclude_first_email',
    'send_email_4',
    FALSE,
    '9-word video question',
    '- Keep it under 30 words total.
    - Begin with ultra-brief question: "Hey {recipient_first_name}, are you still looking for {challenge3} solutions for {recipient_company}?"
    - Add only one brief line about video: "I made a 20-second video with our best {solution3} insight if interested."
    - No additional content, explanation, context, or signature.
    - WRITING RULES: Keep it shockingly brief. Use question that assumes previous interest. Remove all pressure and explanation. Make responding incredibly easy. Let the brevity itself create curiosity and prompt response.',
    'Quick question',
    'Hey Emma, are you still looking for attribution solutions for your company? {cta_url}',
    '9-word video question',
    'Hey Emma, are you still looking for attribution solutions for your company?

I made a 20-second video with our best attribution starter kit insight if interested. {cta_url}',
    'David Garcia',
    'Emma Johnson'
),
(
    'default', 
    'Test 68: The Confession', 
    'Uses honest confession to create human connection',
    '- Keep it under 40 words total.
    - Begin with honest confession: "Hey {recipient_first_name}, I need to confess something - I''ve been trying too hard to tell you about our {solution3} for {challenge3}."
    - Add human vulnerability: "The truth is, I''m genuinely passionate about solving this problem after seeing how it impacts businesses like {recipient_company}."
    - Share brief personal context: "My team and I have helped companies {campaign_social_proof3}, and it''s incredibly rewarding work."
    - Close with simple authenticity: "No pressure at all, but I''d love to have a real conversation about your challenges if you''re ever open to it. Either way, I wish you success."
    - WRITING RULES: Be genuinely vulnerable and authentic. Admit to over-persistence without apologizing excessively. Show real passion for the work. Keep tone conversational and human. Remove all pressure while leaving door open.', 
    'A quick confession',
    'exclude_first_email',
    'send_email_4',
    FALSE,
    'Honest video confession',
    '- Keep it under 40 words total.
    - Begin with honest confession: "Hey {recipient_first_name}, I need to confess something - I''ve been trying too hard to tell you about our {solution3} for {challenge3}."
    - Add human vulnerability: "I''ve made a quick confession video explaining why I''m genuinely passionate about solving this problem for businesses like {recipient_company}."
    - Share brief personal context: "In the video, I explain how my team and I have helped companies {campaign_social_proof3}, and why it''s so rewarding."
    - Close with simple authenticity: "No pressure at all, but I''d love to have a real conversation about your challenges if you''re ever open to it. Either way, I wish you success."
    - WRITING RULES: Be genuinely vulnerable and authentic. Admit to over-persistence without apologizing excessively. Show real passion for the work. Keep tone conversational and human. Remove all pressure while leaving door open.',
    'A quick confession',
    'Hey Sarah, I need to confess something - I''ve been trying too hard to tell you about our predictive retention platform for customer churn.

The truth is, I''m genuinely passionate about solving this problem after seeing how it impacts businesses like TechGrowth.

My team and I have helped companies identify 68% of at-risk accounts before they showed any obvious signs of churning, and it''s incredibly rewarding work.

No pressure at all, but I''d love to have a real conversation about your challenges if you''re ever open to it. Either way, I wish you success. {cta_url}',
    'Honest video confession',
    'Hey Sarah, I need to confess something - I''ve been trying too hard to tell you about our predictive retention platform for customer churn.

I''ve made a quick confession video explaining why I''m genuinely passionate about solving this problem for businesses like TechGrowth.

In the video, I explain how my team and I have helped companies identify 68% of at-risk accounts before they showed any obvious signs of churning, and why it''s so rewarding.

No pressure at all, but I''d love to have a real conversation about your challenges if you''re ever open to it. Either way, I wish you success. {cta_url}',
    'Kate Miller',
    'Sarah Johnson'
),
(
    'default', 
    'Test 69: The Movie Reference', 
    'Uses humorous pop culture reference to lighten mood',
    '- Keep it under 40 words total.
    - Begin with movie reference: "Hey {recipient_first_name}, in my head I''ve been hearing the ''Jerry Maguire'' line: ''You had me at hello'' - even though you never actually said hello about {challenge3} solutions."
    - Add light humor: "Don''t worry, I won''t be standing outside {recipient_company} with a boombox like John Cusack either."
    - Reference solution value briefly: "Our {solution3} has been helping companies {campaign_social_proof3}, but I understand timing is everything."
    - Close with movie-themed exit: "As they say in the movies, this is where I ride off into the sunset - unless you''d like to discuss these solutions sometime. Just say the word."
    - WRITING RULES: Use universally recognizable movie references. Keep humor light and self-deprecating. Don''t be too cheesy. Make exit clear while leaving door slightly open. Keep tone warm and slightly humorous.', 
    'You had me at... oh wait',
    'exclude_first_email',
    'send_email_4',
    FALSE,
    'Quick movie-themed video (no boombox included)',
    '- Keep it under 40 words total.
    - Begin with movie reference: "Hey {recipient_first_name}, in my head I''ve been hearing the ''Jerry Maguire'' line: ''You had me at hello'' - even though you never actually said hello about {challenge3} solutions."
    - Add light humor: "Don''t worry, I won''t be standing outside {recipient_company} with a boombox like John Cusack either."
    - Reference the video: "I''ve created a quick farewell video showing how our {solution3} helps companies {campaign_social_proof3}, no dramatic movie soundtrack included."
    - Close with movie-themed exit: "As they say in the movies, this is where I ride off into the sunset - unless you''d like to discuss these solutions sometime. Just say the word."
    - WRITING RULES: Use universally recognizable movie references. Keep humor light and self-deprecating. Don''t be too cheesy. Make exit clear while leaving door slightly open. Keep tone warm and slightly humorous.',
    'You had me at... oh wait',
    'Hey Raja, in my head I''ve been hearing the ''Jerry Maguire'' line: ''You had me at hello'' - even though you never actually said hello about lead generation solutions.

Don''t worry, I won''t be standing outside TechFirm with a boombox like John Cusack either.

Our AI-powered lead scoring platform has been helping companies boost qualified leads by 42% while reducing acquisition costs, but I understand timing is everything.

As they say in the movies, this is where I ride off into the sunset - unless you''d like to discuss these solutions sometime. Just say the word. {cta_url}',
    'Quick movie-themed video (no boombox included)',
    'Hey Raja, in my head I''ve been hearing the ''Jerry Maguire'' line: ''You had me at hello'' - even though you never actually said hello about lead generation solutions.

Don''t worry, I won''t be standing outside TechFirm with a boombox like John Cusack either.

I''ve created a quick farewell video showing how our AI-powered lead scoring platform helps companies boost qualified leads by 42% while reducing acquisition costs, no dramatic movie soundtrack included.

As they say in the movies, this is where I ride off into the sunset - unless you''d like to discuss these solutions sometime. Just say the word. {cta_url}',
    'John Smith',
    'Raja Pradhan'
),
(
    'default', 
    'Test 70: The Pattern Interrupt', 
    'Uses unexpected approach to break through filters',
    '- Keep it under 40 words total.
    - Begin with unexpected statement: "Hey {recipient_first_name}, this isn''t another email about {challenge3} solutions for {recipient_company}."
    - Add pattern interruption: "Actually, it''s a quick question: If you could solve just ONE aspect of this challenge, what would it be?"
    - Reference solution indirectly: "Different priorities require different approaches - our {solution3} addresses several, but I''m curious which matters most to you."
    - Close with simple invitation: "Just hit reply with a single word about your biggest priority - I promise to send you only the most relevant information, or none at all if you prefer."
    - WRITING RULES: Create genuine pattern interruption from previous outreach. Focus on learning rather than selling. Make response incredibly easy. Keep tone conversational and curious. Avoid typical sales language.', 
    'This isn''t what you think it is',
    'exclude_first_email',
    'send_email_4',
    FALSE,
    'Not another {challenge3} video (I promise)',
    '- Keep it under 40 words total.
    - Begin with unexpected statement: "Hey {recipient_first_name}, this isn''t another email about {challenge3} solutions for {recipient_company}."
    - Add pattern interruption: "Actually, it''s a 30-second video with just ONE question: Which aspect of this challenge matters most to you?"
    - Reference solution indirectly: "The video highlights how different priorities require different approaches - our {solution3} addresses several, but I''m curious which you care about."
    - Close with simple invitation: "Just hit reply with a single word about your biggest priority - I promise to send only the most relevant information, or none at all if you prefer."
    - WRITING RULES: Create genuine pattern interruption from previous outreach. Focus on learning rather than selling. Make response incredibly easy. Keep tone conversational and curious. Avoid typical sales language.',
    'This isn''t what you think it is',
    'Hey Michael, this isn''t another email about outreach scaling solutions for TechGrowth.

Actually, it''s a quick question: If you could solve just ONE aspect of this challenge, what would it be?

Different priorities require different approaches - our AI-driven personalization engine addresses several, but I''m curious which matters most to you.

Just hit reply with a single word about your biggest priority - I promise to send you only the most relevant information, or none at all if you prefer. {cta_url}',
    'Not another outreach scaling video (I promise)',
    'Hey Michael, this isn''t another email about outreach scaling solutions for TechGrowth.

Actually, it''s a 30-second video with just ONE question: Which aspect of this challenge matters most to you?

The video highlights how different priorities require different approaches - our AI-driven personalization engine addresses several, but I''m curious which you care about.

Just hit reply with a single word about your biggest priority - I promise to send only the most relevant information, or none at all if you prefer. {cta_url}',
    'Sarah Johnson',
    'Michael Wong'
),
(
    'default', 
    'Test 71: The Ridiculous Honesty', 
    'Uses surprising honesty to create authentic connection',
    '- Keep it under 40 words total.
    - Begin with startling honesty: "Hey {recipient_first_name}, let''s be ridiculously honest - I''ve been trying to get your attention about {challenge3} solutions and failing spectacularly."
    - Add self-deprecating humor: "My manager keeps asking about {recipient_company}, and I keep saying ''they''re considering it'' (we both know that''s not true)."
    - Reference solution value briefly: "Our {solution3} has genuinely helped similar companies {campaign_social_proof3}, but I get it - timing, priorities, other solutions, etc."
    - Close with disarming question: "Any chance you could put me out of my misery with a quick yes or no? Either way, I promise to update my pipeline with the truth."
    - WRITING RULES: Be genuinely vulnerable and human. Use appropriate self-deprecating humor. Focus on authentic connection. Make response extremely easy. Keep tone warm and slightly humorous. Avoid sounding manipulative or guilt-inducing.', 
    'Ridiculous honesty about my failed attempts',
    'exclude_first_email',
    'send_email_4',
    FALSE,
    'Embarrassingly honest video confession',
    '- Keep it under 40 words total.
    - Begin with startling honesty: "Hey {recipient_first_name}, let''s be ridiculously honest - I''ve been trying to get your attention about {challenge3} solutions and failing spectacularly."
    - Add self-deprecating humor: "I made a quick, slightly embarrassing video confessing that I keep telling my manager {recipient_company} is ''considering it'' (we both know that''s not true)."
    - Reference solution value briefly: "The video also mentions how our {solution3} has genuinely helped similar companies {campaign_social_proof3}, but I get it - timing, priorities, etc."
    - Close with disarming question: "Any chance you could put me out of my misery with a quick yes or no? Either way, I promise to update my pipeline with the truth."
    - WRITING RULES: Be genuinely vulnerable and human. Use appropriate self-deprecating humor. Focus on authentic connection. Make response extremely easy. Keep tone warm and slightly humorous. Avoid sounding manipulative or guilt-inducing.',
    'Ridiculous honesty about my failed attempts',
    'Hey Diane, let''s be ridiculously honest - I''ve been trying to get your attention about forecasting challenges and failing spectacularly.

My manager keeps asking about your company, and I keep saying ''they''re considering it'' (we both know that''s not true).

Our predictive dashboard has genuinely helped similar companies reduce forecast errors by 66% while cutting analysis time in half, but I get it - timing, priorities, other solutions, etc.

Any chance you could put me out of my misery with a quick yes or no? Either way, I promise to update my pipeline with the truth. {cta_url}',
    'Embarrassingly honest video confession',
    'Hey Diane, let''s be ridiculously honest - I''ve been trying to get your attention about forecasting challenges and failing spectacularly.

I made a quick, slightly embarrassing video confessing that I keep telling my manager your company is ''considering it'' (we both know that''s not true).

The video also mentions how our predictive dashboard has genuinely helped similar companies reduce forecast errors by 66% while cutting analysis time in half, but I get it - timing, priorities, etc.

Any chance you could put me out of my misery with a quick yes or no? Either way, I promise to update my pipeline with the truth. {cta_url}',
    'James Wilson',
    'Diane Roberts'
),
(
    'default', 
    'Test 72: The Puppy Dog Close', 
    'Uses no-risk trial offer to lower barriers',
    '- Keep it under 40 words total.
    - Begin with no-risk framing: "Hey {recipient_first_name}, instead of more emails, how about this: We''ll let {recipient_company} try our {solution3} for {challenge3} with zero commitment."
    - Add specific trial details: "14 days, full functionality, no credit card, no contracts, and we''ll even handle the setup for you."
    - Explain zero-risk benefit: "If it doesn''t help you {campaign_social_proof3} like our other clients, simply stop using it - no questions asked."
    - Close with simple next step: "Interested in a risk-free test drive? Just reply ''try'' and I''ll handle everything else."
    - WRITING RULES: Make the offer completely no-risk. Remove all barriers to trying. Make accepting incredibly easy. Focus on the zero-commitment aspect. Keep tone helpful and confident. Use puppy dog principle (once they try it, they''ll want to keep it).', 
    'Zero-risk trial of our {challenge3} solution',
    'exclude_first_email',
    'send_email_4',
    FALSE,
    'Video: Risk-free {challenge3} solution trial',
    '- Keep it under 40 words total.
    - Begin with no-risk framing: "Hey {recipient_first_name}, instead of more emails, how about this: We''ll let {recipient_company} try our {solution3} for {challenge3} with zero commitment."
    - Add specific trial details: "I''ve created a quick video showing exactly what''s included: 14 days, full functionality, no credit card, no contracts, and we''ll even handle the setup."
    - Explain zero-risk benefit: "The video demonstrates how it helps companies {campaign_social_proof3}, but if it doesn''t work for you, simply stop using it - no questions asked."
    - Close with simple next step: "Interested in a risk-free test drive? Just reply ''try'' and I''ll handle everything else."
    - WRITING RULES: Make the offer completely no-risk. Remove all barriers to trying. Make accepting incredibly easy. Focus on the zero-commitment aspect. Keep tone helpful and confident. Use puppy dog principle (once they try it, they''ll want to keep it).',
    'Zero-risk trial of our client setup solution',
    'Hey Lisa, instead of more emails, how about this: We''ll let GreenTech try our no-code implementation platform for client setup with zero commitment.

14 days, full functionality, no credit card, no contracts, and we''ll even handle the setup for you.

If it doesn''t help you reduce setup time by 72% while eliminating 90% of developer tickets like our other clients, simply stop using it - no questions asked.

Interested in a risk-free test drive? Just reply ''try'' and I''ll handle everything else. {cta_url}',
    'Video: Risk-free client setup solution trial',
    'Hey Lisa, instead of more emails, how about this: We''ll let GreenTech try our no-code implementation platform for client setup with zero commitment.

I''ve created a quick video showing exactly what''s included: 14 days, full functionality, no credit card, no contracts, and we''ll even handle the setup.

The video demonstrates how it helps companies reduce setup time by 72% while eliminating 90% of developer tickets, but if it doesn''t work for you, simply stop using it - no questions asked.

Interested in a risk-free test drive? Just reply ''try'' and I''ll handle everything else. {cta_url}',
    'Eric Johnson',
    'Lisa Wagner'
),
(
    'default', 
    'Test 73: The Coffee Invitation', 
    'Uses casual coffee chat to lower pressure',
    '- Keep it under 40 words total.
    - Begin with casual invitation: "Hey {recipient_first_name}, let''s forget about formal meetings - how about a quick, no-pressure virtual coffee to discuss {challenge3} at {recipient_company}?"
    - Add casual framing: "No demos, no presentations - just a casual 15-minute conversation with zero expectations or commitments."
    - Reference solution casually: "I''m genuinely curious about your challenges, and happy to share relevant insights about how our {solution3} has helped others {campaign_social_proof3}."
    - Close with easy acceptance: "Interested in a quick coffee chat? Just reply ''coffee'' and I''ll send over some times that might work for you."
    - WRITING RULES: Make it feel genuinely casual and low-pressure. Focus on conversation, not selling. Make accepting incredibly easy. Keep tone warm and friendly. Create human connection rather than business transaction.', 
    'Virtual coffee instead of more emails?',
    'exclude_first_email',
    'send_email_4',
    FALSE,
    'Video invite: Quick virtual coffee chat?',
    '- Keep it under 40 words total.
    - Begin with casual invitation: "Hey {recipient_first_name}, let''s forget about formal meetings - how about a quick, no-pressure virtual coffee to discuss {challenge3} at {recipient_company}?"
    - Add casual framing: "I made a brief 30-second video invitation explaining why I think a casual conversation would be more valuable than more emails."
    - Reference solution casually: "As I mention in the video, I''m genuinely curious about your challenges, and happy to share relevant insights about how our {solution3} has helped others {campaign_social_proof3}."
    - Close with easy acceptance: "Interested in a quick coffee chat? Just reply ''coffee'' and I''ll send over some times that might work for you."
    - WRITING RULES: Make it feel genuinely casual and low-pressure. Focus on conversation, not selling. Make accepting incredibly easy. Keep tone warm and friendly. Create human connection rather than business transaction.',
    'Virtual coffee instead of more emails?',
    'Hey Mark, let''s forget about formal meetings - how about a quick, no-pressure virtual coffee to discuss attribution at MarketEdge?

No demos, no presentations - just a casual 15-minute conversation with zero expectations or commitments.

I''m genuinely curious about your challenges, and happy to share relevant insights about how our multi-touch attribution platform has helped others achieve 47% higher marketing ROI through advanced attribution.

Interested in a quick coffee chat? Just reply ''coffee'' and I''ll send over some times that might work for you. {cta_url}',
    'Video invite: Quick virtual coffee chat?',
    'Hey Mark, let''s forget about formal meetings - how about a quick, no-pressure virtual coffee to discuss attribution at MarketEdge?

I made a brief 30-second video invitation explaining why I think a casual conversation would be more valuable than more emails.

As I mention in the video, I''m genuinely curious about your challenges, and happy to share relevant insights about how our multi-touch attribution platform has helped others achieve 47% higher marketing ROI through advanced attribution.

Interested in a quick coffee chat? Just reply ''coffee'' and I''ll send over some times that might work for you. {cta_url}',
    'Amanda Chen',
    'Mark Thompson'
),
(
    'default', 
    'Test 74: The Diagnostic Offer', 
    'Offers valuable assessment with no obligation',
    '- Keep it under 40 words total.
    - Begin with diagnostic offer: "Hey {recipient_first_name}, instead of more messages about {challenge3}, I''d like to offer {recipient_company} a free 15-minute diagnostic session."
    - Explain specific value: "We''ll identify your biggest opportunity areas and provide a custom assessment of where you could improve - no sales pitch, just actionable insights."
    - Reference expertise briefly: "Our team has helped dozens of companies {campaign_social_proof3} through these quick diagnostic sessions."
    - Close with no-obligation value: "Interested in the free assessment? Just reply with ''diagnostic'' and we''ll schedule it at your convenience. No obligation to use our {solution3} afterward."
    - WRITING RULES: Make the diagnostic offer genuinely valuable. Focus on what they''ll receive, not what you''ll sell. Make accepting incredibly easy. Keep tone helpful and expert. Position as giving valuable information with no strings attached.', 
    'Free {challenge3} diagnostic for {recipient_company}',
    'exclude_first_email',
    'send_email_4',
    FALSE,
    'Video: Free {challenge3} diagnostic offer',
    '- Keep it under 40 words total.
    - Begin with diagnostic offer: "Hey {recipient_first_name}, instead of more messages about {challenge3}, I''d like to offer {recipient_company} a free 15-minute diagnostic session."
    - Explain video content: "I''ve recorded a quick video explaining exactly what this diagnostic includes and the specific insights you''ll receive."
    - Reference expertise briefly: "As I show in the video, our team has helped dozens of companies {campaign_social_proof3} through these quick diagnostic sessions."
    - Close with no-obligation value: "Interested in the free assessment? Just reply with ''diagnostic'' and we''ll schedule it at your convenience. No obligation to use our {solution3} afterward."
    - WRITING RULES: Make the diagnostic offer genuinely valuable. Focus on what they''ll receive, not what you''ll sell. Make accepting incredibly easy. Keep tone helpful and expert. Position as giving valuable information with no strings attached.',
    'Free pipeline visibility diagnostic for your company',
    'Hey Natalie, instead of more messages about pipeline visibility, I''d like to offer your company a free 15-minute diagnostic session.

We''ll identify your biggest opportunity areas and provide a custom assessment of where you could improve - no sales pitch, just actionable insights.

Our team has helped dozens of companies improve forecast accuracy by 43% while cutting data preparation time by 67% through these quick diagnostic sessions.

Interested in the free assessment? Just reply with ''diagnostic'' and we''ll schedule it at your convenience. No obligation to use our pipeline forecasting platform afterward. {cta_url}',
    'Video: Free pipeline visibility diagnostic offer',
    'Hey Natalie, instead of more messages about pipeline visibility, I''d like to offer your company a free 15-minute diagnostic session.

I''ve recorded a quick video explaining exactly what this diagnostic includes and the specific insights you''ll receive.

As I show in the video, our team has helped dozens of companies improve forecast accuracy by 43% while cutting data preparation time by 67% through these quick diagnostic sessions.

Interested in the free assessment? Just reply with ''diagnostic'' and we''ll schedule it at your convenience. No obligation to use our pipeline forecasting platform afterward. {cta_url}',
    'Ryan Kim',
    'Natalie Martinez'
),
(
    'default', 
    'Test 75: The Question Close', 
    'Asks targeted question to prompt thoughtful response',
    '- Keep it under 40 words total.
    - Begin with thought-provoking question: "Hey {recipient_first_name}, quick question: What would solving {challenge3} most significantly impact at {recipient_company} - operational efficiency, revenue growth, or customer satisfaction?"
    - Add context to question: "I''ve noticed each company prioritizes different outcomes, which affects how we tailor our {solution3} approach."
    - Share brief insight: "Companies that focus on [one specific outcome] typically see the fastest results, like when we helped a client {campaign_social_proof3}."
    - Close with simple invitation: "Which outcome would matter most to you? Your answer helps me understand if we''d be a good fit and how we could best help."
    - WRITING RULES: Make the question genuinely thought-provoking. Focus on their business outcomes rather than your solution. Make responding beneficial to them. Keep tone consultative. Create legitimate value through the question itself.', 
    'Question about your {challenge3} priorities',
    'exclude_first_email',
    'send_email_4',
    FALSE,
    'Video question about {challenge3} impact',
    '- Keep it under 40 words total.
    - Begin with thought-provoking question: "Hey {recipient_first_name}, quick question: What would solving {challenge3} most significantly impact at {recipient_company} - operational efficiency, revenue growth, or customer satisfaction?"
    - Add video context: "I''ve created a quick video exploring how these different priority areas affect the approach companies take with our {solution3}."
    - Share brief insight: "The video highlights how companies focusing on different outcomes see varying results, including how we helped one client {campaign_social_proof3}."
    - Close with simple invitation: "Which outcome would matter most to you? Your answer helps me understand if we''d be a good fit and how we could best help."
    - WRITING RULES: Make the question genuinely thought-provoking. Focus on their business outcomes rather than your solution. Make responding beneficial to them. Keep tone consultative. Create legitimate value through the question itself.',
    'Question about your cloud costs priorities',
    'Hey Olivia, quick question: What would solving cloud costs most significantly impact at your company - operational efficiency, revenue growth, or customer satisfaction?

I''ve noticed each company prioritizes different outcomes, which affects how we tailor our AWS cost optimization approach.

Companies that focus on operational efficiency typically see the fastest results, like when we helped a client achieve $430K in annual savings while maintaining all performance metrics.

Which outcome would matter most to you? Your answer helps me understand if we''d be a good fit and how we could best help. {cta_url}',
    'Video question about cloud costs impact',
    'Hey Olivia, quick question: What would solving cloud costs most significantly impact at your company - operational efficiency, revenue growth, or customer satisfaction?

I''ve created a quick video exploring how these different priority areas affect the approach companies take with our AWS cost optimization solution.

The video highlights how companies focusing on different outcomes see varying results, including how we helped one client achieve $430K in annual savings while maintaining all performance metrics.

Which outcome would matter most to you? Your answer helps me understand if we''d be a good fit and how we could best help. {cta_url}',
    'Marcus Brown',
    'Olivia Chen'
),
(
    'default', 
    'Test 76: The Burning Bridge', 
    'Creates gentle urgency through pending changes',
    '- Keep it under 40 words total.
    - Begin with closing notice: "Hey {recipient_first_name}, just a heads up - we''re making some changes to our {solution3} offerings next month that will affect how we help companies with {challenge3}."
    - Add specific change: "We''re adjusting our implementation process and pricing structure based on increased demand."
    - Reference current value: "Current clients are seeing great results like {campaign_social_proof3}, and will be grandfathered into our current structure."
    - Close with time-sensitive option: "If you''d like to discuss before these changes take effect, just reply by Friday and I''ll find time for a quick call. Otherwise, I''ll close your file."
    - WRITING RULES: Create legitimate, non-manipulative urgency. Be specific about real changes. Avoid false scarcity tactics. Make response incredibly easy. Keep tone informative and helpful rather than pressuring. Include a clear deadline.', 
    'Changes coming to our {challenge3} solution',
    'exclude_first_email',
    'send_email_4',
    FALSE,
    'Video: Upcoming changes to {challenge3} offerings',
    '- Keep it under 40 words total.
    - Begin with closing notice: "Hey {recipient_first_name}, just a heads up - we''re making some changes to our {solution3} offerings next month that will affect how we help companies with {challenge3}."
    - Add video context: "I''ve created a brief video explaining these upcoming changes to our implementation process and pricing structure based on increased demand."
    - Reference current value: "The video highlights results current clients are seeing, like {campaign_social_proof3}, and explains how they''ll be grandfathered into our current structure."
    - Close with time-sensitive option: "If you''d like to discuss before these changes take effect, just reply by Friday and I''ll find time for a quick call. Otherwise, I''ll close your file."
    - WRITING RULES: Create legitimate, non-manipulative urgency. Be specific about real changes. Avoid false scarcity tactics. Make response incredibly easy. Keep tone informative and helpful rather than pressuring. Include a clear deadline.',
    'Changes coming to our hiring challenges solution',
    'Hey Jason, just a heads up - we''re making some changes to our content-focused hiring strategy offerings next month that will affect how we help companies with hiring challenges.

We''re adjusting our implementation process and pricing structure based on increased demand.

Current clients are seeing great results like increasing quality applications by 35%, and will be grandfathered into our current structure.

If you''d like to discuss before these changes take effect, just reply by Friday and I''ll find time for a quick call. Otherwise, I''ll close your file. {cta_url}',
    'Video: Upcoming changes to hiring challenges offerings',
    'Hey Jason, just a heads up - we''re making some changes to our content-focused hiring strategy offerings next month that will affect how we help companies with hiring challenges.

I''ve created a brief video explaining these upcoming changes to our implementation process and pricing structure based on increased demand.

The video highlights results current clients are seeing, like increasing quality applications by 35%, and explains how they''ll be grandfathered into our current structure.

If you''d like to discuss before these changes take effect, just reply by Friday and I''ll find time for a quick call. Otherwise, I''ll close your file. {cta_url}',
    'Hannah Kim',
    'Jason Lee'
),
(
    'default', 
    'Test 77: The Referral Request', 
    'Asks for alternative contact recommendation',
    '- Keep it under 40 words total.
    - Begin with referral request: "Hey {recipient_first_name}, since we haven''t connected about {challenge3} solutions for {recipient_company}, I''m wondering if there''s someone else on your team I should be talking to?"
    - Add contextual value: "Our {solution3} has been helping companies {campaign_social_proof3}, and I want to make sure I''m reaching the right person."
    - Express genuine respect: "I respect your time and don''t want to continue reaching out if this isn''t relevant to your role or priorities."
    - Close with easy request: "Could you point me to the right colleague? Just a name is perfect - or let me know if I should close this outreach entirely."
    - WRITING RULES: Focus on finding the right person rather than selling. Be genuinely respectful of their time. Make responding incredibly easy. Keep tone helpful and considerate. Offer clear closure option. Show genuine appreciation for any direction.', 
    'Quick question: Right contact for {challenge3} solutions?',
    'exclude_first_email',
    'send_email_4',
    FALSE,
    'Video: Right person for {challenge3} solutions?',
    '- Keep it under 40 words total.
    - Begin with referral request: "Hey {recipient_first_name}, since we haven''t connected about {challenge3} solutions for {recipient_company}, I''m wondering if there''s someone else on your team I should be talking to?"
    - Add video context: "I''ve created a brief 30-second video explaining how our {solution3} has been helping companies {campaign_social_proof3}, to help identify the right contact."
    - Express genuine respect: "As I mention in the video, I respect your time and don''t want to continue reaching out if this isn''t relevant to your role or priorities."
    - Close with easy request: "Could you point me to the right colleague? Just a name is perfect - or let me know if I should close this outreach entirely."
    - WRITING RULES: Focus on finding the right person rather than selling. Be genuinely respectful of their time. Make responding incredibly easy. Keep tone helpful and considerate. Offer clear closure option. Show genuine appreciation for any direction.',
    'Quick question: Right contact for data security solutions?',
    'Hey Chris, since we haven''t connected about data security costs solutions for HealthTech, I''m wondering if there''s someone else on your team I should be talking to?

Our unified security and compliance platform has been helping companies reduce security incidents by 82% while automating 94% of HIPAA reporting, and I want to make sure I''m reaching the right person.

I respect your time and don''t want to continue reaching out if this isn''t relevant to your role or priorities.

Could you point me to the right colleague? Just a name is perfect - or let me know if I should close this outreach entirely. {cta_url}',
    'Video: Right person for data security solutions?',
    'Hey Chris, since we haven''t connected about data security costs solutions for HealthTech, I''m wondering if there''s someone else on your team I should be talking to?

I''ve created a brief 30-second video explaining how our unified security and compliance platform has been helping companies reduce security incidents by 82% while automating 94% of HIPAA reporting, to help identify the right contact.

As I mention in the video, I respect your time and don''t want to continue reaching out if this isn''t relevant to your role or priorities.

Could you point me to the right colleague? Just a name is perfect - or let me know if I should close this outreach entirely. {cta_url}',
    'Melissa Chen',
    'Chris Taylor'
),
(
    'default', 
    'Test 78: The Emoji Close', 
    'Uses playful emoji approach for human connection',
    '- Keep it under 40 words total.
    - Begin with emoji framing: "Hey {recipient_first_name}, my outreach about {challenge3} solutions for {recipient_company} in emojis: 👋 → 📧📧📧 → 😶 (silence)"
    - Add emoji story continuation: "Let''s try one last time: 🤔 → 💡→ 🚀 → 💰"
    - Translate emoji meaning: "Translation: Our {solution3} has helped companies {campaign_social_proof3}, and I''d love to see if we could do the same for you."
    - Close with emoji options: "Your response options: 👍 (let''s talk) or 👋 (please stop emailing me) - Either way, I promise to respect your emoji of choice!"
    - WRITING RULES: Keep emoji use playful and appropriate. Don''t overdo it. Ensure the message is still clear. Make responding incredibly easy. Keep tone light and human. Create pattern interruption through unexpected approach.', 
    'My final attempt... now with emojis 😊',
    'exclude_first_email',
    'send_email_4',
    FALSE,
    'Quick emoji video (last attempt) 👋',
    '- Keep it under 40 words total.
    - Begin with emoji framing: "Hey {recipient_first_name}, my outreach about {challenge3} solutions for {recipient_company} in emojis: 👋 → 📧📧📧 → 😶 (silence)"
    - Add video reference: "I''ve created a fun 30-second video (with emojis!) showing how our {solution3} works: 🤔 → 💡→ 🚀 → 💰"
    - Translate emoji meaning: "Translation: The video demonstrates how we''ve helped companies {campaign_social_proof3}, and I''d love to see if we could do the same for you."
    - Close with emoji options: "Your response options: 👍 (let''s talk) or 👋 (please stop emailing me) - Either way, I promise to respect your emoji of choice!"
    - WRITING RULES: Keep emoji use playful and appropriate. Don''t overdo it. Ensure the message is still clear. Make responding incredibly easy. Keep tone light and human. Create pattern interruption through unexpected approach.',
    'My final attempt... now with emojis 😊',
    'Hey Emma, my outreach about attribution solutions for your company in emojis: 👋 → 📧📧📧 → 😶 (silence)

Let''s try one last time: 🤔 → 💡→ 🚀 → 💰

Translation: Our attribution starter kit has helped companies get 80% of the insights with just 30% of the implementation effort, and I''d love to see if we could do the same for you.

Your response options: 👍 (let''s talk) or 👋 (please stop emailing me) - Either way, I promise to respect your emoji of choice! {cta_url}',
    'Quick emoji video (last attempt) 👋',
    'Hey Emma, my outreach about attribution solutions for your company in emojis: 👋 → 📧📧📧 → 😶 (silence)

I''ve created a fun 30-second video (with emojis!) showing how our attribution starter kit works: 🤔 → 💡→ 🚀 → 💰

Translation: The video demonstrates how we''ve helped companies get 80% of the insights with just 30% of the implementation effort, and I''d love to see if we could do the same for you.

Your response options: 👍 (let''s talk) or 👋 (please stop emailing me) - Either way, I promise to respect your emoji of choice! {cta_url}',
    'David Garcia',
    'Emma Johnson'
),
(
    'default', 
    'Test 79: The Closure Question', 
    'Directly asks for closure with respect',
    '- Keep it under 40 words total.
    - Begin with closure framing: "Hey {recipient_first_name}, it''s clear {recipient_company} may not need our {solution3} for {challenge3} right now, and I want to respect your inbox."
    - Add simple ask: "Could you let me know with a simple reply which option applies?"
    - Provide clear options: "A) Not interested, please stop contacting me. B) Not the right time, try again in 6 months. C) Actually, I''m interested but was busy."
    - Close with appreciation: "I appreciate your candor, and I promise to respect whichever answer you choose. This will be my last outreach unless you select option C."
    - WRITING RULES: Be completely respectful. Make responding incredibly easy with clear options. Accept any response graciously. Keep tone warm and understanding. Focus on respecting their wishes rather than making a sale.', 
    'Final question before I stop reaching out',
    'exclude_first_email',
    'send_email_4',
    FALSE,
    'Quick video before closing your file',
    '- Keep it under 40 words total.
    - Begin with closure framing: "Hey {recipient_first_name}, it''s clear {recipient_company} may not need our {solution3} for {challenge3} right now, and I want to respect your inbox."
    - Add video reference: "I''ve created a brief 30-second farewell video with one last insight about how we''ve helped companies {campaign_social_proof3}."
    - Provide clear options: "Could you let me know: A) Not interested, please stop contacting me. B) Not the right time, try again in 6 months. C) Actually, I''m interested but was busy."
    - Close with appreciation: "I appreciate your candor, and I promise to respect whichever answer you choose. This will be my last outreach unless you select option C."
    - WRITING RULES: Be completely respectful. Make responding incredibly easy with clear options. Accept any response graciously. Keep tone warm and understanding. Focus on respecting their wishes rather than making a sale.',
    'Final question before I stop reaching out',
    'Hey Tom, it''s clear your company may not need our predictive retention platform for customer churn right now, and I want to respect your inbox.

Could you let me know with a simple reply which option applies?

A) Not interested, please stop contacting me. B) Not the right time, try again in 6 months. C) Actually, I''m interested but was busy.

I appreciate your candor, and I promise to respect whichever answer you choose. This will be my last outreach unless you select option C. {cta_url}',
    'Quick video before closing your file',
    'Hey Tom, it''s clear your company may not need our predictive retention platform for customer churn right now, and I want to respect your inbox.

I''ve created a brief 30-second farewell video with one last insight about how we''ve helped companies identify 68% of at-risk accounts before they showed any obvious signs of churning.

Could you let me know: A) Not interested, please stop contacting me. B) Not the right time, try again in 6 months. C) Actually, I''m interested but was busy.

I appreciate your candor, and I promise to respect whichever answer you choose. This will be my last outreach unless you select option C. {cta_url}',
    'Kate Miller',
    'Tom Jackson'
),
(
    'default', 
    'Test 80: The Humor Break-up', 
    'Uses light humor to make final attempt memorable',
    '- Keep it under 40 words total.
    - Begin with humor: "Hey {recipient_first_name}, this is awkward... I think our relationship might be a bit one-sided. I''ve been doing all the emailing about {challenge3} solutions, and you''ve been doing all the ignoring."
    - Add self-deprecating humor: "My therapist says I need to accept rejection and move on with dignity (and fewer emails)."
    - Reference solution with humor: "I still believe our {solution3} could help {recipient_company} {campaign_social_proof3}, but maybe I''m just not your type of solution provider."
    - Close with light humor exit: "This is me bravely accepting your silent breakup. Unless... you want to reply and make this the beginning of a beautiful friendship? Either way, I wish you great success!"
    - WRITING RULES: Keep humor light and appropriate. Be self-deprecating rather than critical of recipient. Ensure humor doesn''t come across as passive-aggressive. Make responding feel good. Keep tone warm and slightly humorous. End on genuinely positive note regardless of outcome.', 
    'It''s not you, it''s... actually, it might be me',
    'exclude_first_email',
    'send_email_4',
    FALSE,
    'Slightly awkward break-up video',
    '- Keep it under 40 words total.
    - Begin with humor: "Hey {recipient_first_name}, this is awkward... I think our relationship might be a bit one-sided. I''ve been doing all the emailing about {challenge3} solutions, and you''ve been doing all the ignoring."
    - Add video reference: "I made a slightly uncomfortable (but hopefully amusing) 30-second break-up video as my final outreach attempt."
    - Reference solution with humor: "The video explains why I still believe our {solution3} could help {recipient_company} {campaign_social_proof3}, but maybe I''m just not your type of solution provider."
    - Close with light humor exit: "This is me bravely accepting your silent breakup. Unless... you want to reply and make this the beginning of a beautiful friendship? Either way, I wish you great success!"
    - WRITING RULES: Keep humor light and appropriate. Be self-deprecating rather than critical of recipient. Ensure humor doesn''t come across as passive-aggressive. Make responding feel good. Keep tone warm and slightly humorous. End on genuinely positive note regardless of outcome.',
    'It''s not you, it''s... actually, it might be me',
    'Hey Brian, this is awkward... I think our relationship might be a bit one-sided. I''ve been doing all the emailing about inventory forecasting solutions, and you''ve been doing all the ignoring.

My therapist says I need to accept rejection and move on with dignity (and fewer emails).

I still believe our predictive inventory system could help RetailPlus improve overall revenue by 7.2% while reducing inventory costs by 31%, but maybe I''m just not your type of solution provider.

This is me bravely accepting your silent breakup. Unless... you want to reply and make this the beginning of a beautiful friendship? Either way, I wish you great success! {cta_url}',
    'Slightly awkward break-up video',
    'Hey Brian, this is awkward... I think our relationship might be a bit one-sided. I''ve been doing all the emailing about inventory forecasting solutions, and you''ve been doing all the ignoring.

I made a slightly uncomfortable (but hopefully amusing) 30-second break-up video as my final outreach attempt.

The video explains why I still believe our predictive inventory system could help RetailPlus improve overall revenue by 7.2% while reducing inventory costs by 31%, but maybe I''m just not your type of solution provider.

This is me bravely accepting your silent breakup. Unless... you want to reply and make this the beginning of a beautiful friendship? Either way, I wish you great success! {cta_url}',
    'Michelle Thompson',
    'Brian Clark'
);