-- CORRECTED UPDATE STATEMENTS WITH PROPER PLACEHOLDER REFERENCES

UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Simple inbox bump to get attention',
    body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- New line with re-engagement: Circling back on {solution2} for {recipient_company}.
- Add fresh context about recent company success achieving {campaign_social_proof2} by addressing {challenge2}
- Reference how this made you think of their situation
- End with clear, low-pressure ask about {tantalizing_offer2}
- WRITING RULES: Sound helpful, not annoying. Provide new information or context.',
    subject_prompt = 'Circling back: {solution2}',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_2',
    is_video_email = FALSE,
    video_subject_prompt = 'Quick video: New insights on {solution2}',
    video_body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- New line with video introduction about {solution2} for {recipient_company}
- Add fresh context about recent company success achieving {campaign_social_proof2} by addressing {challenge2}
- Connect this insight to their situation
- End with clear ask about {tantalizing_offer2}
- WRITING RULES: Provide new value in video format.',
    example_subject = 'Circling back: AI-powered lead scoring platform',
    example_body = 'Hi Sarah,

Circling back on our AI-powered lead scoring platform for TechFlow.

Just saw another company achieve increased qualified leads by 67% while reducing cost per lead by 43% by addressing lead qualification challenges.

Made me think of your situation at TechFlow.

Quick call to explore our free lead audit tool? {cta_url}',
    example_subject_video = 'Quick video: New insights on AI-powered lead scoring',
    example_body_video = 'Hi Sarah,

Circling back with a quick video about our AI-powered lead scoring platform for TechFlow.

Just saw another company achieve increased qualified leads by 67% while reducing cost per lead by 43% by addressing lead qualification challenges.

Made me think of your situation.

Quick call to explore our free lead audit tool? {cta_url}',
    example_sender = 'Mike Johnson',
    example_recipient = 'Sarah Chen'
WHERE name = 'Test 21: Bumping to Top';

UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Brief follow-up reminder with value proposition',
    body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- New line expressing curiosity about their current approach to {challenge2} at {recipient_company}
- Share contrasting information about how you help clients achieve {campaign_social_proof2} through {solution2}
- Express genuine interest in comparing notes and showing {tantalizing_offer2}
- WRITING RULES: Lead with curiosity, not sales pitch. Show genuine interest in learning.',
    subject_prompt = 'Curious about your approach to {challenge2}',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_2',
    is_video_email = FALSE,
    video_subject_prompt = 'Video: Your approach to {challenge2}',
    video_body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- New line expressing curiosity about their current approach to {challenge2} at {recipient_company}
- Mention that this video shows how you help clients achieve {campaign_social_proof2} through {solution2}
- Express genuine interest in comparing notes and showing {tantalizing_offer2}
- WRITING RULES: Lead video with curiosity, not sales pitch.',
    example_subject = 'Curious about your approach to customer retention',
    example_body = 'Hi David,

Curious about your current approach to customer retention at CloudTech.

Most companies struggle with this, but we help clients achieve 45% churn reduction while increasing customer lifetime value by 62% through our predictive analytics platform.

Would love to compare notes and show you our free churn risk assessment. {cta_url}',
    example_subject_video = 'Video: Your approach to customer retention',
    example_body_video = 'Hi David,

Curious about your current approach to customer retention at CloudTech.

This video shows how we help clients achieve 45% churn reduction while increasing customer lifetime value by 62% through our predictive analytics platform.

Would love to compare notes and show you our free churn risk assessment. {cta_url}',
    example_sender = 'Lisa Rodriguez',
    example_recipient = 'David Kim'
WHERE name = 'Test 22: Quick Follow-up Reminder';

UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Follow-up that confirms if reaching the right decision maker',
    body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- New line with polite question about whether they handle {solution2} decisions for {challenge2} at {recipient_company}
- Share brief value about helping companies achieve {campaign_social_proof2}
- Offer to redirect if they are not the right person
- Keep door open for sharing details about {tantalizing_offer2}
- WRITING RULES: Make it easy to redirect or engage. Show respect for their role.',
    subject_prompt = 'Quick question - right person for {challenge2}?',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_2',
    is_video_email = FALSE,
    video_subject_prompt = 'Video question: Right contact for {challenge2}?',
    video_body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- New line introducing video question about whether they handle {solution2} and {challenge2} at {recipient_company}
- Share brief value about helping companies achieve {campaign_social_proof2}
- Offer to redirect if they are not the right person
- Keep door open for sharing details about {tantalizing_offer2}
- WRITING RULES: Make video about finding right contact. Show respect.',
    example_subject = 'Quick question - right person for data analytics?',
    example_body = 'Hi Jennifer,

Quick question - are you the right person to discuss our real-time analytics dashboard for data analytics challenges at DataCorp?

We help companies achieve improved decision-making speed by 78% while reducing reporting errors by 91%.

If not, could you point me to the right person?

Either way, would love to share details about our complimentary analytics audit. {cta_url}',
    example_subject_video = 'Video question: Right contact for data analytics?',
    example_body_video = 'Hi Jennifer,

Quick video question - are you the right person for our real-time analytics dashboard and data analytics challenges at DataCorp?

We help companies achieve improved decision-making speed by 78% while reducing reporting errors by 91%.

If not, could you point me to the right person?

Either way, would love to share details about our complimentary analytics audit. {cta_url}',
    example_sender = 'Carlos Martinez',
    example_recipient = 'Jennifer Wong'
WHERE name = 'Test 23: Following Up - Right Person Check';

UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Follow-up that asks about timing and current priorities',
    body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- New line asking about timing for addressing {challenge2} at {recipient_company}
- Reference how companies typically see {campaign_social_proof2} when implementing {solution2}
- Ask if this is something on their radar for the next few months
- Offer flexibility about discussing {tantalizing_offer2} whenever timing makes sense
- WRITING RULES: Show flexibility and understanding. Do not pressure on timing.',
    subject_prompt = 'Timing question: {challenge2}',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_2',
    is_video_email = FALSE,
    video_subject_prompt = 'Video: Timing for {challenge2}',
    video_body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- New line introducing video about timing for {challenge2} at {recipient_company}
- Reference how companies typically see {campaign_social_proof2} when implementing {solution2}
- Ask if this is something on their radar for the next few months
- Offer flexibility about discussing {tantalizing_offer2} whenever timing makes sense
- WRITING RULES: Show flexibility in video. Do not pressure on timing.',
    example_subject = 'Timing question: inventory optimization',
    example_body = 'Hi Robert,

Checking on timing for addressing inventory optimization at RetailMax.

When companies implement our AI inventory optimization platform, they typically see reduced stockouts by 68% while cutting inventory costs by 34%.

Is this something on your radar for the next few months?

Happy to discuss our free inventory audit whenever timing makes sense. {cta_url}',
    example_subject_video = 'Video: Timing for inventory optimization',
    example_body_video = 'Hi Robert,

Quick video about timing for inventory optimization at RetailMax.

When companies implement our AI inventory optimization platform, they typically see reduced stockouts by 68% while cutting inventory costs by 34%.

Is this something on your radar for the next few months?

Happy to discuss our free inventory audit whenever timing makes sense. {cta_url}',
    example_sender = 'Amanda Foster',
    example_recipient = 'Robert Chen'
WHERE name = 'Test 24: Following Up on Timing';

UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Gentle follow-up nudge with social proof',
    body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- New line sharing helpful insight about helping similar company solve {challenge2} challenge
- Share specific outcome they achieved with {campaign_social_proof2} using {solution2}
- Connect relevance to their role as {recipient_title}
- End with soft ask about exploring {tantalizing_offer2} for {recipient_company}
- WRITING RULES: Lead with helpful information, not a request. Make connection relevant.',
    subject_prompt = 'Recent success with {challenge2} challenge',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_2',
    is_video_email = FALSE,
    video_subject_prompt = 'Video: Recent {challenge2} success story',
    video_body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- New line introducing quick video about helping similar company solve {challenge2} challenge
- Share specific outcome they achieved with {campaign_social_proof2} using {solution2}
- Connect relevance to their role as {recipient_title}
- End with soft ask about exploring {tantalizing_offer2}
- WRITING RULES: Lead video with helpful case study.',
    example_subject = 'Recent success with marketing automation challenge',
    example_body = 'Hi Jessica,

Just helped a company similar to GrowthCorp solve their marketing automation challenge.

They achieved increased lead conversion by 56% while reducing manual work by 73% using our marketing automation platform.

Thought the approach might interest you given your role as {recipient_title}.

Worth exploring our quick-start implementation package for GrowthCorp? {cta_url}',
    example_subject_video = 'Video: Recent marketing automation success story',
    example_body_video = 'Hi Jessica,

Quick video about helping a company similar to GrowthCorp solve their marketing automation challenge.

They achieved increased lead conversion by 56% while reducing manual work by 73% using our marketing automation platform.

Thought the approach might interest you as {recipient_title}.

Worth exploring our quick-start implementation package for GrowthCorp? {cta_url}',
    example_sender = 'Tony Williams',
    example_recipient = 'Jessica Park'
WHERE name = 'Test 25: Follow-up Nudge';

UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Follow-up that reminds of specific value proposition',
    body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- New line reminding about the value {solution2} brings to companies facing {challenge2}
- Share specific benefits that companies like {recipient_company} typically see with {campaign_social_proof2}
- Connect how this seemed relevant to their situation
- Direct ask about exploring {tantalizing_offer2} together
- WRITING RULES: Focus on specific benefits relevant to them. Keep it direct and valuable.',
    subject_prompt = 'Value reminder: {solution2}',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_2',
    is_video_email = FALSE,
    video_subject_prompt = 'Video: Value of {solution2}',
    video_body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- New line introducing video reminder about the value {solution2} brings to companies facing {challenge2}
- Share specific benefits that companies like {recipient_company} typically see with {campaign_social_proof2}
- Connect how this seemed relevant to their situation
- Direct ask about exploring {tantalizing_offer2} together
- WRITING RULES: Focus video on specific benefits relevant to them.',
    example_subject = 'Value reminder: integrated security platform',
    example_body = 'Hi Michael,

Wanted to remind you about the value our integrated security platform brings to companies facing cybersecurity challenges.

Specifically, companies like SecureTech typically see reduced security incidents by 84% while cutting compliance costs by 52%.

That seemed relevant to your situation.

Worth exploring our comprehensive security assessment together? {cta_url}',
    example_subject_video = 'Video: Value of integrated security platform',
    example_body_video = 'Hi Michael,

Quick video reminder about the value our integrated security platform brings to companies facing cybersecurity challenges.

Specifically, companies like SecureTech typically see reduced security incidents by 84% while cutting compliance costs by 52%.

That seemed relevant to your situation.

Worth exploring our comprehensive security assessment together? {cta_url}',
    example_sender = 'Rachel Thompson',
    example_recipient = 'Michael Davis'
WHERE name = 'Test 26: Following Up on Value';

UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Follow-up that asks relevant question about their situation',
    body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- New line with genuine question about {challenge2} at {recipient_company}
- Ask specifically how they are currently handling this challenge
- Share alternative about how companies achieve {campaign_social_proof2} when implementing {solution2}
- Express curiosity about how your approach compares and offer to discuss {tantalizing_offer2}
- WRITING RULES: Ask genuine question about their situation. Show curiosity, not sales pressure.',
    subject_prompt = 'Question about {challenge2}',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_2',
    is_video_email = FALSE,
    video_subject_prompt = 'Video question: {challenge2}',
    video_body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- New line introducing video question about {challenge2} at {recipient_company}
- Ask specifically how they are currently handling this challenge
- Share alternative about how companies achieve {campaign_social_proof2} when implementing {solution2}
- Express curiosity about how your approach compares and offer to discuss {tantalizing_offer2}
- WRITING RULES: Ask genuine question in video. Show curiosity.',
    example_subject = 'Question about sales forecasting',
    example_body = 'Hi Alex,

Quick question about sales forecasting at TechVenture.

How are you currently handling this challenge?

Most companies we work with see improved forecast accuracy by 79% while reducing planning time by 64% when they implement our predictive sales platform.

Curious how our approach compares to what you are doing. Worth discussing our tailored forecasting demo? {cta_url}',
    example_subject_video = 'Video question: sales forecasting',
    example_body_video = 'Hi Alex,

Quick video question about sales forecasting at TechVenture.

How are you currently handling this challenge?

Most companies we work with see improved forecast accuracy by 79% while reducing planning time by 64% when they implement our predictive sales platform.

Curious how our approach compares. Worth discussing our tailored forecasting demo? {cta_url}',
    example_sender = 'Emma Rodriguez',
    example_recipient = 'Alex Johnson'
WHERE name = 'Test 27: Follow-up Question';

UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Follow-up that uses assumptive language to prompt response',
    body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- New line sharing market insight about most {recipient_title}s at similar companies prioritizing {challenge2}
- Share relevant outcome that companies achieve with {campaign_social_proof2} through {solution2}
- Ask if this is on their radar too
- Offer to share how {tantalizing_offer2} could accelerate their progress
- WRITING RULES: Use market trends, not assumptions about their priorities. Stay positive.',
    subject_prompt = 'Is {challenge2} on your radar this quarter?',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_2',
    is_video_email = FALSE,
    video_subject_prompt = 'Video: {challenge2} trends for {recipient_title}s',
    video_body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- New line introducing video covering how most {recipient_title}s at similar companies prioritize {challenge2}
- Share relevant outcome companies achieve with {campaign_social_proof2} through {solution2}
- Ask if this is on their radar too
- Offer to share how {tantalizing_offer2} could accelerate progress
- WRITING RULES: Use market trends in video, not assumptions.',
    example_subject = 'Is customer onboarding on your radar this quarter?',
    example_body = 'Hi Sophie,

Noticed most {recipient_title}s at companies like InnovaCorp are prioritizing customer onboarding this quarter.

Companies tackling this are seeing reduced setup time by 73% while improving satisfaction scores by 45% through our automated onboarding platform.

Is this on your radar too?

Happy to share how our rapid deployment program could accelerate your progress. {cta_url}',
    example_subject_video = 'Video: Customer onboarding trends for {recipient_title}s',
    example_body_video = 'Hi Sophie,

This video covers how most {recipient_title}s at companies like InnovaCorp are prioritizing customer onboarding.

Companies tackling this see reduced setup time by 73% while improving satisfaction scores by 45% through our automated onboarding platform.

Is this on your radar too?

Happy to share how our rapid deployment program could accelerate progress. {cta_url}',
    example_sender = 'Mark Thompson',
    example_recipient = 'Sophie Chen'
WHERE name = 'Test 28: Follow-up Assumption';

UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Follow-up that asks about current priorities and challenges',
    body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- New line asking where {challenge2} ranks on {recipient_company} priority list right now
- Share typical timeline about companies seeing {campaign_social_proof2} within 90 days of implementing {solution2}
- Show understanding that priorities shift and express curiosity where this falls
- Offer flexibility about discussing {tantalizing_offer2} whenever it makes sense
- WRITING RULES: Show genuine interest in their priorities. Be flexible and understanding.',
    subject_prompt = 'Priority check: {challenge2}',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_2',
    is_video_email = FALSE,
    video_subject_prompt = 'Video: Priority discussion',
    video_body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- New line introducing video asking where {challenge2} ranks on {recipient_company} priority list
- Share typical timeline about companies seeing {campaign_social_proof2} within 90 days of implementing {solution2}
- Show understanding that priorities shift and express curiosity where this falls
- Offer flexibility about discussing {tantalizing_offer2} whenever it makes sense
- WRITING RULES: Show genuine interest in video about their priorities.',
    example_subject = 'Priority check: infrastructure optimization',
    example_body = 'Hi Daniel,

Where does infrastructure optimization rank on CloudFirst priority list right now?

Companies usually see reduced cloud spend by 68% while improving performance by 34% within 90 days of implementing our cloud cost optimization platform.

I know priorities shift, so just curious where this falls.

Happy to discuss our comprehensive cost audit whenever it makes sense. {cta_url}',
    example_subject_video = 'Video: Priority discussion',
    example_body_video = 'Hi Daniel,

Where does infrastructure optimization rank on CloudFirst priority list right now?

This video shows companies typically see reduced cloud spend by 68% while improving performance by 34% within 90 days of implementing our cloud cost optimization platform.

I know priorities shift, so just curious where this falls.

Happy to discuss our comprehensive cost audit whenever it makes sense. {cta_url}',
    example_sender = 'Kate Wilson',
    example_recipient = 'Daniel Lee'
WHERE name = 'Test 29: Follow-up Priority Check';

UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Follow-up that provides brief update as reason for reaching out',
    body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- New line sharing quick update since last email about {solution2} for {recipient_company}
- Share recent success story about helping another company achieve {campaign_social_proof2} with their {challenge2} challenge
- Connect how you thought they would find the approach interesting since facing similar issues
- Simple offer about having brief conversation about {tantalizing_offer2}
- WRITING RULES: Make update feel relevant and recent. Connect to their specific situation.',
    subject_prompt = 'Quick update on {solution2}',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_2',
    is_video_email = FALSE,
    video_subject_prompt = 'Video update: Recent success',
    video_body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- New line introducing quick video update since last email about {solution2} for {recipient_company}
- Share recent success story about helping another company achieve {campaign_social_proof2} with their {challenge2} challenge
- Connect how you thought they would find the approach interesting since facing similar issues
- Simple offer about having brief conversation about {tantalizing_offer2}
- WRITING RULES: Make video update feel relevant and recent.',
    example_subject = 'Quick update on marketing automation suite',
    example_body = 'Hi Lisa,

Quick update since my last email about our marketing automation suite for GrowthLab.

We just helped another company achieve increased engagement by 89% while reducing campaign time by 76% with their email marketing challenge.

Thought you would find their approach interesting since you are facing similar issues.

Worth a brief conversation about our complete automation suite demo? {cta_url}',
    example_subject_video = 'Video update: Recent success',
    example_body_video = 'Hi Lisa,

Quick video update since my last email about our marketing automation suite for GrowthLab.

We just helped another company achieve increased engagement by 89% while reducing campaign time by 76% with their email marketing challenge.

Thought you would find their approach interesting since you face similar issues.

Worth a brief conversation about our complete automation suite demo? {cta_url}',
    example_sender = 'Ryan Garcia',
    example_recipient = 'Lisa Martinez'
WHERE name = 'Test 30: Follow-up with Update';

UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Follow-up that shows persistence while remaining respectful',
    body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- New line expressing genuine belief that {solution2} could help {recipient_company} with {challenge2}
- Share confidence about clients consistently achieving {campaign_social_proof2}
- Acknowledge that timing and priorities matter
- Ask professionally about when might make sense to explore {tantalizing_offer2}
- WRITING RULES: Show conviction without desperation. Respect their decision-making process.',
    subject_prompt = 'Genuine belief this could help {recipient_company}',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_2',
    is_video_email = FALSE,
    video_subject_prompt = 'Video: Why I believe this fits {recipient_company}',
    video_body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- New line introducing video explaining why you believe {solution2} could help {recipient_company} with {challenge2}
- Share confidence about clients consistently achieving {campaign_social_proof2}
- Acknowledge that timing and priorities matter
- Ask professionally about when might make sense to explore {tantalizing_offer2}
- WRITING RULES: Show conviction in video without desperation.',
    example_subject = 'Genuine belief this could help SecureTech',
    example_body = 'Hi Chris,

I genuinely believe our privacy compliance platform could help SecureTech with data privacy challenges.

Our clients consistently achieve 94% compliance automation while reducing legal review time by 81%.

I respect that timing and priorities matter.

When might make sense to explore our compliance readiness assessment? {cta_url}',
    example_subject_video = 'Video: Why I believe this fits SecureTech',
    example_body_video = 'Hi Chris,

This video explains why I genuinely believe our privacy compliance platform could help SecureTech with data privacy challenges.

Our clients consistently achieve 94% compliance automation while reducing legal review time by 81%.

I respect that timing and priorities matter.

When might make sense to explore our compliance readiness assessment? {cta_url}',
    example_sender = 'Nina Patel',
    example_recipient = 'Chris Anderson'
WHERE name = 'Test 31: Follow-up with Persistence';

UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Follow-up that uses soft closing technique to encourage response',
    body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- New line being transparent about uncertainty if {solution2} is right for {recipient_company} right now
- Share typical scenario about when companies tackle {challenge2} to achieve {campaign_social_proof2}
- Ask honest question about whether timing makes sense
- Keep door open mentioning {tantalizing_offer2} is available when needed
- WRITING RULES: Be genuinely transparent, not manipulative. Give them easy out.',
    subject_prompt = 'Being transparent about timing',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_2',
    is_video_email = FALSE,
    video_subject_prompt = 'Video: Honest timing conversation',
    video_body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- New line being transparent in video about uncertainty if {solution2} is right for {recipient_company} right now
- Share typical scenario about when companies tackle {challenge2} to achieve {campaign_social_proof2}
- Ask honest question about whether timing makes sense
- Keep door open mentioning {tantalizing_offer2} is available when needed
- WRITING RULES: Be genuinely transparent in video.',
    example_subject = 'Being transparent about timing',
    example_body = 'Hi Amanda,

Being transparent - not sure if our project automation platform is right for TechSolutions right now.

Companies usually tackle project management when ready to achieve reduced project delays by 71% while improving team productivity by 58%.

Does this timing make sense for you?

Either way, our guaranteed results program is here when needed. {cta_url}',
    example_subject_video = 'Video: Honest timing conversation',
    example_body_video = 'Hi Amanda,

Being transparent in this video - not sure if our project automation platform is right for TechSolutions right now.

Companies usually tackle project management when ready to achieve reduced project delays by 71% while improving team productivity by 58%.

Does this timing make sense for you?

Either way, our guaranteed results program is here when needed. {cta_url}',
    example_sender = 'Jake Miller',
    example_recipient = 'Amanda Roberts'
WHERE name = 'Test 32: Follow-up Soft Close';

UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Follow-up that suggests different way to engage',
    body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- New line acknowledging maybe approaching this wrong regarding {solution2} for {recipient_company}
- Acknowledge that {challenge2} can be complex and companies achieve {campaign_social_proof2} through different approaches
- Ask for guidance about the best way to show how {tantalizing_offer2} could help
- Show flexibility and willingness to adjust approach to what works for them
- WRITING RULES: Show flexibility and willingness to adapt. Ask for their preferred approach.',
    subject_prompt = 'Maybe approaching this wrong',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_2',
    is_video_email = FALSE,
    video_subject_prompt = 'Video: Different approach',
    video_body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- New line introducing video acknowledging maybe approaching this wrong regarding {solution2} for {recipient_company}
- Acknowledge that {challenge2} is complex and companies achieve {campaign_social_proof2} through different approaches
- Ask for guidance about the best way to show how {tantalizing_offer2} could help
- Show flexibility and willingness to adjust approach to what works for them
- WRITING RULES: Show flexibility in video and willingness to adapt.',
    example_subject = 'Maybe approaching this wrong',
    example_body = 'Hi Thomas,

Maybe I am approaching this wrong regarding our automated reporting suite for FinanceFlow.

I know month-end close processes can be complex, and companies achieve reduced month-end close time by 67% while improving accuracy by 94% through different approaches.

What would be the best way to show you how our executive reporting transformation package could help?

Happy to adjust my approach to what works for you. {cta_url}',
    example_subject_video = 'Video: Different approach',
    example_body_video = 'Hi Thomas,

Maybe I am approaching this wrong regarding our automated reporting suite for FinanceFlow.

This video acknowledges month-end close processes are complex, and companies achieve reduced month-end close time by 67% while improving accuracy by 94% through different approaches.

What would be the best way to show you how our executive reporting transformation package could help?

Happy to adjust my approach to what works for you. {cta_url}',
    example_sender = 'Sarah Kim',
    example_recipient = 'Thomas Johnson'
WHERE name = 'Test 33: Follow-up Alternative Approach';

UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Follow-up that checks understanding of their needs',
    body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- New line wanting to make sure understanding {recipient_company} {challenge2} situation correctly
- Restate perceived need about looking for ways to achieve {campaign_social_proof2} through {solution2}
- Ask for confirmation about being on the right track or if misunderstood something
- Offer next step mentioning {tantalizing_offer2} might be exactly what they need if got it right
- WRITING RULES: Show you have been listening. Ask for confirmation before proceeding.',
    subject_prompt = 'Want to make sure I understand correctly',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_2',
    is_video_email = FALSE,
    video_subject_prompt = 'Video: Understanding check',
    video_body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- New line introducing video wanting to make sure understanding {recipient_company} {challenge2} situation correctly
- Restate perceived need about looking to achieve {campaign_social_proof2} through {solution2}
- Ask for confirmation about being on the right track or if misunderstood something
- Offer next step mentioning {tantalizing_offer2} might be exactly what they need if got it right
- WRITING RULES: Show you have been listening in video.',
    example_subject = 'Want to make sure I understand correctly',
    example_body = 'Hi Patricia,

Want to make sure I understand SecureData cybersecurity situation correctly.

It sounds like you are looking for ways to achieve 89% threat reduction while improving system performance by 43% through our integrated security platform.

Am I on the right track, or did I misunderstand something?

If I got it right, our risk-free security assessment might be exactly what you need. {cta_url}',
    example_subject_video = 'Video: Understanding check',
    example_body_video = 'Hi Patricia,

Want to make sure I understand SecureData cybersecurity situation correctly.

This video recaps - it sounds like you are looking to achieve 89% threat reduction while improving system performance by 43% through our integrated security platform.

Am I on the right track, or did I misunderstand something?

If I got it right, our risk-free security assessment might be exactly what you need. {cta_url}',
    example_sender = 'Carlos Rivera',
    example_recipient = 'Patricia Wong'
WHERE name = 'Test 34: Follow-up Understanding Check';

UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Follow-up that asks what the next step should be',
    body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- New line asking what the next step should be regarding {solution2} for {recipient_company}
- Reference value about how companies achieve {campaign_social_proof2} when they address {challenge2}
- Ask for direction about exploring further or checking back later
- Offer specific option about showing {tantalizing_offer2} in a quick call
- WRITING RULES: Put the ball in their court. Give them control over next steps.',
    subject_prompt = 'What should the next step be?',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_2',
    is_video_email = FALSE,
    video_subject_prompt = 'Video: Next steps discussion',
    video_body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- New line introducing video asking what the next step should be regarding {solution2} for {recipient_company}
- Reference value about how companies achieve {campaign_social_proof2} when they address {challenge2}
- Ask for direction about exploring further or checking back later
- Offer specific option about showing {tantalizing_offer2} in a quick call
- WRITING RULES: Put control in their hands in video.',
    example_subject = 'What should the next step be?',
    example_body = 'Hi Monica,

What should the next step be regarding our smart inventory system for LogisticsPro?

You have seen how companies achieve reduced carrying costs by 52% while improving fill rates by 78% when they address inventory management.

Do you want to explore this further, or should I check back later?

I could show you our immediate implementation program in a quick call. {cta_url}',
    example_subject_video = 'Video: Next steps discussion',
    example_body_video = 'Hi Monica,

What should the next step be regarding our smart inventory system for LogisticsPro?

This video recaps how companies achieve reduced carrying costs by 52% while improving fill rates by 78% when they address inventory management.

Do you want to explore further, or should I check back later?

I could show you our immediate implementation program in a quick call. {cta_url}',
    example_sender = 'David Chen',
    example_recipient = 'Monica Garcia'
WHERE name = 'Test 35: Follow-up Next Step';

UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Simple and brief follow-up check-in message',
    body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- New line with brief check-in about {solution2} for {recipient_company}
- Reference previous context about addressing {challenge2} to achieve {campaign_social_proof2} taking planning
- Show patience with no rush on their end and just wanting to stay on their radar
- Keep door open asking to let you know when they would like to discuss {tantalizing_offer2}
- WRITING RULES: Keep it very brief and low-pressure. Show patience and understanding.',
    subject_prompt = 'Just checking in',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_2',
    is_video_email = FALSE,
    video_subject_prompt = 'Video check-in: Staying connected',
    video_body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- New line with quick video check-in about {solution2} for {recipient_company}
- Reference previous context about addressing {challenge2} to achieve {campaign_social_proof2} taking planning
- Show patience with no rush on their end and just wanting to stay on their radar
- Keep door open asking to let you know when they would like to discuss {tantalizing_offer2}
- WRITING RULES: Keep video brief and low-pressure.',
    example_subject = 'Just checking in',
    example_body = 'Hi Rachel,

Brief check-in about our AI customer service platform for ServiceFirst.

I know addressing customer service efficiency to achieve 81% reduced response times while improving satisfaction by 67% takes planning.

No rush on your end - just wanted to stay on your radar.

Let me know when you would like to discuss our pilot program. {cta_url}',
    example_subject_video = 'Video check-in: Staying connected',
    example_body_video = 'Hi Rachel,

Quick video check-in about our AI customer service platform for ServiceFirst.

I know addressing customer service efficiency to achieve 81% reduced response times while improving satisfaction by 67% takes planning.

No rush on your end - just wanted to stay on your radar.

Let me know when you would like to discuss our pilot program. {cta_url}',
    example_sender = 'Jordan Smith',
    example_recipient = 'Rachel Davis'
WHERE name = 'Test 36: Follow-up Check-in';

UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Follow-up that asks for status update on their situation',
    body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- New line asking for any updates on the {challenge2} situation at {recipient_company}
- Reference timeline about last conversation when they were evaluating options for achieving {campaign_social_proof2} through {solution2}
- Show continued interest and availability to help if timing is right
- Offer assistance asking if {tantalizing_offer2} would still be valuable to explore
- WRITING RULES: Reference previous conversation. Show continued availability without pressure.',
    subject_prompt = 'Any updates on {challenge2}?',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_2',
    is_video_email = FALSE,
    video_subject_prompt = 'Video: Status update request',
    video_body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- New line introducing video asking for any updates on the {challenge2} situation at {recipient_company}
- Reference timeline about last conversation when evaluating options for achieving {campaign_social_proof2} through {solution2}
- Show continued interest and availability to help if timing is right
- Offer assistance asking if {tantalizing_offer2} would still be valuable to explore
- WRITING RULES: Reference previous conversation in video.',
    example_subject = 'Any updates on digital transformation?',
    example_body = 'Hi Kevin,

Any updates on the digital transformation situation at TechAdvance?

Last we spoke, you were evaluating options for achieving 54% faster processes while reducing operational costs by 39% through our digital transformation platform.

Still happy to help if the timing is right.

Would our rapid transformation package still be valuable to explore? {cta_url}',
    example_subject_video = 'Video: Status update request',
    example_body_video = 'Hi Kevin,

Any updates on the digital transformation situation at TechAdvance?

This video references our last conversation about evaluating options for achieving 54% faster processes while reducing operational costs by 39% through our digital transformation platform.

Still happy to help if timing is right.

Would our rapid transformation package still be valuable to explore? {cta_url}',
    example_sender = 'Ashley Taylor',
    example_recipient = 'Kevin Brown'
WHERE name = 'Test 37: Follow-up Status Update';

UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Straightforward follow-up without complications',
    body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- New line with simple follow-up on {solution2} for {recipient_company}
- State value simply about companies typically seeing {campaign_social_proof2} when tackling {challenge2}
- Make simple ask about interest in learning more
- Provide easy option about showing {tantalizing_offer2} in 15 minutes
- WRITING RULES: Keep it extremely simple and direct. No fancy techniques or complexity.',
    subject_prompt = 'Following up on {solution2}',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_2',
    is_video_email = FALSE,
    video_subject_prompt = 'Video: Simple and direct',
    video_body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- New line with simple follow-up on {solution2} for {recipient_company}
- State value simply in video about companies typically seeing {campaign_social_proof2} when tackling {challenge2}
- Make simple ask about interest in learning more
- Provide easy option about showing {tantalizing_offer2} in 15 minutes
- WRITING RULES: Keep video extremely simple and direct.',
    example_subject = 'Following up on HR automation suite',
    example_body = 'Hi Stephanie,

Following up on our HR automation suite for HRTech.

Companies using our approach typically see 79% reduction in hiring time while improving candidate quality scores by 58% when tackling HR automation.

Interested in learning more?

I can show you our accelerated onboarding package in 15 minutes. {cta_url}',
    example_subject_video = 'Video: Simple and direct',
    example_body_video = 'Hi Stephanie,

Following up on our HR automation suite for HRTech.

This video shows companies typically see 79% reduction in hiring time while improving candidate quality scores by 58% when tackling HR automation.

Interested in learning more?

I can show you our accelerated onboarding package in 15 minutes. {cta_url}',
    example_sender = 'Marcus Johnson',
    example_recipient = 'Stephanie Miller'
WHERE name = 'Test 38: Simple Follow-up';

UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Follow-up that uses attention-getting opener',
    body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- New line sharing intriguing insight discovered about companies struggling with {challenge2}
- Share pattern about fastest-solving companies using {solution2} to achieve {campaign_social_proof2}
- Connect relevance given {recipient_company} size and their role as {recipient_title}
- End with natural ask about exploring {tantalizing_offer2}
- WRITING RULES: Make the insight genuinely interesting and relevant, not hyperbolic.',
    subject_prompt = 'Interesting discovery about {challenge2}',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_2',
    is_video_email = FALSE,
    video_subject_prompt = 'Video: Interesting pattern with {challenge2}',
    video_body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- New line introducing video sharing something interesting about companies struggling with {challenge2}
- Share pattern about fastest-solving companies using {solution2} to achieve {campaign_social_proof2}
- Connect relevance given {recipient_company} and their role as {recipient_title}
- End with natural ask about exploring {tantalizing_offer2}
- WRITING RULES: Make video insight genuinely interesting.',
    example_subject = 'Interesting discovery about sales intelligence',
    example_body = 'Hi Gregory,

Discovered something interesting about companies struggling with sales intelligence.

The ones that solve it fastest use our sales intelligence platform to achieve improved close rates by 64% while reducing sales cycle time by 47%.

Given RevenueCorp size and your role as {recipient_title}, thought you would find this relevant.

Worth exploring our complete pipeline transformation program? {cta_url}',
    example_subject_video = 'Video: Interesting pattern with sales intelligence',
    example_body_video = 'Hi Gregory,

This video shares something interesting about companies struggling with sales intelligence.

The ones that solve it fastest use our sales intelligence platform to achieve improved close rates by 64% while reducing sales cycle time by 47%.

Given RevenueCorp and your role as {recipient_title}, thought this was relevant.

Worth exploring our complete pipeline transformation program? {cta_url}',
    example_sender = 'Vanessa Lee',
    example_recipient = 'Gregory Wilson'
WHERE name = 'Test 39: Follow-up Attention Getter';

UPDATE public.email_test_prompts SET
    prompt_type = 'default',
    description = 'Follow-up with polite and respectful nudge for response',
    body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- New line with polite approach about not wanting to be pest but following up about {solution2} for {recipient_company}
- Reference value about potential to achieve {campaign_social_proof2} through addressing {challenge2} seeming relevant to their goals
- Show understanding that these decisions take time
- Respectful ask about any thoughts on exploring {tantalizing_offer2} together
- WRITING RULES: Be genuinely polite and respectful. Acknowledge their decision-making process.',
    subject_prompt = 'Do not want to be a pest, but...',
    cta_preference = 'exclude_first_email',
    email_prompt_type = 'send_email_2',
    is_video_email = FALSE,
    video_subject_prompt = 'Video: Polite nudge',
    video_body_prompt = '- Keep it under 50 words total.
- Start with greeting: Hi {recipient_first_name},
- New line with polite video approach about not wanting to be pest but following up about {solution2} for {recipient_company}
- Reference value in video about achieving {campaign_social_proof2} through addressing {challenge2} seeming relevant to their goals
- Show understanding that these decisions take time
- Respectful ask about any thoughts on exploring {tantalizing_offer2} together
- WRITING RULES: Be genuinely polite and respectful in video.',
    example_subject = 'Do not want to be a pest, but...',
    example_body = 'Hi Benjamin,

Do not want to be a pest, but wanted to follow up about our workflow automation platform for ProcessFlow.

The potential to achieve reduced manual tasks by 73% while improving accuracy by 86% through addressing workflow automation seemed relevant to your goals.

I know these decisions take time.

Any thoughts on exploring our rapid deployment package together? {cta_url}',
    example_subject_video = 'Video: Polite nudge',
    example_body_video = 'Hi Benjamin,

Do not want to be a pest, but wanted to follow up about our workflow automation platform for ProcessFlow.

This video explains how achieving reduced manual tasks by 73% while improving accuracy by 86% through addressing workflow automation seemed relevant to your goals.

I know these decisions take time.

Any thoughts on exploring our rapid deployment package together? {cta_url}',
    example_sender = 'Crystal Anderson',
    example_recipient = 'Benjamin Clark'
WHERE name = 'Test 40: Follow-up Polite Nudge';