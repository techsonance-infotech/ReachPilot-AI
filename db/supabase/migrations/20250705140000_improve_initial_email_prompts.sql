-- Migration: Improve initial email prompts (Test 1-20) for better LLM output
-- Created: 2025-01-24 14:00:00
-- Focus: Remove problematic double quotes and rigid formatting that causes odd email generation
-- Updated: Add optimal length specifications based on 2024 research
-- Updated: Fix logical flow and transitions between sentences

-- Update Test 1: Ultra-Short Direct (FLOW: Good - minimal and direct)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write an extremely brief email under 30 words total. Ask directly if {recipient_company} struggles with {challenge1}. Mention your solution briefly: We help companies with {solution1}. Include one success metric: {campaign_social_proof1}. End with a direct offer: {tantalizing_offer1}. Use minimal, punchy, telegram-style writing.',
    subject_prompt = 'Keep under 40 characters. Write: Quick {challenge1} question?',
    video_subject_prompt = 'Keep under 40 characters. Write: Quick video: {challenge1} question?',
    video_body_prompt = 'Write an extremely brief email under 30 words total. Ask if {recipient_company} struggles with {challenge1}. Mention you made a video showing {solution1}. Include success metric: {campaign_social_proof1}. Note the video includes {tantalizing_offer1}. Use minimal, punchy style.'
WHERE name = 'Test 1: Ultra-Short Direct' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_1';

-- Update Test 2: Story-Led Approach (FLOW FIX: Better connection between opener and business content)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 75-100 words total. Start with a mini success story: Last month, {campaign_social_proof1}. Connect story to their potential challenge: Given your work with technology and data, you might find this relevant if {recipient_company} faces {challenge1} challenges. Explain your approach: We help companies with {solution1}. Position the offer as next step: I would love to explore {tantalizing_offer1} with you. Use narrative flow and story-driven language that builds curiosity.',
    subject_prompt = 'Keep under 40 characters. Write: {recipient_first_name}, success story from {industry}',
    video_subject_prompt = 'Keep under 40 characters. Write: {recipient_first_name}, video success story from {industry}',
    video_body_prompt = 'Write 75-100 words total. Start with success story: Last month, {campaign_social_proof1}. Connect to their work: Given your technology focus, this might be relevant if {recipient_company} faces {challenge1} challenges. Mention you created a video showing how we help companies with {solution1}. Note that the video includes {tantalizing_offer1}. Use narrative flow and story-driven approach.'
WHERE name = 'Test 2: Story-Led Approach' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_1';

-- Update Test 3: Question-Heavy Consultant (FLOW FIX: Better question progression)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 60-90 words total. Lead with a strategic question about their business impact. Ask 2-3 follow-up diagnostic questions about {challenge1} that naturally build on each other. Position yourself as thinking partner: These are the questions I help leaders answer about {challenge1}. Mention your approach: Our {solution1} addresses these exact issues. Reference success: {campaign_social_proof1}. Offer consultation: {tantalizing_offer1}. Use consultative tone that positions you as strategic advisor.',
    subject_prompt = 'Keep under 40 characters. Write: {recipient_first_name}, strategic questions about {challenge1}',
    video_subject_prompt = 'Keep under 40 characters. Write: {recipient_first_name}, video: strategic questions about {challenge1}',
    video_body_prompt = 'Write 60-90 words total. Lead with strategic question about business impact. Ask 2-3 diagnostic questions about {challenge1} that build on each other. Position as thinking partner: Created a video assessment addressing these {challenge1} questions. Mention approach: Our {solution1} tackles these issues. Reference success: {campaign_social_proof1}. Note the video includes: {tantalizing_offer1}. Use consultative, strategic advisor tone.'
WHERE name = 'Test 3: Question-Heavy Consultant' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_1';

-- Update Test 4: Peer Comparison Social Proof (FLOW FIX: Better peer connection)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 80-120 words total. Open with industry trend or peer movement related to {challenge1}. Name 2-3 similar companies and their approach to solving {challenge1}. Position your solution as the common thread: Our {solution1} is what these leaders chose. Stack multiple social proofs: {campaign_social_proof1} plus mention 2-3 other brief wins. Create exclusive positioning: {tantalizing_offer1}. Use authority through peer movement and social proof to create FOMO.',
    subject_prompt = 'Keep under 40 characters. Write: {recipient_first_name}, how {industry} leaders handle {challenge1}',
    video_subject_prompt = 'Keep under 40 characters. Write: {recipient_first_name}, video: how {industry} leaders handle {challenge1}',
    video_body_prompt = 'Write 80-120 words total. Open with industry trend about {challenge1}. Name 2-3 companies and their approach to {challenge1}. Position solution as common choice: Our {solution1} is what these leaders chose. Stack social proofs: {campaign_social_proof1} plus other wins. Note the video shows: {tantalizing_offer1}. Use authority through peer movement to create FOMO.'
WHERE name = 'Test 4: Peer Comparison Social Proof' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_1';

-- Update Test 5: Problem-Agitation Emotional (FLOW FIX: Smoother transition to relief)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 70-110 words total. Start with emotional cost and frustration of {challenge1}. Agitate with what happens if this continues scenario. Paint picture of ongoing pain and missed opportunities. Shift to relief with transition: But it does not have to be this way. Present solution as relief: Companies are solving this with {solution1}. Show transformation: {campaign_social_proof1}. Offer as escape route: {tantalizing_offer1}. Use emotional journey from pain to relief with visceral language.',
    subject_prompt = 'Keep under 40 characters. Write: {recipient_first_name}, the hidden cost of {challenge1}',
    video_subject_prompt = 'Keep under 40 characters. Write: {recipient_first_name}, video: escape route for {challenge1}',
    video_body_prompt = 'Write 70-110 words total. Start with emotional cost and frustration of {challenge1}. Agitate with continuing pain scenario. Paint picture of missed opportunities. Shift with transition: Created a video showing it does not have to be this way. Present solution relief: Companies solve this with {solution1}. Show transformation: {campaign_social_proof1}. Note the video includes escape route: {tantalizing_offer1}. Use emotional journey language.'
WHERE name = 'Test 5: Problem-Agitation Emotional' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_1';

-- Update Test 6: Reverse Psychology Challenge (FLOW FIX: Better contrarian logic)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 60-90 words total. Challenge their current approach to {challenge1} with a contrarian statement. Question industry assumptions or conventional wisdom about {challenge1}. Present contrarian view: Instead of the usual approach, smart companies use {solution1}. Back up with surprising result: {campaign_social_proof1}. Dare them to consider alternative: {tantalizing_offer1}. Use provocative tone that challenges status quo and positions recipient as forward-thinker.',
    subject_prompt = 'Keep under 40 characters. Write: {recipient_first_name}, why most {industry} companies get {challenge1} wrong',
    video_subject_prompt = 'Keep under 40 characters. Write: {recipient_first_name}, video: contrarian {challenge1} approach',
    video_body_prompt = 'Write 60-90 words total. Challenge current approach to {challenge1} with contrarian view. Question conventional wisdom about {challenge1}. Present different approach: Created a video showing how smart companies use {solution1} instead. Share surprising result: {campaign_social_proof1}. Dare them: The video includes {tantalizing_offer1}. Use provocative tone that challenges status quo.'
WHERE name = 'Test 6: Reverse Psychology Challenge' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_1';

-- Update Test 7: Data-Driven Executive Brief (FLOW FIX: Better data connection)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 90-125 words total. Open with industry statistic or research finding about {challenge1}. Connect to business impact for {recipient_company}: This data suggests significant impact on companies like yours. Present data-driven analysis of the {challenge1} problem. Position solution as data-backed response: Research shows companies solve this with {solution1}. Include multiple quantified results: {campaign_social_proof1} plus 2-3 other metrics. Make executive-level offer: {tantalizing_offer1}. Use data-heavy, executive language with strategic focus.',
    subject_prompt = 'Keep under 40 characters. Write: Executive Brief: {challenge1} impact on {industry}',
    video_subject_prompt = 'Keep under 40 characters. Write: Video Executive Brief: {challenge1} impact on {industry}',
    video_body_prompt = 'Write 90-125 words total. Open with industry research about {challenge1}. Connect to business impact for {recipient_company}: This data shows significant impact on companies like yours. Share data-driven analysis of {challenge1}. Position solution as data-backed: Research shows companies solve this with {solution1}. Include multiple metrics: {campaign_social_proof1} plus others. Note the video includes executive briefing: {tantalizing_offer1}. Use data-heavy, executive language.'
WHERE name = 'Test 7: Data-Driven Executive Brief' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_1';

-- Update Test 8: Casual Conversation Starter (FLOW: Good - keep casual flow)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 40-70 words total. Start super casual with Hey {recipient_first_name}. Write conversational opener about {challenge1} like talking to a friend. Share insight or observation casually. Mention solution almost as an aside: We help companies with {solution1}. Drop social proof naturally: {campaign_social_proof1}. Make casual offer: {tantalizing_offer1}. Use very informal tone like emailing a colleague with no corporate speak.',
    subject_prompt = 'Keep under 30 characters. Write: Quick thought on {challenge1}',
    video_subject_prompt = 'Keep under 30 characters. Write: Quick video thought on {challenge1}',
    video_body_prompt = 'Write 40-70 words total. Start super casual with Hey {recipient_first_name}. Write conversational opener about {challenge1}. Share casual insight. Mention solution as aside: Made a quick video about helping companies with {solution1}. Include natural social proof: {campaign_social_proof1}. Note casual offer: The video has {tantalizing_offer1}. Use informal tone like emailing a colleague.'
WHERE name = 'Test 8: Casual Conversation Starter' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_1';

-- Update Test 9: Urgent Market Timing (FLOW FIX: Better urgency buildup)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 70-100 words total. Open with urgent market condition affecting {challenge1}. Position this as competitive threat: Companies not addressing {challenge1} will fall behind competitors in 6 months. Present solution as urgent response: Leaders are moving fast with {solution1}. Use social proof as evidence others are acting: {campaign_social_proof1}. Make limited and urgent offer: {tantalizing_offer1}. Use urgent tone with competitive pressure and time-sensitive language.',
    subject_prompt = 'Keep under 40 characters. Write: URGENT: {challenge1} becoming competitive threat',
    video_subject_prompt = 'Keep under 40 characters. Write: URGENT video: {challenge1} market timing',
    video_body_prompt = 'Write 70-100 words total. Open with urgent market condition affecting {challenge1}. Position as competitive threat: Companies not addressing {challenge1} will fall behind in 6 months. Present urgent response: Leaders are moving fast with {solution1}. Show proof others are acting: {campaign_social_proof1}. Present urgent offer: Created a video showing {tantalizing_offer1}. Use urgent, competitive tone.'
WHERE name = 'Test 9: Urgent Market Timing' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_1';

-- Update Test 10: Insider Secret Reveal (FLOW FIX: Better mystery buildup)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 60-90 words total. Tease insider knowledge: There is something most {industry} leaders do not know about solving {challenge1}. Build curiosity around this hidden insight. Reveal the secret: The solution is not what you think - it is {solution1}. Prove with exclusive result: {campaign_social_proof1}. Make exclusive insider offer: {tantalizing_offer1}. Use mysterious, exclusive language that builds curiosity and promises insider access.',
    subject_prompt = 'Keep under 40 characters. Write: Industry secret: {challenge1} solution',
    video_subject_prompt = 'Keep under 40 characters. Write: Video reveals industry secret: {challenge1} solution',
    video_body_prompt = 'Write 60-90 words total. Tease insider knowledge: There is something most {industry} leaders do not know about solving {challenge1}. Build curiosity around hidden insight. Reveal secret: Created a video showing the real solution is {solution1}. Prove with exclusive result: {campaign_social_proof1}. Note the video includes exclusive offer: {tantalizing_offer1}. Use mysterious, exclusive language.'
WHERE name = 'Test 10: Insider Secret Reveal' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_1';

-- Update Test 11: ROI Calculator Direct (FLOW FIX: Better financial progression)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 80-120 words total. Open with ROI question: What does {challenge1} cost your company annually? Break down hidden costs in dollars and time. Present solution ROI: Companies typically see positive ROI with {solution1} within months. Include multiple ROI examples: {campaign_social_proof1} plus 2-3 other financial outcomes. Offer ROI analysis: {tantalizing_offer1}. Use numbers-heavy, financial focus with ROI-driven language that appeals to CFOs.',
    subject_prompt = 'Keep under 40 characters. Write: ROI Analysis: {challenge1} costs',
    video_subject_prompt = 'Keep under 40 characters. Write: Video ROI Analysis: {challenge1} costs',
    video_body_prompt = 'Write 80-120 words total. Open with ROI question: What does {challenge1} cost your company annually? Break down hidden costs in dollars and time. Present solution ROI: Companies see positive ROI with {solution1} within months. Show multiple ROI examples: {campaign_social_proof1} plus other financial outcomes. Note the video includes ROI analysis: {tantalizing_offer1}. Use numbers-heavy, CFO-friendly approach.'
WHERE name = 'Test 11: ROI Calculator Direct' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_1';

-- Update Test 12: Personal Pain Point (FLOW FIX: Better personal connection)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 60-90 words total. Address personal frustration: {challenge1} is not just a company problem - it impacts your daily work and career success. Connect to their experience and career impact. Make it about THEIR success: Solving this could be a career catalyst. Present solution as career accelerator: Leaders advance faster with {solution1}. Show personal win from social proof: {campaign_social_proof1}. Offer as career catalyst: {tantalizing_offer1}. Focus on personal and career benefits with empathetic tone.',
    subject_prompt = 'Keep under 40 characters. Write: {recipient_first_name}, your {challenge1} frustrations',
    video_subject_prompt = 'Keep under 40 characters. Write: {recipient_first_name}, video about your {challenge1} frustrations',
    video_body_prompt = 'Write 60-90 words total. Address personal frustration: {challenge1} impacts your daily work and career success. Connect to their experience. Focus on THEIR success: Solving this could be a career catalyst. Present solution as accelerator: Leaders advance faster with {solution1}. Show personal win: {campaign_social_proof1}. Note the video includes career catalyst: {tantalizing_offer1}. Use personal focus with empathetic tone.'
WHERE name = 'Test 12: Personal Pain Point' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_1';

-- Update Test 13: Contrarian One-Liner (FLOW FIX: Better contrarian logic)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 50-75 words total. Start with one bold contrarian statement about {challenge1}. Pause for impact with short paragraph. Give brief explanation why conventional wisdom about {challenge1} is wrong. Present your different approach: Smart companies skip the usual methods and go straight to {solution1}. Provide proof point: {campaign_social_proof1}. Challenge them to test your theory: {tantalizing_offer1}. Use bold, confident tone that dares them to act.',
    subject_prompt = 'Keep under 40 characters. Write: Contrarian take on {challenge1}',
    video_subject_prompt = 'Keep under 40 characters. Write: Video: contrarian take on {challenge1}',
    video_body_prompt = 'Write 50-75 words total. Start with one bold contrarian statement about {challenge1}. Pause for impact. Explain why conventional wisdom about {challenge1} is wrong. Present different approach: Created a video showing how smart companies skip usual methods and use {solution1}. Provide proof point: {campaign_social_proof1}. Challenge them to test theory: The video includes {tantalizing_offer1}. Use bold, confident tone.'
WHERE name = 'Test 13: Contrarian One-Liner' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_1';

-- Update Test 14: Future Vision Paint (FLOW FIX: Better vision transition)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 70-110 words total. Paint vivid picture of their ideal future state without {challenge1}. Contrast sharply with current situation: Right now {challenge1} holds you back, but imagine... Show the transformation journey: The bridge between current state and vision is {solution1}. Use future-focused social proof: {campaign_social_proof1}. Offer pathway to that future: {tantalizing_offer1}. Use inspirational, future-focused language with transformational and visionary tone.',
    subject_prompt = 'Keep under 40 characters. Write: Vision: {recipient_company} data-driven future',
    video_subject_prompt = 'Keep under 40 characters. Write: Video vision: {recipient_company} transformation',
    video_body_prompt = 'Write 70-110 words total. Paint vivid picture of ideal future without {challenge1}. Contrast with current situation: Right now {challenge1} holds you back, but imagine... Show transformation bridge: {solution1} connects current state to vision. Use future-focused social proof: {campaign_social_proof1}. Note the video offers pathway: {tantalizing_offer1}. Use inspirational, visionary tone.'
WHERE name = 'Test 14: Future Vision Paint' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_1';

-- Update Test 15: Diagnostic Question Series (FLOW FIX: Better diagnostic progression)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 80-120 words total. Ask 3-4 specific diagnostic questions about {challenge1} that build on each other. Make each question reveal deeper problem layers. Add diagnostic insight: If you answered yes to 2 or more questions, {challenge1} is significantly impacting your business. Present solution as diagnostic response: These issues are exactly what {solution1} addresses. Show diagnostic success: {campaign_social_proof1}. Offer diagnostic assessment: {tantalizing_offer1}. Use question-driven approach that reveals problems systematically.',
    subject_prompt = 'Keep under 40 characters. Write: Quick diagnostic: {challenge1} health check',
    video_subject_prompt = 'Keep under 40 characters. Write: Video diagnostic: {challenge1} health check',
    video_body_prompt = 'Write 80-120 words total. Ask 3-4 specific diagnostic questions about {challenge1} that build on each other. Make each question reveal deeper layers. Add insight: If yes to 2 or more, {challenge1} significantly impacts your business. Present solution: These issues are what {solution1} addresses. Show success: {campaign_social_proof1}. Note the video includes assessment: {tantalizing_offer1}. Use systematic question-driven approach.'
WHERE name = 'Test 15: Diagnostic Question Series' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_1';

-- Update Test 16: Competitor Intelligence (FLOW FIX: Better intelligence flow)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 70-100 words total. Share intelligence: Your competitors are making moves on {challenge1} - here is what we are seeing. Create competitive urgency and FOMO about falling behind. Position solution as competitive response: Leaders are staying ahead with {solution1}. Show competitive advantage from social proof: {campaign_social_proof1}. Offer competitive intelligence: {tantalizing_offer1}. Use competitive focus with intelligence-sharing tone and urgency about market position.',
    subject_prompt = 'Keep under 40 characters. Write: {recipient_first_name}, competitor intelligence on {challenge1}',
    video_subject_prompt = 'Keep under 40 characters. Write: {recipient_first_name}, video: competitor intelligence on {challenge1}',
    video_body_prompt = 'Write 70-100 words total. Share intelligence: Your competitors are making moves on {challenge1} - here is what we are seeing. Create competitive urgency about falling behind. Position solution: Leaders are staying ahead with {solution1}. Show competitive advantage: {campaign_social_proof1}. Note the video includes intelligence: {tantalizing_offer1}. Use competitive focus with urgency.'
WHERE name = 'Test 16: Competitor Intelligence' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_1';

-- Update Test 17: Risk Mitigation Focus (FLOW FIX: Better risk progression)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 80-120 words total. Lead with risks: Ignoring {challenge1} exposes your company to significant risks. Quantify potential losses and missed opportunities with specific scenarios. Present solution as risk mitigation: Smart companies protect themselves with {solution1}. Show risk avoidance success: {campaign_social_proof1}. Offer risk assessment: {tantalizing_offer1}. Use risk-focused language with consequence-driven, protective tone and urgency.',
    subject_prompt = 'Keep under 40 characters. Write: Risk Alert: {challenge1} exposure at {recipient_company}',
    video_subject_prompt = 'Keep under 40 characters. Write: Video Risk Alert: {challenge1} exposure at {recipient_company}',
    video_body_prompt = 'Write 80-120 words total. Lead with risks: Ignoring {challenge1} exposes your company to significant risks. Quantify potential losses with specific scenarios. Present solution as protection: Smart companies protect themselves with {solution1}. Show risk avoidance success: {campaign_social_proof1}. Note the video includes risk assessment: {tantalizing_offer1}. Use protective tone with urgency.'
WHERE name = 'Test 17: Risk Mitigation Focus' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_1';

-- Update Test 18: Innovation Catalyst (FLOW FIX: Better innovation connection)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 70-100 words total. Connect challenge to innovation: {challenge1} is not just an operational issue - it is blocking your innovation potential. Paint picture of innovation unleashed when problem is solved. Present solution as innovation enabler: Companies unlock innovation with {solution1}. Show innovation breakthrough from social proof: {campaign_social_proof1}. Offer innovation catalyst: {tantalizing_offer1}. Use innovation-focused, growth-oriented language that emphasizes potential and inspiration.',
    subject_prompt = 'Keep under 40 characters. Write: Innovation catalyst: unleashing {recipient_company} potential',
    video_subject_prompt = 'Keep under 40 characters. Write: Video: innovation catalyst for {recipient_company}',
    video_body_prompt = 'Write 70-100 words total. Connect challenge to innovation: {challenge1} blocks your innovation potential. Paint picture of innovation unleashed when solved. Present solution as enabler: Companies unlock innovation with {solution1}. Show innovation breakthrough: {campaign_social_proof1}. Note the video includes catalyst: {tantalizing_offer1}. Use innovation-focused, inspirational language.'
WHERE name = 'Test 18: Innovation Catalyst' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_1';

-- Update Test 19: Peer Pressure Social (FLOW FIX: Better peer pressure buildup)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 80-120 words total. Open with peer movement: Everyone in {industry} is talking about {challenge1} - except {recipient_company}. Layer multiple peer examples and social movements. Make them feel behind: While others move ahead, this gap puts you at competitive disadvantage. Present solution as what leaders choose: The smart money is on {solution1}. Stack social proof throughout: {campaign_social_proof1} plus others. Offer to join the leaders: {tantalizing_offer1}. Use heavy social proof with peer pressure and FOMO.',
    subject_prompt = 'Keep under 40 characters. Write: Everyone talking about {challenge1} - except {recipient_company}?',
    video_subject_prompt = 'Keep under 40 characters. Write: Video: industry movement in {challenge1}',
    video_body_prompt = 'Write 80-120 words total. Open with peer movement: Everyone in {industry} is moving on {challenge1} - except {recipient_company}. Layer multiple peer examples. Make them feel behind: This gap puts you at competitive disadvantage. Present solution as leader choice: The smart money is on {solution1}. Stack social proof: {campaign_social_proof1} plus others. Note the video helps join leaders: {tantalizing_offer1}. Use peer pressure and FOMO.'
WHERE name = 'Test 19: Peer Pressure Social' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_1';

-- Update Test 20: Scientific Method Approach (FLOW FIX: Better scientific progression)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 70-100 words total. Present hypothesis: We believe {challenge1} can be solved through a systematic approach. Propose testing methodology: The best way to validate this is testing {solution1} in your environment. Reference controlled experiment results: {campaign_social_proof1}. Offer to run experiment: {tantalizing_offer1}. Use scientific and methodical language that treats this like a hypothesis to test with data-driven approach.',
    subject_prompt = 'Keep under 40 characters. Write: Hypothesis: {challenge1} solution for {recipient_company}',
    video_subject_prompt = 'Keep under 40 characters. Write: Video experiment: {challenge1} methodology for {recipient_company}',
    video_body_prompt = 'Write 70-100 words total. Present hypothesis: We believe {challenge1} can be solved systematically. Propose testing methodology: The best validation is testing {solution1} in your environment. Reference controlled experiment results: {campaign_social_proof1}. Offer experiment: Created a video showing {tantalizing_offer1}. Use scientific, methodical language with data-driven approach.'
WHERE name = 'Test 20: Scientific Method Approach' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_1'; 