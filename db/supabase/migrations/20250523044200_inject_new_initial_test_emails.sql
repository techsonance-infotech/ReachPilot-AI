DELETE FROM email_test_prompts
WHERE email_prompt_type = 'send_email_1'
AND prompt_type = 'default';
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
    'Direct message with simple flow and credible solution proof',
    '- Keep it under 50 words total.
    - Start with professional greeting using {recipient_first_name} on its own line
    - Introduce yourself as {sender_name} from {sender_company}
    - State that if {recipient_company} deals with {challenge1}, you can help
    - Present your solution using {solution1}
    - Show credibility with recent success using {campaign_social_proof1}
    - Shre the offer {tantalizing_offer1} to get them to respond 
     - and ask if worth a conversation
    - WRITING RULES: Flow naturally from introduction through problem, solution, proof, to offer.', 
    'Solution for {recipient_company}''s testing challenges',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    'Demo for {recipient_company}''s testing challenges',
    '- Keep it under 50 words total.
    - Start with professional greeting using {recipient_first_name} on its own line
    - Introduce yourself as {sender_name} from {sender_company}
    - State that if {recipient_company} deals with {challenge1}, you can help
    - Present your solution using {solution1}
    - Mention you created a demo showing this approach
    - Show credibility with recent success using {campaign_social_proof1}
    - State the demo includes {tantalizing_offer1} and ask if worth a look
    - WRITING RULES: Flow naturally from introduction through problem, solution, proof, to offer.',
    'Solution for TechFirm''s testing challenges',
    'Hi Raja,

I''m John from GrowthBoost.

If TechFirm deals with QA and DevOps teams struggle to maintain velocity due to test maintenance, manual regression, and tool fragmentation, we can help.

We use Accelerate Testing Velocity: No-code reusable components and dynamic regression eliminate maintenance bottlenecks and align with sprint cadences.

Recent success: Mattress Firm: 20% faster checkout times, 175% more product enhancements per release.

I''d love to share Free Business Value Assessment (worth $1,500) to prove ROI in <30 days.

Worth a conversation? {cta_url}',
    'Demo for TechFirm''s testing challenges',
    'Hi Raja,

I''m John from GrowthBoost.

If TechFirm deals with QA and DevOps teams struggle to maintain velocity due to test maintenance, manual regression, and tool fragmentation, we can help.

We use Accelerate Testing Velocity: No-code reusable components and dynamic regression eliminate maintenance bottlenecks and align with sprint cadences.

I created a demo showing this approach.

Recent success: Mattress Firm: 20% faster checkout times, 175% more product enhancements per release.

The demo includes Free Business Value Assessment (worth $1,500) to prove ROI in <30 days.

Worth a look? {cta_url}',
    'John Smith',
    'Raja Pradhan'
),

(
    'default', 
    'Test 2: Authority-Based Proof', 
    'Establishes authority through expertise and credible social proof',
    '- Keep it under 50 words total.
    - Start with professional greeting using {recipient_first_name} on its own line
    - Introduce yourself as {sender_name} from {sender_company} and state you specialize in solving {challenge1}
    - Present your approach using {solution1}
    - Show proven results using {campaign_social_proof1}
    - Offer to share {tantalizing_offer1} and ask if worth discussing
    - WRITING RULES: Establish authority first, then present solution with confidence.', 
    '{recipient_first_name}, we solve testing velocity',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recipient_first_name}, testing velocity solution demo',
    '- Keep it under 50 words total.
    - Start with professional greeting using {recipient_first_name} on its own line
    - Introduce yourself as {sender_name} from {sender_company} and state you specialize in solving {challenge1}
    - Present your approach using {solution1}
    - Mention you created a demo showing this method
    - Show proven results using {campaign_social_proof1}
    - State the demo includes {tantalizing_offer1} and ask if worth a look
    - WRITING RULES: Establish authority first, then present solution with confidence.',
    'Michael, we solve testing velocity',
    'Hi Michael,

I''m Sarah from SalesAI. We specialize in solving QA and DevOps teams struggle to maintain velocity due to test maintenance, manual regression, and tool fragmentation.

Our approach: Accelerate Testing Velocity: No-code reusable components and dynamic regression eliminate maintenance bottlenecks and align with sprint cadences.

We delivered Mattress Firm: 20% faster checkout times, 175% more product enhancements per release.

I''d love to share Free Business Value Assessment (worth $1,500) to prove ROI in <30 days.

Worth discussing? {cta_url}',
    'Michael, testing velocity solution demo',
    'Hi Michael,

I''m Sarah from SalesAI. We specialize in solving QA and DevOps teams struggle to maintain velocity due to test maintenance, manual regression, and tool fragmentation.

Our approach: Accelerate Testing Velocity: No-code reusable components and dynamic regression eliminate maintenance bottlenecks and align with sprint cadences.

I created a demo showing this method.

We delivered Mattress Firm: 20% faster checkout times, 175% more product enhancements per release.

The demo includes Free Business Value Assessment (worth $1,500) to prove ROI in <30 days.

Worth a look? {cta_url}',
    'Sarah Johnson',
    'Michael Wong'
),

(
    'default', 
    'Test 3: Career-Journey Solution', 
    'Connects career path to solutions with tangible results',
    '- Keep it under 50 words total.
    - Start with professional greeting using {recipient_first_name} on its own line
    - Introduce yourself as {sender_name} from {sender_company} and note that with their background, {challenge1} is probably a priority
    - State you built {solution1} specifically for professionals like them
    - Show relevant success using {campaign_social_proof1}
    - Offer to share {tantalizing_offer1} and ask if worth discussing
    - WRITING RULES: Connect personally to their career level and expertise.', 
    '{recipient_first_name}, solution for your expertise level',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recipient_first_name}, demo for your expertise level',
    '- Keep it under 50 words total.
    - Start with professional greeting using {recipient_first_name} on its own line
    - Introduce yourself as {sender_name} from {sender_company} and note that with their background, {challenge1} is probably a priority
    - State you built {solution1} specifically for professionals like them
    - Mention you created a demo showing this approach
    - Show relevant success using {campaign_social_proof1}
    - State the demo includes {tantalizing_offer1} and ask if worth a look
    - WRITING RULES: Connect personally to their career level and expertise.',
    'Diane, solution for your expertise level',
    'Hi Diane,

I''m James from FinanceAI. With your background, QA and DevOps teams struggle to maintain velocity due to test maintenance, manual regression, and tool fragmentation is probably a priority.

We built Accelerate Testing Velocity: No-code reusable components and dynamic regression eliminate maintenance bottlenecks and align with sprint cadences specifically for professionals like you.

Example result: Mattress Firm: 20% faster checkout times, 175% more product enhancements per release.

I''d love to share Free Business Value Assessment (worth $1,500) to prove ROI in <30 days.

Worth discussing? {cta_url}',
    'Diane, demo for your expertise level',
    'Hi Diane,

I''m James from FinanceAI. With your background, QA and DevOps teams struggle to maintain velocity due to test maintenance, manual regression, and tool fragmentation is probably a priority.

We built Accelerate Testing Velocity: No-code reusable components and dynamic regression eliminate maintenance bottlenecks and align with sprint cadences specifically for professionals like you.

I created a demo showing this approach.

Example result: Mattress Firm: 20% faster checkout times, 175% more product enhancements per release.

The demo includes Free Business Value Assessment (worth $1,500) to prove ROI in <30 days.

Worth a look? {cta_url}',
    'James Wilson',
    'Diane Roberts'
),

(
    'default', 
    'Test 4: Role Transition Solution', 
    'Addresses challenges from recent role changes',
    '- Keep it under 50 words total.
    - Start with professional greeting using {recipient_first_name} on its own line
    - Introduce yourself as {sender_name} from {sender_company} and note that new roles often surface {challenge1} issues
    - State you designed {solution1} specifically for these situations
    - Show transition success using {campaign_social_proof1}
    - Offer to share {tantalizing_offer1} and ask if worth discussing
    - WRITING RULES: Focus on transition-specific challenges and solutions.', 
    '{recipient_first_name}, solution for role transitions',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recipient_first_name}, demo for role transitions',
    '- Keep it under 50 words total.
    - Start with professional greeting using {recipient_first_name} on its own line
    - Introduce yourself as {sender_name} from {sender_company} and note that new roles often surface {challenge1} issues
    - State you designed {solution1} specifically for these situations
    - Mention you created a demo for role transitions
    - Show transition success using {campaign_social_proof1}
    - State the demo includes {tantalizing_offer1} and ask if worth a look
    - WRITING RULES: Focus on transition-specific challenges and solutions.',
    'David, solution for role transitions',
    'Hi David,

I''m Jennifer from ComplianceAI. New roles often surface QA and DevOps teams struggle to maintain velocity due to test maintenance, manual regression, and tool fragmentation issues.

We designed Accelerate Testing Velocity: No-code reusable components and dynamic regression eliminate maintenance bottlenecks and align with sprint cadences specifically for these situations.

Transition result: Mattress Firm: 20% faster checkout times, 175% more product enhancements per release.

I''d love to share Free Business Value Assessment (worth $1,500) to prove ROI in <30 days.

Worth discussing? {cta_url}',
    'David, demo for role transitions',
    'Hi David,

I''m Jennifer from ComplianceAI. New roles often surface QA and DevOps teams struggle to maintain velocity due to test maintenance, manual regression, and tool fragmentation issues.

We designed Accelerate Testing Velocity: No-code reusable components and dynamic regression eliminate maintenance bottlenecks and align with sprint cadences specifically for these situations.

I created a demo for role transitions.

Transition result: Mattress Firm: 20% faster checkout times, 175% more product enhancements per release.

The demo includes Free Business Value Assessment (worth $1,500) to prove ROI in <30 days.

Worth a look? {cta_url}',
    'Jennifer Lee',
    'David Chen'
),

(
    'default', 
    'Test 5: Goal Achievement Focus', 
    'Focuses on helping reach specific KPIs and goals',
    '- Keep it under 50 words total.
    - Start with professional greeting using {recipient_first_name} on its own line
    - Introduce yourself as {sender_name} from {sender_company} and note that Q4 goals likely include fixing {challenge1}
    - Present your approach for fast results using {solution1}
    - Show quick success using {campaign_social_proof1}
    - Offer to share {tantalizing_offer1} for Q4 and ask if worth discussing
    - WRITING RULES: Create urgency around quarterly goals and deadlines.', 
    '{recipient_first_name}, Q4 testing velocity goals',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recipient_first_name}, Q4 testing velocity demo',
    '- Keep it under 50 words total.
    - Start with professional greeting using {recipient_first_name} on its own line
    - Introduce yourself as {sender_name} from {sender_company} and note that Q4 goals likely include fixing {challenge1}
    - Present your approach for fast results using {solution1}
    - Mention you created a demo showing rapid implementation
    - Show quick success using {campaign_social_proof1}
    - State the demo includes {tantalizing_offer1} for Q4 and ask if worth a look
    - WRITING RULES: Create urgency around quarterly goals and deadlines.',
    'Samantha, Q4 testing velocity goals',
    'Hi Samantha,

I''m Alex from ConversionAI. Q4 goals likely include fixing QA and DevOps teams struggle to maintain velocity due to test maintenance, manual regression, and tool fragmentation.

Our approach for fast results: Accelerate Testing Velocity: No-code reusable components and dynamic regression eliminate maintenance bottlenecks and align with sprint cadences.

Quick win: Mattress Firm: 20% faster checkout times, 175% more product enhancements per release.

I''d love to share Free Business Value Assessment (worth $1,500) to prove ROI in <30 days for Q4.

Worth discussing? {cta_url}',
    'Samantha, Q4 testing velocity demo',
    'Hi Samantha,

I''m Alex from ConversionAI. Q4 goals likely include fixing QA and DevOps teams struggle to maintain velocity due to test maintenance, manual regression, and tool fragmentation.

Our approach for fast results: Accelerate Testing Velocity: No-code reusable components and dynamic regression eliminate maintenance bottlenecks and align with sprint cadences.

I created a demo showing rapid implementation.

Quick win: Mattress Firm: 20% faster checkout times, 175% more product enhancements per release.

The demo includes Free Business Value Assessment (worth $1,500) to prove ROI in <30 days for Q4.

Worth a look? {cta_url}',
    'Alex Rodriguez',
    'Samantha Park'
),

(
    'default', 
    'Test 6: Ultra-Brief Problem-Solution', 
    'Super short message with clear problem and proven solution',
    '- Keep it under 30 words total.
    - Start with professional greeting using {recipient_first_name} on its own line
    - Introduce yourself as {sender_name} from {sender_company} and ask if {recipient_company} faces {challenge1}
    - State you use {solution1}
    - Show quick proof using {campaign_social_proof1}
    - Ask if they want {tantalizing_offer1} and suggest a quick chat
    - WRITING RULES: Be extremely brief but include all elements.', 
    '{recipient_first_name}, quick testing question',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recipient_first_name}, 1-min testing demo',
    '- Keep it under 30 words total.
    - Start with professional greeting using {recipient_first_name} on its own line
    - Introduce yourself as {sender_name} from {sender_company} and ask if {recipient_company} faces {challenge1}
    - State you use {solution1}
    - Mention you made a 60-second demo
    - Show what it demonstrates using {campaign_social_proof1}
    - State it includes {tantalizing_offer1} and ask if worth a look
    - WRITING RULES: Be extremely brief but include all elements.',
    'Tom, quick testing question',
    'Hi Tom,

I''m Kate from RetentionPro. Does your company face QA and DevOps teams struggle to maintain velocity due to test maintenance, manual regression, and tool fragmentation?

We use Accelerate Testing Velocity: No-code reusable components and dynamic regression eliminate maintenance bottlenecks and align with sprint cadences.

Result: Mattress Firm: 20% faster checkout times, 175% more product enhancements per release.

Want Free Business Value Assessment (worth $1,500) to prove ROI in <30 days?

Quick chat? {cta_url}',
    'Tom, 1-min testing demo',
    'Hi Tom,

I''m Kate from RetentionPro. Does your company face QA and DevOps teams struggle to maintain velocity due to test maintenance, manual regression, and tool fragmentation?

We use Accelerate Testing Velocity: No-code reusable components and dynamic regression eliminate maintenance bottlenecks and align with sprint cadences.

Made 60-second demo.

Shows: Mattress Firm: 20% faster checkout times, 175% more product enhancements per release.

Includes Free Business Value Assessment (worth $1,500) to prove ROI in <30 days.

Worth a look? {cta_url}',
    'Kate Miller',
    'Tom Jackson'
),

(
    'default', 
    'Test 7: Dual Challenge Solution', 
    'Addresses two connected problems with one solution',
    '- Keep it under 50 words total.
    - Start with professional greeting using {recipient_first_name} on its own line
    - Introduce yourself as {sender_name} from {sender_company} and note that most teams handle test maintenance and velocity separately
    - State that if {recipient_company} faces {challenge1}, you solve both together
    - Explain how using {solution1}
    - Show dual impact using {campaign_social_proof1}
    - Offer to share {tantalizing_offer1} and ask if worth discussing
    - WRITING RULES: Emphasize solving multiple connected problems at once.', 
    '{recipient_first_name}, unified testing solution',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recipient_first_name}, unified testing demo',
    '- Keep it under 50 words total.
    - Start with professional greeting using {recipient_first_name} on its own line
    - Introduce yourself as {sender_name} from {sender_company} and note that most teams handle test maintenance and velocity separately
    - State that if {recipient_company} faces {challenge1}, you solve both together
    - Explain how using {solution1}
    - Mention you created a demo showing the unified approach
    - Show dual impact using {campaign_social_proof1}
    - State the demo includes {tantalizing_offer1} and ask if worth a look
    - WRITING RULES: Emphasize solving multiple connected problems at once.',
    'Chris, unified testing solution',
    'Hi Chris,

I''m Melissa from SecureHealth. Most teams handle test maintenance and velocity separately.

If HealthTech faces QA and DevOps teams struggle to maintain velocity due to test maintenance, manual regression, and tool fragmentation, we solve both together.

How: Accelerate Testing Velocity: No-code reusable components and dynamic regression eliminate maintenance bottlenecks and align with sprint cadences.

Dual impact: Mattress Firm: 20% faster checkout times, 175% more product enhancements per release.

I''d love to share Free Business Value Assessment (worth $1,500) to prove ROI in <30 days.

Worth discussing? {cta_url}',
    'Chris, unified testing demo',
    'Hi Chris,

I''m Melissa from SecureHealth. Most teams handle test maintenance and velocity separately.

If HealthTech faces QA and DevOps teams struggle to maintain velocity due to test maintenance, manual regression, and tool fragmentation, we solve both together.

How: Accelerate Testing Velocity: No-code reusable components and dynamic regression eliminate maintenance bottlenecks and align with sprint cadences.

I created a demo showing the unified approach.

Dual impact: Mattress Firm: 20% faster checkout times, 175% more product enhancements per release.

The demo includes Free Business Value Assessment (worth $1,500) to prove ROI in <30 days.

Worth a look? {cta_url}',
    'Melissa Chen',
    'Chris Taylor'
),

(
    'default', 
    'Test 8: Similar Background Success', 
    'Highlights success from someone with identical background',
    '- Keep it under 50 words total.
    - Start with professional greeting using {recipient_first_name} on its own line
    - Introduce yourself as {sender_name} from {sender_company} and mention you just helped someone with their exact background solve {challenge1}
    - State what you used: {solution1}
    - Show their specific outcome using {campaign_social_proof1}
    - Offer to share {tantalizing_offer1} and ask if worth discussing
    - WRITING RULES: Emphasize similarity in background and situation.', 
    '{recipient_first_name}, success for your background',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recipient_first_name}, demo for your background',
    '- Keep it under 50 words total.
    - Start with professional greeting using {recipient_first_name} on its own line
    - Introduce yourself as {sender_name} from {sender_company} and mention you just helped someone with their exact background solve {challenge1}
    - State what you used: {solution1}
    - Mention you created a case study demo
    - Show their specific outcome using {campaign_social_proof1}
    - State the demo includes {tantalizing_offer1} and ask if worth a look
    - WRITING RULES: Emphasize similarity in background and situation.',
    'Natalie, success for your background',
    'Hi Natalie,

I''m Ryan from SalesPipeline. Just helped someone with your exact background solve QA and DevOps teams struggle to maintain velocity due to test maintenance, manual regression, and tool fragmentation.

Used: Accelerate Testing Velocity: No-code reusable components and dynamic regression eliminate maintenance bottlenecks and align with sprint cadences.

Their outcome: Mattress Firm: 20% faster checkout times, 175% more product enhancements per release.

I''d love to share Free Business Value Assessment (worth $1,500) to prove ROI in <30 days.

Worth discussing? {cta_url}',
    'Natalie, demo for your background',
    'Hi Natalie,

I''m Ryan from SalesPipeline. Just helped someone with your exact background solve QA and DevOps teams struggle to maintain velocity due to test maintenance, manual regression, and tool fragmentation.

Used: Accelerate Testing Velocity: No-code reusable components and dynamic regression eliminate maintenance bottlenecks and align with sprint cadences.

I created a case study demo.

Their outcome: Mattress Firm: 20% faster checkout times, 175% more product enhancements per release.

The demo includes Free Business Value Assessment (worth $1,500) to prove ROI in <30 days.

Worth a look? {cta_url}',
    'Ryan Kim',
    'Natalie Martinez'
),

(
    'default', 
    'Test 9: Benefit Direct', 
    'Emphasizes specific benefits with simple, clear language',
    '- Keep it under 50 words total.
    - Start with professional greeting using {recipient_first_name} on its own line
    - Introduce yourself as {sender_name} from {sender_company} and ask if they want faster testing without maintenance overhead
    - State that if {recipient_company} faces {challenge1}, you help
    - Explain your method using {solution1}
    - Show benefit delivered using {campaign_social_proof1}
    - Offer to share {tantalizing_offer1} and ask if worth discussing
    - WRITING RULES: Focus on benefits they will receive.', 
    '{recipient_first_name}, faster testing benefits',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recipient_first_name}, testing benefits demo',
    '- Keep it under 50 words total.
    - Start with professional greeting using {recipient_first_name} on its own line
    - Introduce yourself as {sender_name} from {sender_company} and ask if they want faster testing without maintenance overhead
    - State that if {recipient_company} faces {challenge1}, you help
    - Explain your method using {solution1}
    - Mention you created a demo showing the benefits
    - Show benefit delivered using {campaign_social_proof1}
    - State the demo includes {tantalizing_offer1} and ask if worth a look
    - WRITING RULES: Focus on benefits they will receive.',
    'Lisa, faster testing benefits',
    'Hi Lisa,

I''m Eric from OnboardIQ. Want faster testing without maintenance overhead?

If GreenTech faces QA and DevOps teams struggle to maintain velocity due to test maintenance, manual regression, and tool fragmentation, we help.

Method: Accelerate Testing Velocity: No-code reusable components and dynamic regression eliminate maintenance bottlenecks and align with sprint cadences.

Benefit delivered: Mattress Firm: 20% faster checkout times, 175% more product enhancements per release.

I''d love to share Free Business Value Assessment (worth $1,500) to prove ROI in <30 days.

Worth discussing? {cta_url}',
    'Lisa, testing benefits demo',
    'Hi Lisa,

I''m Eric from OnboardIQ. Want faster testing without maintenance overhead?

If GreenTech faces QA and DevOps teams struggle to maintain velocity due to test maintenance, manual regression, and tool fragmentation, we help.

Method: Accelerate Testing Velocity: No-code reusable components and dynamic regression eliminate maintenance bottlenecks and align with sprint cadences.

I created a demo showing the benefits.

Benefit delivered: Mattress Firm: 20% faster checkout times, 175% more product enhancements per release.

The demo includes Free Business Value Assessment (worth $1,500) to prove ROI in <30 days.

Worth a look? {cta_url}',
    'Eric Johnson',
    'Lisa Wagner'
),

(
    'default', 
    'Test 10: Role-Based Approach', 
    'Focuses on role-specific value and solutions',
    '- Keep it under 50 words total.
    - Start with professional greeting using {recipient_first_name} on its own line
    - Introduce yourself as {sender_name} from {sender_company} and note that in their role, {challenge1} is critical
    - State you built something for their role using {solution1}
    - Show role-specific success using {campaign_social_proof1}
    - Offer to share {tantalizing_offer1} and ask if worth discussing
    - WRITING RULES: Make everything specific to their role and position.', 
    '{recipient_first_name}, solution for your role',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recipient_first_name}, demo for your role',
    '- Keep it under 50 words total.
    - Start with professional greeting using {recipient_first_name} on its own line
    - Introduce yourself as {sender_name} from {sender_company} and note that in their role, {challenge1} is critical
    - State you built something for their role using {solution1}
    - Mention you created a demo for their role
    - Show role-specific success using {campaign_social_proof1}
    - State the demo includes {tantalizing_offer1} and ask if worth a look
    - WRITING RULES: Make everything specific to their role and position.',
    'Olivia, solution for your role',
    'Hi Olivia,

I''m Marcus from CloudOptimize. In your role, QA and DevOps teams struggle to maintain velocity due to test maintenance, manual regression, and tool fragmentation is critical.

Built for your role: Accelerate Testing Velocity: No-code reusable components and dynamic regression eliminate maintenance bottlenecks and align with sprint cadences.

Role-specific win: Mattress Firm: 20% faster checkout times, 175% more product enhancements per release.

I''d love to share Free Business Value Assessment (worth $1,500) to prove ROI in <30 days.

Worth discussing? {cta_url}',
    'Olivia, demo for your role',
    'Hi Olivia,

I''m Marcus from CloudOptimize. In your role, QA and DevOps teams struggle to maintain velocity due to test maintenance, manual regression, and tool fragmentation is critical.

Built for your role: Accelerate Testing Velocity: No-code reusable components and dynamic regression eliminate maintenance bottlenecks and align with sprint cadences.

I created a demo for your role.

Role-specific win: Mattress Firm: 20% faster checkout times, 175% more product enhancements per release.

The demo includes Free Business Value Assessment (worth $1,500) to prove ROI in <30 days.

Worth a look? {cta_url}',
    'Marcus Brown',
    'Olivia Chen'
),

(
    'default', 
    'Test 11: Industry Insight Direct', 
    'Shares valuable industry insight with simple approach',
    '- Keep it under 50 words total.
    - Start with professional greeting using {recipient_first_name} on its own line
    - Introduce yourself as {sender_name} from {sender_company} and share that data shows {challenge1} costs companies 25% velocity
    - Present your solution using {solution1}
    - Show proof using {campaign_social_proof1}
    - Offer to share {tantalizing_offer1} and ask if worth discussing
    - WRITING RULES: Lead with valuable data or insight.', 
    '{recipient_first_name}, testing velocity data',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recipient_first_name}, testing velocity insights demo',
    '- Keep it under 50 words total.
    - Start with professional greeting using {recipient_first_name} on its own line
    - Introduce yourself as {sender_name} from {sender_company} and share that data shows {challenge1} costs companies 25% velocity
    - Present your solution using {solution1}
    - Mention you created a demo with insights
    - Show proof using {campaign_social_proof1}
    - State the demo includes {tantalizing_offer1} and ask if worth a look
    - WRITING RULES: Lead with valuable data or insight.',
    'Jason, testing velocity data',
    'Hi Jason,

I''m Hannah from TalentInsights. Data shows QA and DevOps teams struggle to maintain velocity due to test maintenance, manual regression, and tool fragmentation costs companies 25% velocity.

Solution: Accelerate Testing Velocity: No-code reusable components and dynamic regression eliminate maintenance bottlenecks and align with sprint cadences.

Proof: Mattress Firm: 20% faster checkout times, 175% more product enhancements per release.

I''d love to share Free Business Value Assessment (worth $1,500) to prove ROI in <30 days.

Worth discussing? {cta_url}',
    'Jason, testing velocity insights demo',
    'Hi Jason,

I''m Hannah from TalentInsights. Data shows QA and DevOps teams struggle to maintain velocity due to test maintenance, manual regression, and tool fragmentation costs companies 25% velocity.

Solution: Accelerate Testing Velocity: No-code reusable components and dynamic regression eliminate maintenance bottlenecks and align with sprint cadences.

I created a demo with insights.

Proof: Mattress Firm: 20% faster checkout times, 175% more product enhancements per release.

The demo includes Free Business Value Assessment (worth $1,500) to prove ROI in <30 days.

Worth a look? {cta_url}',
    'Hannah Kim',
    'Jason Lee'
),

(
    'default', 
    'Test 12: Task Focus', 
    'Focused on specific task optimization with direct language',
    '- Keep it under 50 words total.
    - Start with professional greeting using {recipient_first_name} on its own line
    - Introduce yourself as {sender_name} from {sender_company} and ask if testing slows releases sounds familiar
    - State that if {recipient_company} faces {challenge1}, you help
    - Present your task fix using {solution1}
    - Show task results using {campaign_social_proof1}
    - Offer to share {tantalizing_offer1} and ask if worth discussing
    - WRITING RULES: Focus on specific tasks and processes.', 
    '{recipient_first_name}, faster testing tasks',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recipient_first_name}, testing task demo',
    '- Keep it under 50 words total.
    - Start with professional greeting using {recipient_first_name} on its own line
    - Introduce yourself as {sender_name} from {sender_company} and ask if testing slows releases sounds familiar
    - State that if {recipient_company} faces {challenge1}, you help
    - Present your task fix using {solution1}
    - Mention you created a demo showing task optimization
    - Show task results using {campaign_social_proof1}
    - State the demo includes {tantalizing_offer1} and ask if worth a look
    - WRITING RULES: Focus on specific tasks and processes.',
    'Andre, faster testing tasks',
    'Hi Andre,

I''m Patricia from ComplianceAI. Testing slows releases. Familiar?

If your company faces QA and DevOps teams struggle to maintain velocity due to test maintenance, manual regression, and tool fragmentation, we help.

Task fix: Accelerate Testing Velocity: No-code reusable components and dynamic regression eliminate maintenance bottlenecks and align with sprint cadences.

Task result: Mattress Firm: 20% faster checkout times, 175% more product enhancements per release.

I''d love to share Free Business Value Assessment (worth $1,500) to prove ROI in <30 days.

Worth discussing? {cta_url}',
    'Andre, testing task demo',
    'Hi Andre,

I''m Patricia from ComplianceAI. Testing slows releases. Familiar?

If your company faces QA and DevOps teams struggle to maintain velocity due to test maintenance, manual regression, and tool fragmentation, we help.

Task fix: Accelerate Testing Velocity: No-code reusable components and dynamic regression eliminate maintenance bottlenecks and align with sprint cadences.

I created a demo showing task optimization.

Task result: Mattress Firm: 20% faster checkout times, 175% more product enhancements per release.

The demo includes Free Business Value Assessment (worth $1,500) to prove ROI in <30 days.

Worth a look? {cta_url}',
    'Patricia Wilson',
    'Andre Johnson'
),

(
    'default', 
    'Test 13: Career Path Focus', 
    'Connects career path to specific solution with direct approach',
    '- Keep it under 50 words total.
    - Start with professional greeting using {recipient_first_name} on its own line
    - Introduce yourself as {sender_name} from {sender_company} and note that at their level, {challenge1} impacts strategic goals
    - Present your executive solution using {solution1}
    - Show executive-level success using {campaign_social_proof1}
    - Offer to share {tantalizing_offer1} and ask if worth discussing
    - WRITING RULES: Focus on their career level and strategic impact.', 
    '{recipient_first_name}, executive testing solution',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recipient_first_name}, executive testing demo',
    '- Keep it under 50 words total.
    - Start with professional greeting using {recipient_first_name} on its own line
    - Introduce yourself as {sender_name} from {sender_company} and note that at their level, {challenge1} impacts strategic goals
    - Present your executive solution using {solution1}
    - Mention you created an executive-level demo
    - Show executive-level success using {campaign_social_proof1}
    - State the demo includes {tantalizing_offer1} and ask if worth a look
    - WRITING RULES: Focus on their career level and strategic impact.',
    'Emma, executive testing solution',
    'Hi Emma,

I''m David from AttributionAI. At your level, QA and DevOps teams struggle to maintain velocity due to test maintenance, manual regression, and tool fragmentation impacts strategic goals.

Executive solution: Accelerate Testing Velocity: No-code reusable components and dynamic regression eliminate maintenance bottlenecks and align with sprint cadences.

Executive result: Mattress Firm: 20% faster checkout times, 175% more product enhancements per release.

I''d love to share Free Business Value Assessment (worth $1,500) to prove ROI in <30 days.

Worth discussing? {cta_url}',
    'Emma, executive testing demo',
    'Hi Emma,

I''m David from AttributionAI. At your level, QA and DevOps teams struggle to maintain velocity due to test maintenance, manual regression, and tool fragmentation impacts strategic goals.

Executive solution: Accelerate Testing Velocity: No-code reusable components and dynamic regression eliminate maintenance bottlenecks and align with sprint cadences.

I created an executive-level demo.

Executive result: Mattress Firm: 20% faster checkout times, 175% more product enhancements per release.

The demo includes Free Business Value Assessment (worth $1,500) to prove ROI in <30 days.

Worth a look? {cta_url}',
    'David Garcia',
    'Emma Johnson'
),

(
    'default', 
    'Test 14: Quick Transform', 
    'Shows transformation with minimal disruption',
    '- Keep it under 50 words total.
    - Start with professional greeting using {recipient_first_name} on its own line
    - Introduce yourself as {sender_name} from {sender_company} and ask if they want to solve {challenge1} without disrupting workflows
    - Present your non-disruptive approach using {solution1}
    - Show smooth results using {campaign_social_proof1}
    - Offer to share {tantalizing_offer1} and ask if worth discussing
    - WRITING RULES: Emphasize minimal disruption and smooth change.', 
    '{recipient_first_name}, smooth testing transformation',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recipient_first_name}, smooth testing demo',
    '- Keep it under 50 words total.
    - Start with professional greeting using {recipient_first_name} on its own line
    - Introduce yourself as {sender_name} from {sender_company} and ask if they want to solve {challenge1} without disrupting workflows
    - Present your non-disruptive approach using {solution1}
    - Mention you created a demo showing smooth transition
    - Show smooth results using {campaign_social_proof1}
    - State the demo includes {tantalizing_offer1} and ask if worth a look
    - WRITING RULES: Emphasize minimal disruption and smooth change.',
    'Miguel, smooth testing transformation',
    'Hi Miguel,

I''m Sophia from DevOpsAI. Want to solve QA and DevOps teams struggle to maintain velocity due to test maintenance, manual regression, and tool fragmentation without disrupting workflows?

Non-disruptive approach: Accelerate Testing Velocity: No-code reusable components and dynamic regression eliminate maintenance bottlenecks and align with sprint cadences.

Smooth result: Mattress Firm: 20% faster checkout times, 175% more product enhancements per release.

I''d love to share Free Business Value Assessment (worth $1,500) to prove ROI in <30 days.

Worth discussing? {cta_url}',
    'Miguel, smooth testing demo',
    'Hi Miguel,

I''m Sophia from DevOpsAI. Want to solve QA and DevOps teams struggle to maintain velocity due to test maintenance, manual regression, and tool fragmentation without disrupting workflows?

Non-disruptive approach: Accelerate Testing Velocity: No-code reusable components and dynamic regression eliminate maintenance bottlenecks and align with sprint cadences.

I created a demo showing smooth transition.

Smooth result: Mattress Firm: 20% faster checkout times, 175% more product enhancements per release.

The demo includes Free Business Value Assessment (worth $1,500) to prove ROI in <30 days.

Worth a look? {cta_url}',
    'Sophia Zhang',
    'Miguel Rodriguez'
),

(
    'default', 
    'Test 15: Quick Resource', 
    'Offers specific resource with direct approach',
    '- Keep it under 50 words total.
    - Start with professional greeting using {recipient_first_name} on its own line
    - Introduce yourself as {sender_name} from {sender_company} and mention you created a resource on solving {challenge1}
    - State what it covers using {solution1}
    - Show case study validation using {campaign_social_proof1}
    - Ask if they want {tantalizing_offer1} and note it could be valuable
    - WRITING RULES: Focus on the resource or guide being offered.', 
    '{recipient_first_name}, testing velocity resource',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recipient_first_name}, testing velocity guide',
    '- Keep it under 50 words total.
    - Start with professional greeting using {recipient_first_name} on its own line
    - Introduce yourself as {sender_name} from {sender_company} and mention you created a video guide on solving {challenge1}
    - State what it shows using {solution1}
    - Show case study validation using {campaign_social_proof1}
    - State the video includes {tantalizing_offer1} and ask if worth a look
    - WRITING RULES: Focus on the resource or guide being offered.',
    'Sarah, testing velocity resource',
    'Hi Sarah,

I''m Tyler from GrowthMatrix. Created a resource on solving QA and DevOps teams struggle to maintain velocity due to test maintenance, manual regression, and tool fragmentation.

Covers: Accelerate Testing Velocity: No-code reusable components and dynamic regression eliminate maintenance bottlenecks and align with sprint cadences.

Case study: Mattress Firm: 20% faster checkout times, 175% more product enhancements per release.

Want Free Business Value Assessment (worth $1,500) to prove ROI in <30 days?

Could be valuable. {cta_url}',
    'Sarah, testing velocity guide',
    'Hi Sarah,

I''m Tyler from GrowthMatrix. Created a video guide on solving QA and DevOps teams struggle to maintain velocity due to test maintenance, manual regression, and tool fragmentation.

Shows: Accelerate Testing Velocity: No-code reusable components and dynamic regression eliminate maintenance bottlenecks and align with sprint cadences.

Case study: Mattress Firm: 20% faster checkout times, 175% more product enhancements per release.

Video includes Free Business Value Assessment (worth $1,500) to prove ROI in <30 days.

Worth a look? {cta_url}',
    'Tyler Williams',
    'Sarah Johnson'
),

(
    'default', 
    'Test 16: Edge Focus', 
    'Shows competitive advantage with direct language',
    '- Keep it under 50 words total.
    - Start with professional greeting using {recipient_first_name} on its own line
    - Introduce yourself as {sender_name} from {sender_company} and note that while others struggle with {challenge1}, leaders pull ahead
    - Present your competitive edge using {solution1}
    - Show leader results using {campaign_social_proof1}
    - Offer to share {tantalizing_offer1} and ask if worth discussing
    - WRITING RULES: Focus on competitive advantage and getting ahead.', 
    '{recipient_first_name}, testing velocity competitive edge',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recipient_first_name}, competitive testing demo',
    '- Keep it under 50 words total.
    - Start with professional greeting using {recipient_first_name} on its own line
    - Introduce yourself as {sender_name} from {sender_company} and note that while others struggle with {challenge1}, leaders pull ahead
    - Present your competitive edge using {solution1}
    - Mention you created a demo showing competitive advantage
    - Show leader results using {campaign_social_proof1}
    - State the demo includes {tantalizing_offer1} and ask if worth a look
    - WRITING RULES: Focus on competitive advantage and getting ahead.',
    'Robert, testing velocity competitive edge',
    'Hi Robert,

I''m Rachel from DataGenius. While others struggle with QA and DevOps teams struggle to maintain velocity due to test maintenance, manual regression, and tool fragmentation, leaders pull ahead.

Competitive edge: Accelerate Testing Velocity: No-code reusable components and dynamic regression eliminate maintenance bottlenecks and align with sprint cadences.

Leader result: Mattress Firm: 20% faster checkout times, 175% more product enhancements per release.

I''d love to share Free Business Value Assessment (worth $1,500) to prove ROI in <30 days.

Worth discussing? {cta_url}',
    'Robert, competitive testing demo',
    'Hi Robert,

I''m Rachel from DataGenius. While others struggle with QA and DevOps teams struggle to maintain velocity due to test maintenance, manual regression, and tool fragmentation, leaders pull ahead.

Competitive edge: Accelerate Testing Velocity: No-code reusable components and dynamic regression eliminate maintenance bottlenecks and align with sprint cadences.

I created a demo showing competitive advantage.

Leader result: Mattress Firm: 20% faster checkout times, 175% more product enhancements per release.

The demo includes Free Business Value Assessment (worth $1,500) to prove ROI in <30 days.

Worth a look? {cta_url}',
    'Rachel Kim',
    'Robert Chen'
),

(
    'default', 
    'Test 17: Background Question', 
    'Asks thoughtful question with direct approach',
    '- Keep it under 50 words total.
    - Start with professional greeting using {recipient_first_name} on its own line
    - Introduce yourself as {sender_name} from {sender_company} and ask how {recipient_company} handles {challenge1}
    - Present your alternative approach using {solution1}
    - Show alternative results using {campaign_social_proof1}
    - Ask if they want to discuss {tantalizing_offer1} and note it could be valuable
    - WRITING RULES: Start with genuine question about their current approach.', 
    '{recipient_first_name}, testing velocity approach',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recipient_first_name}, testing velocity comparison',
    '- Keep it under 50 words total.
    - Start with professional greeting using {recipient_first_name} on its own line
    - Introduce yourself as {sender_name} from {sender_company} and ask how {recipient_company} handles {challenge1}
    - Mention you created a demo showing an alternative using {solution1}
    - Show alternative results using {campaign_social_proof1}
    - State the demo includes {tantalizing_offer1} and ask if worth a look
    - WRITING RULES: Start with genuine question about their current approach.', 
    'Jessica, testing velocity approach',
    'Hi Jessica,

I''m Daniel from OnboardingAI. How does your company handle QA and DevOps teams struggle to maintain velocity due to test maintenance, manual regression, and tool fragmentation?

Alternative approach: Accelerate Testing Velocity: No-code reusable components and dynamic regression eliminate maintenance bottlenecks and align with sprint cadences.

Alternative result: Mattress Firm: 20% faster checkout times, 175% more product enhancements per release.

Want to discuss Free Business Value Assessment (worth $1,500) to prove ROI in <30 days?

Could be valuable. {cta_url}',
    'Jessica, testing velocity comparison',
    'Hi Jessica,

I''m Daniel from OnboardingAI. How does your company handle QA and DevOps teams struggle to maintain velocity due to test maintenance, manual regression, and tool fragmentation?

Created demo showing alternative: Accelerate Testing Velocity: No-code reusable components and dynamic regression eliminate maintenance bottlenecks and align with sprint cadences.

Alternative result: Mattress Firm: 20% faster checkout times, 175% more product enhancements per release.

Demo includes Free Business Value Assessment (worth $1,500) to prove ROI in <30 days.

Worth a look? {cta_url}',
    'Daniel Park',
    'Jessica Miller'
),

(
    'default', 
    'Test 18: Similar Win Focus', 
    'Focuses on specific ROI for similar background',
    '- Keep it under 50 words total.
    - Start with professional greeting using {recipient_first_name} on its own line
    - Introduce yourself as {sender_name} from {sender_company} and mention a company like theirs solved {challenge1}
    - Present the winning approach using {solution1}
    - Show similar results using {campaign_social_proof1}
    - Offer to share {tantalizing_offer1} and ask if worth discussing
    - WRITING RULES: Emphasize similar company success story.', 
    '{recipient_first_name}, similar testing velocity win',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recipient_first_name}, similar testing success demo',
    '- Keep it under 50 words total.
    - Start with professional greeting using {recipient_first_name} on its own line
    - Introduce yourself as {sender_name} from {sender_company} and mention a company like theirs solved {challenge1}
    - Present the winning approach using {solution1}
    - Mention you created a demo showing similar success
    - Show similar results using {campaign_social_proof1}
    - State the demo includes {tantalizing_offer1} and ask if worth a look
    - WRITING RULES: Emphasize similar company success story.',
    'James, similar testing velocity win',
    'Hi James,

I''m Andrew from SupportAI. Company like yours solved QA and DevOps teams struggle to maintain velocity due to test maintenance, manual regression, and tool fragmentation.

Winning approach: Accelerate Testing Velocity: No-code reusable components and dynamic regression eliminate maintenance bottlenecks and align with sprint cadences.

Similar win: Mattress Firm: 20% faster checkout times, 175% more product enhancements per release.

I''d love to share Free Business Value Assessment (worth $1,500) to prove ROI in <30 days.

Worth discussing? {cta_url}',
    'James, similar testing success demo',
    'Hi James,

I''m Andrew from SupportAI. Company like yours solved QA and DevOps teams struggle to maintain velocity due to test maintenance, manual regression, and tool fragmentation.

Winning approach: Accelerate Testing Velocity: No-code reusable components and dynamic regression eliminate maintenance bottlenecks and align with sprint cadences.

I created a demo showing similar success.

Similar win: Mattress Firm: 20% faster checkout times, 175% more product enhancements per release.

The demo includes Free Business Value Assessment (worth $1,500) to prove ROI in <30 days.

Worth a look? {cta_url}',
    'Andrew Lee',
    'James Wilson'
),

(
    'default', 
    'Test 19: Pain to Fix Direct', 
    'Direct focus on pain point with simple solution path',
    '- Keep it under 50 words total.
    - Start with professional greeting using {recipient_first_name} on its own line
    - Introduce yourself as {sender_name} from {sender_company} and state that testing issues cost 25% release velocity
    - State that if {recipient_company} faces {challenge1}, you fix it
    - Present your pain fix using {solution1}
    - Show pain relief using {campaign_social_proof1}
    - Offer to share {tantalizing_offer1} and ask if worth discussing
    - WRITING RULES: Focus directly on pain and cost, then relief.', 
    '{recipient_first_name}, testing velocity pain fix',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recipient_first_name}, testing pain relief demo',
    '- Keep it under 50 words total.
    - Start with professional greeting using {recipient_first_name} on its own line
    - Introduce yourself as {sender_name} from {sender_company} and state that testing issues cost 25% release velocity
    - State that if {recipient_company} faces {challenge1}, you fix it
    - Present your pain fix using {solution1}
    - Mention you created a demo showing pain relief
    - Show pain relief using {campaign_social_proof1}
    - State the demo includes {tantalizing_offer1} and ask if worth a look
    - WRITING RULES: Focus directly on pain and cost, then relief.',
    'Brian, testing velocity pain fix',
    'Hi Brian,

I''m Michelle from InventoryAI. Testing issues cost 25% release velocity.

If RetailPlus faces QA and DevOps teams struggle to maintain velocity due to test maintenance, manual regression, and tool fragmentation, we fix it.

Pain fix: Accelerate Testing Velocity: No-code reusable components and dynamic regression eliminate maintenance bottlenecks and align with sprint cadences.

Pain relief: Mattress Firm: 20% faster checkout times, 175% more product enhancements per release.

I''d love to share Free Business Value Assessment (worth $1,500) to prove ROI in <30 days.

Worth discussing? {cta_url}',
    'Brian, testing pain relief demo',
    'Hi Brian,

I''m Michelle from InventoryAI. Testing issues cost 25% release velocity.

If RetailPlus faces QA and DevOps teams struggle to maintain velocity due to test maintenance, manual regression, and tool fragmentation, we fix it.

Pain fix: Accelerate Testing Velocity: No-code reusable components and dynamic regression eliminate maintenance bottlenecks and align with sprint cadences.

I created a demo showing pain relief.

Pain relief: Mattress Firm: 20% faster checkout times, 175% more product enhancements per release.

The demo includes Free Business Value Assessment (worth $1,500) to prove ROI in <30 days.

Worth a look? {cta_url}',
    'Michelle Thompson',
    'Brian Clark'
),

(
    'default', 
    'Test 20: Peer Insight', 
    'Shares how peers handle challenges with direct approach',
    '- Keep it under 50 words total.
    - Start with professional greeting using {recipient_first_name} on its own line
    - Introduce yourself as {sender_name} from {sender_company} and note that top teams solve {challenge1} with this approach
    - Present the peer method using {solution1}
    - Show peer success using {campaign_social_proof1}
    - Offer to share {tantalizing_offer1} and ask if worth discussing peer approaches
    - WRITING RULES: Focus on what successful peers and competitors do.', 
    '{recipient_first_name}, peer testing velocity approaches',
    'exclude_first_email',
    'send_email_1',
    FALSE,
    '{recipient_first_name}, peer testing practices demo',
    '- Keep it under 50 words total.
    - Start with professional greeting using {recipient_first_name} on its own line
    - Introduce yourself as {sender_name} from {sender_company} and note that top teams solve {challenge1} with this approach
    - Present the peer method using {solution1}
    - Mention you created a demo showing peer practices
    - Show peer success using {campaign_social_proof1}
    - State the demo includes {tantalizing_offer1} and ask if worth a look
    - WRITING RULES: Focus on what successful peers and competitors do.',
    'Mark, peer testing velocity approaches',
    'Hi Mark,

I''m Amanda from AttributionAI. Top teams solve QA and DevOps teams struggle to maintain velocity due to test maintenance, manual regression, and tool fragmentation with this approach.

Peer method: Accelerate Testing Velocity: No-code reusable components and dynamic regression eliminate maintenance bottlenecks and align with sprint cadences.

Peer success: Mattress Firm: 20% faster checkout times, 175% more product enhancements per release.

I''d love to share Free Business Value Assessment (worth $1,500) to prove ROI in <30 days.

Worth discussing peer approaches? {cta_url}',
    'Mark, peer testing practices demo',
    'Hi Mark,

I''m Amanda from AttributionAI. Top teams solve QA and DevOps teams struggle to maintain velocity due to test maintenance, manual regression, and tool fragmentation with this approach.

Peer method: Accelerate Testing Velocity: No-code reusable components and dynamic regression eliminate maintenance bottlenecks and align with sprint cadences.

I created a demo showing peer practices.

Peer success: Mattress Firm: 20% faster checkout times, 175% more product enhancements per release.

The demo includes Free Business Value Assessment (worth $1,500) to prove ROI in <30 days.

Worth a look? {cta_url}',
    'Amanda Chen',
    'Mark Thompson'
);