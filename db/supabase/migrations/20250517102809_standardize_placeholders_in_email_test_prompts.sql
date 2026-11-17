UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 35 words total.
    - First line: ''{recipient_first_name}, what would it cost your business if {challenge1} remains unsolved for another 6 months?''
    - [BLANK LINE]
    - Second line: ''Our {campaign_offer} has saved companies like yours $[X]M annually. Worth a conversation?''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: recipient_first_name, challenge1, campaign_offer, sender_name',
  subject_prompt = 'The cost of waiting'
WHERE name = 'Test 71: Risk Visualization Pattern';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: "Hey {recipient_first_name}! Your path from {recipient_previous_title} to {recipient_title} is super impressive."
    - [BLANK LINE]
    - Second line: Highlight how this journey creates a specific {challenge1} - be empathetic and specific.
    - [BLANK LINE]
    - Third line: "I''m {sender_name} from {sender_company}. {solution1}"
    - [BLANK LINE]
    - Fourth line: "{campaign_social_proof1}" - include specific metrics that would matter to them.
    - [BLANK LINE]
    - End with: "{tantalizing_offer1}" - frame as helping with their specific situation.
    - WRITING RULES: Use short words. Keep sentences under 10 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recipient_first_name, recipient_previous_title, recipient_title, challenge1, sender_name, sender_company, solution1, campaign_social_proof1, tantalizing_offer1',
  subject_prompt = '{recipient_first_name}, solution for your {challenge1} challenges'
WHERE name = 'Test 3: Career-Journey Solution';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 25 words total.
    - First line: ''{recipient_first_name}, guess what happened when we solved {challenge1} for another {recipient_title}?''
    - [BLANK LINE]
    - Second line: ''Hint: It involved a [X]% increase in {campaign_benefits}. Want to know more?''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: recipient_first_name, challenge1, recipient_title, campaign_benefits, sender_name',
  subject_prompt = 'Guess what happened?'
WHERE name = 'Test 73: Mystery Result Pattern';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 35 words total.
    - First line: ''{recipient_first_name}, based on public data, you''re lagging industry benchmarks for {challenge1} by approximately [X]%.''
    - [BLANK LINE]
    - Second line: ''Our {campaign_offer} closes this gap in 90 days. Interested in how?''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: recipient_first_name, challenge1, campaign_offer, sender_name',
  subject_prompt = 'Industry benchmark gap'
WHERE name = 'Test 76: Benchmark Gap Pattern';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 60 words total.
    - First line: "Hey {recipient_first_name}, following up on my note about {challenge1} given your journey from {recipient_previous_title}."
    - [BLANK LINE]
    - Second line: "Many {recipient_title}s with your background also struggle with {challenge2} as they scale their operations."
    - [BLANK LINE]
    - Third line: "Recently, we helped someone with almost identical experience achieve {campaign_social_proof2} - even better than the previous example I shared."
    - [BLANK LINE]
    - Fourth line: "{tantalizing_offer2} - tailored specifically for your {recipient_previous_title} experience."
    - [BLANK LINE]
    - End with: "Worth a quick chat this week?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recipient_first_name, recipient_previous_title, recipient_title, challenge1, challenge2, campaign_social_proof2, tantalizing_offer2',
  subject_prompt = 'Follow-up: Also solving {challenge2} for former {recipient_previous_title} pros'
WHERE name = 'Test 3: Follow-up Career-Journey Solution';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: "Hey {recipient_first_name}! Quick note about {challenge1} in your world."
    - [BLANK LINE]
    - Second line: Ask if they''re facing this {challenge1} - be conversational and specific.
    - [BLANK LINE]
    - Third line: "I''m {sender_name} from {sender_company}. We help {recipient_title}s at companies like {recipient_company} solve this."
    - [BLANK LINE]
    - Fourth line: "{campaign_social_proof1}" - include specific numbers that pop.
    - [BLANK LINE]
    - End with: "{tantalizing_offer1}" - make it easy to say yes.
    - WRITING RULES: Use short words. Keep sentences under 10 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recipient_first_name, challenge1, sender_name, sender_company, recipient_title, recipient_company, campaign_social_proof1, tantalizing_offer1',
  subject_prompt = '{recipient_first_name}, quick fix for your {challenge1}?'
WHERE name = 'Test 1: Challenge-Solution Direct';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: "Hey {recipient_first_name}! Moving from {recipient_previous_role} to {recipient_title} brings new challenges, right?"
    - [BLANK LINE]
    - Second line: Highlight a specific {challenge1} that comes with this transition - be conversational and relatable.
    - [BLANK LINE]
    - Third line: "I''m {sender_name} from {sender_company}. {solution1}"
    - [BLANK LINE]
    - Fourth line: "{campaign_social_proof1}" - Include a success story that mirrors their situation.
    - [BLANK LINE]
    - End with: "{tantalizing_offer1}" - Make it feel like a helpful resource, not a sales pitch.
    - WRITING RULES: Use short words. Keep sentences under 10 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recipient_first_name, recipient_previous_role, recipient_title, challenge1, sender_name, sender_company, solution1, campaign_social_proof1, tantalizing_offer1',
  subject_prompt = '{recipient_first_name}, help with your new {recipient_title} role'
WHERE name = 'Test 4: Role Transition Solution';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: "Hey {recipient_first_name}! Many {recipient_title}s at companies like {recipient_company} share a common goal right now."
    - [BLANK LINE]
    - Second line: "They''re all trying to {challenge1} before end of quarter."
    - [BLANK LINE]
    - Third line: "I''m {sender_name} from {sender_company}. {solution1}"
    - [BLANK LINE]
    - Fourth line: "{campaign_social_proof1}" - use numbers and timelines that create urgency.
    - [BLANK LINE]
    - End with: "{tantalizing_offer1}" - make it immediate and valuable.
    - WRITING RULES: Use short words. Keep sentences under 10 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recipient_first_name, recipient_title, recipient_company, challenge1, sender_name, sender_company, solution1, campaign_social_proof1, tantalizing_offer1',
  subject_prompt = '{recipient_first_name}, hitting your {challenge1} goals?'
WHERE name = 'Test 5: Goal Achievement Focus';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: Brief note to {recipient_first_name} with industry context.
    - [BLANK LINE]
    - Second line: "With your past in {recipient_employment_history} how does {recipient_company} handle {challenge1} now?"
    - [BLANK LINE]
    - Third line: Quick note why you ask - tie to a trend you see.
    - [BLANK LINE]
    - Fourth line: "I''m {sender_name} at {sender_company}. We help teams fix this."
    - [BLANK LINE]
    - End with: "Open to a quick chat about this?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: recipient_first_name, recipient_employment_history, recipient_company, challenge1, campaign_offer, sender_name, sender_company, sender_title, cta_link',
  subject_prompt = 'Your Approach To {challenge1} At {recipient_company}'
WHERE name = 'Test 17: Background Question';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 25 words total.
    - First line: ''Quick check, {recipient_first_name}: Do you still care about solving {challenge1}?''
    - [BLANK LINE]
    - Second line: ''If not, I won''t bother you again. If yes, I have something specific for you.''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: recipient_first_name, challenge1, sender_name',
  subject_prompt = 'Still interested in {challenge1}?'
WHERE name = 'Test 65: Subject Matter Interest Pattern';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: "Hey {recipient_first_name}! Following up about {campaign_benefits} for {recipient_company}."
    - [BLANK LINE]
    - Second line: "Quick update: We also now offer {campaign_benefits2} that helps with {challenge2}."
    - [BLANK LINE]
    - Third line: "This has driven {campaign_social_proof2} for similar companies."
    - [BLANK LINE]
    - Fourth line: "We''re doing free assessments this week only. Quick chat to see if it fits?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Skip the formal stuff. Write like you''re texting a colleague.
    - USE VARIABLES: recipient_first_name, recipient_company, campaign_benefits, campaign_benefits2, challenge2, campaign_social_proof2',
  subject_prompt = 'Follow-up: Also {campaign_benefits2} for {recipient_company}?'
WHERE name = 'Test 9: Follow-up Benefit Direct';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: "Hi {recipient_first_name}! Following up on {challenge1} data I sent."
    - [BLANK LINE]
    - Second line: "New study just came out on {challenge2} too. It shows [surprising stat]."
    - [BLANK LINE]
    - Third line: "We help firms fix both issues at once. Just helped [company] do this."
    - [BLANK LINE]
    - Fourth line: "Free 30-min {campaign_offer2} this week only? Might help your team."
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: recipient_first_name, challenge1, challenge2, campaign_offer2',
  subject_prompt = 'New {challenge2} Data You Should See'
WHERE name = 'Test 11: Follow-up Industry Insight Direct';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 60 words total.
    - First line: "Hey {recipient_first_name}, following up on my note about transitioning from {recipient_previous_role} to {recipient_title}."
    - [BLANK LINE]
    - Second line: "I forgot to mention another common challenge in this transition: {challenge2} - are you facing this too?"
    - [BLANK LINE]
    - Third line: "We recently worked with a new {recipient_title} who achieved {campaign_social_proof2} after implementing our solution."
    - [BLANK LINE]
    - Fourth line: "{tantalizing_offer2} - we created this specifically for the {recipient_previous_role}-to-{recipient_title} transition."
    - [BLANK LINE]
    - End with: "Would this resource be helpful right now?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recipient_first_name, recipient_previous_role, recipient_title, challenge2, campaign_social_proof2, tantalizing_offer2',
  subject_prompt = 'Quick follow-up: Solving {challenge2} in your new role'
WHERE name = 'Test 4: Follow-up Role Transition Solution';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: "Hi {recipient_first_name}! Following up about {campaign_benefits} for {recipient_company}."
    - [BLANK LINE]
    - Second line: "We can also give you {campaign_benefits2} that fixes {challenge2}."
    - [BLANK LINE]
    - Third line: "Just did this for [company]. They got [specific result] in [X] days."
    - [BLANK LINE]
    - Fourth line: "Quick chat about both fixes at once? Save you lots of time."
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: recipient_first_name, recipient_company, campaign_benefits, campaign_benefits2, challenge2',
  subject_prompt = 'Also Get {campaign_benefits2} For {recipient_company}'
WHERE name = 'Test 14: Follow-up Quick Transform';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 60 words total.
    - First line: "Hey {recipient_first_name}, just wanted to follow up on my message about {challenge1}."
    - [BLANK LINE]
    - Second line: "After reviewing {recipient_company}''s approach to {recipient_headline}, I see you might also be dealing with {challenge2}."
    - [BLANK LINE]
    - Third line: "Since my last note, we''ve published new research showing {campaign_social_proof2} that would be valuable for your team."
    - [BLANK LINE]
    - Fourth line: "{tantalizing_offer2} - no strings attached."
    - [BLANK LINE]
    - End with: "Would you be interested in this exclusive insight?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recipient_first_name, recipient_headline, challenge1, challenge2, recipient_company, campaign_social_proof2, tantalizing_offer2',
  subject_prompt = 'Follow-up: New research on {challenge2} for {recipient_first_name}'
WHERE name = 'Test 2: Follow-up Authority-Based Proof';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: "Hi {recipient_first_name}! Following up about {challenge1} edge for {recipient_company}."
    - [BLANK LINE]
    - Second line: "Top firms in your space are now also fixing {challenge2} for even more edge."
    - [BLANK LINE]
    - Third line: "One just got [specific result] in 30 days with our help."
    - [BLANK LINE]
    - Fourth line: "Free check if you have this gap too? Takes just 15 minutes."
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: recipient_first_name, challenge1, challenge2, recipient_company',
  subject_prompt = 'New Edge: {challenge2} For {recipient_company}'
WHERE name = 'Test 16: Follow-up Edge Focus';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: "Hi {recipient_first_name}! Quick follow-up on {challenge1} at {recipient_company}."
    - [BLANK LINE]
    - Second line: "Just talked to three other {recipient_title}s from {recipient_employment_history} about {challenge2}."
    - [BLANK LINE]
    - Third line: "They shared some great fixes that worked fast for their teams."
    - [BLANK LINE]
    - Fourth line: "Want me to share what they did? These tips are too good to miss."
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: recipient_first_name, challenge1, challenge2, recipient_company, recipient_title, recipient_employment_history',
  subject_prompt = 'What Other {recipient_employment_history} Pros Do About {challenge2}'
WHERE name = 'Test 17: Follow-up Background Question';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: ''I''ve been thinking more about {challenge1}, {recipient_first_name}, and realized something important.''
    - [BLANK LINE]
    - Second line: ONE extremely compelling insight about how your {campaign_offer} delivers {campaign_benefits} - make it impossible to ignore.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Does this perspective resonate with your current priorities?''
    - USE VARIABLES: recipient_first_name, challenge1, campaign_offer, campaign_benefits, sender_name, sender_company, sender_title, cta_link',
  subject_prompt = 'New insight: {challenge1}'
WHERE name = 'Test 41: Breakthrough Insight Pattern';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: ''Actually, {recipient_first_name}, I''ve been wrong in my previous emails about {challenge1}.''
    - [BLANK LINE]
    - Second line: State ONE contrarian or surprising perspective about the traditional approach to {challenge1} versus your {campaign_offer} approach - be bold and thought-provoking.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Am I completely off base here?''
    - USE VARIABLES: recipient_first_name, challenge1, campaign_offer, sender_name, sender_company, sender_title, cta_link',
  subject_prompt = 'I was wrong about {challenge1}'
WHERE name = 'Test 42: Contrarian Pattern';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: ''{recipient_first_name}, may I share a fresh perspective on {challenge1}?''
    - [BLANK LINE]
    - Second line: ''Based on {campaign_social_proof}, I believe our {campaign_offer} could help you achieve [specific result] with [surprising ease/speed/roi].''
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''With your permission, I''d like to share just ONE specific idea. Okay?''
    - USE VARIABLES: recipient_first_name, challenge1, campaign_social_proof, campaign_offer, sender_name, sender_company, sender_title, cta_link',
  subject_prompt = 'A different approach to {challenge1}'
WHERE name = 'Test 43: Fresh Perspective Pattern';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: ''Let''s be brutally honest for a moment, {recipient_first_name} - most [solutions/approaches] to {challenge1} fail because [uncomfortable truth].''
    - [BLANK LINE]
    - Second line: Explain how your {campaign_offer} addresses this uncomfortable truth and delivers {campaign_benefits} - be direct and authentic.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''I''d value your thoughts on this - even if you disagree completely.''
    - USE VARIABLES: recipient_first_name, challenge1, campaign_offer, campaign_benefits, sender_name, sender_company, sender_title, cta_link',
  subject_prompt = 'Brutal honesty about {challenge1}'
WHERE name = 'Test 45: Brutal Honesty Pattern';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: ''{recipient_first_name}, I just discovered something about {challenge1} that I think you''ll genuinely find valuable.''
    - [BLANK LINE]
    - Second line: Share ONE unique insight about {challenge1} and {challenge2} that relates to your {campaign_offer} - make it truly valuable even if they never buy.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Hope you find this helpful for your strategy, whether we work together or not.''
    - USE VARIABLES: recipient_first_name, challenge1, challenge2, campaign_offer, sender_name, sender_company, sender_title, cta_link',
  subject_prompt = 'Valuable insight about {challenge1}'
WHERE name = 'Test 46: Valuable Insight Pattern';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: ''What if your approach to {challenge1} is making {challenge2} worse, {recipient_first_name}?''
    - [BLANK LINE]
    - Second line: Share ONE counter-intuitive insight about how traditional approaches to {challenge1} can worsen {challenge2}, and how your {campaign_offer} solves this paradox.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Just a thought experiment - does this resonate at all?''
    - USE VARIABLES: recipient_first_name, challenge1, challenge2, campaign_offer, sender_name, sender_company, sender_title, cta_link',
  subject_prompt = 'What if {challenge1} is making things worse?'
WHERE name = 'Test 47: "What If" Pattern';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: ''Here''s my million-dollar question, {recipient_first_name}: What would be possible if you could solve both {challenge1} and {challenge2} simultaneously?''
    - [BLANK LINE]
    - Second line: Share ONE specific scenario of what becomes possible with your {campaign_offer} and the resulting {campaign_benefits} - make it vivid and compelling.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''This question has led to some fascinating conversations - any thoughts?''
    - USE VARIABLES: recipient_first_name, challenge1, challenge2, campaign_offer, campaign_benefits, sender_name, sender_company, sender_title, cta_link',
  subject_prompt = 'Million-dollar question about {challenge1}'
WHERE name = 'Test 49: Million-Dollar Question Pattern';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: ''{recipient_first_name}, we just helped one of your competitors solve {challenge1} and {challenge2} simultaneously.''
    - [BLANK LINE]
    - Second line: Describe ONE specific, impressive result they achieved with your {campaign_offer} that delivered {campaign_benefits} - be specific without naming the competitor.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would similar results be valuable to you? Happy to share our approach.''
    - USE VARIABLES: recipient_first_name, challenge1, challenge2, campaign_offer, campaign_benefits, sender_name, sender_company, sender_title, cta_link',
  subject_prompt = 'Your competitor just solved {challenge1}'
WHERE name = 'Test 52: Competitor Mention Pattern';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: ''{recipient_first_name}, I''d like to be helpful to you regardless of whether we work together on {challenge1}.''
    - [BLANK LINE]
    - Second line: Offer ONE genuinely valuable resource, connection, or insight related to {challenge2} that would help them even if they never buy - be specific and no strings attached.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would any of these options be helpful? No sales pitch, I promise.''
    - USE VARIABLES: recipient_first_name, challenge1, challenge2, sender_name, sender_company, sender_title, cta_link',
  subject_prompt = 'Other ways I can help with {challenge1}'
WHERE name = 'Test 55: "Other Ways I Can Help" Pattern';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: ''Before you decide whether to explore {challenge1} solutions further, {recipient_first_name}, there''s something important you should consider.''
    - [BLANK LINE]
    - Second line: Share ONE critical insight about solving {challenge1} and {challenge2} simultaneously that most don''t consider when evaluating solutions like your {campaign_offer}.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''If nothing else, please keep this in mind during your evaluation process. Worth discussing?''
    - USE VARIABLES: recipient_first_name, challenge1, challenge2, campaign_offer, sender_name, sender_company, sender_title, cta_link',
  subject_prompt = 'Before you decide about {challenge1}'
WHERE name = 'Test 59: "Before You Decide" Pattern';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: ''My colleague who specializes in {challenge2} suggested I share something different with you, {recipient_first_name}.''
    - [BLANK LINE]
    - Second line: Share ONE unique perspective or case study that approaches {challenge1} from a completely different angle using your {campaign_offer} to achieve {campaign_benefits}.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''She thought this might resonate better with you. Does it?''
    - USE VARIABLES: recipient_first_name, challenge1, challenge2, campaign_offer, campaign_benefits, sender_name, sender_company, sender_title, cta_link',
  subject_prompt = 'Different perspective on {challenge1}'
WHERE name = 'Test 60: "My Colleague Suggested" Pattern';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 30 words total.
    - First line: ''I know you''re swamped, {recipient_first_name}. Is {challenge1} even on your radar right now?''
    - [BLANK LINE]
    - Second line: ''A quick yes/no is fine. Just trying to be respectful of your time.''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: recipient_first_name, challenge1, sender_name',
  subject_prompt = 'Respectfully checking in'
WHERE name = 'Test 62: Empathy Question Pattern';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 20 words total.
    - Single line: ''{recipient_first_name}, will you be addressing {challenge1} and {challenge2} in Q3? {sender_name}, {sender_company}''
    - USE VARIABLES: recipient_first_name, challenge1, challenge2, sender_name, sender_company',
  subject_prompt = '{challenge1} plans?'
WHERE name = 'Test 63: One-Line Question Pattern';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 30 words total.
    - First line: ''{recipient_first_name}, your competitors are already implementing {campaign_offer} for {challenge1} and seeing {campaign_benefits}.''
    - [BLANK LINE]
    - Second line: ''Can we talk for 5 minutes so you don''t fall behind?''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: recipient_first_name, campaign_offer, challenge1, campaign_benefits, sender_name',
  subject_prompt = 'Your competitors are ahead'
WHERE name = 'Test 66: Competitive Risk Pattern';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 30 words total.
    - First line: ''{recipient_first_name}, I''ll personally guarantee {campaign_benefits} for your {challenge1} challenges, or you pay nothing.''
    - [BLANK LINE]
    - Second line: ''Can I show you how our {campaign_offer} delivers this guarantee?''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: recipient_first_name, campaign_benefits, challenge1, campaign_offer, sender_name',
  subject_prompt = 'Guaranteed results or pay nothing'
WHERE name = 'Test 68: Result Guaranteed Pattern';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 25 words total.
    - First line: ''I realize {challenge1} might not be your top priority right now, {recipient_first_name}.''
    - [BLANK LINE]
    - Second line: ''When would be a better time to discuss our {campaign_offer}?''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: recipient_first_name, challenge1, campaign_offer, sender_name',
  subject_prompt = 'Better timing?'
WHERE name = 'Test 69: Empathy Sign-off Pattern';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 25 words total.
    - First line: ''{recipient_first_name}, I have 15 minutes tomorrow at [specific time] to discuss {challenge1}.''
    - [BLANK LINE]
    - Second line: ''Can I block it on your calendar? Will only keep it if you confirm.''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: recipient_first_name, challenge1, sender_name',
  subject_prompt = '15 min tomorrow?'
WHERE name = 'Test 78: Calendar Block Pattern';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 30 words total.
    - First line: ''I get it, {recipient_first_name}. It seems like {challenge1} isn''t a priority right now.''
    - [BLANK LINE]
    - Second line: ''I''ll stop reaching out, but please contact me when you''re ready to explore our {campaign_offer}.''
    - [BLANK LINE]
    - End with: ''All the best, {sender_name}''
    - USE VARIABLES: recipient_first_name, challenge1, campaign_offer, sender_name',
  subject_prompt = 'Moving on'
WHERE name = 'Test 79: Goodbye with Door Open Pattern';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 30 words total.
    - First line: ''I know what you''re thinking, {recipient_first_name}: "Not another email about {challenge1}..."''
    - [BLANK LINE]
    - Second line: ''I promise this is worth your time. Our {campaign_offer} delivers {campaign_benefits}.''
    - [BLANK LINE]
    - End with: ''Just give me 5 minutes? {sender_name}''
    - USE VARIABLES: recipient_first_name, challenge1, campaign_offer, campaign_benefits, sender_name',
  subject_prompt = 'I know what you''re thinking...'
WHERE name = 'Test 80: Empathetic Mind Reading Pattern';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 30 words total.
    - First line: "Hey {recipient_first_name}!"
    - [BLANK LINE]
    - Second line: Ask a direct question about their {challenge1} - keep it super casual but touch a real pain point.
    - [BLANK LINE]
    - Third line: "I''m {sender_name} from {sender_company}. {campaign_social_proof1}" - include specific result.
    - [BLANK LINE]
    - End with: "{tantalizing_offer1}" - extremely easy to say yes to.
    - WRITING RULES: Use short words. Keep sentences under 8 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recipient_first_name, challenge1, sender_name, sender_company, campaign_social_proof1, tantalizing_offer1',
  subject_prompt = '{recipient_first_name}, quick fix for {challenge1}?'
WHERE name = 'Test 6: Ultra-Brief Problem-Solution';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: "Hey {recipient_first_name}! Quick note from someone who works with {recipient_title}s from {recipient_previous_title} backgrounds."
    - [BLANK LINE]
    - Second line: "Just helped someone with your exact background solve a major {challenge1} problem they were facing."
    - [BLANK LINE]
    - Third line: "I''m {sender_name} from {sender_company}. {solution1}"
    - [BLANK LINE]
    - Fourth line: "{campaign_social_proof1}" - use detailed stats that create a vivid success story.
    - [BLANK LINE]
    - End with: "{tantalizing_offer1}" - frame as exclusive insight for their background.
    - WRITING RULES: Use short words. Keep sentences under 10 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recipient_first_name, recipient_title, recipient_previous_title, challenge1, sender_name, sender_company, solution1, campaign_social_proof1, tantalizing_offer1',
  subject_prompt = '{recipient_first_name}, solved {challenge1} for someone with your background'
WHERE name = 'Test 8: Similar Background Success';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 60 words total.
    - First line: "Hey {recipient_first_name}, following up on my note about {challenge1} for {recipient_title}s from {recipient_previous_title}."
    - [BLANK LINE]
    - Second line: "Since then, I''ve spoken with more leaders sharing your background who also struggle with {challenge2}."
    - [BLANK LINE]
    - Third line: "We just helped one of them achieve {campaign_social_proof2} - our most impressive result for someone from {recipient_previous_title}."
    - [BLANK LINE]
    - Fourth line: "{tantalizing_offer2} - exclusive to leaders with your specific experience."
    - [BLANK LINE]
    - End with: "Would you like access? I can only offer this to a few people with your background."
    - WRITING RULES: Use short words. Keep sentences under 10 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recipient_first_name, recipient_title, recipient_previous_title, challenge1, challenge2, campaign_social_proof2, tantalizing_offer2',
  subject_prompt = 'For {recipient_first_name} only: New {challenge2} solution for {recipient_previous_title} pros'
WHERE name = 'Test 8: Follow-up Similar Background Success';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: Quick note to {recipient_first_name} with industry context.
    - [BLANK LINE]
    - Second line: "Most {recipient_title}s from {recipient_employment_history} tell us {challenge1} is much harder in their new role."
    - [BLANK LINE]
    - Third line: "Our {campaign_offer} helps them hit {buyer_goals} in [X] days."
    - [BLANK LINE]
    - Fourth line: "I''m {sender_name} at {sender_company}. We help pros with your path."
    - [BLANK LINE]
    - End with: "Want to see how we''ve helped others like you?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: recipient_first_name, recipient_title, challenge1, recipient_employment_history, campaign_offer, buyer_goals, sender_name, sender_company, sender_title, cta_link',
  subject_prompt = '{challenge1} Help For {recipient_employment_history} Pros'
WHERE name = 'Test 13: Career Path Focus';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: "Hi {recipient_first_name}! Quick follow-up about cutting {responsibilities} time."
    - [BLANK LINE]
    - Second line: "Our tool also cuts {responsibilities2} time by [X]% for {recipient_title}s like you."
    - [BLANK LINE]
    - Third line: "Just helped a team at [company name] save [X] hours per week with this."
    - [BLANK LINE]
    - Fourth line: "Free [X]-day test? Takes 10 minutes to set up."
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: recipient_first_name, recipient_title, responsibilities, responsibilities2',
  subject_prompt = 'Cut {responsibilities2} Time By 70% Too'
WHERE name = 'Test 12: Follow-up Task Focus';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: "Hi {recipient_first_name}! Following up on {challenge1} help for {recipient_title}s from {recipient_employment_history}."
    - [BLANK LINE]
    - Second line: "Just helped another pro with your path solve {challenge2} in [X] days."
    - [BLANK LINE]
    - Third line: "They hit {buyer_goals2} in less than a month with our help."
    - [BLANK LINE]
    - Fourth line: "Free {challenge2} audit this week? Only for pros with your path."
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: recipient_first_name, recipient_title, challenge1, challenge2, recipient_employment_history, buyer_goals2',
  subject_prompt = 'For Your Path: {challenge2} Help Too'
WHERE name = 'Test 13: Follow-up Career Path Focus';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: "Hey {recipient_first_name}! Your experience with {recipient_headline} really caught my eye."
    - [BLANK LINE]
    - Second line: Connect their expertise to a common {challenge1} most {recipient_title}s face - be specific.
    - [BLANK LINE]
    - Third line: "I''m {sender_name} from {sender_company}. {solution1}"
    - [BLANK LINE]
    - Fourth line: "{campaign_social_proof1}" - include recognizable company names and impressive results.
    - [BLANK LINE]
    - End with: "{tantalizing_offer1}" - make it personal to them.
    - WRITING RULES: Use short words. Keep sentences under 10 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recipient_first_name, recipient_headline, challenge1, recipient_title, sender_name, sender_company, solution1, campaign_social_proof1, tantalizing_offer1',
  subject_prompt = '{recipient_first_name}, impressed by your {recipient_headline} work'
WHERE name = 'Test 2: Authority-Based Proof';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: ''The reason I''ve reached out about {challenge1}, {recipient_first_name}, is because of what happened with another {recipient_title} facing similar challenges.''
    - [BLANK LINE]
    - Second line: Tell ONE brief, specific story from {campaign_social_proof} about a customer who achieved significant {campaign_benefits} with your {campaign_offer} - make it personal and compelling.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Could your team benefit from similar results?''
    - USE VARIABLES: recipient_first_name, challenge1, recipient_title, campaign_social_proof, campaign_benefits, campaign_offer, sender_name, sender_company, sender_title, cta_link',
  subject_prompt = 'The reason for my outreach'
WHERE name = 'Test 58: "The Reason" Pattern';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: "Hey {recipient_first_name}! Quick question about {recipient_company}''s priorities right now."
    - [BLANK LINE]
    - Second line: "Are you focusing on {challenge1} or {challenge2} more? Both are huge for most {recipient_title}s I talk to."
    - [BLANK LINE]
    - Third line: "I''m {sender_name} from {sender_company}. {solution1}"
    - [BLANK LINE]
    - Fourth line: "{campaign_social_proof1}" - include impressive stats that address both challenges.
    - [BLANK LINE]
    - End with: "{tantalizing_offer1}" - offer insight on how the challenges connect.
    - WRITING RULES: Use short words. Keep sentences under 10 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recipient_first_name, recipient_company, recipient_title, challenge1, challenge2, sender_name, sender_company, solution1, campaign_social_proof1, tantalizing_offer1',
  subject_prompt = '{recipient_first_name}, solving {challenge1} and {challenge2} together'
WHERE name = 'Test 7: Dual Challenge Solution';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 40 words total.
    - First line: "Hey {recipient_first_name}! Quick follow-up on {challenge1}."
    - [BLANK LINE]
    - Second line: "Also noticed you might be dealing with {challenge2}."
    - [BLANK LINE]
    - Third line: "Fresh data: {campaign_social_proof2} - even better than before."
    - [BLANK LINE]
    - End with: "{tantalizing_offer2} This week only."
    - WRITING RULES: Use short words. Keep sentences under 8 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recipient_first_name, challenge1, challenge2, campaign_social_proof2, tantalizing_offer2',
  subject_prompt = 'Quick follow-up: {challenge2} solution too?'
WHERE name = 'Test 6: Follow-up Ultra-Brief Problem-Solution';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 60 words total.
    - First line: "Hey {recipient_first_name}, following up on {challenge1} and {challenge2} at {recipient_company}."
    - [BLANK LINE]
    - Second line: "Since my last note, we''ve discovered that these challenges link to a third issue: {challenge3}."
    - [BLANK LINE]
    - Third line: "Just last week, we helped a similar company achieve {campaign_social_proof2} - our best result yet."
    - [BLANK LINE]
    - Fourth line: "{tantalizing_offer2} - but our calendar is filling up fast."
    - [BLANK LINE]
    - End with: "Can I reserve a spot for you before they''re gone?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recipient_first_name, recipient_company, challenge1, challenge2, challenge3, campaign_social_proof2, tantalizing_offer2',
  subject_prompt = 'Important follow-up: The missing piece between {challenge1} and {challenge2}'
WHERE name = 'Test 7: Follow-up Dual Challenge Solution';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: "Hey {recipient_first_name}! Something I noticed about [industry issue]."
    - [BLANK LINE]
    - Second line: "Would {recipient_company} want {campaign_benefits} without a ton of extra work on your end?"
    - [BLANK LINE]
    - Third line: ONE clear way this helps with {challenge1} - keep it casual and practical.
    - [BLANK LINE]
    - Fourth line: "I''m {sender_name} from {sender_company}. We''ve done exactly this for [X] companies just like yours."
    - [BLANK LINE]
    - End with: "Want to see how it works? Happy to walk you through it."
    - WRITING RULES: Use short words. Keep sentences under 10 words. Skip the formal stuff. Write like you''re texting a colleague.
    - USE VARIABLES: recipient_first_name, recipient_company, campaign_benefits, challenge1, sender_name, sender_company, sender_title, cta_link',
  subject_prompt = '{recipient_first_name}, {campaign_benefits} for you at {recipient_company}'
WHERE name = 'Test 9: Benefit Direct';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: Brief note about their space that shows you know it.
    - [BLANK LINE]
    - Second line: "Are firms in your space pulling ahead by fixing {challenge1} more than {recipient_company}?"
    - [BLANK LINE]
    - Third line: How your {campaign_offer} gives edge - one clear metric that counts.
    - [BLANK LINE]
    - Fourth line: "I''m {sender_name} at {sender_company}. We''ve helped [X] firms gain this edge."
    - [BLANK LINE]
    - End with: "Want to see some real cases?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: recipient_first_name, challenge1, recipient_company, campaign_offer, campaign_benefits, sender_name, sender_company, sender_title, cta_link',
  subject_prompt = 'Competitive Edge For {challenge1} At {recipient_company}'
WHERE name = 'Test 16: Edge Focus';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: "Hi {recipient_first_name}! Quick follow-up about {challenge1} costs at {recipient_company}."
    - [BLANK LINE]
    - Second line: "Most {recipient_title}s also find that {challenge2} costs them about [X]% too."
    - [BLANK LINE]
    - Third line: "Our tool fixes both issues at once. Just helped [company] save [X]%."
    - [BLANK LINE]
    - Fourth line: "Free cost audit this week only? Takes just 20 minutes of your time."
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: recipient_first_name, challenge1, challenge2, recipient_title, recipient_company',
  subject_prompt = 'Fix {challenge1} AND {challenge2} Costs At Once'
WHERE name = 'Test 19: Follow-up Pain to Fix Direct';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 60 words total.
    - First line: "Hey {recipient_first_name}, following up about {challenge1} before end of quarter."
    - [BLANK LINE]
    - Second line: "I realized you''re probably also dealing with {challenge2} alongside your {challenge1} goals."
    - [BLANK LINE]
    - Third line: "Since my last message, we helped another {recipient_title} achieve {campaign_social_proof2} in just 2 weeks."
    - [BLANK LINE]
    - Fourth line: "{tantalizing_offer2} - but this offer ends this Friday."
    - [BLANK LINE]
    - End with: "Shall we schedule 15 minutes this week before the offer expires?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recipient_first_name, challenge1, challenge2, recipient_title, campaign_social_proof2, tantalizing_offer2',
  subject_prompt = 'Time-sensitive: {challenge2} solution for {recipient_first_name}'
WHERE name = 'Test 5: Follow-up Goal Achievement Focus';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: Quick note about their space that shows you know it.
    - [BLANK LINE]
    - Second line: "What if {recipient_company} could get {campaign_benefits} with no big changes to your system?"
    - [BLANK LINE]
    - Third line: How this fixes {challenge1} - one clear impact point.
    - [BLANK LINE]
    - Fourth line: "I''m {sender_name} at {sender_company}. We''ve done this for [X] teams like yours."
    - [BLANK LINE]
    - End with: "Want to hear how?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: recipient_first_name, campaign_benefits, recipient_company, challenge1, sender_name, sender_company, sender_title, cta_link',
  subject_prompt = '{campaign_benefits} For {recipient_company} Simply'
WHERE name = 'Test 14: Quick Transform';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: "Hi {recipient_first_name}! Following up on {challenge1} ROI for {recipient_title}s from {recipient_employment_history}."
    - [BLANK LINE]
    - Second line: "Just helped another pro with your path fix {challenge2} in record time."
    - [BLANK LINE]
    - Third line: "They got [specific result] in just [X] days with our tool."
    - [BLANK LINE]
    - Fourth line: "We have 3 spots open for a free [offer] this week. Want one?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: recipient_first_name, recipient_title, challenge1, challenge2, recipient_employment_history, recipient_company',
  subject_prompt = 'Another Big Win For {recipient_employment_history} Pros Like You'
WHERE name = 'Test 18: Follow-up Similar Win Focus';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 60 words total.
    - First line: "Hey {recipient_first_name}, following up on my note about {challenge1}."
    - [BLANK LINE]
    - Second line: "I noticed {recipient_company} is also facing {challenge2} based on [industry insight]."
    - [BLANK LINE]
    - Third line: "We''ve recently helped another {recipient_title} with {campaign_social_proof2} - even better than the results I mentioned before."
    - [BLANK LINE]
    - Fourth line: "{tantalizing_offer2} - I promise it''s worth 15 minutes."
    - [BLANK LINE]
    - End with: "Thoughts? I''m here if you need anything."
    - WRITING RULES: Use short words. Keep sentences under 10 words. Sound friendly, not formal. Make every challenge, solution and result super clear.
    - USE VARIABLES: recipient_first_name, challenge1, challenge2, recipient_company, recipient_title, campaign_social_proof2, tantalizing_offer2',
  subject_prompt = 'Following up: {challenge2} solution for {recipient_first_name}'
WHERE name = 'Test 1: Follow-up Challenge-Solution Direct';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: Brief note about their space that shows you know it.
    - [BLANK LINE]
    - Second line: "Most {recipient_title}s find that {challenge1} costs firms like {recipient_company} about [X]% in lost income."
    - [BLANK LINE]
    - Third line: How your {campaign_offer} fixes this - two clear metrics.
    - [BLANK LINE]
    - Fourth line: "I''m {sender_name} at {sender_company}. We''ve solved this for [X] firms."
    - [BLANK LINE]
    - End with: "Want to hear more?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: recipient_first_name, challenge1, recipient_title, campaign_offer, campaign_benefits, recipient_company, sender_name, sender_company, sender_title, cta_link',
  subject_prompt = 'Fix {challenge1} Costs At {recipient_company}'
WHERE name = 'Test 19: Pain to Fix Direct';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: Brief note to {recipient_first_name} with industry context.
    - [BLANK LINE]
    - Second line: "We made a guide for {recipient_title}s from {recipient_employment_history} who need to fix {challenge1}."
    - [BLANK LINE]
    - Third line: ONE clear value they''ll get from this - focus on what it does.
    - [BLANK LINE]
    - Fourth line: "I''m {sender_name} at {sender_company}. We''ve helped [X] pros like you with this."
    - [BLANK LINE]
    - End with: "Want me to send it over?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: recipient_first_name, challenge1, recipient_title, recipient_employment_history, campaign_offer, sender_name, sender_company, sender_title, cta_link',
  subject_prompt = 'Guide: Fixing {challenge1} For {recipient_title}s'
WHERE name = 'Test 15: Quick Resource';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: Brief note to {recipient_first_name} with industry context.
    - [BLANK LINE]
    - Second line: "We helped a {recipient_title} from {recipient_employment_history} get [specific ROI] by fixing their {challenge1}."
    - [BLANK LINE]
    - Third line: ONE clear quote or stat from this win - keep it short but strong.
    - [BLANK LINE]
    - Fourth line: "I''m {sender_name} at {sender_company}. We help pros with your path."
    - [BLANK LINE]
    - End with: "Want to see if we can do this for {recipient_company} too?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: recipient_first_name, recipient_title, challenge1, recipient_employment_history, campaign_social_proof, sender_name, sender_company, sender_title, recipient_company, cta_link',
  subject_prompt = '230% ROI On {challenge1} For Similar Pro'
WHERE name = 'Test 18: Similar Win Focus';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: "Hi {recipient_first_name}! Quick follow-up on {challenge1} guide I mentioned."
    - [BLANK LINE]
    - Second line: "Just made a new guide for {recipient_title}s from {recipient_employment_history} about {challenge2} too."
    - [BLANK LINE]
    - Third line: "It shows how to get [specific result] in [X] days or less."
    - [BLANK LINE]
    - Fourth line: "Free this week only. Want me to send both guides over?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: recipient_first_name, challenge1, challenge2, recipient_title, recipient_employment_history',
  subject_prompt = 'New Guide: {challenge2} For {recipient_title}s'
WHERE name = 'Test 15: Follow-up Quick Resource';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: ''{recipient_first_name}, I came across some surprising research about {challenge1} and {challenge2} that contradicts what most {recipient_title}s believe.''
    - [BLANK LINE]
    - Second line: Share ONE unexpected finding that relates to your {campaign_offer} and {campaign_benefits} - be specific and cite the source.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''This completely changed my perspective. Curious if you''ve seen similar results?''
    - USE VARIABLES: recipient_first_name, challenge1, challenge2, recipient_title, campaign_offer, campaign_benefits, sender_name, sender_company, sender_title, cta_link',
  subject_prompt = 'Unexpected research: {challenge1}'
WHERE name = 'Test 44: Surprising Research Pattern';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: ''My CEO asked why we haven''t been able to help {recipient_first_name} with {challenge1} yet.''
    - [BLANK LINE]
    - Second line: ''I explained that your {recipient_title} role faces unique challenges with {challenge2}, and shared how our {campaign_offer} has specifically helped similar leaders achieve {campaign_benefits}.''
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''She suggested I reach out again - is {challenge1} still a priority for you?''
    - USE VARIABLES: recipient_first_name, recipient_title, challenge1, challenge2, campaign_offer, campaign_benefits, sender_name, sender_company, sender_title, cta_link',
  subject_prompt = 'My CEO asked about you'
WHERE name = 'Test 48: "My CEO Asked" Pattern';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: ''{recipient_first_name}, I need your guidance on our conversations regarding {challenge1}.''
    - [BLANK LINE]
    - Second line: ''Our {campaign_offer} has delivered {campaign_benefits} for every {recipient_title} we''ve worked with, but I''m not sure if it''s a current priority for you.''
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Could you let me know if I should: A) Pause outreach, B) Try again in 3 months, or C) Share more specific information?''
    - USE VARIABLES: recipient_first_name, challenge1, campaign_offer, campaign_benefits, recipient_title, sender_name, sender_company, sender_title, cta_link',
  subject_prompt = 'Quick guidance needed: {challenge1}'
WHERE name = 'Test 50: Decision Question Pattern';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: ''I think I messed up, {recipient_first_name}. I''ve been emphasizing the wrong aspects of {challenge1}.''
    - [BLANK LINE]
    - Second line: ''Based on recent conversations with other {recipient_title}s, I should have focused on how our {campaign_offer} helps with {challenge2} to deliver {campaign_benefits}.''
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Would that angle be more relevant to your current priorities?''
    - USE VARIABLES: recipient_first_name, challenge1, challenge2, campaign_offer, campaign_benefits, recipient_title, sender_name, sender_company, sender_title, cta_link',
  subject_prompt = 'I think I messed up'
WHERE name = 'Test 51: "I Messed Up" Pattern';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: ''"The biggest mistake we made was waiting 6 months to implement {campaign_offer} for our {challenge1} challenges. We could have saved $X00,000." - {recipient_title} at [similar company]''
    - [BLANK LINE]
    - Second line: ONE key insight from {campaign_social_proof} about why delay is costly when addressing {challenge1} with your solution.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''{recipient_first_name}, I thought you might find this perspective valuable. Worth discussing?''
    - USE VARIABLES: recipient_first_name, challenge1, campaign_offer, campaign_social_proof, recipient_title, sender_name, sender_company, sender_title, cta_link',
  subject_prompt = 'Quote about {challenge1} that resonated'
WHERE name = 'Test 53: Customer Quote Pattern';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 30 words total.
    - First line: ''{recipient_first_name}, quick question: What''s your biggest challenge with {challenge1} right now?''
    - [BLANK LINE]
    - Second line: ''Our {campaign_offer} is helping {recipient_title}s achieve {campaign_benefits} - but I''m curious about your specific situation.''
    - [BLANK LINE]
    - End with: ''{sender_name}, {sender_company}''
    - USE VARIABLES: recipient_first_name, challenge1, campaign_offer, campaign_benefits, recipient_title, sender_name, sender_company, sender_title, cta_link',
  subject_prompt = 'Quick question re: {challenge1}'
WHERE name = 'Test 54: "Quick Question" Pattern';
UPDATE public.email_test_prompts SET
  body_prompt = '- First line: ''From the desk of {sender_name}, {sender_title}''
    - [BLANK LINE]
    - Second line: ''RE: {challenge1} and {challenge2} at {sender_company}''
    - [BLANK LINE]
    - Third line: ''ATTN: {recipient_first_name}''
    - [BLANK LINE]
    - Fourth line: ''IMPORTANT UPDATE: Our {campaign_offer} has helped {recipient_title}s achieve {campaign_benefits}. I''ve tried to reach you several times about this.''
    - [BLANK LINE]
    - Fifth line: ''DECISION REQUESTED: Is this of interest? A simple yes/no will suffice.''
    - [BLANK LINE]
    - End with: ''Best regards, {sender_name}''
    - USE VARIABLES: recipient_first_name, recipient_title, challenge1, challenge2, campaign_offer, campaign_benefits, sender_name, sender_company, sender_title, cta_link',
  subject_prompt = 'IMPORTANT UPDATE: {challenge1} solution'
WHERE name = 'Test 56: Pattern Break Email';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: ''By the way, {recipient_first_name}, I forgot to mention something important about {challenge1} in my previous emails.''
    - [BLANK LINE]
    - Second line: Share ONE surprising benefit or use case of your {campaign_offer} that delivers unexpected {campaign_benefits} - something not obvious from previous messages.
    - [BLANK LINE]
    - Third line: ''{sender_name} from {sender_company}.''
    - [BLANK LINE]
    - End with: ''Did you know that was possible? Most {recipient_title}s don''t.''
    - USE VARIABLES: recipient_first_name, challenge1, campaign_offer, campaign_benefits, recipient_title, sender_name, sender_company, sender_title, cta_link',
  subject_prompt = 'BTW, forgot to mention this...'
WHERE name = 'Test 57: "By the Way" Pattern';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 30 words total.
    - First line: ''{recipient_first_name}, we only have 3 spots left for our {campaign_offer} that addresses {challenge1}.''
    - [BLANK LINE]
    - Second line: ''Two other {recipient_title}s in your industry claimed their spots this week.''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: recipient_first_name, campaign_offer, challenge1, recipient_title, sender_name',
  subject_prompt = 'Only 3 spots left'
WHERE name = 'Test 61: Ultra-Brief FOMO Pattern';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: Quick note about their space that shows you know it.
    - [BLANK LINE]
    - Second line: "Many {recipient_title}s tell us that {responsibilities} takes too much time and costs too much."
    - [BLANK LINE]
    - Third line: How your {campaign_offer} fixes this - one clear stat about time or cost saved.
    - [BLANK LINE]
    - Fourth line: "I''m {sender_name} at {sender_company}. We''ve fixed this for [X] teams."
    - [BLANK LINE]
    - End with: "Is this a pain point for you right now?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: recipient_first_name, recipient_title, responsibilities, campaign_offer, campaign_benefits, sender_name, sender_company, sender_title, cta_link',
  subject_prompt = 'Cut {responsibilities} Time By 65%'
WHERE name = 'Test 12: Task Focus';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 35 words total.
    - First line: ''{recipient_first_name}, a {recipient_title} in your industry just achieved {campaign_benefits} using our {campaign_offer}.''
    - [BLANK LINE]
    - Second line: ''Happy to share how they did it if that''s relevant to your {challenge1} goals.''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: recipient_first_name, recipient_title, campaign_benefits, campaign_offer, challenge1, sender_name',
  subject_prompt = '{recipient_title} success story'
WHERE name = 'Test 64: Success Story FOMO Pattern';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 30 words total.
    - First line: ''Since I last reached out about {challenge1}, multiple {recipient_title}s have asked for more information about our {campaign_offer}.''
    - [BLANK LINE]
    - Second line: ''Would a brief overview be helpful to you too, {recipient_first_name}?''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: recipient_first_name, challenge1, recipient_title, campaign_offer, sender_name',
  subject_prompt = 'Others requested this'
WHERE name = 'Test 70: Requested Update Pattern';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: "Hey {recipient_first_name}! Quick observation about [industry trend]."
    - [BLANK LINE]
    - Second line: "Since you''re a {recipient_headline}, would you like to see how we help other {recipient_title}s fix {challenge1}?"
    - [BLANK LINE]
    - Third line: ONE clear way your {campaign_offer} delivers {campaign_benefits} - be casual and specific.
    - [BLANK LINE]
    - Fourth line: "I''m {sender_name} from {sender_company}. We focus only on solving this exact problem."
    - [BLANK LINE]
    - End with: "Quick chat about it? Always happy to share what''s working."
    - WRITING RULES: Use short words. Keep sentences under 10 words. Skip the formal stuff. Write like you''re texting a colleague.
    - USE VARIABLES: recipient_first_name, recipient_headline, recipient_title, challenge1, campaign_offer, campaign_benefits, sender_name, sender_company, sender_title, cta_link',
  subject_prompt = '{recipient_first_name}, help for {recipient_headline}s with {challenge1}'
WHERE name = 'Test 10: Role-Based Approach';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: Brief note to {recipient_first_name} with industry context.
    - [BLANK LINE]
    - Second line: "We track how top {recipient_title}s who are {recipient_headline}s fix {challenge1} this year."
    - [BLANK LINE]
    - Third line: How your {campaign_offer} builds on this - one clear win from {campaign_social_proof}.
    - [BLANK LINE]
    - Fourth line: "I''m {sender_name} at {sender_company}. We help leaders use these new tricks."
    - [BLANK LINE]
    - End with: "How does {recipient_company} handle this now?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: recipient_first_name, recipient_title, recipient_headline, challenge1, campaign_offer, campaign_social_proof, sender_name, sender_company, sender_title, cta_link, recipient_company',
  subject_prompt = 'How Top {recipient_headline}s Solve {challenge1} Now'
WHERE name = 'Test 20: Peer Insight';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: "Hi {recipient_first_name}! Quick follow-up about how {recipient_headline}s solve {challenge1}."
    - [BLANK LINE]
    - Second line: "Just found out top {recipient_title}s are also fixing {challenge2} at the same time."
    - [BLANK LINE]
    - Third line: "This two-part fix is getting them [specific result] in [X] days or less."
    - [BLANK LINE]
    - Fourth line: "Free check to see if this works for {recipient_company} too? This week only."
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: recipient_first_name, recipient_title, recipient_headline, challenge1, challenge2, recipient_company',
  subject_prompt = 'Urgent: Top {recipient_headline}s Now Fixing {challenge2} Too'
WHERE name = 'Test 20: Follow-up Peer Insight';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 15 words total.
    - Single line: ''{recipient_first_name}, discovered something unexpected about {challenge1} in your industry. Coffee? {sender_name}''
    - USE VARIABLES: recipient_first_name, challenge1, sender_name',
  subject_prompt = 'Found something unexpected'
WHERE name = 'Test 67: Single Line Curiosity Pattern';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 15 words total.
    - Single line: ''{recipient_first_name}, should I close your file on {challenge1} solutions? {sender_name}''
    - USE VARIABLES: recipient_first_name, challenge1, sender_name',
  subject_prompt = 'Closing your file'
WHERE name = 'Test 72: Single Line Goodbye Pattern';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 25 words total.
    - First line: ''You win, {recipient_first_name}. I give up trying to help with {challenge1}.''
    - [BLANK LINE]
    - Second line: ''If you ever decide you want our {campaign_offer} after all, just let me know.''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: recipient_first_name, challenge1, campaign_offer, sender_name',
  subject_prompt = 'You win'
WHERE name = 'Test 74: "I Give Up" Reverse Psychology Pattern';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 20 words total.
    - First line: ''Are you ignoring me, {recipient_first_name}, or are you just not interested in solving {challenge1}?''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: recipient_first_name, challenge1, sender_name',
  subject_prompt = 'Am I being ignored?'
WHERE name = 'Test 75: Blunt Question Pattern';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 30 words total.
    - First line: ''I''m genuinely trying to help, {recipient_first_name}. {challenge1} is hurting businesses like yours every day.''
    - [BLANK LINE]
    - Second line: ''Our {campaign_offer} has made a real difference for others. Can it help you too?''
    - [BLANK LINE]
    - End with: ''{sender_name}''
    - USE VARIABLES: recipient_first_name, challenge1, campaign_offer, sender_name',
  subject_prompt = 'Genuinely trying to help'
WHERE name = 'Test 77: Emotional Appeal Pattern';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: Quick greeting to {recipient_first_name} with industry context.
    - [BLANK LINE]
    - Second line: "A new study shows [fact about {challenge1}] that affects firms like {recipient_company}."
    - [BLANK LINE]
    - Third line: How your {campaign_offer} helps - one clear impact with numbers.
    - [BLANK LINE]
    - Fourth line: "I''m {sender_name} at {sender_company}. We help firms fix this."
    - [BLANK LINE]
    - End with: "Is this hitting your team too?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Avoid commas. Write at 3rd-5th grade level.
    - USE VARIABLES: recipient_first_name, challenge1, recipient_company, campaign_offer, campaign_social_proof, sender_name, sender_company, sender_title, cta_link',
  subject_prompt = 'New {challenge1} Data For {recipient_company}'
WHERE name = 'Test 11: Industry Insight Direct';
UPDATE public.email_test_prompts SET
  body_prompt = '- Keep it under 50 words total.
    - First line: "Hey {recipient_first_name}! Quick follow-up about {challenge1} solutions for {recipient_headline}s."
    - [BLANK LINE]
    - Second line: "Just spoke with another {recipient_title} who also struggled with {challenge2}."
    - [BLANK LINE]
    - Third line: "Our {campaign_offer} helped them {campaign_social_proof2} - thought you might want to know."
    - [BLANK LINE]
    - Fourth line: "We''re offering free {campaign_benefits2} this month only. Would this help your team?"
    - WRITING RULES: Use short words. Keep sentences under 10 words. Skip the formal stuff. Write like you''re texting a colleague.
    - USE VARIABLES: recipient_first_name, recipient_headline, recipient_title, challenge1, challenge2, campaign_offer, campaign_social_proof2, campaign_benefits2',
  subject_prompt = 'Follow-up: {challenge2} solution for {recipient_headline}s like you'
WHERE name = 'Test 10: Follow-up Role-Based Approach';