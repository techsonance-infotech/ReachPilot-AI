-- Migration: Update email test prompts to be more diverse
-- Created: 2025-01-24 10:30:00

-- Update Test 1: Ultra-Short Direct
UPDATE public.email_test_prompts 
SET 
    name = 'Test 1: Ultra-Short Direct',
    description = 'Extremely brief, under 30 words, direct question approach',
    body_prompt = '- Keep it under 25 words total.
    - Just ask: "Does {recipient_company} struggle with {challenge1}?"
    - One line about your solution: "We {solution1}"
    - One success metric: "{campaign_social_proof1}"
    - Direct offer: "{tantalizing_offer1}"
    - Simple CTA: "Interested?"
    - WRITING RULES: Minimal, punchy, almost telegram-style.',
    subject_prompt = 'Quick {challenge_area} question?',
    video_subject_prompt = 'Quick {challenge_area} demo?',
    video_body_prompt = '- Keep it under 25 words total.
    - Just ask: "Does {recipient_company} struggle with {challenge1}?"
    - One line: "Made demo showing {solution1}"
    - One success metric: "{campaign_social_proof1}"
    - Offer: "Demo includes {tantalizing_offer1}"
    - Simple CTA: "Look?"
    - WRITING RULES: Minimal, punchy, almost telegram-style.',
    example_subject = 'Quick testing question?',
    example_body = 'Does TechCorp struggle with slow testing?

We accelerate testing velocity.
Client: 20% faster releases.
Free assessment worth $1,500.

Interested?',
    example_subject_video = 'Quick testing demo?',
    example_body_video = 'Does TechCorp struggle with slow testing?

Made demo showing acceleration.
Client: 20% faster releases.
Demo includes $1,500 assessment.

Look?',
    example_sender = 'Sarah Kim',
    example_recipient = 'Mike Chen'
WHERE name = 'Test 1: Challenge-Solution Direct' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_1';

-- Update Test 2: Story-Led Approach
UPDATE public.email_test_prompts 
SET 
    name = 'Test 2: Story-Led Approach',
    description = 'Narrative approach with customer success story leading',
    body_prompt = '- Start with a mini success story: "Last month, {campaign_social_proof1}"
    - Connect to their situation: "If {recipient_company} faces similar {challenge1}..."
    - Explain the approach: "We used {solution1}"
    - Position the offer as next step: "I''d love to explore {tantalizing_offer1} with you"
    - Conversational CTA with story continuation
    - WRITING RULES: Narrative flow, story-driven, builds curiosity through success narrative.',
    subject_prompt = '{recipient_first_name}, success story from {industry}',
    video_subject_prompt = '{recipient_first_name}, success story demo',
    video_body_prompt = '- Start with success story: "Last month, {campaign_social_proof1}"
    - Connect: "If {recipient_company} faces similar {challenge1}..."
    - Mention demo: "Created demo showing how we used {solution1}"
    - Position offer: "Demo includes {tantalizing_offer1}"
    - Story-driven CTA
    - WRITING RULES: Narrative flow, story-driven, builds curiosity.',
    example_subject = 'David, success story from fintech',
    example_body = 'Last month, FinanceCorps saw 25% faster data processing after struggling with legacy integration.

If DataTech faces similar data silos and slow processing, this might interest you.

We used real-time data virtualization to create unified views.

I''d love to explore a similar Business Value Assessment with you - it typically uncovers $2M+ in efficiency gains.

Mind if I share more details about their transformation?',
    example_subject_video = 'David, success story demo',
    example_body_video = 'Last month, FinanceCorps saw 25% faster data processing after struggling with legacy integration.

If DataTech faces similar data silos, this might interest you.

Created demo showing how we used real-time data virtualization.

Demo includes Business Value Assessment (typically $2M+ efficiency gains).

Worth seeing their transformation?',
    example_sender = 'Jennifer Park',
    example_recipient = 'David Wilson'
WHERE name = 'Test 2: Authority-Based Proof' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_1';

-- Update Test 3: Question-Heavy Consultant
UPDATE public.email_test_prompts 
SET 
    name = 'Test 3: Question-Heavy Consultant',
    description = 'Consultative approach with multiple strategic questions',
    body_prompt = '- Lead with strategic question about their business impact
    - Ask 2-3 follow-up diagnostic questions about {challenge1}
    - Position yourself as thinking partner: "These are the questions I help leaders answer"
    - Mention your approach: {solution1}
    - Reference success: {campaign_social_proof1}  
    - Offer consultation: {tantalizing_offer1}
    - CTA as continued conversation
    - WRITING RULES: Question-driven, consultative tone, positions you as strategic advisor.',
    subject_prompt = '{recipient_first_name}, strategic questions about {challenge_area}',
    video_subject_prompt = '{recipient_first_name}, strategic assessment demo',
    video_body_prompt = '- Lead with strategic question about business impact
    - Ask 2-3 diagnostic questions about {challenge1}
    - Position as thinking partner: "Created assessment demo addressing these questions"
    - Mention approach: {solution1}
    - Reference success: {campaign_social_proof1}
    - Demo includes: {tantalizing_offer1}
    - CTA as strategic discussion
    - WRITING RULES: Question-driven, consultative, strategic advisor positioning.',
    example_subject = 'Lisa, strategic questions about data architecture',
    example_body = 'Hi Lisa,

How much is fragmented data costing CloudTech in terms of decision speed and market responsiveness?

Are you finding that teams are spending more time gathering data than analyzing it? What about the hidden costs of duplicate systems and inconsistent reporting?

These are the strategic questions I help CTOs answer. 

Our data virtualization approach helped DataCorp achieve 40% faster insights while reducing infrastructure costs.

I''d love to offer a Strategic Data Assessment - it usually reveals 6-7 quick wins worth $500K+ annually.

Would exploring these questions together be valuable for CloudTech''s growth trajectory?',
    example_subject_video = 'Lisa, strategic assessment demo',
    example_body_video = 'Hi Lisa,

How much is fragmented data costing CloudTech in decision speed and market responsiveness?

Are teams spending more time gathering data than analyzing it? Hidden costs of duplicate systems?

Created assessment demo addressing these strategic questions.

Data virtualization helped DataCorp achieve 40% faster insights.

Demo includes Strategic Data Assessment (usually $500K+ annual value).

Worth exploring these questions together?',
    example_sender = 'Robert Kim',
    example_recipient = 'Lisa Martinez'
WHERE name = 'Test 3: Career-Journey Solution' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_1';

-- Update Test 4: Peer Comparison Social Proof
UPDATE public.email_test_prompts 
SET 
    name = 'Test 4: Peer Comparison Social Proof',
    description = 'Heavy social proof with peer/competitor comparison',
    body_prompt = '- Open with industry trend or peer movement
    - Name 2-3 similar companies and their approach to {challenge1}
    - Position your solution as the common thread: {solution1}
    - Stack multiple social proofs: {campaign_social_proof1} plus mention 2-3 other brief wins
    - Exclusive positioning: {tantalizing_offer1}
    - Competitive CTA about joining the leaders
    - WRITING RULES: Authority through peer movement, FOMO-driven, social proof heavy.',
    subject_prompt = '{recipient_first_name}, how {industry} leaders handle {challenge_area}',
    video_subject_prompt = '{recipient_first_name}, {industry} leaders demo',
    video_body_prompt = '- Open with industry trend or movement
    - Name 2-3 companies and their approach to {challenge1}
    - Position solution as common thread: {solution1}
    - Stack social proofs: {campaign_social_proof1} plus other wins
    - Demo showing: {tantalizing_offer1}
    - Competitive CTA about joining leaders
    - WRITING RULES: Authority through peer movement, FOMO-driven.',
    example_subject = 'Alex, how fintech leaders handle data integration',
    example_body = 'Hi Alex,

Three major fintech leaders (DataVault, FinanceFlow, and TradeTech) recently transformed their data architectures to gain competitive advantage.

All three faced the same challenge PaymentPro likely knows well - disconnected systems slowing decision-making and limiting real-time insights.

The common thread? They implemented unified data virtualization platforms rather than costly migrations.

DataVault: 35% faster regulatory reporting. FinanceFlow: $2.3M annual savings. TradeTech: 50% reduction in data prep time.

I''d love to share an exclusive Executive Briefing on how these leaders approached their transformation - it includes a $5,000 architecture assessment.

Ready to join the leaders who are pulling ahead in the data economy?',
    example_subject_video = 'Alex, fintech leaders demo',
    example_body_video = 'Hi Alex,

Three fintech leaders (DataVault, FinanceFlow, TradeTech) recently transformed their data architectures.

All faced disconnected systems slowing decisions - like PaymentPro likely experiences.

Created demo showing their unified data virtualization approach.

Results: 35% faster reporting, $2.3M savings, 50% less prep time.

Demo includes Executive Briefing plus $5,000 architecture assessment.

Ready to see how leaders are pulling ahead?',
    example_sender = 'Monica Chen',
    example_recipient = 'Alex Rodriguez'
WHERE name = 'Test 4: Role Transition Solution' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_1';

-- Update Test 5: Problem-Agitation Emotional
UPDATE public.email_test_prompts 
SET 
    name = 'Test 5: Problem-Agitation Emotional',
    description = 'Emotional problem agitation before solution relief',
    body_prompt = '- Start with emotional cost/frustration of {challenge1}
    - Agitate with "What if this continues?" scenario
    - Paint picture of ongoing pain and missed opportunities
    - Shift to relief: "It doesn''t have to be this way"
    - Present solution as relief: {solution1}
    - Show transformation: {campaign_social_proof1}
    - Offer as escape route: {tantalizing_offer1}
    - CTA with emotional payoff promise
    - WRITING RULES: Emotional journey from pain to relief, visceral language.',
    subject_prompt = '{recipient_first_name}, the hidden cost of {challenge_area}',
    video_subject_prompt = '{recipient_first_name}, escape route demo for {challenge_area}',
    video_body_prompt = '- Start with emotional cost/frustration of {challenge1}
    - Agitate with continuing pain scenario
    - Paint picture of missed opportunities
    - Shift: "Created demo showing it doesn''t have to be this way"
    - Present solution relief: {solution1}
    - Show transformation: {campaign_social_proof1}
    - Demo includes escape route: {tantalizing_offer1}
    - CTA with emotional payoff
    - WRITING RULES: Emotional journey, visceral language.',
    example_subject = 'Tom, the hidden cost of data chaos',
    example_body = 'Hi Tom,

Imagine your best developer spending 3 hours tomorrow hunting for the right data instead of building features that delight customers.

Now imagine that happening every day, across your entire team. The frustration. The missed deadlines. The competitive advantages that slip away while you''re still trying to connect the dots.

What if this continues for another year? Two years?

It doesn''t have to be this way.

Enterprise data virtualization creates a single, real-time view of everything. MedTech transformed their 6-hour reporting process into 15 minutes, freeing their team to focus on innovation.

I''d love to offer you an Emergency Data Audit - it typically identifies $300K+ in wasted time and reveals the fastest path to freedom.

Ready to stop the bleeding and start winning?',
    example_subject_video = 'Tom, escape route demo for data chaos',
    example_body_video = 'Hi Tom,

Imagine your best developer spending 3 hours hunting data instead of building features.

Daily frustration. Missed deadlines. Slipping competitive advantages.

What if this continues another year?

Created demo showing it doesn''t have to be this way.

Data virtualization: MedTech transformed 6-hour reports into 15 minutes.

Demo includes Emergency Data Audit ($300K+ waste identification).

Ready to stop bleeding and start winning?',
    example_sender = 'Amanda Park',
    example_recipient = 'Tom Johnson'
WHERE name = 'Test 5: Goal Achievement Focus' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_1';

-- Update Test 6: Reverse Psychology Challenge
UPDATE public.email_test_prompts 
SET 
    name = 'Test 6: Reverse Psychology Challenge',
    description = 'Challenges them to think differently, reverse psychology',
    body_prompt = '- Challenge their current approach to {challenge1}
    - Question industry assumptions or conventional wisdom
    - Present contrarian view or unconventional solution: {solution1}
    - Back up with surprising result: {campaign_social_proof1}
    - Dare them to consider alternative: {tantalizing_offer1}
    - CTA as intellectual challenge or dare
    - WRITING RULES: Provocative, challenges status quo, positions recipient as forward-thinker.',
    subject_prompt = '{recipient_first_name}, why most {industry} companies get {challenge_area} wrong',
    video_subject_prompt = '{recipient_first_name}, contrarian {challenge_area} demo',
    video_body_prompt = '- Challenge current approach to {challenge1}
    - Question conventional wisdom
    - Present contrarian view: "Demo shows unconventional {solution1}"
    - Surprising result: {campaign_social_proof1}
    - Dare them: "Demo includes {tantalizing_offer1}"
    - CTA as intellectual challenge
    - WRITING RULES: Provocative, challenges status quo.',
    example_subject = 'Karen, why most retailers get data integration wrong',
    example_body = 'Hi Karen,

Most retail companies are making a $2M mistake with their data integration strategy.

They''re building more connections when they should be building fewer. More ETL pipelines when they need zero. More data warehouses when they need one virtual layer.

Here''s the contrarian truth: The best-performing retailers aren''t moving data at all - they''re virtualizing it.

ShopGiant went from 6 months to 6 days for new data integration using this approach. Zero migration. Zero downtime. 300% faster insights.

I dare you to challenge your current approach with a Contrarian Data Strategy Session - it usually exposes 3-5 expensive assumptions that everyone takes for granted.

Brave enough to question everything RetailMax knows about data?',
    example_subject_video = 'Karen, contrarian data demo',
    example_body_video = 'Hi Karen,

Most retail companies make a $2M data integration mistake.

Building more connections when they need fewer. More pipelines when they need zero.

Demo shows contrarian truth: virtualize data, don''t move it.

ShopGiant: 6 months to 6 days integration. Zero migration. 300% faster insights.

Demo includes Contrarian Strategy Session (exposes expensive assumptions).

Brave enough to question everything?',
    example_sender = 'Steve Wilson',
    example_recipient = 'Karen Thompson'
WHERE name = 'Test 6: Ultra-Brief Problem-Solution' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_1';

-- Update Test 7: Data-Driven Executive Brief
UPDATE public.email_test_prompts 
SET 
    name = 'Test 7: Data-Driven Executive Brief',
    description = 'Executive-level with heavy data, statistics, and industry insights',
    body_prompt = '- Open with industry statistic or research finding
    - Connect to business impact for {recipient_company}
    - Present data-driven analysis of {challenge1}
    - Position solution as data-backed response: {solution1}
    - Multiple quantified results: {campaign_social_proof1} plus 2-3 other metrics
    - Executive-level offer: {tantalizing_offer1}
    - Strategic CTA about competitive positioning
    - WRITING RULES: Data-heavy, executive language, strategic focus, quantified everything.',
    subject_prompt = 'Executive Brief: {challenge_area} impact on {industry}',
    video_subject_prompt = 'Executive Analysis: {challenge_area} demo',
    video_body_prompt = '- Open with industry research/statistic
    - Business impact analysis for {recipient_company}
    - Data-driven view of {challenge1}
    - Solution as data-backed response: {solution1}
    - Multiple metrics: {campaign_social_proof1} plus others
    - Demo includes executive briefing: {tantalizing_offer1}
    - Strategic CTA about competitive advantage
    - WRITING RULES: Data-heavy, executive language, quantified.',
    example_subject = 'Executive Brief: data architecture impact on manufacturing',
    example_body = 'Hi Patricia,

McKinsey research shows 73% of manufacturing executives cite data silos as their #1 barrier to digital transformation, costing the average enterprise $47M annually in operational inefficiencies.

For ManufacturingCorp, this likely translates to 12-18% slower decision cycles, 23% higher compliance costs, and missed opportunities in predictive maintenance and supply chain optimization.

Our analysis of 847 manufacturing data implementations reveals that virtualization (vs. traditional ETL) delivers 3.2x faster insights, 67% lower TCO, and 94% faster regulatory compliance.

IndustrialGiant: $12M annual savings, 45% faster production insights, 78% reduction in data prep time. SteelWorks: 89% faster compliance reporting, $8.3M cost avoidance.

I''d like to offer ManufacturingCorp an Executive Data Strategy Assessment - it typically identifies $5-15M in efficiency opportunities and provides a 90-day competitive advantage roadmap.

Ready to position ManufacturingCorp among the data-driven leaders in your sector?',
    example_subject_video = 'Executive Analysis: data architecture demo',
    example_body_video = 'Hi Patricia,

McKinsey: 73% of manufacturing executives cite data silos as #1 digital barrier ($47M annual cost).

ManufacturingCorp likely faces: 12-18% slower decisions, 23% higher compliance costs.

Created analysis demo: virtualization delivers 3.2x faster insights, 67% lower TCO.

Results: IndustrialGiant $12M savings, SteelWorks 89% faster compliance.

Demo includes Executive Strategy Assessment ($5-15M opportunity identification).

Ready to join data-driven sector leaders?',
    example_sender = 'Patricia Lee',
    example_recipient = 'Marcus Rodriguez'
WHERE name = 'Test 7: Dual Challenge Solution' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_1';

-- Update Test 8: Casual Conversation Starter
UPDATE public.email_test_prompts 
SET 
    name = 'Test 8: Casual Conversation Starter',
    description = 'Very casual, almost personal, conversation-like approach',
    body_prompt = '- Start super casual: "Hey {recipient_first_name}," 
    - Conversational opener about {challenge1} like talking to a friend
    - Share insight or observation casually
    - Mention solution almost as an aside: {solution1}
    - Drop social proof naturally: {campaign_social_proof1}
    - Casual offer: {tantalizing_offer1}
    - Very informal CTA, almost reluctant pitch
    - WRITING RULES: Conversational, casual, like emailing a colleague, no corporate speak.',
    subject_prompt = 'Quick thought on {challenge_area}',
    video_subject_prompt = 'Quick demo thought',
    video_body_prompt = '- Super casual opener: "Hey {recipient_first_name},"
    - Conversational about {challenge1}
    - Casual insight sharing
    - Mention solution as aside: "Made demo showing {solution1}"
    - Natural social proof: {campaign_social_proof1}
    - Casual offer: "Demo has {tantalizing_offer1}"
    - Informal CTA
    - WRITING RULES: Like emailing a colleague, no corporate speak.',
    example_subject = 'Quick thought on data stuff',
    example_body = 'Hey Marcus,

Was just thinking about the whole data integration headache that seems to plague every tech company these days.

You know what''s weird? Most teams spend like 70% of their time just getting data to play nice together instead of actually using it for anything cool.

We''ve been helping companies skip that whole mess with virtualization - basically just leaves the data where it is but makes it all look like one system.

TechStartup saw their developers go from spending 3 days setting up data for new features to about 30 minutes. Pretty nuts.

Anyway, I put together this Business Impact Calculator thing that shows what that time savings might look like in dollars. Usually pretty eye-opening.

Mind if I shoot it over? No sales pitch, just curious what the numbers would look like for DevCorp.

Cheers,
Jamie',
    example_subject_video = 'Quick demo thought',
    example_body_video = 'Hey Marcus,

Was thinking about data integration headaches at tech companies.

Most teams spend 70% of time getting data to play nice vs. using it.

Made demo showing virtualization - leaves data in place, makes it look unified.

TechStartup: developers went from 3 days to 30 minutes for new features.

Demo has Business Impact Calculator (time savings in dollars).

Mind taking a look? Curious about DevCorp''s numbers.

Jamie',
    example_sender = 'Jamie Park',
    example_recipient = 'Marcus Chen'
WHERE name = 'Test 8: Similar Background Success' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_1';

-- Update Test 9: Urgent Market Timing
UPDATE public.email_test_prompts 
SET 
    name = 'Test 9: Urgent Market Timing',
    description = 'Creates urgency around market timing and competitive advantage',
    body_prompt = '- Open with urgent market condition or timing
    - Position {challenge1} as competitive threat RIGHT NOW
    - Create urgency: "Companies that don''t solve this in next 6 months will..."
    - Present solution as urgent response: {solution1}
    - Social proof as proof others are moving: {campaign_social_proof1}
    - Limited/urgent offer: {tantalizing_offer1}
    - Time-sensitive CTA
    - WRITING RULES: Urgent tone, competitive pressure, time-sensitive language throughout.',
    subject_prompt = 'URGENT: {challenge_area} becoming competitive threat'
WHERE name = 'Test 9: Benefit Direct' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_1';

-- Update Test 10: Insider Secret Reveal
UPDATE public.email_test_prompts 
SET 
    name = 'Test 10: Insider Secret Reveal',
    description = 'Promises insider knowledge or industry secret',
    body_prompt = '- Tease insider knowledge: "Something most {industry} leaders don''t know..."
    - Build curiosity around hidden insight about {challenge1}
    - Reveal the "secret": {solution1}
    - Prove with exclusive result: {campaign_social_proof1}
    - Exclusive insider offer: {tantalizing_offer1}
    - CTA around joining "inner circle" or getting insider access
    - WRITING RULES: Mysterious, exclusive, insider language, builds curiosity.',
    subject_prompt = 'Industry secret: {challenge_area} solution'
WHERE name = 'Test 10: Role-Based Approach' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_1';

-- Update Test 11: ROI Calculator Direct
UPDATE public.email_test_prompts 
SET 
    name = 'Test 11: ROI Calculator Direct',
    description = 'Purely ROI and numbers focused, business case driven',
    body_prompt = '- Open with ROI question or calculation
    - Break down cost of {challenge1} in dollars and time
    - Present solution ROI: {solution1}
    - Multiple ROI examples: {campaign_social_proof1} plus 2-3 other financial outcomes
    - Offer ROI analysis: {tantalizing_offer1}
    - CTA focused on financial return
    - WRITING RULES: Numbers-heavy, financial focus, ROI-driven language, CFO-friendly.',
    subject_prompt = 'ROI Analysis: {challenge_area} costs'
WHERE name = 'Test 11: Industry Insight Direct' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_1';

-- Update Test 12: Personal Pain Point
UPDATE public.email_test_prompts 
SET 
    name = 'Test 12: Personal Pain Point',
    description = 'Addresses personal frustrations and career impact',
    body_prompt = '- Address personal frustration with {challenge1}
    - Connect to their daily experience and career impact
    - Make it about THEIR success, not company success
    - Present solution as career accelerator: {solution1}
    - Show personal win from social proof: {campaign_social_proof1}
    - Offer as career catalyst: {tantalizing_offer1}
    - CTA about personal/career benefit
    - WRITING RULES: Personal focus, career impact, individual benefits, empathetic tone.',
    subject_prompt = '{recipient_first_name}, your {challenge_area} frustrations'
WHERE name = 'Test 12: Task Focus' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_1';

-- Update Test 13: Contrarian One-Liner
UPDATE public.email_test_prompts 
SET 
    name = 'Test 13: Contrarian One-Liner',
    description = 'Single contrarian statement that challenges conventional thinking',
    body_prompt = '- One bold contrarian statement about {challenge1}
    - Pause for impact (short paragraph)
    - Brief explanation why conventional wisdom is wrong
    - Your different approach: {solution1}
    - Proof point: {campaign_social_proof1}
    - Challenge them to test your theory: {tantalizing_offer1}
    - Bold CTA that dares them to try
    - WRITING RULES: Bold opener, confident tone, challenges status quo, dares them to act.',
    subject_prompt = 'Contrarian take on {challenge_area}'
WHERE name = 'Test 13: Career Path Focus' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_1';

-- Update Test 14: Future Vision Paint
UPDATE public.email_test_prompts 
SET 
    name = 'Test 14: Future Vision Paint',
    description = 'Paints compelling vision of future state after solving problem',
    body_prompt = '- Paint vivid picture of their ideal future state
    - Contrast with current {challenge1} situation
    - Show the transformation journey using {solution1}
    - Use future-focused social proof: {campaign_social_proof1}
    - Offer pathway to that future: {tantalizing_offer1}
    - Visionary CTA about building that future
    - WRITING RULES: Inspirational, future-focused, transformational language, visionary tone.',
    subject_prompt = 'Vision: {recipient_company}''s data-driven future'
WHERE name = 'Test 14: Quick Transform' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_1';

-- Update Test 15: Diagnostic Question Series
UPDATE public.email_test_prompts 
SET 
    name = 'Test 15: Diagnostic Question Series',
    description = 'Series of diagnostic questions that reveal the problem severity',
    body_prompt = '- Ask 3-4 specific diagnostic questions about {challenge1}
    - Each question reveals deeper problem layers
    - "If you answered yes to 2+ questions..." insight
    - Present solution as diagnostic response: {solution1}
    - Show diagnostic success: {campaign_social_proof1}
    - Offer diagnostic assessment: {tantalizing_offer1}
    - CTA as health check or diagnostic
    - WRITING RULES: Question-driven, diagnostic approach, problem revelation through questions.',
    subject_prompt = 'Quick diagnostic: {challenge_area} health check'
WHERE name = 'Test 15: Quick Resource' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_1';

-- Update Test 16: Competitor Intelligence
UPDATE public.email_test_prompts 
SET 
    name = 'Test 16: Competitor Intelligence',
    description = 'Focuses on what competitors are doing and competitive gap',
    body_prompt = '- Share intelligence about what competitors are doing with {challenge1}
    - Create competitive urgency and FOMO
    - Position solution as competitive response: {solution1}
    - Show competitive advantage from social proof: {campaign_social_proof1}
    - Offer competitive intelligence: {tantalizing_offer1}
    - CTA about competitive positioning
    - WRITING RULES: Competitive focus, intelligence-sharing, urgency about market position.',
    subject_prompt = '{recipient_first_name}, competitor intelligence on {challenge_area}'
WHERE name = 'Test 16: Edge Focus' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_1';

-- Update Test 17: Risk Mitigation Focus
UPDATE public.email_test_prompts 
SET 
    name = 'Test 17: Risk Mitigation Focus',
    description = 'Focuses on risks of not solving the problem and risk mitigation',
    body_prompt = '- Lead with risks/consequences of not addressing {challenge1}
    - Quantify potential losses and missed opportunities
    - Present solution as risk mitigation: {solution1}
    - Show risk avoidance success: {campaign_social_proof1}
    - Offer risk assessment: {tantalizing_offer1}
    - CTA around risk management and protection
    - WRITING RULES: Risk-focused language, consequence-driven, protective tone, urgency.',
    subject_prompt = 'Risk Alert: {challenge_area} exposure at {recipient_company}'
WHERE name = 'Test 17: Background Question' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_1';

-- Update Test 18: Innovation Catalyst
UPDATE public.email_test_prompts 
SET 
    name = 'Test 18: Innovation Catalyst',
    description = 'Positions solution as catalyst for innovation and growth',
    body_prompt = '- Connect {challenge1} to innovation limitations
    - Paint picture of innovation potential when problem is solved
    - Present solution as innovation enabler: {solution1}
    - Show innovation breakthrough from social proof: {campaign_social_proof1}
    - Offer innovation catalyst: {tantalizing_offer1}
    - CTA about unleashing innovation potential
    - WRITING RULES: Innovation-focused, growth-oriented, potential-focused, inspirational.',
    subject_prompt = 'Innovation catalyst: unleashing {recipient_company}''s potential'
WHERE name = 'Test 18: Similar Win Focus' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_1';

-- Update Test 19: Peer Pressure Social
UPDATE public.email_test_prompts 
SET 
    name = 'Test 19: Peer Pressure Social',
    description = 'Heavy use of peer pressure and social proof throughout',
    body_prompt = '- Open with "Everyone in {industry} is talking about..."
    - Layer multiple peer examples and social movements
    - Make them feel behind or out of the loop with {challenge1}
    - Present solution as what leaders are doing: {solution1}
    - Stack social proof throughout: {campaign_social_proof1} plus others
    - Offer to join the leaders: {tantalizing_offer1}
    - CTA about joining the movement or leaders
    - WRITING RULES: Social proof heavy, peer pressure, FOMO-driven, movement language.',
    subject_prompt = 'Everyone''s talking about {challenge_area} - except {recipient_company}?'
WHERE name = 'Test 19: Pain to Fix Direct' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_1';

-- Update Test 20: Scientific Method Approach
UPDATE public.email_test_prompts 
SET 
    name = 'Test 20: Scientific Method Approach',
    description = 'Treats it like a hypothesis to test, scientific and methodical',
    body_prompt = '- Present hypothesis about solving {challenge1}
    - Propose testing methodology using {solution1}
    - Reference controlled experiment results: {campaign_social_proof1}
    - Offer to run experiment: {tantalizing_offer1}
    - Scientific/methodical CTA about testing the hypothesis
    - WRITING RULES: Scientific language, hypothesis-driven, test-oriented, methodical approach.',
    subject_prompt = 'Hypothesis: {challenge_area} solution for {recipient_company}'
WHERE name = 'Test 20: Peer Insight' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_1'; 