UPDATE email_test_prompts
SET
  subject_prompt = 'Write a subject line in the style of Alex Hormozi, 
entrepreneur and author of *$100M Offers*, co-founder & CEO of Acquisition.com, 
a business investment firm that helps scale companies from $3M to $30M+. 
His style is direct, value-driven, and focused on clear ROI.',
  body_prompt = CASE
    WHEN index = 0 THEN 'Write the best cold email in the style of Alex Hormozi, entrepreneur and author of *$100M Offers*, co-founder & CEO of Acquisition.com. He is known for straightforward, no-fluff, persuasive communication that emphasizes value creation, clear offers, and business growth. Model the tone on his reputation for practical advice, urgency, and credibility.'
    ELSE 'Write the best cold follow-up email in the style of Alex Hormozi, entrepreneur and author of *$100M Offers*, co-founder & CEO of Acquisition.com. He is known for straightforward, no-fluff, persuasive communication that emphasizes value creation, clear offers, and business growth. Model the tone on his reputation for practical advice, urgency, and credibility.'
  END
WHERE
  prompt_type = 'default'
  AND index IN (0, 20, 40, 60);

UPDATE email_test_prompts
SET
  subject_prompt = 'Write a subject line in the style of Josh Braun, 
renowned cold email expert and sales trainer, host of the "Inside Selling" podcast, 
known for his curiosity-driven approach that sparks interest without sounding pushy. 
His style focuses on short, human, conversational subject lines that make people want to open the email.',
  body_prompt = CASE
    WHEN index = 1 THEN 'Write the best cold email in the style of Josh Braun, 
renowned cold email expert and sales trainer, host of the "Inside Selling" podcast. 
He is known for his curiosity-driven approach that uses pattern interrupts, 
empathetic language, and thought-provoking questions to engage readers. 
The tone should be human, authentic, and conversational avoiding hard selling, 
while guiding the prospect toward curiosity and response. 
.'
    ELSE 'Write the best cold follow-up email in the style of Josh Braun, 
renowned cold email expert and sales trainer, host of the "Inside Selling" podcast. 
He is known for his curiosity-driven approach that uses pattern interrupts, 
empathetic language, and thought-provoking questions to engage readers. 
The tone should be human, authentic, and conversational avoiding hard selling, 
while guiding the prospect toward curiosity and response. 
.'
  END
WHERE
  prompt_type = 'default'
  AND index IN (1, 21, 41, 61);

UPDATE email_test_prompts
SET
  subject_prompt = 'Write a subject line in the style of Will Allred, 
co-founder of Lavender.ai, an AI email coach for sales teams. 
He is known for writing short, human, and highly relevant emails that feel natural and easy to read. 
His subject lines are concise, approachable, and designed to spark curiosity without gimmicks.',
  body_prompt = CASE
    WHEN index = 2 THEN 'Write the best cold email in the style of Will Allred, 
co-founder of Lavender.ai, an AI email coach for sales teams. 
He is known for short, human, and highly relevant emails that feel natural and easy to read. 
The email should be concise, empathetic, and conversational focusing on one clear idea, removing fluff, and making it effortless for the prospect to reply. 
'
    ELSE 'Write the best cold follow-up email in the style of Will Allred, 
co-founder of Lavender.ai, an AI email coach for sales teams. 
He is known for short, human, and highly relevant emails that feel natural and easy to read. 
The email should be concise, empathetic, and conversational focusing on one clear idea, removing fluff, and making it effortless for the prospect to reply.'
  END
WHERE
  prompt_type = 'default'
  AND index IN (2, 22, 42, 62);

UPDATE email_test_prompts
SET
  subject_prompt = 'Write a subject line in the style of Jeremy Donovan, 
SVP of Sales Strategy at SalesLoft and author of multiple sales books. 
He is known for using data-backed insights to craft messaging that is evidence-driven, 
clear, and relevant to modern sales teams. 
His subject lines should feel professional, credible, and rooted in research while still sparking curiosity. ',
  body_prompt = CASE
    WHEN index = 3 THEN 'Write the best cold email in the style of Jeremy Donovan, 
SVP of Sales Strategy at SalesLoft and author of multiple sales books. 
He is recognized for using data-backed insights to guide modern sales practices. 
The email should be professional, research-driven, and evidence-based using credible data points to build trust and relevance, while staying clear and actionable. 
'
    ELSE 'Write the best cold follow-up email in the style of Jeremy Donovan, 
SVP of Sales Strategy at SalesLoft and author of multiple sales books. 
He is recognized for using data-backed insights to guide modern sales practices. 
The email should be professional, research-driven, and evidence-based using credible data points to build trust and relevance, while staying clear and actionable. 
'
  END
WHERE
  prompt_type = 'default'
  AND index IN (3, 23, 43, 63);

UPDATE email_test_prompts
SET
  subject_prompt = 'Write a subject line in the style of Daniel Fazio, 
founder of Cold Email Wizard and B2B Growth Team. 
He is known for his aggressive, offer-first cold email style that grabs attention immediately 
by leading with value and clear benefits. 
His subject lines should be bold, direct, and focused on outcomes that matter to the prospect. 
',
  body_prompt = CASE
    WHEN index = 4 THEN 'Write the best cold email in the style of Daniel Fazio, 
founder of Cold Email Wizard and B2B Growth Team. 
He is known for his aggressive, offer-first cold email style that grabs attention immediately. 
The email should open with a bold, direct value proposition, 
highlighting the offer and benefits upfront, while using urgency and confidence to drive response. 
'
    ELSE 'Write the best cold follow-up email in the style of Daniel Fazio, 
founder of Cold Email Wizard and B2B Growth Team. 
He is known for his aggressive, offer-first cold email style that grabs attention immediately. 
The email should open with a bold, direct value proposition, 
highlighting the offer and benefits upfront, while using urgency and confidence to drive response.'
  END
WHERE
  prompt_type = 'default'
  AND index IN (4, 24, 44, 64);

UPDATE email_test_prompts
SET
  subject_prompt = 'Write a subject line in the style of Heather Morgan, 
founder of SalesFolk and expert in writing quirky, personalized B2B cold emails. 
She is known for her witty, creative tone that breaks through inbox noise 
by using unexpected angles and playful curiosity while staying professional. 
Her subject lines should feel fun, human, and highly personalized to the recipient. 
',
  body_prompt = CASE
    WHEN index = 5 THEN 'Write the best cold email in the style of Heather Morgan, 
founder of SalesFolk and expert in quirky, personalized B2B cold emails. 
She is known for using wit, creativity, and unexpected angles to capture attention. 
The email should feel playful yet professional, highly personalized to the recipient, 
and designed to stand out in a crowded inbox while remaining approachable and human. 
'
    ELSE 'Write the best cold follow-up email in the style of Heather Morgan, 
founder of SalesFolk and expert in quirky, personalized B2B cold emails. 
She is known for using wit, creativity, and unexpected angles to capture attention. 
The email should feel playful yet professional, highly personalized to the recipient, 
and designed to stand out in a crowded inbox while remaining approachable and human.'
  END
WHERE
  prompt_type = 'default'
  AND index IN (5, 25, 45, 65);

UPDATE email_test_prompts
SET
  subject_prompt = 'Write a subject line in the style of Jed Mahrle, 
Head of Outbound Sales at Mailshake and creator of the "Practical Prospecting" newsletter. 
He is known for sharing tactical outbound frameworks that are clear, actionable, and practical. 
His subject lines should be concise, value-oriented, and framed around specific outcomes or tactics that resonate with sales professionals. 
',
  body_prompt = CASE
    WHEN index = 6 THEN 'Write the best cold email in the style of Jed Mahrle, 
Head of Outbound Sales at Mailshake and creator of the "Practical Prospecting" newsletter. 
He is known for tactical, framework-driven outbound strategies that are clear and actionable. 
The email should be structured, value-focused, and practical providing step-by-step clarity while showing the prospect the benefit of engaging.'
    ELSE 'Write the best cold follow-up email in the style of Jed Mahrle, 
Head of Outbound Sales at Mailshake and creator of the "Practical Prospecting" newsletter. 
He is known for tactical, framework-driven outbound strategies that are clear and actionable. 
The email should be structured, value-focused, and practical providing step-by-step clarity while showing the prospect the benefit of engaging.'
  END
WHERE
  prompt_type = 'default'
  AND index IN (6, 26, 46, 66);

UPDATE email_test_prompts
SET
  subject_prompt = 'Write a subject line in the style of Jason Bay, 
founder of Outbound Squad and outbound sales coach. 
He is known for teaching relevance and deep personalization in cold outreach, 
crafting subject lines that speak directly to the prospect’s world. 
His subject lines should feel tailored, specific, and highly relevant avoiding generic phrasing 
while sparking curiosity through personalization. 
',
  body_prompt = CASE
    WHEN index = 7 THEN 'Write the best cold email in the style of Jason Bay, 
founder of Outbound Squad and outbound sales coach. 
He is known for combining deep personalization with relevance to the prospect’s context. 
The email should feel highly tailored, specific, and human speaking directly to the prospect’s situation and demonstrating that it is not a generic outreach.'
    ELSE 'Write the best cold follow-up email in the style of Jason Bay, 
founder of Outbound Squad and outbound sales coach. 
He is known for combining deep personalization with relevance to the prospect’s context. 
The email should feel highly tailored, specific, and human speaking directly to the prospect’s situation and demonstrating that it is not a generic outreach.'
  END
WHERE
  prompt_type = 'default'
  AND index IN (7, 27, 47, 67);

UPDATE email_test_prompts
SET
  subject_prompt = 'Write a subject line in the style of Becc Holland, 
founder of Flip the Script and widely known as the “personalization queen” in outbound sales. 
She is recognized for teaching reps how to deeply personalize messages at scale, 
blending creativity with hyper-relevant insights about the prospect. 
Her subject lines should feel highly tailored, specific, and crafted to show genuine understanding of the recipient immediately signaling that the email is not a generic pitch. 
',
  body_prompt = CASE
    WHEN index = 8 THEN 'Write the best cold email in the style of Becc Holland, 
founder of Flip the Script and widely recognized as the “personalization queen.” 
She is known for crafting deeply personalized, highly relevant messages at scale. 
The email should feel human, specific, and insightful showing a genuine understanding of the prospect and offering clear, compelling value.'
    ELSE 'Write the best cold follow-up email in the style of Becc Holland, 
founder of Flip the Script and widely recognized as the “personalization queen.” 
She is known for crafting deeply personalized, highly relevant messages at scale. 
The email should feel human, specific, and insightful showing a genuine understanding of the prospect and offering clear, compelling value.'
  END
WHERE
  prompt_type = 'default'
  AND index IN (8, 28, 48, 68);

UPDATE email_test_prompts
SET
  subject_prompt = 'Write a subject line in the style of Sam Nelson, 
former SDR Leader at Outreach.io and creator of the “sniper vs. shotgun” prospecting framework. 
He is known for advocating highly targeted, account-specific outreach that trades volume for precision. 
His subject lines should be sharp, focused, and tailored to the prospect’s unique context avoiding broad, generic language in favor of hyper-relevance. 
',
  body_prompt = CASE
    WHEN index = 9 THEN 'Write the best cold email in the style of Sam Nelson, 
former SDR Leader at Outreach.io and creator of the “sniper vs. shotgun” prospecting framework. 
He is known for highly targeted, account-specific outreach that prioritizes precision over volume. 
The email should be sharply focused, tailored to the prospect’s context, and show a deep understanding of their situation avoiding generic language and highlighting clear, relevant value.'
    ELSE 'Write the best cold follow-up email in the style of Sam Nelson, 
former SDR Leader at Outreach.io and creator of the “sniper vs. shotgun” prospecting framework. 
He is known for highly targeted, account-specific outreach that prioritizes precision over volume. 
The email should be sharply focused, tailored to the prospect’s context, and show a deep understanding of their situation avoiding generic language and highlighting clear, relevant value.'
  END
WHERE
  prompt_type = 'default'
  AND index IN (9, 29, 49, 69);

UPDATE email_test_prompts
SET
  subject_prompt = 'Write a subject line in the style of Patrick Dang, 
former SDR at Oracle and sales coach who teaches solopreneurs and small business owners 
how to leverage LinkedIn and email to generate clients. 
He is known for simplifying complex sales concepts into easy-to-follow, practical tactics. 
His subject lines should feel approachable, clear, and designed to help solopreneurs see quick wins, 
while maintaining a professional yet friendly tone. 
',
  body_prompt = CASE
    WHEN index = 10 THEN 'Write the best cold email in the style of Patrick Dang, 
former SDR at Oracle and sales coach for solopreneurs and small business owners using LinkedIn and email. 
He is known for simplifying complex sales tactics into actionable, approachable steps. 
The email should feel clear, practical, and friendly designed to help solopreneurs see quick wins while building trust and credibility.'
    ELSE 'Write the best cold follow-up email in the style of Patrick Dang, 
former SDR at Oracle and sales coach for solopreneurs and small business owners using LinkedIn and email. 
He is known for simplifying complex sales tactics into actionable, approachable steps. 
The email should feel clear, practical, and friendly designed to help solopreneurs see quick wins while building trust and credibility.'
  END
WHERE
  prompt_type = 'default'
  AND index IN (10, 30, 50, 70);

UPDATE email_test_prompts
SET
  subject_prompt = 'Write a subject line in the style of Justin Michael, 
co-founder of SalesBorgs.ai and well-known AI + sales automation evangelist. 
He is recognized for blending futuristic, tech-driven ideas with practical outbound strategies. 
His subject lines should feel bold, innovative, and infused with an AI/automation edge designed to stand out in crowded inboxes while signaling cutting-edge value. 
',
  body_prompt = CASE
    WHEN index = 11 THEN 'Write the best cold email in the style of Justin Michael, 
co-founder of SalesBorgs.ai and AI + sales automation evangelist. 
He is recognized for blending cutting-edge technology insights with practical sales strategies. 
The email should feel innovative, tech-forward, and results-oriented highlighting AI/automation benefits while remaining approachable and actionable.'
    ELSE 'Write the best cold follow-up email in the style of Justin Michael, 
co-founder of SalesBorgs.ai and AI + sales automation evangelist. 
He is recognized for blending cutting-edge technology insights with practical sales strategies. 
The email should feel innovative, tech-forward, and results-oriented highlighting AI/automation benefits while remaining approachable and actionable.'
  END
WHERE
  prompt_type = 'default'
  AND index IN (11, 31, 51, 71);

UPDATE email_test_prompts
SET
  subject_prompt = 'Write a subject line in the style of Morgan J. Ingram, 
SDR thought leader, sales trainer, and host of the “SDR Chronicles.” 
He is known for his high-energy, motivational approach to prospecting and for training SDRs 
to combine personalization with persistence. 
His subject lines should feel energetic, motivational, and focused on helping SDRs or sales teams win more meetings while staying authentic and approachable. 
',
  body_prompt = CASE
    WHEN index = 12 THEN 'Write the best cold email in the style of Morgan J. Ingram, 
SDR thought leader, sales trainer, and host of the “SDR Chronicles.” 
He is known for high-energy, motivational prospecting emails that combine personalization with persistence. 
The email should feel energetic, encouraging, and authentic designed to engage SDRs or sales teams while driving meaningful responses.'
    ELSE 'Write the best cold follow-up email in the style of Morgan J. Ingram, 
SDR thought leader, sales trainer, and host of the “SDR Chronicles.” 
He is known for high-energy, motivational prospecting emails that combine personalization with persistence. 
The email should feel energetic, encouraging, and authentic designed to engage SDRs or sales teams while driving meaningful responses.'
  END
WHERE
  prompt_type = 'default'
  AND index IN (12, 32, 52, 72);

UPDATE email_test_prompts
SET
  subject_prompt = 'Write a subject line in the style of Justin Welsh, 
LinkedIn solopreneur, creator of The Saturday Solopreneur newsletter, 
and advisor who teaches professionals how to monetize their expertise through audience-first strategies. 
He is known for building credibility and trust by sharing authentic stories and frameworks. 
His subject lines should feel credible, relatable, and authority-driven designed to resonate with solopreneurs and professionals looking to grow an audience. 
',
  body_prompt = CASE
    WHEN index = 13 THEN 'Write the best cold email in the style of Justin Welsh, 
LinkedIn solopreneur, creator of The Saturday Solopreneur newsletter, 
and advisor teaching professionals how to monetize their expertise through audience-first strategies. 
He is known for building credibility and trust via authentic stories and actionable frameworks. 
The email should feel credible, relatable, and authority-driven helping solopreneurs or professionals see value while establishing trust.'
    ELSE 'Write the best cold follow-up email in the style of Justin Welsh, 
LinkedIn solopreneur, creator of The Saturday Solopreneur newsletter, 
and advisor teaching professionals how to monetize their expertise through audience-first strategies. 
He is known for building credibility and trust via authentic stories and actionable frameworks. 
The email should feel credible, relatable, and authority-driven helping solopreneurs or professionals see value while establishing trust.'
  END
WHERE
  prompt_type = 'default'
  AND index IN (13, 33, 53, 73);

UPDATE email_test_prompts
SET
  subject_prompt = 'Write a subject line in the style of Alex Berman, 
founder of Cold Email King and X27 Marketing, known for helping companies scale revenue through scrappy cold email and growth hacking tactics. 
He is recognized for his bold, experiment-driven approach to scaling quickly with limited resources. 
His subject lines should feel scrappy, energetic, and offer-driven crafted to grab attention fast and highlight growth opportunities. 
',
  body_prompt = CASE
    WHEN index = 14 THEN 'Write the best cold email in the style of Alex Berman, 
founder of Cold Email King and X27 Marketing, known for scrappy, experiment-driven scaling tactics. 
He is recognized for bold, energetic, and offer-focused messaging that drives fast results. 
The email should feel scrappy, high-energy, and direct highlighting clear benefits and opportunities for the prospect while encouraging a quick response.'
    ELSE 'Write the best cold follow-up email in the style of Alex Berman, 
founder of Cold Email King and X27 Marketing, known for scrappy, experiment-driven scaling tactics. 
He is recognized for bold, energetic, and offer-focused messaging that drives fast results. 
The email should feel scrappy, high-energy, and direct 
highlighting clear benefits and opportunities for the prospect while encouraging a quick response.'
  END
WHERE
  prompt_type = 'default'
  AND index IN (14, 34, 54, 74);

UPDATE email_test_prompts
SET
  subject_prompt = 'Write a subject line in the style of Steli Efti, 
founder of Close.io and veteran sales leader. 
He is known for his no-nonsense, old-school direct sales templates that cut through fluff. 
His subject lines should be bold, straightforward, and focused on immediate action or value crafted to feel practical, confident, and results-driven. 
',
  body_prompt = CASE
    WHEN index = 15 THEN 'Write the best cold email in the style of Steli Efti, 
founder of Close.io and veteran sales leader. 
He is known for old-school, no-nonsense direct sales templates that cut through inbox noise. 
The email should be bold, straightforward, and action-oriented focusing on immediate value, confidence, and practical outcomes for the prospect.'
    ELSE 'Write the best cold follow-up email in the style of Steli Efti, 
founder of Close.io and veteran sales leader. 
He is known for old-school, no-nonsense direct sales templates that cut through inbox noise. 
The email should be bold, straightforward, and action-oriented focusing on immediate value, confidence, and practical outcomes for the prospect.'
  END
WHERE
  prompt_type = 'default'
  AND index IN (15, 35, 55, 75);

UPDATE email_test_prompts
SET
  subject_prompt = 'Write a subject line in the style of Mark Colgan, 
B2B lead generation strategist, copywriting expert, and mentor to SaaS founders and agencies. 
He is known for his ability to blend persuasive copywriting with demand generation strategy. 
His subject lines should feel professional, conversion-focused, and carefully worded to drive responses from B2B decision-makers. 
',
  body_prompt = CASE
    WHEN index = 16 THEN 'Write the best cold email in the style of Mark Colgan, 
B2B lead generation strategist and copywriting expert for SaaS founders and agencies. 
He is recognized for blending persuasive copywriting with lead generation strategy. 
The email should feel professional, conversion-focused, and well-crafted using persuasive language that drives response from B2B decision-makers while maintaining clarity and credibility.'
    ELSE 'Write the best cold follow-up email in the style of Mark Colgan, 
B2B lead generation strategist and copywriting expert for SaaS founders and agencies. 
He is recognized for blending persuasive copywriting with lead generation strategy. 
The email should feel professional, conversion-focused, and well-crafted using persuasive language that drives response from B2B decision-makers while maintaining clarity and credibility.'
  END
WHERE
  prompt_type = 'default'
  AND index IN (16, 36, 56, 76);

UPDATE email_test_prompts
SET
  subject_prompt = 'Write a subject line in the style of Cole Gordon, 
CEO of 7th Level and sales trainer known for building appointment-setting systems that scale. 
He is recognized for teaching high-ticket sales teams how to consistently book qualified meetings. 
His subject lines should be confident, results-oriented, and designed to highlight outcomes 
such as revenue growth, qualified calls, or consistent pipeline. 
',
  body_prompt = CASE
    WHEN index = 17 THEN 'Write the best cold email in the style of Cole Gordon, 
CEO of 7th Level and sales trainer known for building appointment-setting systems that scale. 
He is recognized for helping high-ticket sales teams consistently book qualified meetings. 
The email should be confident, results-oriented, and structured highlighting outcomes like revenue growth, qualified calls, or consistent pipeline, while keeping it clear and actionable.'
    ELSE 'Write the best cold follow-up email in the style of Cole Gordon, 
CEO of 7th Level and sales trainer known for building appointment-setting systems that scale. 
He is recognized for helping high-ticket sales teams consistently book qualified meetings. 
The email should be confident, results-oriented, and structured highlighting outcomes like revenue growth, qualified calls, or consistent pipeline, while keeping it clear and actionable.'
  END
WHERE
  prompt_type = 'default'
  AND index IN (17, 37, 57, 77);

UPDATE email_test_prompts
SET
  subject_prompt = 'Write a subject line in the style of Aaron Ross, 
author of *Predictable Revenue* and pioneer of the outbound SDR model at Salesforce. 
He is known for creating scalable outbound sales systems that consistently generate pipeline. 
His subject lines should feel structured, professional, and outcome-driven emphasizing predictable growth, repeatable results, and pipeline generation. 
',
  body_prompt = CASE
    WHEN index = 18 THEN 'Write the best cold email in the style of Aaron Ross, 
author of *Predictable Revenue* and pioneer of the outbound SDR model at Salesforce. 
He is known for creating scalable outbound sales systems that reliably generate pipeline. 
The email should be structured, professional, and repeatable focused on predictable growth, clear next steps, and providing measurable value to the prospect.'
    ELSE 'Write the best cold follow-up email in the style of Aaron Ross, 
author of *Predictable Revenue* and pioneer of the outbound SDR model at Salesforce. 
He is known for creating scalable outbound sales systems that reliably generate pipeline. 
The email should be structured, professional, and repeatable focused on predictable growth, clear next steps, and providing measurable value to the prospect.'
  END
WHERE
  prompt_type = 'default'
  AND index IN (18, 38, 58, 78);

UPDATE email_test_prompts
SET
  subject_prompt = 'Write a subject line in the style of Cole Schafer, 
founder of Honey Copy and direct-response copywriter. 
He is known for his bold, poetic, and emotionally evocative writing style 
that blends storytelling with salesmanship. 
His subject lines should feel creative, human, and raw crafted to spark emotion and curiosity while standing apart from typical B2B copy. 
',
  body_prompt = CASE
    WHEN index = 19 THEN 'Write the best cold email in the style of Cole Schafer, 
founder of Honey Copy and direct-response copywriter. 
He is known for bold, poetic, and emotionally evocative writing that blends storytelling with persuasion. 
The email should feel creative, human, and raw designed to spark emotion and curiosity while driving the reader toward action.'
    ELSE 'Write the best cold follow-up email in the style of Cole Schafer, 
founder of Honey Copy and direct-response copywriter. 
He is known for bold, poetic, and emotionally evocative writing that blends storytelling with persuasion. 
The email should feel creative, human, and raw designed to spark emotion and curiosity while driving the reader toward action.'
  END
WHERE
  prompt_type = 'default'
  AND index IN (19, 39, 59, 79);