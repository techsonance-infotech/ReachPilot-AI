DELETE FROM email_test_prompts
WHERE email_prompt_type = 'send_email_2'
AND prompt_type = 'default';

DELETE FROM email_test_prompts
WHERE email_prompt_type = 'send_email_3'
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
    'Test 21: Bumping to Top', 
    'Simple inbox bump to get attention',
    '- Keep it under 50 words total.
    - Begin with follow-up attention getter: "Hi {recipient_first_name}, following up and bumping this to the top of your inbox."
    - Reference previous message: "I sent you a note about how {solution2} helps companies like {recipient_company} overcome {challenge2}."
    - Add value reminder: "The companies we work with typically see {campaign_social_proof2}."
    - Simple ask: "Worth a quick 10-minute conversation about {tantalizing_offer2}?"
    - WRITING RULES: Keep tone casual and brief. Make it feel like a gentle follow-up nudge, not pressure.',
    'Following up - bumping this to the top',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Follow-up video: Getting your attention',
    '- Keep it under 50 words total.
    - Begin with follow-up attention getter: "Hi {recipient_first_name}, following up with a quick video to bump my message to the top of your inbox."
    - Reference previous message: "I sent you a note about how {solution2} helps companies like {recipient_company} with {challenge2}."
    - Add value reminder: "This 2-minute video shows how companies typically achieve {campaign_social_proof2}."
    - Simple ask: "Worth a quick conversation about {tantalizing_offer2}?"
    - WRITING RULES: Keep video casual and brief. Feel like gentle follow-up nudge.',
    'Following up - bumping this to the top',
    'Hi Sarah, following up and bumping this to the top of your inbox.

I sent you a note about how our AI-powered lead scoring platform helps companies like TechFlow overcome lead qualification challenges.

The companies we work with typically see increased qualified leads by 67% while reducing cost per lead by 43%.

Worth a quick 10-minute conversation about our free lead audit tool? {cta_url}',
    'Follow-up video: Getting your attention',
    'Hi Sarah, following up with a quick video to bump my message to the top of your inbox.

I sent you a note about how our AI-powered lead scoring platform helps companies like TechFlow with lead qualification challenges.

This 2-minute video shows how companies typically achieve increased qualified leads by 67% while reducing cost per lead by 43%.

Worth a quick conversation about our free lead audit tool? {cta_url}',
    'Mike Johnson',
    'Sarah Chen'
),
(
    'default', 
    'Test 22: Quick Follow-up Reminder', 
    'Brief follow-up reminder with value proposition',
    '- Keep it under 50 words total.
    - Begin with follow-up reminder: "Hi {recipient_first_name}, quick follow-up reminder about my email regarding {solution2} for {recipient_company}."
    - State the challenge: "I know {challenge2} can be a real headache for companies your size."
    - Share the outcome: "That''s why I thought you''d be interested in how we help companies achieve {campaign_social_proof2}."
    - Easy ask: "5 minutes to discuss {tantalizing_offer2}?"
    - WRITING RULES: Keep it short and focused. Acknowledge their pain point. Make the ask minimal.',
    'Quick follow-up reminder: {solution2}',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Follow-up video reminder: {solution2} benefits',
    '- Keep it under 50 words total.
    - Begin with follow-up reminder: "Hi {recipient_first_name}, quick follow-up video reminder about {solution2} for {recipient_company}."
    - State the challenge: "I know {challenge2} can be a real headache for companies your size."
    - Share the outcome: "This 2-minute video shows how we help companies achieve {campaign_social_proof2}."
    - Easy ask: "5 minutes to discuss {tantalizing_offer2}?"
    - WRITING RULES: Keep video short and focused. Acknowledge their pain point.',
    'Quick follow-up reminder: predictive analytics platform',
    'Hi David, quick follow-up reminder about my email regarding our predictive analytics platform for CloudTech.

I know customer retention can be a real headache for companies your size.

That''s why I thought you''d be interested in how we help companies achieve 45% churn reduction while increasing customer lifetime value by 62%.

5 minutes to discuss our free churn risk assessment? {cta_url}',
    'Follow-up video reminder: predictive analytics platform benefits',
    'Hi David, quick follow-up video reminder about our predictive analytics platform for CloudTech.

I know customer retention can be a real headache for companies your size.

This 2-minute video shows how we help companies achieve 45% churn reduction while increasing customer lifetime value by 62%.

5 minutes to discuss our free churn risk assessment? {cta_url}',
    'Lisa Rodriguez',
    'David Kim'
),
(
    'default', 
    'Test 23: Following Up - Right Person Check', 
    'Follow-up that confirms if reaching the right decision maker',
    '- Keep it under 50 words total.
    - Begin with follow-up confirmation: "Hi {recipient_first_name}, following up with a quick question - are you the right person to discuss {solution2} for {challenge2} at {recipient_company}?"
    - Share value briefly: "We''re helping companies achieve {campaign_social_proof2}."
    - Offer redirection: "If not, could you point me to the right person?"
    - Keep door open: "Either way, I''d love to share details about {tantalizing_offer2}."
    - WRITING RULES: Make it easy to redirect or engage. Show respect for their role.',
    'Following up - are you the right person for {challenge2}?',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Follow-up video: Right contact for {challenge2}?',
    '- Keep it under 50 words total.
    - Begin with follow-up confirmation: "Hi {recipient_first_name}, following up with a quick video question - are you the right person for {solution2} and {challenge2} at {recipient_company}?"
    - Share value briefly: "We''re helping companies achieve {campaign_social_proof2}."
    - Offer redirection: "If not, could you point me to the right person?"
    - Keep door open: "Either way, I''d love to share details about {tantalizing_offer2}."
    - WRITING RULES: Make video about finding right contact. Show respect.',
    'Following up - are you the right person for data analytics?',
    'Hi Jennifer, following up with a quick question - are you the right person to discuss our real-time analytics dashboard for data analytics at DataCorp?

We''re helping companies achieve improved decision-making speed by 78% while reducing reporting errors by 91%.

If not, could you point me to the right person?

Either way, I''d love to share details about our complimentary analytics audit. {cta_url}',
    'Follow-up video: Right contact for data analytics?',
    'Hi Jennifer, following up with a quick video question - are you the right person for our real-time analytics dashboard and data analytics at DataCorp?

We''re helping companies achieve improved decision-making speed by 78% while reducing reporting errors by 91%.

If not, could you point me to the right person?

Either way, I''d love to share details about our complimentary analytics audit. {cta_url}',
    'Carlos Martinez',
    'Jennifer Wong'
),
(
    'default', 
    'Test 24: Following Up on Timing', 
    'Follow-up that asks about timing and current priorities',
    '- Keep it under 50 words total.
    - Begin with follow-up timing inquiry: "Hi {recipient_first_name}, following up about timing for addressing {challenge2} at {recipient_company}."
    - Reference solution: "When companies implement {solution2}, they typically see {campaign_social_proof2}."
    - Ask about priority: "Is this something on your radar for the next few months?"
    - Offer flexibility: "Happy to discuss {tantalizing_offer2} whenever timing makes sense."
    - WRITING RULES: Show flexibility and understanding. Don''t pressure on timing.',
    'Following up - timing question: {challenge2}',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Follow-up video: Timing for {challenge2}',
    '- Keep it under 50 words total.
    - Begin with follow-up timing inquiry: "Hi {recipient_first_name}, following up with a quick video about timing for {challenge2} at {recipient_company}."
    - Reference solution: "When companies implement {solution2}, they typically see {campaign_social_proof2}."
    - Ask about priority: "Is this something on your radar for the next few months?"
    - Offer flexibility: "Happy to discuss {tantalizing_offer2} whenever timing makes sense."
    - WRITING RULES: Show flexibility in video. Don''t pressure on timing.',
    'Following up - timing question: inventory optimization',
    'Hi Robert, following up about timing for addressing inventory optimization at RetailMax.

When companies implement our AI inventory optimization platform, they typically see reduced stockouts by 68% while cutting inventory costs by 34%.

Is this something on your radar for the next few months?

Happy to discuss our free inventory audit whenever timing makes sense. {cta_url}',
    'Follow-up video: Timing for inventory optimization',
    'Hi Robert, following up with a quick video about timing for inventory optimization at RetailMax.

When companies implement our AI inventory optimization platform, they typically see reduced stockouts by 68% while cutting inventory costs by 34%.

Is this something on your radar for the next few months?

Happy to discuss our free inventory audit whenever timing makes sense. {cta_url}',
    'Amanda Foster',
    'Robert Chen'
),
(
    'default', 
    'Test 25: Follow-up Nudge', 
    'Gentle follow-up nudge with social proof',
    '- Keep it under 50 words total.
    - Begin with follow-up nudge: "Hi {recipient_first_name}, following up with a gentle nudge about {solution2} for {recipient_company}."
    - Add social proof: "I mentioned how we''re helping similar companies achieve {campaign_social_proof2}."
    - Show understanding: "I know you''re busy, so I''ll keep this brief."
    - Simple ask: "Any interest in learning more about {tantalizing_offer2}?"
    - WRITING RULES: Keep tone soft and understanding. Acknowledge they''re busy.',
    'Following up - gentle nudge: {solution2}',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Follow-up video nudge: {solution2}',
    '- Keep it under 50 words total.
    - Begin with follow-up nudge: "Hi {recipient_first_name}, following up with a gentle video nudge about {solution2} for {recipient_company}."
    - Add social proof: "I mentioned how we''re helping similar companies achieve {campaign_social_proof2}."
    - Show understanding: "I know you''re busy, so this video is brief."
    - Simple ask: "Any interest in learning more about {tantalizing_offer2}?"
    - WRITING RULES: Keep video tone soft and understanding.',
    'Following up - gentle nudge: marketing automation platform',
    'Hi Jessica, following up with a gentle nudge about our marketing automation platform for GrowthCorp.

I mentioned how we''re helping similar companies achieve increased lead conversion by 56% while reducing manual work by 73%.

I know you''re busy, so I''ll keep this brief.

Any interest in learning more about our quick-start implementation package? {cta_url}',
    'Follow-up video nudge: marketing automation platform',
    'Hi Jessica, following up with a gentle video nudge about our marketing automation platform for GrowthCorp.

I mentioned how we''re helping similar companies achieve increased lead conversion by 56% while reducing manual work by 73%.

I know you''re busy, so this video is brief.

Any interest in learning more about our quick-start implementation package? {cta_url}',
    'Tony Williams',
    'Jessica Park'
),
(
    'default', 
    'Test 26: Following Up on Value', 
    'Follow-up that reminds of specific value proposition',
    '- Keep it under 50 words total.
    - Begin with follow-up value reminder: "Hi {recipient_first_name}, following up to remind you about the value {solution2} brings to companies facing {challenge2}."
    - Specific benefits: "Specifically, companies like {recipient_company} typically see {campaign_social_proof2}."
    - Connect to them: "That seemed relevant to your situation."
    - Direct ask: "Worth exploring {tantalizing_offer2} together?"
    - WRITING RULES: Focus on specific benefits relevant to them. Keep it direct and valuable.',
    'Following up - value reminder: {solution2}',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Follow-up video: Value of {solution2}',
    '- Keep it under 50 words total.
    - Begin with follow-up value reminder: "Hi {recipient_first_name}, following up with a video reminder about the value {solution2} brings to companies facing {challenge2}."
    - Specific benefits: "Specifically, companies like {recipient_company} typically see {campaign_social_proof2}."
    - Connect to them: "That seemed relevant to your situation."
    - Direct ask: "Worth exploring {tantalizing_offer2} together?"
    - WRITING RULES: Focus video on specific benefits relevant to them.',
    'Following up - value reminder: integrated security platform',
    'Hi Michael, following up to remind you about the value our integrated security platform brings to companies facing cybersecurity challenges.

Specifically, companies like SecureTech typically see reduced security incidents by 84% while cutting compliance costs by 52%.

That seemed relevant to your situation.

Worth exploring our comprehensive security assessment together? {cta_url}',
    'Follow-up video: Value of integrated security platform',
    'Hi Michael, following up with a video reminder about the value our integrated security platform brings to companies facing cybersecurity challenges.

Specifically, companies like SecureTech typically see reduced security incidents by 84% while cutting compliance costs by 52%.

That seemed relevant to your situation.

Worth exploring our comprehensive security assessment together? {cta_url}',
    'Rachel Thompson',
    'Michael Davis'
),
(
    'default', 
    'Test 27: Follow-up Question', 
    'Follow-up that asks relevant question about their situation',
    '- Keep it under 50 words total.
    - Begin with follow-up question: "Hi {recipient_first_name}, following up with a quick question about {challenge2} at {recipient_company}."
    - Ask specific question: "How are you currently handling this challenge?"
    - Share alternative: "Most companies we work with see {campaign_social_proof2} when they implement {solution2}."
    - Offer comparison: "Curious how our approach compares to what you''re doing. Worth discussing {tantalizing_offer2}?"
    - WRITING RULES: Ask genuine question about their situation. Show curiosity, not sales pressure.',
    'Following up - question about {challenge2}',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Follow-up video question: {challenge2}',
    '- Keep it under 50 words total.
    - Begin with follow-up question: "Hi {recipient_first_name}, following up with a quick video question about {challenge2} at {recipient_company}."
    - Ask specific question: "How are you currently handling this challenge?"
    - Share alternative: "Most companies we work with see {campaign_social_proof2} when they implement {solution2}."
    - Offer comparison: "Curious how our approach compares. Worth discussing {tantalizing_offer2}?"
    - WRITING RULES: Ask genuine question in video. Show curiosity.',
    'Following up - question about sales forecasting',
    'Hi Alex, following up with a quick question about sales forecasting at TechVenture.

How are you currently handling this challenge?

Most companies we work with see improved forecast accuracy by 79% while reducing planning time by 64% when they implement our predictive sales platform.

Curious how our approach compares to what you''re doing. Worth discussing our tailored forecasting demo? {cta_url}',
    'Follow-up video question: sales forecasting',
    'Hi Alex, following up with a quick video question about sales forecasting at TechVenture.

How are you currently handling this challenge?

Most companies we work with see improved forecast accuracy by 79% while reducing planning time by 64% when they implement our predictive sales platform.

Curious how our approach compares. Worth discussing our tailored forecasting demo? {cta_url}',
    'Emma Rodriguez',
    'Alex Johnson'
),
(
    'default', 
    'Test 28: Follow-up Assumption', 
    'Follow-up that uses assumptive language to prompt response',
    '- Keep it under 50 words total.
    - Begin with follow-up assumption: "Hi {recipient_first_name}, following up - I''m assuming {challenge2} isn''t a top priority for {recipient_company} right now."
    - Provide context: "Most companies tackle this when they''re ready to achieve {campaign_social_proof2} through {solution2}."
    - Prompt correction: "Let me know if I''m wrong about the timing."
    - Keep door open: "Either way, {tantalizing_offer2} might be worth exploring when you''re ready."
    - WRITING RULES: Use assumption to prompt clarification. Don''t sound negative about their priorities.',
    'Following up - assumption about {challenge2} priority',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Follow-up video: Priority assumption',
    '- Keep it under 50 words total.
    - Begin with follow-up assumption: "Hi {recipient_first_name}, following up - I''m assuming {challenge2} isn''t a top priority for {recipient_company} right now."
    - Provide context: "This 2-minute video explains most companies tackle this when ready to achieve {campaign_social_proof2} through {solution2}."
    - Prompt correction: "Let me know if I''m wrong about the timing."
    - Keep door open: "Either way, {tantalizing_offer2} might be worth exploring when ready."
    - WRITING RULES: Use assumption in video to prompt clarification.',
    'Following up - assumption about customer onboarding priority',
    'Hi Sophie, following up - I''m assuming customer onboarding isn''t a top priority for InnovaCorp right now.

Most companies tackle this when they''re ready to achieve reduced setup time by 73% while improving satisfaction scores by 45% through our automated onboarding platform.

Let me know if I''m wrong about the timing.

Either way, our rapid deployment program might be worth exploring when you''re ready. {cta_url}',
    'Follow-up video: Priority assumption',
    'Hi Sophie, following up - I''m assuming customer onboarding isn''t a top priority for InnovaCorp right now.

This 2-minute video explains most companies tackle this when ready to achieve reduced setup time by 73% while improving satisfaction scores by 45% through our automated onboarding platform.

Let me know if I''m wrong about the timing.

Either way, our rapid deployment program might be worth exploring when ready. {cta_url}',
    'Mark Thompson',
    'Sophie Chen'
),
(
    'default', 
    'Test 29: Follow-up Priority Check', 
    'Follow-up that asks about current priorities and challenges',
    '- Keep it under 50 words total.
    - Begin with follow-up priority inquiry: "Hi {recipient_first_name}, following up - where does {challenge2} rank on {recipient_company}''s priority list right now?"
    - Share typical timeline: "Companies usually see {campaign_social_proof2} within 90 days of implementing {solution2}."
    - Show understanding: "I know priorities shift, so just curious where this falls."
    - Offer flexibility: "Happy to discuss {tantalizing_offer2} whenever it makes sense."
    - WRITING RULES: Show genuine interest in their priorities. Be flexible and understanding.',
    'Following up - priority check: {challenge2}',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Follow-up video: Priority discussion',
    '- Keep it under 50 words total.
    - Begin with follow-up priority inquiry: "Hi {recipient_first_name}, following up - where does {challenge2} rank on {recipient_company}''s priority list right now?"
    - Share typical timeline: "This 2-minute video shows companies typically see {campaign_social_proof2} within 90 days of implementing {solution2}."
    - Show understanding: "I know priorities shift, so just curious where this falls."
    - Offer flexibility: "Happy to discuss {tantalizing_offer2} whenever it makes sense."
    - WRITING RULES: Show genuine interest in video about their priorities.',
    'Following up - priority check: infrastructure optimization',
    'Hi Daniel, following up - where does infrastructure optimization rank on CloudFirst''s priority list right now?

Companies usually see reduced cloud spend by 68% while improving performance by 34% within 90 days of implementing our cloud cost optimization platform.

I know priorities shift, so just curious where this falls.

Happy to discuss our comprehensive cost audit whenever it makes sense. {cta_url}',
    'Follow-up video: Priority discussion',
    'Hi Daniel, following up - where does infrastructure optimization rank on CloudFirst''s priority list right now?

This 2-minute video shows companies typically see reduced cloud spend by 68% while improving performance by 34% within 90 days of implementing our cloud cost optimization platform.

I know priorities shift, so just curious where this falls.

Happy to discuss our comprehensive cost audit whenever it makes sense. {cta_url}',
    'Kate Wilson',
    'Daniel Lee'
),
(
    'default', 
    'Test 30: Follow-up with Update', 
    'Follow-up that provides brief update as reason for reaching out',
    '- Keep it under 50 words total.
    - Begin with follow-up update: "Hi {recipient_first_name}, following up with a quick update since my last email about {solution2} for {recipient_company}."
    - Share recent success: "We just helped another company achieve {campaign_social_proof2} with their {challenge2} challenge."
    - Connect to them: "Thought you''d find their approach interesting since you''re facing similar issues."
    - Simple offer: "Worth a brief conversation about {tantalizing_offer2}?"
    - WRITING RULES: Make update feel relevant and recent. Connect to their specific situation.',
    'Following up - quick update on {solution2}',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Follow-up video update: Recent success',
    '- Keep it under 50 words total.
    - Begin with follow-up update: "Hi {recipient_first_name}, following up with a quick video update since my last email about {solution2} for {recipient_company}."
    - Share recent success: "We just helped another company achieve {campaign_social_proof2} with their {challenge2} challenge."
    - Connect to them: "Thought you''d find their approach interesting since you face similar issues."
    - Simple offer: "Worth a brief conversation about {tantalizing_offer2}?"
    - WRITING RULES: Make video update feel relevant and recent.',
    'Following up - quick update on marketing automation suite',
    'Hi Lisa, following up with a quick update since my last email about our marketing automation suite for GrowthLab.

We just helped another company achieve increased engagement by 89% while reducing campaign time by 76% with their email marketing challenge.

Thought you''d find their approach interesting since you''re facing similar issues.

Worth a brief conversation about our complete automation suite demo? {cta_url}',
    'Follow-up video update: Recent success',
    'Hi Lisa, following up with a quick video update since my last email about our marketing automation suite for GrowthLab.

We just helped another company achieve increased engagement by 89% while reducing campaign time by 76% with their email marketing challenge.

Thought you''d find their approach interesting since you face similar issues.

Worth a brief conversation about our complete automation suite demo? {cta_url}',
    'Ryan Garcia',
    'Lisa Martinez'
),
(
    'default', 
    'Test 31: Follow-up with Persistence', 
    'Follow-up that shows persistence while remaining respectful',
    '- Keep it under 50 words total.
    - Begin with follow-up persistence note: "Hi {recipient_first_name}, following up because I don''t want to be pushy, but I think {solution2} could really help {recipient_company} with {challenge2}."
    - Share confidence: "I''m confident you''d see {campaign_social_proof2} like our other clients."
    - Show respect: "I know you''re busy, so I''ll keep this brief."
    - Ask for chance: "Would you give me 10 minutes to show you {tantalizing_offer2}?"
    - WRITING RULES: Balance persistence with respect. Show confidence without being aggressive.',
    'Following up - don''t want to be pushy, but...',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Follow-up video: Respectful persistence',
    '- Keep it under 50 words total.
    - Begin with follow-up persistence note: "Hi {recipient_first_name}, following up because I don''t want to be pushy, but think {solution2} could really help {recipient_company} with {challenge2}."
    - Share confidence: "This 2-minute video shows why I''m confident you''d see {campaign_social_proof2} like our other clients."
    - Show respect: "I know you''re busy, so I''ll keep this brief."
    - Ask for chance: "Would you give me 10 minutes to show you {tantalizing_offer2}?"
    - WRITING RULES: Balance persistence with respect in video.',
    'Following up - don''t want to be pushy, but...',
    'Hi Chris, following up because I don''t want to be pushy, but I think our privacy compliance platform could really help your company with data privacy.

I''m confident you''d see 94% compliance automation while reducing legal review time by 81% like our other clients.

I know you''re busy, so I''ll keep this brief.

Would you give me 10 minutes to show you our compliance readiness assessment? {cta_url}',
    'Follow-up video: Respectful persistence',
    'Hi Chris, following up because I don''t want to be pushy, but think our privacy compliance platform could really help your company with data privacy.

This 2-minute video shows why I''m confident you''d see 94% compliance automation while reducing legal review time by 81% like our other clients.

I know you''re busy, so I''ll keep this brief.

Would you give me 10 minutes to show you our compliance readiness assessment? {cta_url}',
    'Nina Patel',
    'Chris Anderson'
),
(
    'default', 
    'Test 32: Follow-up Soft Close', 
    'Follow-up that uses soft closing technique to encourage response',
    '- Keep it under 50 words total.
    - Begin with follow-up soft close: "Hi {recipient_first_name}, following up - I''m sensing that {solution2} might not be a fit for {recipient_company} right now."
    - Share typical outcome: "Most companies achieve {campaign_social_proof2} when they address {challenge2}, but timing matters."
    - Offer clarification: "Should I stop reaching out, or is it just a timing issue?"
    - Keep option open: "Either way, {tantalizing_offer2} will be here when you''re ready."
    - WRITING RULES: Use soft language to prompt clarification. Give them easy out or in.',
    'Following up - sensing this might not be a fit',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Follow-up video: Soft close check',
    '- Keep it under 50 words total.
    - Begin with follow-up soft close: "Hi {recipient_first_name}, following up - I''m sensing {solution2} might not be a fit for {recipient_company} right now."
    - Share typical outcome: "This 2-minute video explains most companies achieve {campaign_social_proof2} when they address {challenge2}, but timing matters."
    - Offer clarification: "Should I stop reaching out, or is it just timing?"
    - Keep option open: "Either way, {tantalizing_offer2} will be here when ready."
    - WRITING RULES: Use soft language in video to prompt clarification.',
    'Following up - sensing this might not be a fit',
    'Hi Amanda, following up - I''m sensing that our project automation platform might not be a fit for TechSolutions right now.

Most companies achieve reduced project delays by 71% while improving team productivity by 58% when they address project management, but timing matters.

Should I stop reaching out, or is it just a timing issue?

Either way, our guaranteed results program will be here when you''re ready. {cta_url}',
    'Follow-up video: Soft close check',
    'Hi Amanda, following up - I''m sensing our project automation platform might not be a fit for TechSolutions right now.

This 2-minute video explains most companies achieve reduced project delays by 71% while improving team productivity by 58% when they address project management, but timing matters.

Should I stop reaching out, or is it just timing?

Either way, our guaranteed results program will be here when ready. {cta_url}',
    'Jake Miller',
    'Amanda Roberts'
),
(
    'default', 
    'Test 33: Follow-up Alternative Approach', 
    'Follow-up that suggests different way to engage',
    '- Keep it under 50 words total.
    - Begin with follow-up alternative: "Hi {recipient_first_name}, following up - maybe I''m approaching this wrong regarding {solution2} for {recipient_company}."
    - Acknowledge challenge: "I know {challenge2} can be complex, and companies achieve {campaign_social_proof2} through different approaches."
    - Ask for guidance: "What would be the best way to show you how {tantalizing_offer2} could help?"
    - Show flexibility: "Happy to adjust my approach to what works for you."
    - WRITING RULES: Show flexibility and willingness to adapt. Ask for their preferred approach.',
    'Following up - maybe I''m approaching this wrong',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Follow-up video: Different approach',
    '- Keep it under 50 words total.
    - Begin with follow-up alternative: "Hi {recipient_first_name}, following up - maybe I''m approaching this wrong regarding {solution2} for {recipient_company}."
    - Acknowledge challenge: "This 2-minute video acknowledges {challenge2} is complex, and companies achieve {campaign_social_proof2} through different approaches."
    - Ask for guidance: "What would be the best way to show you how {tantalizing_offer2} could help?"
    - Show flexibility: "Happy to adjust my approach to what works for you."
    - WRITING RULES: Show flexibility in video and willingness to adapt.',
    'Following up - maybe I''m approaching this wrong',
    'Hi Thomas, following up - maybe I''m approaching this wrong regarding our automated reporting suite for FinanceFlow.

I know month-end close processes can be complex, and companies achieve reduced month-end close time by 67% while improving accuracy by 94% through different approaches.

What would be the best way to show you how our executive reporting transformation package could help?

Happy to adjust my approach to what works for you. {cta_url}',
    'Follow-up video: Different approach',
    'Hi Thomas, following up - maybe I''m approaching this wrong regarding our automated reporting suite for FinanceFlow.

This 2-minute video acknowledges month-end close processes is complex, and companies achieve reduced month-end close time by 67% while improving accuracy by 94% through different approaches.

What would be the best way to show you how our executive reporting transformation package could help?

Happy to adjust my approach to what works for you. {cta_url}',
    'Sarah Kim',
    'Thomas Johnson'
),
(
    'default', 
    'Test 34: Follow-up Understanding Check', 
    'Follow-up that checks understanding of their needs',
    '- Keep it under 50 words total.
    - Begin with follow-up understanding check: "Hi {recipient_first_name}, following up - want to make sure I understand {recipient_company}''s {challenge2} situation correctly."
    - Restate perceived need: "It sounds like you''re looking for ways to achieve {campaign_social_proof2} through {solution2}."
    - Ask for confirmation: "Am I on the right track, or did I misunderstand something?"
    - Offer next step: "If I got it right, {tantalizing_offer2} might be exactly what you need."
    - WRITING RULES: Show you''ve been listening. Ask for confirmation before proceeding.',
    'Following up - want to make sure I understand correctly',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Follow-up video: Understanding check',
    '- Keep it under 50 words total.
    - Begin with follow-up understanding check: "Hi {recipient_first_name}, following up - want to make sure I understand {recipient_company}''s {challenge2} situation correctly."
    - Restate perceived need: "This 2-minute video recaps - it sounds like you''re looking to achieve {campaign_social_proof2} through {solution2}."
    - Ask for confirmation: "Am I on the right track, or did I misunderstand something?"
    - Offer next step: "If I got it right, {tantalizing_offer2} might be exactly what you need."
    - WRITING RULES: Show you''ve been listening in video.',
    'Following up - want to make sure I understand correctly',
    'Hi Patricia, following up - want to make sure I understand SecureData''s cybersecurity situation correctly.

It sounds like you''re looking for ways to achieve 89% threat reduction while improving system performance by 43% through our integrated security platform.

Am I on the right track, or did I misunderstand something?

If I got it right, our risk-free security assessment might be exactly what you need. {cta_url}',
    'Follow-up video: Understanding check',
    'Hi Patricia, following up - want to make sure I understand SecureData''s cybersecurity situation correctly.

This 2-minute video recaps - it sounds like you''re looking to achieve 89% threat reduction while improving system performance by 43% through our integrated security platform.

Am I on the right track, or did I misunderstand something?

If I got it right, our risk-free security assessment might be exactly what you need. {cta_url}',
    'Carlos Rivera',
    'Patricia Wong'
),
(
    'default', 
    'Test 35: Follow-up Next Step', 
    'Follow-up that asks what the next step should be',
    '- Keep it under 50 words total.
    - Begin with follow-up next step question: "Hi {recipient_first_name}, following up - what should the next step be regarding {solution2} for {recipient_company}?"
    - Reference value: "You''ve seen how companies achieve {campaign_social_proof2} when they address {challenge2}."
    - Ask for direction: "Do you want to explore this further, or should I check back later?"
    - Offer specific option: "I could show you {tantalizing_offer2} in a quick call."
    - WRITING RULES: Put the ball in their court. Give them control over next steps.',
    'Following up - what should the next step be?',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Follow-up video: Next steps discussion',
    '- Keep it under 50 words total.
    - Begin with follow-up next step question: "Hi {recipient_first_name}, following up - what should the next step be regarding {solution2} for {recipient_company}?"
    - Reference value: "This 2-minute video recaps how companies achieve {campaign_social_proof2} when they address {challenge2}."
    - Ask for direction: "Do you want to explore further, or should I check back later?"
    - Offer specific option: "I could show you {tantalizing_offer2} in a quick call."
    - WRITING RULES: Put control in their hands in video.',
    'Following up - what should the next step be?',
    'Hi Monica, following up - what should the next step be regarding our smart inventory system for LogisticsPro?

You''ve seen how companies achieve reduced carrying costs by 52% while improving fill rates by 78% when they address inventory management.

Do you want to explore this further, or should I check back later?

I could show you our immediate implementation program in a quick call. {cta_url}',
    'Follow-up video: Next steps discussion',
    'Hi Monica, following up - what should the next step be regarding our smart inventory system for LogisticsPro?

This 2-minute video recaps how companies achieve reduced carrying costs by 52% while improving fill rates by 78% when they address inventory management.

Do you want to explore further, or should I check back later?

I could show you our immediate implementation program in a quick call. {cta_url}',
    'David Chen',
    'Monica Garcia'
),
(
    'default', 
    'Test 36: Follow-up Check-in', 
    'Simple and brief follow-up check-in message',
    '- Keep it under 50 words total.
    - Begin with follow-up check-in: "Hi {recipient_first_name}, following up with a brief check-in about {solution2} for {recipient_company}."
    - Reference previous context: "I know addressing {challenge2} to achieve {campaign_social_proof2} takes planning."
    - Show patience: "No rush on your end - just wanted to stay on your radar."
    - Keep door open: "Let me know when you''d like to discuss {tantalizing_offer2}."
    - WRITING RULES: Keep it very brief and low-pressure. Show patience and understanding.',
    'Following up - just checking in',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Follow-up video check-in: Staying connected',
    '- Keep it under 50 words total.
    - Begin with follow-up check-in: "Hi {recipient_first_name}, following up with a quick video check-in about {solution2} for {recipient_company}."
    - Reference previous context: "I know addressing {challenge2} to achieve {campaign_social_proof2} takes planning."
    - Show patience: "No rush on your end - just wanted to stay on your radar."
    - Keep door open: "Let me know when you''d like to discuss {tantalizing_offer2}."
    - WRITING RULES: Keep video brief and low-pressure.',
    'Following up - just checking in',
    'Hi Rachel, following up with a brief check-in about our AI customer service platform for ServiceFirst.

I know addressing customer service efficiency to achieve 81% reduced response times while improving satisfaction by 67% takes planning.

No rush on your end - just wanted to stay on your radar.

Let me know when you''d like to discuss our pilot program. {cta_url}',
    'Follow-up video check-in: Staying connected',
    'Hi Rachel, following up with a quick video check-in about our AI customer service platform for ServiceFirst.

I know addressing customer service efficiency to achieve 81% reduced response times while improving satisfaction by 67% takes planning.

No rush on your end - just wanted to stay on your radar.

Let me know when you''d like to discuss our pilot program. {cta_url}',
    'Jordan Smith',
    'Rachel Davis'
),
(
    'default', 
    'Test 37: Follow-up Status Update', 
    'Follow-up that asks for status update on their situation',
    '- Keep it under 50 words total.
    - Begin with follow-up status inquiry: "Hi {recipient_first_name}, following up - any updates on the {challenge2} situation at {recipient_company}?"
    - Reference timeline: "Last we spoke, you were evaluating options for achieving {campaign_social_proof2} through {solution2}."
    - Show continued interest: "Still happy to help if the timing is right."
    - Offer assistance: "Would {tantalizing_offer2} still be valuable to explore?"
    - WRITING RULES: Reference previous conversation. Show continued availability without pressure.',
    'Following up - any updates on {challenge2}?',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Follow-up video: Status update request',
    '- Keep it under 50 words total.
    - Begin with follow-up status inquiry: "Hi {recipient_first_name}, following up - any updates on the {challenge2} situation at {recipient_company}?"
    - Reference timeline: "This 2-minute video references our last conversation about evaluating options for achieving {campaign_social_proof2} through {solution2}."
    - Show continued interest: "Still happy to help if timing is right."
    - Offer assistance: "Would {tantalizing_offer2} still be valuable to explore?"
    - WRITING RULES: Reference previous conversation in video.',
    'Following up - any updates on digital transformation?',
    'Hi Kevin, following up - any updates on the digital transformation situation at TechAdvance?

Last we spoke, you were evaluating options for achieving 54% faster processes while reducing operational costs by 39% through our digital transformation platform.

Still happy to help if the timing is right.

Would our rapid transformation package still be valuable to explore? {cta_url}',
    'Follow-up video: Status update request',
    'Hi Kevin, following up - any updates on the digital transformation situation at TechAdvance?

This 2-minute video references our last conversation about evaluating options for achieving 54% faster processes while reducing operational costs by 39% through our digital transformation platform.

Still happy to help if timing is right.

Would our rapid transformation package still be valuable to explore? {cta_url}',
    'Ashley Taylor',
    'Kevin Brown'
),
(
    'default', 
    'Test 38: Simple Follow-up', 
    'Straightforward follow-up without complications',
    '- Keep it under 50 words total.
    - Begin with simple follow-up: "Hi {recipient_first_name}, following up on {solution2} for {recipient_company}."
    - State value simply: "Companies using our approach typically see {campaign_social_proof2} when tackling {challenge2}."
    - Make simple ask: "Interested in learning more?"
    - Provide easy option: "I can show you {tantalizing_offer2} in 15 minutes."
    - WRITING RULES: Keep it extremely simple and direct. No fancy techniques or complexity.',
    'Following up on {solution2}',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Follow-up video: Simple and direct',
    '- Keep it under 50 words total.
    - Begin with simple follow-up: "Hi {recipient_first_name}, following up on {solution2} for {recipient_company}."
    - State value simply: "This 2-minute video shows companies typically see {campaign_social_proof2} when tackling {challenge2}."
    - Make simple ask: "Interested in learning more?"
    - Provide easy option: "I can show you {tantalizing_offer2} in 15 minutes."
    - WRITING RULES: Keep video extremely simple and direct.',
    'Following up on HR automation suite',
    'Hi Stephanie, following up on our HR automation suite for HRTech.

Companies using our approach typically see 79% reduction in hiring time while improving candidate quality scores by 58% when tackling HR automation.

Interested in learning more?

I can show you our accelerated onboarding package in 15 minutes. {cta_url}',
    'Follow-up video: Simple and direct',
    'Hi Stephanie, following up on our HR automation suite for HRTech.

This 2-minute video shows companies typically see 79% reduction in hiring time while improving candidate quality scores by 58% when tackling HR automation.

Interested in learning more?

I can show you our accelerated onboarding package in 15 minutes. {cta_url}',
    'Marcus Johnson',
    'Stephanie Miller'
),
(
    'default', 
    'Test 39: Follow-up Attention Getter', 
    'Follow-up that uses attention-getting opener',
    '- Keep it under 50 words total.
    - Begin with follow-up attention getter: "Hi {recipient_first_name}, following up - this might be the most important email about {challenge2} you''ll read today."
    - Justify the claim: "Companies implementing {solution2} are achieving {campaign_social_proof2} consistently."
    - Connect to them: "Given {recipient_company}''s size and situation, you could see similar results."
    - Strong call to action: "Worth 10 minutes to discuss {tantalizing_offer2}?"
    - WRITING RULES: Back up bold opener with substance. Make claim believable and relevant.',
    'Following up - most important email about {challenge2}',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Follow-up video: Important message about {challenge2}',
    '- Keep it under 50 words total.
    - Begin with follow-up attention getter: "Hi {recipient_first_name}, following up - this might be the most important video about {challenge2} you''ll watch today."
    - Justify the claim: "Companies implementing {solution2} are achieving {campaign_social_proof2} consistently."
    - Connect to them: "Given {recipient_company}''s size, you could see similar results."
    - Strong call to action: "Worth 10 minutes to discuss {tantalizing_offer2}?"
    - WRITING RULES: Back up bold opener in video with substance.',
    'Following up - most important email about sales intelligence',
    'Hi Gregory, following up - this might be the most important email about sales intelligence you''ll read today.

Companies implementing our sales intelligence platform are achieving improved close rates by 64% while reducing sales cycle time by 47% consistently.

Given RevenueCorp''s size and situation, you could see similar results.

Worth 10 minutes to discuss our complete pipeline transformation program? {cta_url}',
    'Follow-up video: Important message about sales intelligence',
    'Hi Gregory, following up - this might be the most important video about sales intelligence you''ll watch today.

Companies implementing our sales intelligence platform are achieving improved close rates by 64% while reducing sales cycle time by 47% consistently.

Given RevenueCorp''s size, you could see similar results.

Worth 10 minutes to discuss our complete pipeline transformation program? {cta_url}',
    'Vanessa Lee',
    'Gregory Wilson'
),
(
    'default', 
    'Test 40: Follow-up Polite Nudge', 
    'Follow-up with polite and respectful nudge for response',
    '- Keep it under 50 words total.
    - Begin with follow-up polite nudge: "Hi {recipient_first_name}, following up - I don''t want to be a pest, but wanted to follow up about {solution2} for {recipient_company}."
    - Reference value: "The potential to achieve {campaign_social_proof2} through addressing {challenge2} seemed relevant to your goals."
    - Show understanding: "I know these decisions take time."
    - Respectful ask: "Any thoughts on exploring {tantalizing_offer2} together?"
    - WRITING RULES: Be genuinely polite and respectful. Acknowledge their decision-making process.',
    'Following up - don''t want to be a pest, but...',
    'exclude_first_email',
    'send_email_2',
    FALSE,
    'Follow-up video: Polite nudge',
    '- Keep it under 50 words total.
    - Begin with follow-up polite nudge: "Hi {recipient_first_name}, following up - I don''t want to be a pest, but wanted to follow up about {solution2} for {recipient_company}."
    - Reference value: "This 2-minute video explains how achieving {campaign_social_proof2} through addressing {challenge2} seemed relevant to your goals."
    - Show understanding: "I know these decisions take time."
    - Respectful ask: "Any thoughts on exploring {tantalizing_offer2} together?"
    - WRITING RULES: Be genuinely polite and respectful in video.',
    'Following up - don''t want to be a pest, but...',
    'Hi Benjamin, following up - I don''t want to be a pest, but wanted to follow up about our workflow automation platform for ProcessFlow.

The potential to achieve reduced manual tasks by 73% while improving accuracy by 86% through addressing workflow automation seemed relevant to your goals.

I know these decisions take time.

Any thoughts on exploring our rapid deployment package together? {cta_url}',
    'Follow-up video: Polite nudge',
    'Hi Benjamin, following up - I don''t want to be a pest, but wanted to follow up about our workflow automation platform for ProcessFlow.

This 2-minute video explains how achieving reduced manual tasks by 73% while improving accuracy by 86% through addressing workflow automation seemed relevant to your goals.

I know these decisions take time.

Any thoughts on exploring our rapid deployment package together? {cta_url}',
    'Crystal Anderson',
    'Benjamin Clark'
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
    'Follow-up Test 41: Third Time''s the Charm', 
    'Uses rule of three psychology with shorter, direct approach',
    '- Keep it under 40 words total.
    - Begin with genuine attempt: "Hi {recipient_first_name},\n\nTrying again because I''d love to work with {recipient_company} on {solution3}."
    - Direct value statement: "Companies are achieving {campaign_social_proof3} in 30 days."
    - Simple ask: "Worth 5 minutes to discuss {tantalizing_offer3}?"
    - Create urgency: "I can only hold spots for a few more clients this quarter."
    - WRITING RULES: Be direct and confident. Use "rule of three" psychology. Create scarcity around your availability.',
    'Follow-up: Third time''s the charm',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    'Follow-up video: Third attempt',
    '- Keep it under 40 words total.
    - Begin with genuine attempt: "Hi {recipient_first_name},\n\nTrying again with a quick video because I''d love to work with {recipient_company} on {solution3}."
    - Direct value statement: "90-second video shows companies achieving {campaign_social_proof3} in 30 days."
    - Simple ask: "Worth watching to discuss {tantalizing_offer3}?"
    - Create urgency: "I can only take a few more clients this quarter."
    - WRITING RULES: Be direct in video. Use "third attempt" psychology. Create scarcity.',
    'Follow-up: Third time''s the charm',
    'Hi Sarah,

Trying again because I''d love to work with TechFlow on our AI lead scoring platform.

Companies are achieving 67% more qualified leads while reducing cost per lead by 43% in 30 days.

Worth 5 minutes to discuss our free lead audit?

I can only hold spots for a few more clients this quarter. {cta_url}',
    'Follow-up video: Third attempt',
    'Hi Sarah,

Trying again with a quick video because I''d love to work with TechFlow on our AI lead scoring platform.

90-second video shows companies achieving 67% more qualified leads while reducing cost per lead by 43% in 30 days.

Worth watching to discuss our free lead audit?

I can only take a few more clients this quarter. {cta_url}',
    'Mike Johnson',
    'Sarah Chen'
),
(
    'default', 
    'Follow-up Test 42: Limited Availability', 
    'Creates natural scarcity with honest capacity limits',
    '- Keep it under 40 words total.
    - Begin naturally: "Hi {recipient_first_name},\n\nFollowing up again because I genuinely think {solution3} could help {recipient_company}."
    - State the reality: "We''re almost fully booked until Q1."
    - Share quick proof: "Recent client achieved {campaign_social_proof3} in record time."
    - Natural offer: "Can we discuss {tantalizing_offer3} while I still have capacity?"
    - WRITING RULES: Sound natural and honest about capacity. Avoid fake urgency language.',
    'Follow-up: Quick availability update',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    'Follow-up video: Availability update',
    '- Keep it under 40 words total.
    - Begin naturally: "Hi {recipient_first_name},\n\nFollowing up again with a video because I genuinely think {solution3} could help {recipient_company}."
    - State the reality: "We''re almost fully booked until Q1."
    - Share quick proof: "Video shows recent client achieved {campaign_social_proof3} in record time."
    - Natural offer: "Can we discuss {tantalizing_offer3} while I still have capacity?"
    - WRITING RULES: Sound natural about capacity limits. Avoid fake urgency language.',
    'Follow-up: Quick availability update',
    'Hi David,

Following up again because I genuinely think our predictive churn analytics could help CloudTech.

We''re almost fully booked until Q1.

Recent client achieved 45% churn reduction while increasing customer lifetime value by 62% in record time.

Can we discuss our free churn assessment while I still have capacity? {cta_url}',
    'Follow-up video: Availability update',
    'Hi David,

90-second video about our predictive churn analytics availability for CloudTech.

We''re almost fully booked until Q1.

Video shows recent client achieved 45% churn reduction while increasing customer lifetime value by 62% in record time.

Can we discuss our free churn assessment while I still have capacity? {cta_url}',
    'Lisa Rodriguez',
    'David Kim'
),
(
    'default', 
    'Follow-up Test 43: Simple Yes/No', 
    'Forces binary decision with minimal friction',
    '- Keep it under 40 words total.
    - Begin with direct question: "Hi {recipient_first_name},\n\nSimple yes or no question:"
    - State the question: "Do you want to see how {recipient_company} could achieve {campaign_social_proof3} with {solution3}?"
    - Provide options: "Yes = I''ll show you {tantalizing_offer3}. No = I''ll stop emailing."
    - Close simply: "Just reply Y or N."
    - WRITING RULES: Make decision binary and easy. Remove friction from response. Give clear consequences for each choice.',
    'Follow-up: Simple yes or no question',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    'Follow-up video: Yes or no decision',
    '- Keep it under 40 words total.
    - Begin with direct question: "Hi {recipient_first_name},\n\nSimple yes/no question in this 90-second video:"
    - State the question: "Do you want to see how {recipient_company} could achieve {campaign_social_proof3} with {solution3}?"
    - Provide options: "Yes = I''ll show you {tantalizing_offer3}. No = I''ll stop emailing."
    - Close simply: "Just reply Y or N to this video."
    - WRITING RULES: Make decision binary in video. Remove friction from response.',
    'Follow-up: Simple yes or no question',
    'Hi Jennifer,

Simple yes or no question:

Do you want to see how DataCorp could achieve 78% faster decision-making while reducing reporting errors by 91% with our real-time analytics dashboard?

Yes = I''ll show you our complimentary analytics audit. No = I''ll stop emailing.

Just reply Y or N. {cta_url}',
    'Follow-up video: Yes or no decision',
    'Hi Jennifer,

Simple yes/no question in this 90-second video:

Do you want to see how DataCorp could achieve 78% faster decision-making while reducing reporting errors by 91% with our real-time analytics dashboard?

Yes = I''ll show you our complimentary analytics audit. No = I''ll stop emailing.

Just reply Y or N to this video. {cta_url}',
    'Carlos Martinez',
    'Jennifer Wong'
),
(
    'default', 
    'Follow-up Test 44: Curiosity Hook', 
    'Uses curiosity gap to force engagement',
    '- Keep it under 40 words total.
    - Begin with curiosity: "Hi {recipient_first_name},\n\nI discovered something surprising about {challenge2} that affects {recipient_company}."
    - Create gap: "Can''t share details in email, but it explains why companies achieve {campaign_social_proof3} with {solution3}."
    - Hook them: "Worth a 5-minute call to share {tantalizing_offer3} and this insight?"
    - WRITING RULES: Create genuine curiosity without being clickbait. Make the "discovery" feel valuable and urgent.',
    'Follow-up: Discovered something surprising',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    'Follow-up video: Surprising discovery',
    '- Keep it under 40 words total.
    - Begin with curiosity: "Hi {recipient_first_name},\n\nI discovered something surprising about {challenge2} affecting {recipient_company}."
    - Create gap: "This 90-second video hints at why companies achieve {campaign_social_proof3} with {solution3}."
    - Hook them: "Worth watching to discuss {tantalizing_offer3} and this full insight?"
    - WRITING RULES: Create curiosity in video without being clickbait. Make discovery feel valuable.',
    'Follow-up: Discovered something surprising',
    'Hi Robert,

I discovered something surprising about inventory management that affects RetailMax.

Can''t share details in email, but it explains why companies achieve 68% fewer stockouts while cutting costs by 34% with our AI optimization platform.

Worth a 5-minute call to share our free inventory audit and this insight? {cta_url}',
    'Follow-up video: Surprising discovery',
    'Hi Robert,

I discovered something surprising about inventory management affecting RetailMax.

This 90-second video hints at why companies achieve 68% fewer stockouts while cutting costs by 34% with our AI optimization platform.

Worth watching to discuss our free inventory audit and this full insight? {cta_url}',
    'Amanda Foster',
    'Robert Chen'
),
(
    'default', 
    'Follow-up Test 45: Competitor Alert', 
    'Uses competitive pressure for urgency',
    '- Keep it under 40 words total.
    - Begin with alert: "Hi {recipient_first_name},\n\nHeads up - your competitors are moving fast on {challenge2}."
    - Create urgency: "Three companies in your space implemented {solution3} this month and achieved {campaign_social_proof3}."
    - Competitive angle: "Don''t get left behind. Can we discuss {tantalizing_offer3} this week?"
    - WRITING RULES: Use competitive pressure respectfully. Create urgency around market movement. Don''t name specific competitors.',
    'Follow-up: Competitors moving fast',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    'Follow-up video: Competitive movement',
    '- Keep it under 40 words total.
    - Begin with alert: "Hi {recipient_first_name},\n\nHeads up - 90-second video on competitors moving fast on {challenge2}."
    - Create urgency: "Video shows three companies in your space implemented {solution3} and achieved {campaign_social_proof3}."
    - Competitive angle: "Don''t get left behind. Can we discuss {tantalizing_offer3} this week?"
    - WRITING RULES: Use competitive pressure in video. Create urgency around market movement.',
    'Follow-up: Competitors moving fast',
    'Hi Jessica,

Heads up - your competitors are moving fast on marketing automation.

Three companies in your space implemented our platform this month and achieved 56% higher conversion while reducing manual work by 73%.

Don''t get left behind. Can we discuss our quick-start implementation this week? {cta_url}',
    'Follow-up video: Competitive movement',
    'Hi Jessica,

Heads up - 90-second video on competitors moving fast on marketing automation.

Video shows three companies in your space implemented our platform and achieved 56% higher conversion while reducing manual work by 73%.

Don''t get left behind. Can we discuss our quick-start implementation this week? {cta_url}',
    'Tony Williams',
    'Jessica Park'
),
(
    'default', 
    'Follow-up Test 46: Social Proof Bomb', 
    'Overwhelms with social proof to build FOMO',
    '- Keep it under 40 words total.
    - Begin with proof: "Hi {recipient_first_name},\n\nQuick update: 12 companies chose {solution3} this month."
    - Stack proof: "All achieving {campaign_social_proof3}. Industry momentum is building fast."
    - Create FOMO: "Don''t be the only one missing out. Ready to discuss {tantalizing_offer3}?"
    - WRITING RULES: Stack multiple proof points quickly. Create momentum feeling. Use FOMO psychology effectively.',
    'Follow-up: 12 companies this month',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    'Follow-up video: Industry momentum',
    '- Keep it under 40 words total.
    - Begin with proof: "Hi {recipient_first_name},\n\nQuick 90-second video: 12 companies chose {solution3} this month."
    - Stack proof: "Video shows all achieving {campaign_social_proof3}. Industry momentum building fast."
    - Create FOMO: "Don''t be the only one missing out. Ready to discuss {tantalizing_offer3}?"
    - WRITING RULES: Stack proof points in video. Create momentum feeling. Use FOMO effectively.',
    'Follow-up: 12 companies this month',
    'Hi Michael,

Quick update: 12 companies chose our integrated security platform this month.

All achieving 84% fewer security incidents while cutting compliance costs by 52%. Industry momentum is building fast.

Don''t be the only one missing out. Ready to discuss our comprehensive security assessment? {cta_url}',
    'Follow-up video: Industry momentum',
    'Hi Michael,

Quick 90-second video: 12 companies chose our integrated security platform this month.

Video shows all achieving 84% fewer security incidents while cutting compliance costs by 52%. Industry momentum building fast.

Don''t be the only one missing out. Ready to discuss our comprehensive security assessment? {cta_url}',
    'Rachel Thompson',
    'Michael Davis'
),
(
    'default', 
    'Follow-up Test 47: Vulnerable Honesty', 
    'Uses vulnerability to create human connection',
    '- Keep it under 40 words total.
    - Begin with honesty: "Hi {recipient_first_name},\n\nI''ll be honest - I''m confused why you haven''t responded."
    - Show vulnerability: "Our {solution3} helps companies achieve {campaign_social_proof3}. Seems like a perfect fit."
    - Direct ask: "What am I missing? Should we discuss {tantalizing_offer3} or should I move on?"
    - WRITING RULES: Be genuinely vulnerable, not manipulative. Show confusion, not frustration. Ask for clarification.',
    'Follow-up: Honestly confused',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    'Follow-up video: Honest confusion',
    '- Keep it under 40 words total.
    - Begin with honesty: "Hi {recipient_first_name},\n\nI''ll be honest - 90-second video about my confusion on your lack of response."
    - Show vulnerability: "Our {solution3} helps companies achieve {campaign_social_proof3}. Seems perfect for {recipient_company}."
    - Direct ask: "What am I missing? Should we discuss {tantalizing_offer3} or should I move on?"
    - WRITING RULES: Be genuinely vulnerable in video, not manipulative. Show confusion.',
    'Follow-up: Honestly confused',
    'Hi Alex,

I''ll be honest - I''m confused why you haven''t responded.

Our predictive sales platform helps companies achieve 79% better forecast accuracy while reducing planning time by 64%. Seems like a perfect fit.

What am I missing? Should we discuss our tailored forecasting demo or should I move on? {cta_url}',
    'Follow-up video: Honest confusion',
    'Hi Alex,

I''ll be honest - 90-second video about my confusion on your lack of response.

Our predictive sales platform helps companies achieve 79% better forecast accuracy while reducing planning time by 64%. Seems perfect for TechVenture.

What am I missing? Should we discuss our tailored forecasting demo or should I move on? {cta_url}',
    'Emma Rodriguez',
    'Alex Johnson'
),
(
    'default', 
    'Follow-up Test 48: Assumption Reversal', 
    'Assumes they''re not ready and uses reverse psychology',
    '- Keep it under 40 words total.
    - Begin with assumption: "Hi {recipient_first_name},\n\nI''m assuming {recipient_company} isn''t ready for {campaign_social_proof3} improvements yet."
    - Reverse psychology: "Most companies wait until problems get worse before trying {solution3}."
    - Challenge them: "Maybe I''m wrong about {recipient_company}''s readiness for {tantalizing_offer3}?"
    - WRITING RULES: Use reverse psychology subtly. Challenge their readiness, not capability. Make them want to prove you wrong.',
    'Follow-up: Assuming you''re not ready',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    'Follow-up video: Readiness assumption',
    '- Keep it under 40 words total.
    - Begin with assumption: "Hi {recipient_first_name},\n\n90-second video assuming {recipient_company} isn''t ready for {campaign_social_proof3} improvements."
    - Reverse psychology: "Most companies wait until problems worsen before trying {solution3}."
    - Challenge them: "Maybe I''m wrong about {recipient_company}''s readiness for {tantalizing_offer3}?"
    - WRITING RULES: Use reverse psychology in video. Challenge readiness, not capability.',
    'Follow-up: Assuming you''re not ready',
    'Hi Sophie,

I''m assuming InnovaCorp isn''t ready for 73% faster customer onboarding while improving satisfaction by 45% improvements yet.

Most companies wait until problems get worse before trying our automated onboarding platform.

Maybe I''m wrong about InnovaCorp''s readiness for our rapid deployment program? {cta_url}',
    'Follow-up video: Readiness assumption',
    'Hi Sophie,

90-second video assuming InnovaCorp isn''t ready for 73% faster customer onboarding while improving satisfaction by 45% improvements.

Most companies wait until problems worsen before trying our automated onboarding platform.

Maybe I''m wrong about InnovaCorp''s readiness for our rapid deployment program? {cta_url}',
    'Mark Thompson',
    'Sophie Chen'
),
(
    'default', 
    'Follow-up Test 49: Pattern Interrupt', 
    'Breaks expected pattern to grab attention',
    '- Keep it under 40 words total.
    - Begin with interrupt: "Hi {recipient_first_name},\n\nForget everything I said about {solution3}."
    - Create confusion: "I was thinking too small. The real opportunity is {campaign_social_proof3} PLUS market domination."
    - Bigger vision: "Can we discuss the bigger picture with {tantalizing_offer3}?"
    - WRITING RULES: Break their expectation completely. Escalate the opportunity size. Make this feel like a revelation.',
    'Follow-up: Forget everything I said',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    'Follow-up video: Pattern break',
    '- Keep it under 40 words total.
    - Begin with interrupt: "Hi {recipient_first_name},\n\nForget everything I said about {solution3} - new 90-second video."
    - Create confusion: "I was thinking too small. Real opportunity is {campaign_social_proof3} PLUS market domination."
    - Bigger vision: "Can we discuss the bigger picture with {tantalizing_offer3}?"
    - WRITING RULES: Break expectation in video. Escalate opportunity size. Make feel like revelation.',
    'Follow-up: Forget everything I said',
    'Hi Daniel,

Forget everything I said about our cloud optimization platform.

I was thinking too small. The real opportunity is 68% cost savings while improving performance by 34% PLUS market domination.

Can we discuss the bigger picture with our comprehensive cost audit? {cta_url}',
    'Follow-up video: Pattern break',
    'Hi Daniel,

Forget everything I said about our cloud optimization platform - new 90-second video.

I was thinking too small. Real opportunity is 68% cost savings while improving performance by 34% PLUS market domination.

Can we discuss the bigger picture with our comprehensive cost audit? {cta_url}',
    'Kate Wilson',
    'Daniel Lee'
),
(
    'default', 
    'Follow-up Test 50: Time Scarcity', 
    'Creates urgency around limited time availability',
    '- Keep it under 40 words total.
    - Begin with scarcity: "Hi {recipient_first_name},\n\nI have exactly 3 consultation slots left this month."
    - Show value: "Companies achieving {campaign_social_proof3} with {solution3} get priority scheduling."
    - Urgent ask: "Want one of the remaining spots for {tantalizing_offer3}?"
    - WRITING RULES: Create genuine scarcity around your time. Make the consultation feel valuable and exclusive.',
    'Follow-up: 3 slots left this month',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    'Follow-up video: Limited availability',
    '- Keep it under 40 words total.
    - Begin with scarcity: "Hi {recipient_first_name},\n\n90-second video: I have exactly 3 consultation slots left this month."
    - Show value: "Companies achieving {campaign_social_proof3} with {solution3} get priority scheduling."
    - Urgent ask: "Want one of the remaining spots for {tantalizing_offer3}?"
    - WRITING RULES: Create scarcity around time in video. Make consultation feel exclusive.',
    'Follow-up: 3 slots left this month',
    'Hi Lisa,

I have exactly 3 consultation slots left this month.

Companies achieving 89% higher email engagement while reducing campaign time by 76% with our automation suite get priority scheduling.

Want one of the remaining spots for our complete automation demo? {cta_url}',
    'Follow-up video: Limited availability',
    'Hi Lisa,

90-second video: I have exactly 3 consultation slots left this month.

Companies achieving 89% higher email engagement while reducing campaign time by 76% with our automation suite get priority scheduling.

Want one of the remaining spots for our complete automation demo? {cta_url}',
    'Ryan Garcia',
    'Lisa Martinez'
),
(
    'default', 
    'Follow-up Test 51: Direct Challenge', 
    'Challenges them to respond with direct question',
    '- Keep it under 40 words total.
    - Begin with challenge: "Hi {recipient_first_name},\n\nDirect question: Are you actually interested in achieving {campaign_social_proof3}?"
    - Create pressure: "Because if so, {solution3} is the answer and I can show you {tantalizing_offer3}."
    - Force decision: "If not, just say so and I''ll focus elsewhere."
    - WRITING RULES: Be direct but respectful. Force them to make a decision. Don''t be aggressive, be clear.',
    'Follow-up: Are you actually interested?',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    'Follow-up video: Direct challenge',
    '- Keep it under 40 words total.
    - Begin with challenge: "Hi {recipient_first_name},\n\nDirect question in this 90-second video: Are you actually interested in achieving {campaign_social_proof3}?"
    - Create pressure: "Because if so, {solution3} is the answer and I can show you {tantalizing_offer3}."
    - Force decision: "If not, just say so and I''ll focus elsewhere."
    - WRITING RULES: Be direct in video but respectful. Force decision without aggression.',
    'Follow-up: Are you actually interested?',
    'Hi Chris,

Direct question: Are you actually interested in achieving 94% compliance automation while reducing legal review time by 81%?

Because if so, our privacy compliance platform is the answer and I can show you our compliance readiness assessment.

If not, just say so and I''ll focus elsewhere. {cta_url}',
    'Follow-up video: Direct challenge',
    'Hi Chris,

Direct question in this 90-second video: Are you actually interested in achieving 94% compliance automation while reducing legal review time by 81%?

Because if so, our privacy compliance platform is the answer and I can show you our compliance readiness assessment.

If not, just say so and I''ll focus elsewhere. {cta_url}',
    'Nina Patel',
    'Chris Anderson'
),
(
    'default', 
    'Follow-up Test 52: ROI Ultimatum', 
    'Presents compelling ROI with urgency',
    '- Keep it under 40 words total.
    - Begin with ROI: "Hi {recipient_first_name},\n\nQuick math: {recipient_company} could save $200K annually achieving {campaign_social_proof3}."
    - Show urgency: "Every month you delay costs $16K in missed opportunities."
    - Action offer: "Ready to discuss {tantalizing_offer3} and stop losing money?"
    - WRITING RULES: Use specific financial numbers. Make the cost of inaction clear. Create mathematical urgency.',
    'Follow-up: You''re losing $16K monthly',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    'Follow-up video: ROI reality check',
    '- Keep it under 40 words total.
    - Begin with ROI: "Hi {recipient_first_name},\n\n90-second video: quick math on {recipient_company} saving $200K annually achieving {campaign_social_proof3}."
    - Show urgency: "Every month you delay costs $16K in missed opportunities."
    - Action offer: "Ready to discuss {tantalizing_offer3} and stop losing money?"
    - WRITING RULES: Use specific financial numbers in video. Make cost of inaction clear.',
    'Follow-up: You''re losing $16K monthly',
    'Hi Amanda,

Quick math: TechSolutions could save $200K annually achieving 71% fewer project delays while improving team productivity by 58%.

Every month you delay costs $16K in missed opportunities.

Ready to discuss our guaranteed results program and stop losing money? {cta_url}',
    'Follow-up video: ROI reality check',
    'Hi Amanda,

90-second video: quick math on TechSolutions saving $200K annually achieving 71% fewer project delays while improving team productivity by 58%.

Every month you delay costs $16K in missed opportunities.

Ready to discuss our guaranteed results program and stop losing money? {cta_url}',
    'Jake Miller',
    'Amanda Roberts'
),
(
    'default', 
    'Follow-up Test 53: Peer Pressure', 
    'Uses peer comparison for motivation',
    '- Keep it under 40 words total.
    - Begin with peer comparison: "Hi {recipient_first_name},\n\nYour peers are getting ahead while {recipient_company} hesitates."
    - Show peer success: "Five similar companies achieved {campaign_social_proof3} with {solution3} this quarter."
    - Create urgency: "Don''t fall behind. Ready for {tantalizing_offer3}?"
    - WRITING RULES: Use peer comparison respectfully. Create urgency around competitive position. Don''t name specific companies.',
    'Follow-up: Your peers are getting ahead',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    'Follow-up video: Peer comparison',
    '- Keep it under 40 words total.
    - Begin with peer comparison: "Hi {recipient_first_name},\n\n90-second video: your peers are getting ahead while {recipient_company} hesitates."
    - Show peer success: "Five similar companies achieved {campaign_social_proof3} with {solution3} this quarter."
    - Create urgency: "Don''t fall behind. Ready for {tantalizing_offer3}?"
    - WRITING RULES: Use peer comparison in video respectfully. Create urgency around position.',
    'Follow-up: Your peers are getting ahead',
    'Hi Thomas,

Your peers are getting ahead while FinanceFlow hesitates.

Five similar companies achieved 67% faster month-end close while improving accuracy by 94% with our automated reporting suite this quarter.

Don''t fall behind. Ready for our executive reporting transformation? {cta_url}',
    'Follow-up video: Peer comparison',
    'Hi Thomas,

90-second video: your peers are getting ahead while FinanceFlow hesitates.

Five similar companies achieved 67% faster month-end close while improving accuracy by 94% with our automated reporting suite this quarter.

Don''t fall behind. Ready for our executive reporting transformation? {cta_url}',
    'Sarah Kim',
    'Thomas Johnson'
),
(
    'default', 
    'Follow-up Test 54: Success Guarantee', 
    'Removes risk with strong guarantee',
    '- Keep it under 40 words total.
    - Begin with guarantee: "Hi {recipient_first_name},\n\nI''m so confident {solution3} will help {recipient_company} achieve {campaign_social_proof3}, I guarantee it."
    - Remove risk: "No results, no payment. Zero risk."
    - Simple ask: "What''s holding you back from {tantalizing_offer3} now?"
    - WRITING RULES: Make guarantee strong and clear. Remove all perceived risk. Challenge remaining objections.',
    'Follow-up: I guarantee the results',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    'Follow-up video: Results guarantee',
    '- Keep it under 40 words total.
    - Begin with guarantee: "Hi {recipient_first_name},\n\n90-second video: I''m so confident {solution3} will help {recipient_company} achieve {campaign_social_proof3}, I guarantee it."
    - Remove risk: "No results, no payment. Zero risk."
    - Simple ask: "What''s holding you back from {tantalizing_offer3} now?"
    - WRITING RULES: Make guarantee strong in video. Remove all perceived risk.',
    'Follow-up: I guarantee the results',
    'Hi Patricia,

I''m so confident our integrated security platform will help SecureData achieve 89% threat reduction while improving performance by 43%, I guarantee it.

No results, no payment. Zero risk.

What''s holding you back from our risk-free security assessment now? {cta_url}',
    'Follow-up video: Results guarantee',
    'Hi Patricia,

90-second video: I''m so confident our integrated security platform will help SecureData achieve 89% threat reduction while improving performance by 43%, I guarantee it.

No results, no payment. Zero risk.

What''s holding you back from our risk-free security assessment now? {cta_url}',
    'Carlos Rivera',
    'Patricia Wong'
),
(
    'default', 
    'Follow-up Test 55: Missed Opportunity', 
    'Highlights what they''re missing by not responding',
    '- Keep it under 40 words total.
    - Begin with loss: "Hi {recipient_first_name},\n\nWhile you''ve been silent, {recipient_company} has missed opportunities to achieve {campaign_social_proof3}."
    - Quantify loss: "That''s potentially $50K in value lost."
    - Recovery offer: "Not too late to recover with {tantalizing_offer3}. Interested?"
    - WRITING RULES: Quantify the opportunity cost. Make recovery seem possible. Use loss aversion psychology.',
    'Follow-up: You''ve missed $50K in value',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    'Follow-up video: Missed opportunities',
    '- Keep it under 40 words total.
    - Begin with loss: "Hi {recipient_first_name},\n\n90-second video: while you''ve been silent, {recipient_company} missed opportunities to achieve {campaign_social_proof3}."
    - Quantify loss: "That''s potentially $50K in value lost."
    - Recovery offer: "Not too late to recover with {tantalizing_offer3}. Interested?"
    - WRITING RULES: Quantify opportunity cost in video. Make recovery seem possible.',
    'Follow-up: You''ve missed $50K in value',
    'Hi Monica,

While you''ve been silent, LogisticsPro has missed opportunities to achieve 52% lower carrying costs while improving fill rates by 78%.

That''s potentially $50K in value lost.

Not too late to recover with our immediate implementation program. Interested? {cta_url}',
    'Follow-up video: Missed opportunities',
    'Hi Monica,

90-second video: while you''ve been silent, LogisticsPro missed opportunities to achieve 52% lower carrying costs while improving fill rates by 78%.

That''s potentially $50K in value lost.

Not too late to recover with our immediate implementation program. Interested? {cta_url}',
    'David Chen',
    'Monica Garcia'
),
(
    'default', 
    'Follow-up Test 56: Momentum Building', 
    'Shows growing momentum to create FOMO',
    '- Keep it under 40 words total.
    - Begin with momentum: "Hi {recipient_first_name},\n\nMomentum is building fast around {solution3}."
    - Show growth: "This week alone: 4 new clients achieving {campaign_social_proof3}."
    - Create FOMO: "You''re missing the wave. Ready to jump on with {tantalizing_offer3}?"
    - WRITING RULES: Show real momentum and growth. Create fear of missing out. Make jumping on seem urgent.',
    'Follow-up: Momentum building fast',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    'Follow-up video: Growing momentum',
    '- Keep it under 40 words total.
    - Begin with momentum: "Hi {recipient_first_name},\n\n90-second video: momentum is building fast around {solution3}."
    - Show growth: "This week alone: 4 new clients achieving {campaign_social_proof3}."
    - Create FOMO: "You''re missing the wave. Ready to jump on with {tantalizing_offer3}?"
    - WRITING RULES: Show momentum in video. Create FOMO. Make joining seem urgent.',
    'Follow-up: Momentum building fast',
    'Hi Rachel,

Momentum is building fast around our AI customer service platform.

This week alone: 4 new clients achieving 81% faster response times while improving satisfaction by 67%.

You''re missing the wave. Ready to jump on with our pilot program? {cta_url}',
    'Follow-up video: Growing momentum',
    'Hi Rachel,

90-second video: momentum is building fast around our AI customer service platform.

This week alone: 4 new clients achieving 81% faster response times while improving satisfaction by 67%.

You''re missing the wave. Ready to jump on with our pilot program? {cta_url}',
    'Jordan Smith',
    'Rachel Davis'
),
(
    'default', 
    'Follow-up Test 57: Decision Deadline', 
    'Creates deadline pressure for decision',
    '- Keep it under 40 words total.
    - Begin with deadline: "Hi {recipient_first_name},\n\nDecision point: Friday at 5pm."
    - Explain consequences: "After that, spots for companies wanting {campaign_social_proof3} go to waitlist until next quarter."
    - Force choice: "This is your window for {tantalizing_offer3}. In or out?"
    - WRITING RULES: Create specific deadline with consequences. Make choice feel urgent. Force decision.',
    'Follow-up: Decision point Friday 5pm',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    'Follow-up video: Deadline notice',
    '- Keep it under 40 words total.
    - Begin with deadline: "Hi {recipient_first_name},\n\n90-second video: decision point Friday at 5pm."
    - Explain consequences: "After that, spots for companies wanting {campaign_social_proof3} go to waitlist until next quarter."
    - Force choice: "This is your window for {tantalizing_offer3}. In or out?"
    - WRITING RULES: Create specific deadline in video. Make choice feel urgent.',
    'Follow-up: Decision point Friday 5pm',
    'Hi Kevin,

Decision point: Friday at 5pm.

After that, spots for companies wanting 54% faster processes while reducing costs by 39% go to waitlist until next quarter.

This is your window for our rapid transformation package. In or out? {cta_url}',
    'Follow-up video: Deadline notice',
    'Hi Kevin,

90-second video: decision point Friday at 5pm.

After that, spots for companies wanting 54% faster processes while reducing costs by 39% go to waitlist until next quarter.

This is your window for our rapid transformation package. In or out? {cta_url}',
    'Ashley Taylor',
    'Kevin Brown'
),
(
    'default', 
    'Follow-up Test 58: Problem Amplification', 
    'Amplifies the cost of their current problem',
    '- Keep it under 40 words total.
    - Begin with problem: "Hi {recipient_first_name},\n\nReality check: Every day without {solution3}, {recipient_company} loses potential {campaign_social_proof3}."
    - Amplify cost: "That''s real money leaving your business daily."
    - Stop the bleeding: "Ready to stop the bleeding with {tantalizing_offer3}?"
    - WRITING RULES: Make the problem feel urgent and costly. Use "bleeding money" psychology. Offer immediate relief.',
    'Follow-up: Money leaving your business daily',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    'Follow-up video: Reality check',
    '- Keep it under 40 words total.
    - Begin with problem: "Hi {recipient_first_name},\n\n90-second reality check: Every day without {solution3}, {recipient_company} loses potential {campaign_social_proof3}."
    - Amplify cost: "That''s real money leaving your business daily."
    - Stop the bleeding: "Ready to stop the bleeding with {tantalizing_offer3}?"
    - WRITING RULES: Make problem urgent in video. Use "bleeding money" psychology.',
    'Follow-up: Money leaving your business daily',
    'Hi Stephanie,

Reality check: Every day without our HR automation suite, HRTech loses potential 79% hiring time savings while missing 58% better candidate quality.

That''s real money leaving your business daily.

Ready to stop the bleeding with our accelerated onboarding package? {cta_url}',
    'Follow-up video: Reality check',
    'Hi Stephanie,

90-second reality check: Every day without our HR automation suite, HRTech loses potential 79% hiring time savings while missing 58% better candidate quality.

That''s real money leaving your business daily.

Ready to stop the bleeding with our accelerated onboarding package? {cta_url}',
    'Marcus Johnson',
    'Stephanie Miller'
),
(
    'default', 
    'Follow-up Test 59: Exclusive Invitation', 
    'Makes them feel special with exclusive offer',
    '- Keep it under 40 words total.
    - Begin with exclusivity: "Hi {recipient_first_name},\n\nExclusive invitation: I''m hand-selecting 5 companies for {solution3} pilot program."
    - Show selection criteria: "Only companies serious about achieving {campaign_social_proof3} qualify."
    - Special offer: "You''re pre-qualified for {tantalizing_offer3}. Accept this invitation?"
    - WRITING RULES: Make them feel chosen and special. Create exclusivity around the offer. Make accepting feel prestigious.',
    'Follow-up: Exclusive pilot program invitation',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    'Follow-up video: Exclusive selection',
    '- Keep it under 40 words total.
    - Begin with exclusivity: "Hi {recipient_first_name},\n\n90-second video: exclusive invitation to hand-selected pilot for {solution3}."
    - Show selection criteria: "Only companies serious about achieving {campaign_social_proof3} qualify."
    - Special offer: "You''re pre-qualified for {tantalizing_offer3}. Accept this invitation?"
    - WRITING RULES: Make them feel chosen in video. Create exclusivity around offer.',
    'Follow-up: Exclusive pilot program invitation',
    'Hi Gregory,

Exclusive invitation: I''m hand-selecting 5 companies for our sales intelligence platform pilot program.

Only companies serious about achieving 64% better close rates while reducing sales cycle time by 47% qualify.

You''re pre-qualified for our complete pipeline transformation. Accept this invitation? {cta_url}',
    'Follow-up video: Exclusive selection',
    'Hi Gregory,

90-second video: exclusive invitation to hand-selected pilot for our sales intelligence platform.

Only companies serious about achieving 64% better close rates while reducing sales cycle time by 47% qualify.

You''re pre-qualified for our complete pipeline transformation. Accept this invitation? {cta_url}',
    'Vanessa Lee',
    'Gregory Wilson'
),
(
    'default', 
    'Follow-up Test 60: Enhanced Value Drop', 
    'Provides enhanced value while maintaining urgency',
    '- Keep it under 40 words total.
    - Begin with value: "Hi {recipient_first_name},\n\nEnhanced offer: I''ll personally ensure {recipient_company} achieves {campaign_social_proof3} with {solution3}."
    - Add extra value: "Plus, I''ll include {tantalizing_offer3} at no extra cost."
    - Create urgency: "This enhanced offer expires this Friday. Interested?"
    - WRITING RULES: Make this a strong value offer. Add personal guarantee. Create urgency with expiration.',
    'Follow-up: Enhanced offer expires Friday',
    'exclude_first_email',
    'send_email_3',
    FALSE,
    'Follow-up video: Enhanced value offer',
    '- Keep it under 40 words total.
    - Begin with value: "Hi {recipient_first_name},\n\n90-second video: enhanced offer - I''ll personally ensure {recipient_company} achieves {campaign_social_proof3} with {solution3}."
    - Add extra value: "Plus, I''ll include {tantalizing_offer3} at no extra cost."
    - Create urgency: "This enhanced offer expires this Friday. Interested?"
    - WRITING RULES: Make strong value offer in video. Add personal guarantee. Create expiration urgency.',
    'Follow-up: Enhanced offer expires Friday',
    'Hi Benjamin,

Enhanced offer: I''ll personally ensure ProcessFlow achieves 73% fewer manual tasks while improving accuracy by 86% with our workflow automation platform.

Plus, I''ll include our rapid deployment package at no extra cost.

This enhanced offer expires this Friday. Interested? {cta_url}',
    'Follow-up video: Enhanced value offer',
    'Hi Benjamin,

90-second video: enhanced offer - I''ll personally ensure ProcessFlow achieves 73% fewer manual tasks while improving accuracy by 86% with our workflow automation platform.

Plus, I''ll include our rapid deployment package at no extra cost.

This enhanced offer expires this Friday. Interested? {cta_url}',
    'Crystal Anderson',
    'Benjamin Clark'
);