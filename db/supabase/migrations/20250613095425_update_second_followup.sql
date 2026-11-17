-- Migration: Update second follow-up email prompts (send_email_3) with 2025 best practices
-- Created: 2025-01-13 09:54:25
-- Focus: Second follow-up attempts with escalated urgency and response-focused approaches

-- Test 41: High-Value Insight Drop
UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Second follow-up with high-value insight and escalated urgency',
    body_prompt = '- Keep it under 45 words total.
- Start with greeting: Hi {recipient_first_name},
- Value escalation: Following up again - discovered critical insight about {challenge3}
- Share actionable insight that addresses {challenge3} directly
- Connect to how {solution3} achieves {campaign_social_proof3}
- Present {tantalizing_offer3} as immediate next step
- WRITING RULES: Escalated urgency tone, high value, critical insight.',
    subject_prompt = 'Critical insight: {challenge3}',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_3',
    is_video_email = FALSE,
    video_subject_prompt = 'Critical video: {challenge3} insight',
    video_body_prompt = '- Keep it under 45 words total.
- Start with greeting: Hi {recipient_first_name},
- Critical video with high-value insight about {challenge3}
- Connect to {solution3} achieving {campaign_social_proof3}
- Present {tantalizing_offer3} in video
- WRITING RULES: Escalated video urgency, valuable content.',
    example_subject = 'Critical insight: lead qualification',
    example_body = 'Hi Sarah,

Following up again - discovered critical insight about lead qualification.

New research: Companies using AI-powered lead scoring see 73% higher conversion rates in Q1 alone.

Our platform helps achieve 67% more qualified leads while reducing cost per lead by 43%.

Ready for our priority lead audit offer? {cta_url}',
    example_subject_video = 'Critical video: lead qualification insight',
    example_body_video = 'Hi Sarah,

Critical video with high-value insight about lead qualification and AI-powered scoring.

Shows how our platform achieves 67% more qualified leads, 43% cost reduction.

Ready for our priority lead audit offer? {cta_url}',
    example_sender = 'Mike Johnson',
    example_recipient = 'Sarah Chen'
WHERE name = 'Follow-up Test 41: Third Time''s the Charm';

-- Test 42: Direct ROI Challenge
UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Challenge them with specific ROI calculations',
    body_prompt = '- Keep it under 45 words total.
- Start with greeting: Hi {recipient_first_name},
- Direct challenge: Quick question - is {recipient_company} okay with losing $X monthly on {challenge3}?
- Present ROI calculation based on {campaign_social_proof3}
- Show how {solution3} stops the loss immediately
- Offer {tantalizing_offer3} as ROI validation
- WRITING RULES: Use specific numbers, create urgency around losses.',
    subject_prompt = 'Are you okay losing $X monthly?',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_3',
    is_video_email = FALSE,
    video_subject_prompt = 'Video: Monthly loss calculation',
    video_body_prompt = '- Keep it under 45 words total.
- Start with greeting: Hi {recipient_first_name},
- Video calculates monthly losses from {challenge3}
- Show {campaign_social_proof3} ROI with {solution3}
- Present {tantalizing_offer3} as validation
- WRITING RULES: ROI-focused video, loss prevention.',
    example_subject = 'Are you okay losing $15K monthly?',
    example_body = 'Hi David,

Quick question - is CloudTech okay with losing $15K monthly on customer churn inefficiencies?

Our predictive analytics helps achieve 45% churn reduction while increasing customer lifetime value by 62%.

Stop the loss immediately with our platform.

Ready for our churn cost calculator to validate these numbers? {cta_url}',
    example_subject_video = 'Video: Monthly churn loss calculation',
    example_body_video = 'Hi David,

Video calculates monthly losses from churn inefficiencies.

Shows 45% reduction, 62% LTV increase with our predictive analytics.

Ready for churn cost calculator validation? {cta_url}',
    example_sender = 'Lisa Rodriguez',
    example_recipient = 'David Kim'
WHERE name = 'Follow-up Test 42: Limited Availability';

-- Test 43: Ultimatum with Consequences
UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Clear ultimatum with specific consequences of inaction',
    body_prompt = '- Keep it under 45 words total.
- Start with greeting: Hi {recipient_first_name},
- Present ultimatum: Critical decision point - implement {solution3} now or watch competitors gain {campaign_social_proof3}
- Show immediate consequences of waiting
- Reference market timing around {challenge3}
- Offer {tantalizing_offer3} as urgent opportunity
- WRITING RULES: Clear consequences, competitive pressure, critical timing.',
    subject_prompt = 'Critical decision: Act now or fall behind',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_3',
    is_video_email = FALSE,
    video_subject_prompt = 'Video ultimatum: Act or fall behind',
    video_body_prompt = '- Keep it under 45 words total.
- Start with greeting: Hi {recipient_first_name},
- Video ultimatum about {solution3} implementation
- Show competitors gaining {campaign_social_proof3}
- Reference {challenge3} market timing
- Present {tantalizing_offer3} as urgent opportunity
- WRITING RULES: Video ultimatum, competitive consequences.',
    example_subject = 'Critical decision: Act now or fall behind',
    example_body = 'Hi Jennifer,

Critical decision point - implement real-time analytics now or watch competitors gain 78% faster decision-making while reducing reporting errors by 91%.

Market window closing fast - Q1 early adopters dominating.

Urgent opportunity for our complimentary analytics transformation package.

In or out? {cta_url}',
    example_subject_video = 'Video ultimatum: Act or fall behind',
    example_body_video = 'Hi Jennifer,

Video ultimatum about real-time analytics implementation.

Shows competitors gaining 78% faster decisions, 91% fewer errors.

Urgent opportunity for analytics transformation package. In or out? {cta_url}',
    example_sender = 'Carlos Martinez',
    example_recipient = 'Jennifer Wong'
WHERE name = 'Follow-up Test 43: Simple Yes/No';

-- Test 44: Scarcity with Social Proof
UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Combine scarcity tactics with overwhelming social proof',
    body_prompt = '- Keep it under 45 words total.
- Start with greeting: Hi {recipient_first_name},
- Create scarcity: Only 2 spots left this quarter for {solution3} implementation
- Stack social proof: 15 companies achieved {campaign_social_proof3} this month
- Reference {challenge3} market momentum
- Urgent offer: Priority access to {tantalizing_offer3}
- WRITING RULES: Real scarcity, multiple proof points, escalated urgency.',
    subject_prompt = 'Only 2 spots left this quarter',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_3',
    is_video_email = FALSE,
    video_subject_prompt = 'Video: 2 spots remaining',
    video_body_prompt = '- Keep it under 45 words total.
- Start with greeting: Hi {recipient_first_name},
- Video about 2 remaining spots for {solution3}
- Show 15 companies achieving {campaign_social_proof3}
- Reference {challenge3} momentum
- Present {tantalizing_offer3} as final chance
- WRITING RULES: Scarcity-focused video, social proof stack.',
    example_subject = 'Only 2 spots left this quarter',
    example_body = 'Hi Robert,

Only 2 spots left this quarter for inventory optimization implementation.

15 companies achieved 68% fewer stockouts while cutting costs by 34% this month alone.

Market momentum unprecedented for AI-powered solutions.

Priority access to our rapid deployment program - want one of the remaining spots? {cta_url}',
    example_subject_video = 'Video: 2 spots remaining',
    example_body_video = 'Hi Robert,

Video about 2 remaining inventory optimization spots.

Shows 15 companies achieving 68% fewer stockouts, 34% cost cuts.

Priority access to rapid deployment - want remaining spot? {cta_url}',
    example_sender = 'Amanda Foster',
    example_recipient = 'Robert Chen'
WHERE name = 'Follow-up Test 44: Curiosity Hook';

-- Test 45: Competitive Intelligence Drop
UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Share competitive intelligence to create urgency',
    body_prompt = '- Keep it under 45 words total.
- Start with greeting: Hi {recipient_first_name},
- Drop intelligence: Confidential - your biggest competitor just implemented {solution3}
- Share impact: They are achieving {campaign_social_proof3} while you wait
- Connect to {challenge3} advantage
- Emergency offer: Emergency response - {tantalizing_offer3} available immediately
- WRITING RULES: Competitive urgency, confidential tone, emergency response.',
    subject_prompt = 'Confidential: Your competitor moved',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_3',
    is_video_email = FALSE,
    video_subject_prompt = 'Confidential video: Competitor update',
    video_body_prompt = '- Keep it under 45 words total.
- Start with greeting: Hi {recipient_first_name},
- Confidential video about competitor implementing {solution3}
- Show they are achieving {campaign_social_proof3}
- Connect to {challenge3} competitive advantage
- Present {tantalizing_offer3} as emergency response
- WRITING RULES: Confidential video tone, competitive urgency.',
    example_subject = 'Confidential: Your competitor moved',
    example_body = 'Hi Patricia,

Confidential - your biggest competitor just implemented automated lead scoring platform.

They are achieving 89% higher conversion while reducing acquisition costs by 76% while TechFlow waits.

This affects your market position immediately.

Emergency response - priority onboarding available this week. Interested? {cta_url}',
    example_subject_video = 'Confidential video: Competitor update',
    example_body_video = 'Hi Patricia,

Confidential video about competitor implementing lead scoring.

Shows 89% higher conversion, 76% cost reduction while TechFlow waits.

Emergency response - priority onboarding this week. Interested? {cta_url}',
    example_sender = 'Thomas Liu',
    example_recipient = 'Patricia Davis'
WHERE name = 'Follow-up Test 45: Competitor Alert';

-- Test 46: Loss Aversion Psychology
UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Use loss aversion psychology to motivate action',
    body_prompt = '- Keep it under 45 words total.
- Start with greeting: Hi {recipient_first_name},
- Highlight loss: Every day without {solution3}, {recipient_company} loses competitive advantage
- Quantify loss: Competitors gaining {campaign_social_proof3} while you lose ground
- Urgency around {challenge3}
- Stop loss: Stop losing with {tantalizing_offer3} implementation
- WRITING RULES: Loss aversion focus, competitive falling behind, immediate action.',
    subject_prompt = 'Stop losing competitive advantage',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_3',
    is_video_email = FALSE,
    video_subject_prompt = 'Video: Stop the competitive loss',
    video_body_prompt = '- Keep it under 45 words total.
- Start with greeting: Hi {recipient_first_name},
- Video about losing competitive advantage without {solution3}
- Show competitors gaining {campaign_social_proof3}
- Reference {challenge3} urgency
- Present {tantalizing_offer3} to stop losses
- WRITING RULES: Loss aversion video, competitive focus.',
    example_subject = 'Stop losing competitive advantage',
    example_body = 'Hi Michael,

Every day without integrated security platform, SecureData loses competitive advantage.

Competitors gaining 95% threat detection accuracy and 78% faster incident response while you lose ground.

Market moving fast on cybersecurity solutions.

Stop losing with our emergency security audit this week. {cta_url}',
    example_subject_video = 'Video: Stop the competitive loss',
    example_body_video = 'Hi Michael,

Video about losing advantage without integrated security.

Shows competitors gaining 95% detection accuracy, 78% faster response.

Stop losing with emergency security audit this week. {cta_url}',
    example_sender = 'Elena Rodriguez',
    example_recipient = 'Michael Thompson'
WHERE name = 'Follow-up Test 46: Social Proof Bomb';

-- Test 47: Direct Authority Challenge
UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Challenge their authority and decision-making capability',
    body_prompt = '- Keep it under 45 words total.
- Start with greeting: Hi {recipient_first_name},
- Authority challenge: As {recipient_title}, can you afford to ignore {campaign_social_proof3} improvements?
- Leadership test: True leaders implement {solution3} to solve {challenge3}
- Reputation impact: Your team expects decisive action
- Final test: Prove leadership with {tantalizing_offer3}
- WRITING RULES: Challenge authority respectfully, leadership test, reputation stakes.',
    subject_prompt = 'Leadership test: Can you afford to ignore this?',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_3',
    is_video_email = FALSE,
    video_subject_prompt = 'Video leadership challenge',
    video_body_prompt = '- Keep it under 45 words total.
- Start with greeting: Hi {recipient_first_name},
- Video challenges authority regarding {campaign_social_proof3}
- Show true leaders implementing {solution3} for {challenge3}
- Reference team expectations
- Present {tantalizing_offer3} as leadership proof
- WRITING RULES: Leadership challenge video, authority focus.',
    example_subject = 'Leadership test: Can you afford to ignore this?',
    example_body = 'Hi Diana,

As Sales Director, can you afford to ignore 58% more qualified opportunities while reducing sales cycle length by 42% improvements?

True leaders implement automation platforms to solve sales inefficiencies.

Your team expects decisive action on revenue growth.

Prove leadership with our executive sales transformation program. {cta_url}',
    example_subject_video = 'Video leadership challenge',
    example_body_video = 'Hi Diana,

Video challenges Sales Director authority regarding 58% opportunity improvements.

Shows leaders implementing automation for sales inefficiencies.

Prove leadership with sales transformation program. {cta_url}',
    example_sender = 'Kevin Park',
    example_recipient = 'Diana Foster'
WHERE name = 'Follow-up Test 47: Vulnerable Honesty';

-- Test 48: FOMO with Peer Comparison
UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Use fear of missing out with direct peer comparison',
    body_prompt = '- Keep it under 45 words total.
- Start with greeting: Hi {recipient_first_name},
- FOMO trigger: While {recipient_company} waits, similar companies dominate markets
- Peer comparison: Your peers achieving {campaign_social_proof3} with {solution3}
- Market timing: {challenge3} window closing rapidly
- Urgent opportunity: Priority access to {tantalizing_offer3}
- WRITING RULES: Strong FOMO, peer pressure, market timing urgency.',
    subject_prompt = 'Your peers are dominating while you wait',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_3',
    is_video_email = FALSE,
    video_subject_prompt = 'Video: Peers dominating markets',
    video_body_prompt = '- Keep it under 45 words total.
- Start with greeting: Hi {recipient_first_name},
- Video about peers dominating while {recipient_company} waits
- Show similar companies achieving {campaign_social_proof3}
- Reference {challenge3} market timing
- Present {tantalizing_offer3} as final opportunity
- WRITING RULES: FOMO-driven video, peer comparison focus.',
    example_subject = 'Your peers are dominating while you wait',
    example_body = 'Hi James,

While ScaleTech waits, similar companies dominate markets with container platforms.

Your peers achieving 73% faster deployment cycles while reducing infrastructure costs by 45%.

Technology adoption window closing rapidly.

Priority opportunity for our container readiness transformation program. {cta_url}',
    example_subject_video = 'Video: Peers dominating markets',
    example_body_video = 'Hi James,

Video shows peers dominating with containers while ScaleTech waits.

Similar companies achieving 73% faster deployments, 45% cost reduction.

Priority opportunity for container transformation program. {cta_url}',
    example_sender = 'James Mitchell',
    example_recipient = 'Rachel Kim'
WHERE name = 'Follow-up Test 48: Assumption Reversal';

-- Test 49: Market Reality Check
UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Present harsh market reality to force decision',
    body_prompt = '- Keep it under 45 words total.
- Start with greeting: Hi {recipient_first_name},
- Reality check: Market reality - companies not adopting {solution3} for {challenge3} falling behind permanently
- Show consequences: Missing {campaign_social_proof3} means losing market position
- Critical warning: Market position at serious risk without action
- Save position: Save your position with {tantalizing_offer3}
- WRITING RULES: Harsh reality, market consequences, critical warning tone.',
    subject_prompt = 'Market reality: Adapt or become obsolete',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_3',
    is_video_email = FALSE,
    video_subject_prompt = 'Video reality: Adapt or obsolescence',
    video_body_prompt = '- Keep it under 45 words total.
- Start with greeting: Hi {recipient_first_name},
- Video about market reality and {solution3} adoption
- Show consequences of missing {campaign_social_proof3}
- Critical warning about market position risk
- Present {tantalizing_offer3} to save position
- WRITING RULES: Reality check video, market consequences.',
    example_subject = 'Market reality: Adapt or become obsolete',
    example_body = 'Hi Stephen,

Market reality - companies not adopting unified data platforms for analytics infrastructure falling behind permanently.

Missing 82% faster insights and 65% better decision accuracy means losing market position.

Market position at serious risk without immediate action.

Save InnovateCorp''s position with our strategic analytics emergency program. {cta_url}',
    example_subject_video = 'Video reality: Adapt or obsolescence',
    example_body_video = 'Hi Stephen,

Video about analytics platform adoption reality.

Shows consequences of missing 82% faster insights, 65% better decisions.

Save position with strategic analytics emergency program. {cta_url}',
    example_sender = 'Victoria Chen',
    example_recipient = 'Stephen Johnson'
WHERE name = 'Follow-up Test 49: Pattern Interrupt';

-- Test 50: Enhanced Negotiation Attempt
UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Enhanced negotiation with maximum value and minimum risk',
    body_prompt = '- Keep it under 45 words total.
- Start with greeting: Hi {recipient_first_name},
- Enhanced negotiation: Enhanced offer - maximum value, minimum risk for {solution3}
- Remove barriers: I will guarantee {campaign_social_proof3} or refund everything
- Address {challenge3} personally
- Ultimate offer: {tantalizing_offer3} plus personal guarantee
- WRITING RULES: Enhanced negotiation tone, remove all barriers, personal guarantee.',
    subject_prompt = 'Enhanced offer: Maximum value, zero risk',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_3',
    is_video_email = FALSE,
    video_subject_prompt = 'Enhanced negotiation video',
    video_body_prompt = '- Keep it under 45 words total.
- Start with greeting: Hi {recipient_first_name},
- Enhanced negotiation video for {solution3}
- Guarantee {campaign_social_proof3} or full refund
- Address {challenge3} personally
- Present {tantalizing_offer3} with personal guarantee
- WRITING RULES: Enhanced negotiation video, barrier removal.',
    example_subject = 'Enhanced offer: Maximum value, zero risk',
    example_body = 'Hi Christine,

Enhanced offer - maximum value, minimum risk for intelligent automation platform.

I will personally guarantee 71% time savings and 89% error reduction or refund everything.

Will personally address AutoFlow''s workflow challenges.

Complete automation assessment plus my personal success guarantee. Deal? {cta_url}',
    example_subject_video = 'Enhanced negotiation video',
    example_body_video = 'Hi Christine,

Enhanced negotiation video for intelligent automation.

Personal guarantee: 71% time savings, 89% error reduction or full refund.

Complete assessment plus personal success guarantee. Deal? {cta_url}',
    example_sender = 'Anthony Lee',
    example_recipient = 'Christine Adams'
WHERE name = 'Follow-up Test 50: Time Scarcity';

-- Test 51: Reputation Stakes Challenge
UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Put their professional reputation on the line',
    body_prompt = '- Keep it under 45 words total.
- Start with greeting: Hi {recipient_first_name},
- Reputation stakes: Your professional reputation depends on solving {challenge3}
- Career impact: Missing {campaign_social_proof3} affects your career trajectory
- Industry visibility: Industry watching your {solution3} decisions
- Legacy question: What legacy will you leave?
- Career move: Make the career-defining move with {tantalizing_offer3}
- WRITING RULES: Professional reputation focus, career stakes, legacy thinking.',
    subject_prompt = 'Your reputation depends on this decision',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_3',
    is_video_email = FALSE,
    video_subject_prompt = 'Video: Reputation and career stakes',
    video_body_prompt = '- Keep it under 45 words total.
- Start with greeting: Hi {recipient_first_name},
- Video about reputation depending on {challenge3} solution
- Show career impact of missing {campaign_social_proof3}
- Reference industry watching {solution3} decisions
- Present {tantalizing_offer3} as career-defining move
- WRITING RULES: Reputation-focused video, career stakes.',
    example_subject = 'Your reputation depends on this decision',
    example_body = 'Hi Marcus,

Your professional reputation depends on solving security automation challenges.

Missing 84% faster incident response and 67% reduction in security overhead affects your career trajectory.

Industry watching your cybersecurity platform decisions closely.

Make the career-defining move with our security transformation program. {cta_url}',
    example_subject_video = 'Video: Reputation and career stakes',
    example_body_video = 'Hi Marcus,

Video about reputation depending on security automation solution.

Shows career impact of missing 84% response improvement, 67% overhead reduction.

Make career-defining move with security transformation program. {cta_url}',
    example_sender = 'Samantha Rivera',
    example_recipient = 'Marcus Johnson'
WHERE name = 'Follow-up Test 51: Direct Challenge';

-- Test 52: Emergency Response Protocol
UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Frame as emergency response to critical business situation',
    body_prompt = '- Keep it under 45 words total.
- Start with greeting: Hi {recipient_first_name},
- Emergency protocol: Emergency business situation - {challenge3} requires immediate response
- Critical timing: Delaying {solution3} creates critical business risk
- Emergency metrics: Companies respond immediately achieve {campaign_social_proof3}
- Emergency action: Emergency {tantalizing_offer3} available 24 hours only
- WRITING RULES: Emergency tone, critical business risk, immediate response required.',
    subject_prompt = 'Emergency: Immediate response required',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_3',
    is_video_email = FALSE,
    video_subject_prompt = 'Emergency response video',
    video_body_prompt = '- Keep it under 45 words total.
- Start with greeting: Hi {recipient_first_name},
- Emergency video about {challenge3} business situation
- Show critical business risk of delaying {solution3}
- Reference companies achieving {campaign_social_proof3}
- Present emergency {tantalizing_offer3} for 24 hours
- WRITING RULES: Emergency video tone, critical risk focus.',
    example_subject = 'Emergency: Immediate response required',
    example_body = 'Hi Nathan,

Emergency business situation - manual reporting challenges require immediate response.

Delaying automation creates critical business risk costing $23K monthly.

Companies respond immediately achieve 94% faster reporting and 88% fewer errors.

Emergency comprehensive reporting audit available 24 hours only. {cta_url}',
    example_subject_video = 'Emergency response video',
    example_body_video = 'Hi Nathan,

Emergency video about manual reporting business situation.

Shows critical risk costing $23K monthly, immediate automation needed.

Emergency reporting audit available 24 hours only. {cta_url}',
    example_sender = 'Laura Wang',
    example_recipient = 'Nathan Miller'
WHERE name = 'Follow-up Test 52: ROI Ultimatum';

-- Test 53: Industry Disruption Warning
UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Warn about industry disruption requiring immediate adaptation',
    body_prompt = '- Keep it under 45 words total.
- Start with greeting: Hi {recipient_first_name},
- Disruption warning: Industry disruption happening now - {challenge3} solutions required for survival
- Adaptation urgency: Companies not adapting with {solution3} face extinction
- Survival metrics: Survivors achieve {campaign_social_proof3}
- Survival tool: {tantalizing_offer3} is your survival tool
- WRITING RULES: Disruption urgency, survival language, extinction threat.',
    subject_prompt = 'Industry disruption: Adapt or face extinction',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_3',
    is_video_email = FALSE,
    video_subject_prompt = 'Video: Industry disruption survival',
    video_body_prompt = '- Keep it under 45 words total.
- Start with greeting: Hi {recipient_first_name},
- Video about industry disruption and {challenge3} solutions
- Show companies not adapting face extinction
- Reference survivors achieving {campaign_social_proof3}
- Present {tantalizing_offer3} as survival tool
- WRITING RULES: Disruption video, survival focus.',
    example_subject = 'Industry disruption: Adapt or face extinction',
    example_body = 'Hi Ryan,

Industry disruption happening now - customer support automation required for survival.

Companies not adapting with AI-powered platforms face extinction from customer expectations.

Survivors achieve 76% first-call resolution and 92% satisfaction scores.

Complete support transformation is your survival tool. {cta_url}',
    example_subject_video = 'Video: Industry disruption survival',
    example_body_video = 'Hi Ryan,

Video about customer support disruption and automation survival.

Shows extinction risk without AI platforms, customer expectation changes.

Support transformation is your survival tool. {cta_url}',
    example_sender = 'Ryan Chang',
    example_recipient = 'Melissa Garcia'
WHERE name = 'Follow-up Test 53: Peer Pressure';

-- Test 54: Critical Opportunity Window
UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Create urgency around closing opportunity window',
    body_prompt = '- Keep it under 45 words total.
- Start with greeting: Hi {recipient_first_name},
- Opportunity urgency: This opportunity window closes in 24 hours
- Limited availability: Very limited availability after this for {solution3} implementation
- Critical timing: Critical timing to achieve {campaign_social_proof3}
- Urgent decision: Urgent decision needed for {tantalizing_offer3} - yes or no?
- WRITING RULES: Window closure urgency, limited availability, urgent decision.',
    subject_prompt = 'Opportunity window closes in 24 hours',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_3',
    is_video_email = FALSE,
    video_subject_prompt = 'Video: Opportunity window closing',
    video_body_prompt = '- Keep it under 45 words total.
- Start with greeting: Hi {recipient_first_name},
- Video about opportunity window closing in 24 hours
- Limited availability for {solution3} implementation
- Critical timing for {campaign_social_proof3}
- Present {tantalizing_offer3} as urgent decision
- WRITING RULES: Window closure video, urgency tone.',
    example_subject = 'Opportunity window closes in 24 hours',
    example_body = 'Hi Oliver,

This cybersecurity platform opportunity window closes in 24 hours.

Very limited availability after this for advanced security implementation.

Critical timing to achieve 95% threat detection accuracy and 78% faster incident response.

Urgent decision needed for risk-free security assessment - yes or no? {cta_url}',
    example_subject_video = 'Video: Opportunity window closing',
    example_body_video = 'Hi Oliver,

Video about cybersecurity opportunity window closing in 24 hours.

Limited availability for advanced security implementation.

Urgent decision for risk-free security assessment - yes or no? {cta_url}',
    example_sender = 'Isabella Torres',
    example_recipient = 'Oliver Williams'
WHERE name = 'Follow-up Test 54: Success Guarantee';

-- Test 55: Legacy and Future Impact
UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Appeal to legacy and future impact of their decision',
    body_prompt = '- Keep it under 45 words total.
- Start with greeting: Hi {recipient_first_name},
- Legacy question: What legacy will you leave regarding {challenge3} solutions?
- Future impact: Your decision on {solution3} affects company future for years
- Historical moment: This is a historical moment for {recipient_company}
- Legacy move: Make the legacy move with {tantalizing_offer3}
- WRITING RULES: Legacy thinking, historical importance, future impact.',
    subject_prompt = 'What legacy will you leave?',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_3',
    is_video_email = FALSE,
    video_subject_prompt = 'Video: Legacy and future impact',
    video_body_prompt = '- Keep it under 45 words total.
- Start with greeting: Hi {recipient_first_name},
- Video about legacy regarding {challenge3} solutions
- Show future impact of {solution3} decision
- Reference historical moment for {recipient_company}
- Present {tantalizing_offer3} as legacy move
- WRITING RULES: Legacy-focused video, future impact.',
    example_subject = 'What legacy will you leave?',
    example_body = 'Hi Grace,

What legacy will you leave regarding digital transformation initiatives?

Your decision on cloud-native platforms affects ManufacturePro''s future for decades.

This is a historical moment for your company''s technological evolution.

Make the legacy move with our comprehensive transformation roadmap. {cta_url}',
    example_subject_video = 'Video: Legacy and future impact',
    example_body_video = 'Hi Grace,

Video about digital transformation legacy decisions.

Shows future impact of cloud-native platforms for ManufacturePro.

Make the legacy move with transformation roadmap. {cta_url}',
    example_sender = 'Daniel Kim',
    example_recipient = 'Grace Thompson'
WHERE name = 'Follow-up Test 55: Missed Opportunity';

-- Test 56: Personal Responsibility Appeal
UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Appeal to personal responsibility and ownership',
    body_prompt = '- Keep it under 45 words total.
- Start with greeting: Hi {recipient_first_name},
- Personal responsibility: Personal responsibility - your team depends on your {challenge3} decisions
- Ownership moment: This is your ownership moment for {recipient_company}
- Team impact: Team success depends on {solution3} achieving {campaign_social_proof3}
- Responsibility action: Take responsibility with {tantalizing_offer3}
- WRITING RULES: Personal responsibility, team dependency, ownership moment.',
    subject_prompt = 'Your team depends on this decision',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_3',
    is_video_email = FALSE,
    video_subject_prompt = 'Video: Personal responsibility moment',
    video_body_prompt = '- Keep it under 45 words total.
- Start with greeting: Hi {recipient_first_name},
- Video about personal responsibility for {challenge3} decisions
- Show ownership moment for {recipient_company}
- Reference team success depending on {solution3}
- Present {tantalizing_offer3} as responsibility action
- WRITING RULES: Responsibility-focused video, team dependency.',
    example_subject = 'Your team depends on this decision',
    example_body = 'Hi Tyler,

Personal responsibility - your team depends on your automation priority decisions.

This is your ownership moment for TechAdvance''s operational excellence.

Team success depends on intelligent platforms achieving 67% workflow optimization and 43% productivity improvement.

Take responsibility with our executive automation strategy session. {cta_url}',
    example_subject_video = 'Video: Personal responsibility moment',
    example_body_video = 'Hi Tyler,

Video about personal responsibility for automation decisions.

Shows ownership moment for TechAdvance operational excellence.

Take responsibility with automation strategy session. {cta_url}',
    example_sender = 'Maya Patel',
    example_recipient = 'Tyler Brooks'
WHERE name = 'Follow-up Test 56: Momentum Building';

-- Test 57: Market Leadership Challenge
UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Challenge them to become market leader or follower',
    body_prompt = '- Keep it under 45 words total.
- Start with greeting: Hi {recipient_first_name},
- Leadership challenge: Market leadership question - will {recipient_company} lead or follow in {challenge3}?
- Leader vs follower: Leaders implement {solution3} now, followers wait
- Leadership results: Market leaders achieve {campaign_social_proof3}
- Leadership action: Prove leadership with {tantalizing_offer3}
- WRITING RULES: Leadership vs follower challenge, market position stakes.',
    subject_prompt = 'Market leader or follower?',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_3',
    is_video_email = FALSE,
    video_subject_prompt = 'Video: Leader or follower challenge',
    video_body_prompt = '- Keep it under 45 words total.
- Start with greeting: Hi {recipient_first_name},
- Video challenges leadership in {challenge3} market
- Show leaders implementing {solution3} vs followers waiting
- Reference market leaders achieving {campaign_social_proof3}
- Present {tantalizing_offer3} as leadership proof
- WRITING RULES: Leadership challenge video, market position.',
    example_subject = 'Market leader or follower?',
    example_body = 'Hi Sophia,

Market leadership question - will DataVision lead or follow in AI-powered analytics evolution?

Leaders implement machine learning platforms now, followers wait for others.

Market leaders achieve 78% faster insights and 85% more accurate predictions.

Prove leadership with our AI readiness transformation program. {cta_url}',
    example_subject_video = 'Video: Leader or follower challenge',
    example_body_video = 'Hi Sophia,

Video challenges DataVision leadership in AI analytics evolution.

Shows leaders implementing ML platforms vs followers waiting.

Prove leadership with AI readiness transformation program. {cta_url}',
    example_sender = 'Cameron Lee',
    example_recipient = 'Sophia Martinez'
WHERE name = 'Follow-up Test 57: Decision Deadline';

-- Test 58: Maximum Value Stack
UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Maximum value stack with everything included',
    body_prompt = '- Keep it under 45 words total.
- Start with greeting: Hi {recipient_first_name},
- Maximum value: Enhanced offer - maximum value stack for {solution3}
- Everything included: Everything included - {tantalizing_offer3} plus premium bonuses
- Guaranteed results: Guaranteed {campaign_social_proof3} or full refund
- Critical decision: This is a critical decision point for {recipient_company}
- WRITING RULES: Maximum value positioning, everything included, critical decision.',
    subject_prompt = 'Enhanced offer: Maximum value stack',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_3',
    is_video_email = FALSE,
    video_subject_prompt = 'Video: Maximum value final offer',
    video_body_prompt = '- Keep it under 45 words total.
- Start with greeting: Hi {recipient_first_name},
- Video presents maximum value stack for {solution3}
- Show everything included with {tantalizing_offer3}
- Guarantee {campaign_social_proof3} or full refund
- Present as final decision point
- WRITING RULES: Maximum value video, final offer presentation.',
    example_subject = 'Final offer: Maximum value stack',
    example_body = 'Hi Brandon,

Final offer - maximum value stack for cloud migration platform.

Everything included - comprehensive ROI analysis plus premium implementation bonuses.

Guaranteed 200-400% ROI with 35% cost savings and 67% performance improvements or full refund.

This is the final decision point for CloudCorp. {cta_url}',
    example_subject_video = 'Video: Maximum value final offer',
    example_body_video = 'Hi Brandon,

Video presents maximum cloud migration value stack.

Everything included - ROI analysis plus premium bonuses.

Guaranteed 200-400% ROI, 35% savings, 67% performance or refund. {cta_url}',
    example_sender = 'Natalie Foster',
    example_recipient = 'Brandon Davis'
WHERE name = 'Follow-up Test 58: Problem Amplification';

-- Test 59: Industry Transformation Moment
UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Position as industry transformation moment requiring action',
    body_prompt = '- Keep it under 45 words total.
- Start with greeting: Hi {recipient_first_name},
- Transformation moment: Industry transformation moment - {challenge3} solutions defining future winners
- Historical significance: This moment will be remembered as turning point
- Future positioning: {solution3} positions companies for {campaign_social_proof3}
- Transformation action: Join the transformation with {tantalizing_offer3}
- WRITING RULES: Historical moment, transformation significance, future positioning.',
    subject_prompt = 'Industry transformation moment is now',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_3',
    is_video_email = FALSE,
    video_subject_prompt = 'Video: Industry transformation moment',
    video_body_prompt = '- Keep it under 45 words total.
- Start with greeting: Hi {recipient_first_name},
- Video about industry transformation moment and {challenge3}
- Show historical significance as turning point
- Reference {solution3} positioning for {campaign_social_proof3}
- Present {tantalizing_offer3} as transformation action
- WRITING RULES: Transformation video, historical significance.',
    example_subject = 'Industry transformation moment is now',
    example_body = 'Hi Samantha,

Industry transformation moment - CRM integration solutions defining future winners.

This moment will be remembered as the turning point for business automation.

Systematic platforms position companies for 89% user adoption and 73% productivity improvement.

Join the transformation with our implementation planning breakthrough session. {cta_url}',
    example_subject_video = 'Video: Industry transformation moment',
    example_body_video = 'Hi Samantha,

Video about CRM integration transformation moment.

Shows historical significance as automation turning point.

Join transformation with implementation planning session. {cta_url}',
    example_sender = 'Jordan Chen',
    example_recipient = 'Samantha Wilson'
WHERE name = 'Follow-up Test 59: Exclusive Invitation';

-- Test 60: Ultimate Strategic Decision
UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Frame as ultimate strategic decision defining company future',
    body_prompt = '- Keep it under 45 words total.
- Start with greeting: Hi {recipient_first_name},
- Ultimate decision: Ultimate strategic decision - {challenge3} solution defines {recipient_company} future
- Strategic crossroads: You are at strategic crossroads requiring decisive action
- Future determination: This decision determines whether you achieve {campaign_social_proof3}
- Strategic action: Make the strategic action with {tantalizing_offer3}
- WRITING RULES: Ultimate decision weight, strategic crossroads, future determination.',
    subject_prompt = 'Ultimate strategic decision defines your future',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_3',
    is_video_email = FALSE,
    video_subject_prompt = 'Video: Ultimate strategic crossroads',
    video_body_prompt = '- Keep it under 45 words total.
- Start with greeting: Hi {recipient_first_name},
- Video about ultimate strategic decision on {challenge3}
- Show strategic crossroads requiring action
- Reference future determination of {campaign_social_proof3}
- Present {tantalizing_offer3} as strategic action
- WRITING RULES: Strategic decision video, crossroads moment.',
    example_subject = 'Ultimate strategic decision defines your future',
    example_body = 'Hi Alexander,

Ultimate strategic decision - supply chain evolution solution defines SupplyChainPro future.

You are at strategic crossroads requiring decisive action on predictive platforms.

This decision determines whether you achieve 56% better demand forecasting and 41% inventory reduction.

Make the strategic action with our supply chain strategy transformation session. {cta_url}',
    example_subject_video = 'Video: Ultimate strategic crossroads',
    example_body_video = 'Hi Alexander,

Video about ultimate supply chain strategic decision.

Shows crossroads requiring predictive platform action.

Make strategic action with strategy transformation session. {cta_url}',
    example_sender = 'Harper Williams',
    example_recipient = 'Alexander Johnson'
WHERE name = 'Follow-up Test 60: Enhanced Value Drop';
