-- Migration: Update follow-up email prompts with diverse 2025 best practices approaches
-- Created: 2025-01-13 09:54:24
-- Focus: Eliminating repetitive "circling back" language with research-backed follow-up strategies

-- Test 21: Value-First Insight Sharing
UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Lead with valuable industry insight before making any ask',
    body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- Add gentle continuity: Wanted to share something relevant about {challenge2}
- Share actionable industry insight relevant to {challenge2} 
- Connect insight to how {solution2} helps achieve {campaign_social_proof2}
- Position {tantalizing_offer2} as natural next step to explore insight further
- WRITING RULES: Lead with value, not request. Natural continuity reference.',
    subject_prompt = 'Industry insight on {challenge2}',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_2',
    is_video_email = FALSE,
    video_subject_prompt = 'Video insight: {challenge2} trends',
    video_body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- Introduce video with industry insight about {challenge2}
- Connect to how {solution2} helps achieve {campaign_social_proof2}
- Video includes details about {tantalizing_offer2}
- WRITING RULES: Lead video with valuable insight.',
    example_subject = 'Industry insight on lead qualification',
    example_body = 'Hi Sarah,

Wanted to share something relevant about lead qualification.

Just analyzed Q4 data: 73% of B2B companies are shifting from volume-based to quality-focused lead strategies.

Our AI-powered lead scoring platform helps achieve this transition - recent client saw 67% increase in qualified leads while reducing cost per lead by 43%.

Worth exploring our free lead audit tool to benchmark against industry leaders? {cta_url}',
    example_subject_video = 'Video insight: lead qualification trends',
    example_body_video = 'Hi Sarah,

Quick video on Q4 trend: 73% of B2B companies shifting to quality-focused lead strategies.

Shows how our AI-powered lead scoring platform achieves this - client saw 67% qualified lead increase, 43% cost reduction.

Video includes details on our free lead audit tool. {cta_url}',
    example_sender = 'Mike Johnson',
    example_recipient = 'Sarah Chen'
WHERE name = 'Test 21: Bumping to Top';

-- Test 22: Problem Agitation Without Pitch
UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Agitate the problem without immediately pitching solution',
    body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- Add soft continuity: Been thinking about {challenge2} and wanted to reach out
- Ask thought-provoking question about hidden costs of {challenge2}
- Share concerning industry statistic or trend
- Only mention {solution2} as "we help with this" without details
- Reference {campaign_social_proof2} briefly
- Offer {tantalizing_offer2} as diagnostic tool
- WRITING RULES: Focus on problem awareness, natural follow-up context.',
    subject_prompt = 'Hidden cost of {challenge2}?',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_2',
    is_video_email = FALSE,
    video_subject_prompt = 'Video: Hidden {challenge2} costs',
    video_body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- Video explores hidden costs of {challenge2}
- Share concerning statistic or trend
- Briefly mention we help with {solution2}
- Reference {campaign_social_proof2}
- Video includes {tantalizing_offer2} as diagnostic
- WRITING RULES: Problem-focused video, light solution mention.',
    example_subject = 'Hidden cost of customer churn?',
    example_body = 'Hi David,

Been thinking about customer churn and wanted to reach out.

What if customer churn is costing CloudTech 3x more than you realize?

Most companies only calculate obvious losses, missing the viral impact on team morale and acquisition costs.

We help with predictive analytics - recent client achieved 45% churn reduction while increasing customer lifetime value by 62%.

Interested in our free churn risk assessment to uncover true costs? {cta_url}',
    example_subject_video = 'Video: Hidden customer churn costs',
    example_body_video = 'Hi David,

Video explores what if churn costs CloudTech 3x more than realized?

Most miss the viral impact on morale and acquisition costs.

We help with predictive analytics - client achieved 45% churn reduction, 62% LTV increase.

Video includes free churn risk assessment details. {cta_url}',
    example_sender = 'Lisa Rodriguez',
    example_recipient = 'David Kim'
WHERE name = 'Test 22: Quick Follow-up Reminder';

-- Test 23: Social Proof Stack Without Boasting
UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Multiple proof points presented as industry trend, not company bragging',
    body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- Present 2-3 brief peer success stories as industry movement toward {solution2}
- Frame {campaign_social_proof2} as representative of broader trend
- Connect to {recipient_company} facing similar {challenge2}
- Offer {tantalizing_offer2} to join the movement
- WRITING RULES: Frame as industry trend, not company promotion.',
    subject_prompt = 'Movement toward {solution2}',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_2',
    is_video_email = FALSE,
    video_subject_prompt = 'Video: {solution2} movement',
    video_body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- Video shows 2-3 peer success stories moving toward {solution2}
- Frame {campaign_social_proof2} as broader trend
- Connect to {recipient_company} facing {challenge2}
- Video includes {tantalizing_offer2} details
- WRITING RULES: Industry trend focus, not promotion.',
    example_subject = 'Movement toward real-time analytics',
    example_body = 'Hi Jennifer,

Three companies in your industry just implemented real-time analytics dashboards this quarter.

Results include: improved decision-making speed by 78%, reduced reporting errors by 91%, faster time-to-insight.

If DataCorp faces similar data analytics challenges, you might find this movement relevant.

Worth exploring our complimentary analytics audit to see where you stand? {cta_url}',
    example_subject_video = 'Video: Real-time analytics movement',
    example_body_video = 'Hi Jennifer,

Video shows three industry companies implementing real-time analytics dashboards.

Results: 78% faster decisions, 91% fewer errors, faster insights.

If DataCorp faces similar data analytics challenges, this might be relevant.

Video includes complimentary analytics audit details. {cta_url}',
    example_sender = 'Carlos Martinez',
    example_recipient = 'Jennifer Wong'
WHERE name = 'Test 23: Following Up - Right Person Check';

-- Test 24: Curiosity-Driven Research Question
UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Frame follow-up as research question to spark curiosity',
    body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- Add research continuity: Following up with a research question about {challenge2}
- Position as conducting research on {challenge2} approaches
- Ask specific question about their current strategy
- Share preliminary finding from other companies achieving {campaign_social_proof2}
- Mention {solution2} as one approach being studied
- Offer to share research insights via {tantalizing_offer2}
- WRITING RULES: Research frame with natural follow-up context.',
    subject_prompt = 'Research question: {challenge2} strategies',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_2',
    is_video_email = FALSE,
    video_subject_prompt = 'Video research: {challenge2} approaches',
    video_body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- Video about research on {challenge2} approaches
- Ask about their current strategy
- Share preliminary finding about {campaign_social_proof2}
- Mention {solution2} as studied approach
- Video includes research insights via {tantalizing_offer2}
- WRITING RULES: Research frame, curiosity-driven.',
    example_subject = 'Research question: inventory optimization strategies',
    example_body = 'Hi Robert,

Following up with a research question about inventory optimization.

Conducting research on how retail companies approach inventory optimization - would you mind sharing RetailMax''s current strategy?

Preliminary findings show companies achieving reduced stockouts by 68% while cutting inventory costs by 34% through AI inventory optimization platforms.

Would you be interested in early research insights through our free inventory audit? {cta_url}',
    example_subject_video = 'Video research: inventory optimization approaches',
    example_body_video = 'Hi Robert,

Video about research on retail inventory optimization - what''s RetailMax''s current approach?

Preliminary findings: 68% fewer stockouts, 34% cost cuts through AI platforms.

Video includes early research insights via free inventory audit. {cta_url}',
    example_sender = 'Amanda Foster',
    example_recipient = 'Robert Chen'
WHERE name = 'Test 24: Following Up on Timing';

-- Test 25: Contrarian Perspective Hook
UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Challenge conventional wisdom to grab attention and start conversation',
    body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- Present contrarian view about common approach to {challenge2}
- Share evidence of companies getting {campaign_social_proof2} through different {solution2} approach
- Position {recipient_company} as potentially being ahead of the curve
- Offer {tantalizing_offer2} to explore contrarian approach
- WRITING RULES: Challenge status quo respectfully, position recipient as forward-thinking.',
    subject_prompt = 'Contrarian view on {challenge2}',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_2',
    is_video_email = FALSE,
    video_subject_prompt = 'Video: Contrarian {challenge2} approach',
    video_body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- Video presents contrarian view on {challenge2}
- Show evidence of {campaign_social_proof2} through different {solution2}
- Position {recipient_company} as potentially ahead
- Video includes {tantalizing_offer2} exploration
- WRITING RULES: Challenge status quo, forward-thinking positioning.',
    example_subject = 'Contrarian view on customer acquisition',
    example_body = 'Hi Patricia,

Most companies chase more leads, but what if the secret is actually better qualification?

Counter-intuitive approach: Companies focusing on lead quality over quantity see 89% higher conversion rates and 76% lower acquisition costs through advanced scoring platforms.

Could TechFlow be ahead of the curve here?

Worth exploring our contrarian Lead Quality Assessment? {cta_url}',
    example_subject_video = 'Video: Contrarian customer acquisition approach',
    example_body_video = 'Hi Patricia,

Video challenges: what if secret isn''t more leads but better qualification?

Counter-intuitive: quality focus yields 89% higher conversion, 76% lower costs.

Could TechFlow be ahead of the curve?

Video includes contrarian Lead Quality Assessment details. {cta_url}',
    example_sender = 'Thomas Liu',
    example_recipient = 'Patricia Davis'
WHERE name = 'Test 25: Nudging with Social Proof';

-- Test 26: Time-Sensitive Market Shift
UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Create urgency through market timing without pressure tactics',
    body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- Reference current market shift affecting {challenge2}
- Position {solution2} as response to market change
- Share how early adopters achieve {campaign_social_proof2}
- Frame {tantalizing_offer2} as market positioning opportunity
- WRITING RULES: Market urgency, not sales pressure. Focus on positioning advantage.',
    subject_prompt = 'Market shift affecting {challenge2}',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_2',
    is_video_email = FALSE,
    video_subject_prompt = 'Video: Market shift impact on {challenge2}',
    video_body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- Video explains market shift affecting {challenge2}
- Position {solution2} as response to change
- Show early adopter {campaign_social_proof2}
- Video includes {tantalizing_offer2} for positioning
- WRITING RULES: Market focus, positioning advantage.',
    example_subject = 'Market shift affecting data privacy',
    example_body = 'Hi Michael,

New regulations are forcing companies to rethink data privacy approaches - early movers are gaining competitive advantage.

Privacy-first data virtualization platforms help companies achieve 67% faster compliance while maintaining 91% of analytics capabilities.

SecureData could be positioned ahead of the compliance wave.

Interested in our Regulatory Readiness Assessment while there''s still time to lead? {cta_url}',
    example_subject_video = 'Video: Market shift impact on data privacy',
    example_body_video = 'Hi Michael,

Video explains how new regulations create data privacy opportunities for early movers.

Privacy-first platforms: 67% faster compliance, 91% analytics capability maintained.

SecureData could lead the compliance wave.

Video includes Regulatory Readiness Assessment details. {cta_url}',
    example_sender = 'Elena Rodriguez',
    example_recipient = 'Michael Thompson'
WHERE name = 'Test 26: Checking Interest Level';

-- Test 27: Resource-Sharing Partnership Frame
UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Position as resource sharing rather than selling',
    body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- Add helpful continuity: Thought of you when I came across this {challenge2} resource
- Offer to share useful resource related to {challenge2}
- Mention resource helped others achieve {campaign_social_proof2}
- Position {solution2} as one of many approaches covered
- Frame {tantalizing_offer2} as additional resource, not sales meeting
- WRITING RULES: Resource-first approach with thoughtful follow-up context.',
    subject_prompt = 'Resource: {challenge2} best practices',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_2',
    is_video_email = FALSE,
    video_subject_prompt = 'Video resource: {challenge2} guide',
    video_body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- Video resource about {challenge2} best practices
- Mention resource helped achieve {campaign_social_proof2}
- Cover {solution2} among other approaches
- Video includes {tantalizing_offer2} as additional resource
- WRITING RULES: Educational, resource-focused video.',
    example_subject = 'Resource: sales automation best practices',
    example_body = 'Hi Diana,

Thought of you when I came across this sales automation resource.

Would a comprehensive sales automation playbook be useful for OptimizeCorp?

This resource helped companies achieve 58% more qualified opportunities while reducing sales cycle length by 42% through various automation approaches.

Covers everything from lead scoring to nurture sequences.

Happy to include our Sales Automation Audit as a bonus resource. {cta_url}',
    example_subject_video = 'Video resource: sales automation guide',
    example_body_video = 'Hi Diana,

Video walkthrough of sales automation playbook - useful for OptimizeCorp?

Resource helped achieve 58% more opportunities, 42% shorter cycles.

Covers lead scoring to nurture sequences comprehensively.

Video includes Sales Automation Audit bonus resource. {cta_url}',
    example_sender = 'Kevin Park',
    example_recipient = 'Diana Foster'
WHERE name = 'Test 27: Soft Ask with Context';

-- Test 28: Personal Connection Bridge
UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Build personal connection through shared experience or mutual contact',
    body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- Reference shared connection, event, or mutual experience
- Connect shared context to {challenge2} discussion
- Share relevant success story achieving {campaign_social_proof2} through {solution2}
- Offer {tantalizing_offer2} as extension of personal conversation
- WRITING RULES: Authentic personal connection, not forced networking.',
    subject_prompt = 'Following up from [shared connection/event]',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_2',
    is_video_email = FALSE,
    video_subject_prompt = 'Video: Following up from [connection/event]',
    video_body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- Video references shared connection or event
- Connect context to {challenge2} discussion
- Share success story: {campaign_social_proof2} through {solution2}
- Video includes {tantalizing_offer2} as personal follow-up
- WRITING RULES: Authentic connection in video format.',
    example_subject = 'Following up from TechSummit conversation',
    example_body = 'Hi Rachel,

Great meeting you at TechSummit - your insights on scaling challenges really resonated.

Reminded me of a client who achieved 73% faster deployment cycles while reducing infrastructure costs by 45% through container orchestration platforms.

Your situation at ScaleTech sounded similar.

Would our Container Readiness Assessment be a useful follow-up to our conversation? {cta_url}',
    example_subject_video = 'Video: Following up from TechSummit',
    example_body_video = 'Hi Rachel,

Video follow-up from TechSummit - loved your scaling insights.

Shows client achieving 73% faster deployments, 45% cost reduction through containers.

Similar to ScaleTech''s situation we discussed.

Video includes Container Readiness Assessment details. {cta_url}',
    example_sender = 'James Mitchell',
    example_recipient = 'Rachel Kim'
WHERE name = 'Test 28: Last Attempt with Value';

-- Test 29: Future-State Visioning
UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Paint picture of future state without current solution focus',
    body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- Paint compelling picture of ideal future state for {recipient_company}
- Connect vision to solving {challenge2}
- Mention others achieving similar transformation with {campaign_social_proof2}
- Position {solution2} as path to vision
- Offer {tantalizing_offer2} as first step toward future
- WRITING RULES: Vision-driven, inspirational, future-focused.',
    subject_prompt = 'Vision: {recipient_company}''s future state',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_2',
    is_video_email = FALSE,
    video_subject_prompt = 'Video vision: {recipient_company} transformed',
    video_body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- Video paints compelling future state for {recipient_company}
- Connect vision to solving {challenge2}
- Show others achieving {campaign_social_proof2}
- Position {solution2} as transformation path
- Video includes {tantalizing_offer2} as first step
- WRITING RULES: Vision-driven video, inspirational.',
    example_subject = 'Vision: InnovateCorp''s analytics future',
    example_body = 'Hi Stephen,

Imagine InnovateCorp where every decision is backed by real-time insights, teams move faster, and competitive advantage comes from data excellence.

This vision becomes reality when companies solve analytics infrastructure challenges through unified data platforms - achieving 82% faster insights and 65% better decision accuracy.

Ready to explore the roadmap with our Strategic Analytics Blueprint? {cta_url}',
    example_subject_video = 'Video vision: InnovateCorp analytics transformed',
    example_body_video = 'Hi Stephen,

Video shows InnovateCorp with real-time insights, faster teams, data-driven competitive advantage.

Vision achieved through unified platforms - 82% faster insights, 65% better decisions.

Ready to explore roadmap via Strategic Analytics Blueprint? {cta_url}',
    example_sender = 'Victoria Chen',
    example_recipient = 'Stephen Johnson'
WHERE name = 'Test 29: Permission-Based Follow-up';

-- Test 30: Diagnostic Question Sequence
UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Series of diagnostic questions to assess fit before pitching',
    body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- Ask 2-3 specific diagnostic questions about {challenge2} situation
- Position questions as helping determine if {solution2} approach fits
- Reference success cases achieving {campaign_social_proof2}
- Offer {tantalizing_offer2} as diagnostic conversation
- WRITING RULES: Question-led, diagnostic focus, qualify before pitching.',
    subject_prompt = 'Quick diagnostic: {challenge2} situation',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_2',
    is_video_email = FALSE,
    video_subject_prompt = 'Video diagnostic: {challenge2} assessment',
    video_body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- Video asks diagnostic questions about {challenge2}
- Position as determining {solution2} fit
- Reference {campaign_social_proof2} success cases
- Video includes {tantalizing_offer2} diagnostic
- WRITING RULES: Question-led video, diagnostic approach.',
    example_subject = 'Quick diagnostic: automation readiness',
    example_body = 'Hi Christine,

Quick questions to see if our approach fits AutoFlow:

Are manual processes currently your biggest bottleneck? How much time does your team spend on repetitive tasks? What''s the cost of errors from manual work?

Companies with similar profiles achieve 71% time savings and 89% error reduction through intelligent automation platforms.

Worth a brief Automation Readiness Diagnostic? {cta_url}',
    example_subject_video = 'Video diagnostic: automation readiness assessment',
    example_body_video = 'Hi Christine,

Video diagnostic for AutoFlow: manual bottlenecks? Repetitive task time? Error costs?

Similar profiles achieve 71% time savings, 89% error reduction.

Worth brief Automation Readiness Diagnostic? {cta_url}',
    example_sender = 'Anthony Lee',
    example_recipient = 'Christine Adams'
WHERE name = 'Test 30: Final Value-Based Attempt';

-- Test 31: Competitive Intelligence Share
UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Share competitive intelligence as valuable information',
    body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- Add intel continuity: Circling back with some competitive intelligence on {challenge2}
- Share competitive intelligence about {challenge2} approaches in their industry
- Position insights as market research, not sales pitch
- Reference companies achieving {campaign_social_proof2} through {solution2}
- Offer {tantalizing_offer2} as competitive analysis
- WRITING RULES: Intelligence-sharing with professional follow-up context.',
    subject_prompt = 'Competitive intel: {challenge2} approaches',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_2',
    is_video_email = FALSE,
    video_subject_prompt = 'Video intel: {challenge2} market moves',
    video_body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- Video shares competitive intelligence about {challenge2}
- Position as market research insights
- Reference {campaign_social_proof2} through {solution2}
- Video includes {tantalizing_offer2} competitive analysis
- WRITING RULES: Intelligence-focused video, market insights.',
    example_subject = 'Competitive intel: security automation approaches',
    example_body = 'Hi Marcus,

Circling back with some competitive intelligence on security automation.

Three major players in your space just implemented security automation platforms this quarter.

Market research shows companies achieving 84% faster incident response and 67% reduction in security overhead through automated threat detection.

CyberGuard might want visibility into these competitive moves.

Interested in our Security Automation Competitive Analysis? {cta_url}',
    example_subject_video = 'Video intel: security automation market moves',
    example_body_video = 'Hi Marcus,

Video intel: three competitors implemented security automation this quarter.

Research shows 84% faster response, 67% overhead reduction.

CyberGuard needs visibility into competitive moves.

Video includes Security Automation Competitive Analysis. {cta_url}',
    example_sender = 'Samantha Rivera',
    example_recipient = 'Marcus Johnson'
WHERE name = 'Test 31: Different Angle Approach';

-- Test 32: Problem-Cost Calculator Frame
UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Focus on calculating hidden costs of the problem',
    body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- Introduce hidden cost calculation for {challenge2}
- Share surprising cost findings from similar companies
- Reference ROI others achieve with {campaign_social_proof2} through {solution2}
- Offer {tantalizing_offer2} as cost assessment tool
- WRITING RULES: Problem-cost focus, surprising financial insights, ROI-driven.',
    subject_prompt = 'Hidden costs of {challenge2}',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_2',
    is_video_email = FALSE,
    video_subject_prompt = 'Video: Hidden {challenge2} cost calculation',
    video_body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- Video calculates hidden costs of {challenge2}
- Share surprising cost findings
- Reference ROI from {campaign_social_proof2} through {solution2}
- Video includes {tantalizing_offer2} cost assessment
- WRITING RULES: Cost-focused video, financial insights.',
    example_subject = 'Hidden costs of manual reporting',
    example_body = 'Hi Nathan,

Hidden cost calculation: Manual reporting typically costs companies 300% more than expected when you factor in errors, delays, and opportunity costs.

Similar-sized companies save $2.3M annually while achieving 94% faster reporting and 88% fewer errors through automated business intelligence platforms.

Worth exploring our Reporting Cost Assessment for PrecisionCorp? {cta_url}',
    example_subject_video = 'Video: Hidden manual reporting cost calculation',
    example_body_video = 'Hi Nathan,

Video calculates: manual reporting costs 300% more than expected.

Similar companies save $2.3M annually, achieve 94% faster reporting, 88% fewer errors.

Worth exploring Reporting Cost Assessment for PrecisionCorp? {cta_url}',
    example_sender = 'Laura Wang',
    example_recipient = 'Nathan Miller'
WHERE name = 'Test 32: Strategic Partnership Angle';

-- Test 33: Industry Benchmark Comparison
UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Position as industry benchmarking opportunity',
    body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- Introduce industry benchmarking concept for {challenge2}
- Share where top performers stand with {campaign_social_proof2}
- Position {solution2} as how leaders achieve benchmark status
- Offer {tantalizing_offer2} as benchmarking assessment
- WRITING RULES: Benchmarking focus, competitive positioning, performance comparison.',
    subject_prompt = 'Industry benchmark: {challenge2} performance',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_2',
    is_video_email = FALSE,
    video_subject_prompt = 'Video benchmark: {challenge2} leaders',
    video_body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- Video shows industry benchmarking for {challenge2}
- Share top performer metrics with {campaign_social_proof2}
- Show how {solution2} achieves benchmark status
- Video includes {tantalizing_offer2} benchmarking assessment
- WRITING RULES: Benchmark-focused video, performance comparison.',
    example_subject = 'Industry benchmark: customer support performance',
    example_body = 'Hi Melissa,

Industry benchmarking shows top-performing companies achieve 76% first-call resolution and 92% customer satisfaction scores for customer support excellence.

Leaders accomplish this through AI-powered support automation platforms, dramatically outperforming industry averages.

How does SupportTech compare to industry benchmarks?

Interested in our Customer Support Benchmark Assessment? {cta_url}',
    example_subject_video = 'Video benchmark: customer support leaders',
    example_body_video = 'Hi Melissa,

Video shows top performers: 76% first-call resolution, 92% satisfaction.

Leaders use AI-powered automation, outperform averages dramatically.

How does SupportTech compare?

Video includes Customer Support Benchmark Assessment. {cta_url}',
    example_sender = 'Ryan Chang',
    example_recipient = 'Melissa Garcia'
WHERE name = 'Test 33: Educational Content Offer';

-- Test 34: Risk Mitigation Focus
UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Frame around risk mitigation rather than opportunity gain',
    body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- Identify key risks of not addressing {challenge2}
- Share how others mitigate risks achieving {campaign_social_proof2}
- Position {solution2} as risk mitigation strategy
- Offer {tantalizing_offer2} as risk assessment
- WRITING RULES: Risk-focused, mitigation strategy, protection positioning.',
    subject_prompt = 'Risk mitigation: {challenge2} exposure',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_2',
    is_video_email = FALSE,
    video_subject_prompt = 'Video: {challenge2} risk assessment',
    video_body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- Video identifies risks of not addressing {challenge2}
- Show how others mitigate risks with {campaign_social_proof2}
- Position {solution2} as risk mitigation
- Video includes {tantalizing_offer2} risk assessment
- WRITING RULES: Risk-focused video, protection strategy.',
    example_subject = 'Risk mitigation: data breach exposure',
    example_body = 'Hi Oliver,

Key risk: Companies without proactive data security face average $4.2M breach costs plus regulatory penalties.

Forward-thinking organizations mitigate this risk achieving 95% threat detection accuracy and 78% faster incident response through advanced security platforms.

How is GlobalTech currently protected?

Worth our Cybersecurity Risk Assessment to identify exposures? {cta_url}',
    example_subject_video = 'Video: data breach risk assessment',
    example_body_video = 'Hi Oliver,

Video shows risk: $4.2M average breach costs plus penalties.

Forward-thinking orgs achieve 95% detection accuracy, 78% faster response.

How is GlobalTech protected?

Video includes Cybersecurity Risk Assessment details. {cta_url}',
    example_sender = 'Isabella Torres',
    example_recipient = 'Oliver Williams'
WHERE name = 'Test 34: Industry Connection Approach';

-- Test 35: Success Story Deep Dive
UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Detailed success story with lessons learned framework',
    body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- Tell detailed success story of company solving {challenge2}
- Focus on lessons learned and transformation process
- Share specific metrics: {campaign_social_proof2} through {solution2}
- Offer {tantalizing_offer2} to explore similar transformation
- WRITING RULES: Story-driven, lessons focus, transformation narrative.',
    subject_prompt = 'Success story: {challenge2} transformation',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_2',
    is_video_email = FALSE,
    video_subject_prompt = 'Video story: {challenge2} transformation',
    video_body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- Video tells detailed success story solving {challenge2}
- Focus on lessons and transformation process
- Share metrics: {campaign_social_proof2} through {solution2}
- Video includes {tantalizing_offer2} for similar transformation
- WRITING RULES: Story-driven video, transformation narrative.',
    example_subject = 'Success story: digital transformation journey',
    example_body = 'Hi Grace,

Success story: Manufacturing company transformed digital operations in 18 months, overcoming legacy system challenges through cloud-native platforms.

Key lessons: phased approach, stakeholder buy-in, and measuring ROI at each step. Results: 63% operational efficiency increase and 59% cost reduction.

Similar transformation possible for ManufacturePro?

Interested in our Digital Transformation Roadmap session? {cta_url}',
    example_subject_video = 'Video story: digital transformation journey',
    example_body_video = 'Hi Grace,

Video story: manufacturing company''s 18-month digital transformation.

Key lessons: phased approach, stakeholder buy-in. Results: 63% efficiency, 59% cost reduction.

Similar transformation for ManufacturePro?

Video includes Digital Transformation Roadmap details. {cta_url}',
    example_sender = 'Daniel Kim',
    example_recipient = 'Grace Thompson'
WHERE name = 'Test 35: Thought Leadership Share';

-- Test 36: Quick Poll/Survey Frame
UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Engagement through quick poll or survey request',
    body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- Request participation in quick industry poll about {challenge2}
- Share preliminary results showing {campaign_social_proof2} trends
- Mention poll includes companies using {solution2} approaches
- Offer poll results plus {tantalizing_offer2} as thank you
- WRITING RULES: Poll engagement, industry research, reciprocal value.',
    subject_prompt = 'Quick poll: {challenge2} priorities',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_2',
    is_video_email = FALSE,
    video_subject_prompt = 'Video poll: {challenge2} industry trends',
    video_body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- Video requests participation in {challenge2} poll
- Share preliminary results with {campaign_social_proof2} trends
- Mention {solution2} approaches in poll
- Video includes poll results plus {tantalizing_offer2}
- WRITING RULES: Poll-focused video, research engagement.',
    example_subject = 'Quick poll: automation priorities',
    example_body = 'Hi Tyler,

Quick industry poll: What''s your #1 automation priority for 2024?

Preliminary results show 67% focus on workflow optimization with 43% improvement in productivity metrics through intelligent automation platforms.

Would TechAdvance''s perspective help round out our research?

Happy to share full results plus our Automation Strategy Guide. {cta_url}',
    example_subject_video = 'Video poll: automation industry trends',
    example_body_video = 'Hi Tyler,

Video poll: your #1 automation priority for 2024?

Preliminary: 67% focus workflow optimization, 43% productivity improvement.

Would TechAdvance''s perspective help our research?

Video includes full results plus Automation Strategy Guide. {cta_url}',
    example_sender = 'Maya Patel',
    example_recipient = 'Tyler Brooks'
WHERE name = 'Test 36: Referral Request Approach';

-- Test 37: Technology Trend Analysis
UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Focus on technology trends affecting their industry',
    body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- Analyze emerging technology trend affecting {challenge2}
- Connect trend to market implications for their industry
- Reference early adopters achieving {campaign_social_proof2} through {solution2}
- Offer {tantalizing_offer2} as trend readiness assessment
- WRITING RULES: Trend analysis, market implications, early adopter positioning.',
    subject_prompt = 'Tech trend analysis: {challenge2} impact',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_2',
    is_video_email = FALSE,
    video_subject_prompt = 'Video analysis: {challenge2} tech trends',
    video_body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- Video analyzes tech trend affecting {challenge2}
- Connect to market implications
- Reference early adopters with {campaign_social_proof2} through {solution2}
- Video includes {tantalizing_offer2} trend assessment
- WRITING RULES: Trend-focused video, market analysis.',
    example_subject = 'Tech trend analysis: AI impact on analytics',
    example_body = 'Hi Sophia,

Technology trend analysis: AI-powered analytics is reshaping business intelligence, with 78% faster insights and 85% more accurate predictions becoming the new standard.

Early adopters in your industry achieve significant competitive advantages through machine learning platforms before competitors catch up.

How is DataVision positioned for this trend?

Interested in our AI Readiness Assessment? {cta_url}',
    example_subject_video = 'Video analysis: AI analytics tech trends',
    example_body_video = 'Hi Sophia,

Video analyzes: AI reshaping BI with 78% faster insights, 85% better predictions.

Early adopters gain competitive advantages before competitors catch up.

How is DataVision positioned?

Video includes AI Readiness Assessment details. {cta_url}',
    example_sender = 'Cameron Lee',
    example_recipient = 'Sophia Martinez'
WHERE name = 'Test 37: Executive Summary Approach';

-- Test 38: ROI Calculator Introduction
UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Lead with ROI calculation tool rather than sales pitch',
    body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- Introduce ROI calculator for {challenge2} solutions
- Share typical ROI ranges companies achieve with {campaign_social_proof2}
- Position {solution2} as one approach covered in calculator
- Offer {tantalizing_offer2} as personalized ROI analysis
- WRITING RULES: ROI tool focus, financial calculator, value quantification.',
    subject_prompt = 'ROI calculator: {challenge2} solutions',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_2',
    is_video_email = FALSE,
    video_subject_prompt = 'Video: {challenge2} ROI calculator demo',
    video_body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- Video demonstrates ROI calculator for {challenge2}
- Share typical ROI ranges with {campaign_social_proof2}
- Show {solution2} as calculator approach
- Video includes {tantalizing_offer2} personalized analysis
- WRITING RULES: ROI-focused video, calculator demonstration.',
    example_subject = 'ROI calculator: cloud migration solutions',
    example_body = 'Hi Brandon,

ROI calculator for cloud migration: Most companies see 200-400% ROI within 24 months, with cost savings of 35% and performance improvements of 67% through strategic cloud platforms.

Calculator covers various migration approaches and timeline scenarios.

Want a personalized ROI analysis for CloudCorp''s specific situation?

Try our Cloud Migration ROI Calculator? {cta_url}',
    example_subject_video = 'Video: cloud migration ROI calculator demo',
    example_body_video = 'Hi Brandon,

Video demos cloud migration ROI calculator: 200-400% ROI, 35% savings, 67% performance gains.

Covers various approaches and timelines.

Want personalized analysis for CloudCorp?

Video includes Cloud Migration ROI Calculator access. {cta_url}',
    example_sender = 'Natalie Foster',
    example_recipient = 'Brandon Davis'
WHERE name = 'Test 38: Final Soft Touch';

-- Test 39: Implementation Timeline Focus
UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Focus on implementation timing and phases rather than features',
    body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- Discuss implementation timeline for {challenge2} solutions
- Share how companies typically phase rollouts to achieve {campaign_social_proof2}
- Position {solution2} as proven implementation approach
- Offer {tantalizing_offer2} as timeline planning session
- WRITING RULES: Implementation focus, timeline planning, phased approach.',
    subject_prompt = 'Implementation timeline: {challenge2} solutions',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_2',
    is_video_email = FALSE,
    video_subject_prompt = 'Video: {challenge2} implementation timeline',
    video_body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- Video discusses implementation timeline for {challenge2}
- Show how companies phase rollouts for {campaign_social_proof2}
- Position {solution2} as proven approach
- Video includes {tantalizing_offer2} timeline planning
- WRITING RULES: Implementation-focused video, timeline planning.',
    example_subject = 'Implementation timeline: CRM integration solutions',
    example_body = 'Hi Samantha,

Implementation timeline: Most successful CRM integrations happen in 3 phases over 4-6 months, achieving 89% user adoption and 73% productivity improvement through systematic rollout approaches.

Phase 1: Core setup. Phase 2: User training. Phase 3: Advanced features.

How is IntegrateCorp thinking about implementation timing?

Worth a CRM Implementation Planning Session? {cta_url}',
    example_subject_video = 'Video: CRM integration implementation timeline',
    example_body_video = 'Hi Samantha,

Video shows successful CRM integrations: 3 phases, 4-6 months, 89% adoption, 73% productivity gain.

Systematic rollout: setup, training, advanced features.

How is IntegrateCorp thinking about timing?

Video includes CRM Implementation Planning Session. {cta_url}',
    example_sender = 'Jordan Chen',
    example_recipient = 'Samantha Wilson'
WHERE name = 'Test 39: Permission to Remove';

-- Test 40: Strategic Question Close
UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'End with strategic question that positions recipient as expert',
    body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- Share brief insight about {challenge2} market evolution
- Reference companies achieving {campaign_social_proof2} through {solution2}
- End with strategic question positioning them as industry expert
- Offer {tantalizing_offer2} as continuation of strategic discussion
- WRITING RULES: Strategic positioning, expert recognition, thought-provoking questions.',
    subject_prompt = 'Strategic question: {challenge2} evolution',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_2',
    is_video_email = FALSE,
    video_subject_prompt = 'Video question: {challenge2} strategy',
    video_body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- Video shares insight about {challenge2} market evolution
- Reference {campaign_social_proof2} through {solution2}
- End with strategic question positioning as expert
- Video includes {tantalizing_offer2} strategic discussion
- WRITING RULES: Strategic video, expert positioning.',
    example_subject = 'Strategic question: supply chain evolution',
    example_body = 'Hi Alexander,

Supply chain management is evolving from reactive to predictive, with leading companies achieving 56% better demand forecasting and 41% inventory reduction through AI-powered supply chain platforms.

As an industry leader, what do you see as the biggest strategic shift SupplyChainPro should prepare for in this evolution?

Worth exploring this strategic question in our Supply Chain Strategy Session? {cta_url}',
    example_subject_video = 'Video question: supply chain strategy',
    example_body_video = 'Hi Alexander,

Video explores supply chain evolution: reactive to predictive, 56% better forecasting, 41% inventory reduction.

As industry leader, what strategic shift should SupplyChainPro prepare for?

Video includes Supply Chain Strategy Session details. {cta_url}',
    example_sender = 'Harper Williams',
    example_recipient = 'Alexander Johnson'
WHERE name = 'Test 40: Final Follow-up Close'; 