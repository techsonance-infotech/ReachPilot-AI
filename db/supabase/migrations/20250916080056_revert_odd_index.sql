-- Update the first 20 prompts (send_email_1, index 0-19) to famous writers
UPDATE email_test_prompts
SET
  name = CASE
    WHEN index = 1 THEN 'Test 2: Curiosity-Driven'
    WHEN index = 3 THEN 'Test 4: Data-Backed'
    WHEN index = 5 THEN 'Test 6: Quirky Personal'
    WHEN index = 7 THEN 'Test 8: Relevance Focus'
    WHEN index = 9 THEN 'Test 10: Sniper Approach'
    WHEN index = 11 THEN 'Test 12: AI Automation'
    WHEN index = 13 THEN 'Test 14: Credibility-First'
    WHEN index = 15 THEN 'Test 16: Old-School Direct'
    WHEN index = 17 THEN 'Test 18: Sales Training'
    WHEN index = 19 THEN 'Test 20: Direct Response'
    WHEN index = 21 THEN 'Test 22: Curiosity-Driven'
    WHEN index = 23 THEN 'Test 24: Data-Backed'
    WHEN index = 25 THEN 'Test 26: Quirky Personal'
    WHEN index = 27 THEN 'Test 28: Relevance Focus'
    WHEN index = 29 THEN 'Test 30: Sniper Approach'
    WHEN index = 31 THEN 'Test 32: AI Automation'
    WHEN index = 33 THEN 'Test 34: Credibility-First'
    WHEN index = 35 THEN 'Test 36: Old-School Direct'
    WHEN index = 37 THEN 'Test 38: Sales Training'
    WHEN index = 39 THEN 'Test 40: Direct Response'
    WHEN index = 41 THEN 'Test 42: Curiosity-Driven'
    WHEN index = 43 THEN 'Test 44: Data-Backed'
    WHEN index = 45 THEN 'Test 46: Quirky Personal'
    WHEN index = 47 THEN 'Test 48: Relevance Focus'
    WHEN index = 49 THEN 'Test 50: Sniper Approach'
    WHEN index = 51 THEN 'Test 52: AI Automation'
    WHEN index = 53 THEN 'Test 54: Credibility-First'
    WHEN index = 55 THEN 'Test 56: Old-School Direct'
    WHEN index = 57 THEN 'Test 58: Sales Training'
    WHEN index = 59 THEN 'Test 60: Direct Response'
    WHEN index = 61 THEN 'Test 62: Curiosity-Driven'
    WHEN index = 63 THEN 'Test 64: Data-Backed'
    WHEN index = 65 THEN 'Test 66: Quirky Personal'
    WHEN index = 67 THEN 'Test 68: Relevance Focus'
    WHEN index = 69 THEN 'Test 70: Sniper Approach'
    WHEN index = 71 THEN 'Test 72: AI Automation'
    WHEN index = 73 THEN 'Test 74: Credibility-First'
    WHEN index = 75 THEN 'Test 76: Old-School Direct'
    WHEN index = 77 THEN 'Test 78: Sales Training'
    WHEN index = 79 THEN 'Test 80: Direct Response'
  END,
  description = CASE
    WHEN index = 1 THEN 'Curiosity-driven cold emails with helpful-sounding copy that gets replies'
    WHEN index = 3 THEN 'Data-backed insights and frameworks for systematic outreach'
    WHEN index = 5 THEN 'Quirky, personalized B2B email copy that stands out'
    WHEN index = 7 THEN 'Prospecting frameworks with relevance and personalization focus'
    WHEN index = 9 THEN 'Sniper vs shotgun prospecting for targeted outreach'
    WHEN index = 11 THEN 'AI and automation-powered prospecting strategies'
    WHEN index = 13 THEN 'LinkedIn and solopreneur growth with audience-first, credibility-driven approach'
    WHEN index = 15 THEN 'Old-school cold email mastery with direct, simple templates'
    WHEN index = 17 THEN 'Sales training focused approach with appointment setting systems'
    WHEN index = 19 THEN 'Direct-response copywriting with human, punchy messaging'
    WHEN index = 21 THEN 'Curiosity-driven cold emails with helpful-sounding copy that gets replies'
    WHEN index = 23 THEN 'Data-backed insights and frameworks for systematic outreach'
    WHEN index = 25 THEN 'Quirky, personalized B2B email copy that stands out'
    WHEN index = 27 THEN 'Prospecting frameworks with relevance and personalization focus'
    WHEN index = 29 THEN 'Sniper vs shotgun prospecting for targeted outreach'
    WHEN index = 31 THEN 'AI and automation-powered prospecting strategies'
    WHEN index = 33 THEN 'LinkedIn and solopreneur growth with audience-first, credibility-driven approach'
    WHEN index = 35 THEN 'Old-school cold email mastery with direct, simple templates'
    WHEN index = 37 THEN 'Sales training focused approach with appointment setting systems'
    WHEN index = 39 THEN 'Direct-response copywriting with human, punchy messaging'
    WHEN index = 41 THEN 'Curiosity-driven cold emails with helpful-sounding copy that gets replies'
    WHEN index = 43 THEN 'Data-backed insights and frameworks for systematic outreach'
    WHEN index = 45 THEN 'Quirky, personalized B2B email copy that stands out'
    WHEN index = 47 THEN 'Prospecting frameworks with relevance and personalization focus'
    WHEN index = 49 THEN 'Sniper vs shotgun prospecting for targeted outreach'
    WHEN index = 51 THEN 'AI and automation-powered prospecting strategies'
    WHEN index = 53 THEN 'LinkedIn and solopreneur growth with audience-first, credibility-driven approach'
    WHEN index = 55 THEN 'Old-school cold email mastery with direct, simple templates'
    WHEN index = 57 THEN 'Sales training focused approach with appointment setting systems'
    WHEN index = 59 THEN 'Direct-response copywriting with human, punchy messaging'
    WHEN index = 61 THEN 'Curiosity-driven cold emails with helpful-sounding copy that gets replies'
    WHEN index = 63 THEN 'Data-backed insights and frameworks for systematic outreach'
    WHEN index = 65 THEN 'Quirky, personalized B2B email copy that stands out'
    WHEN index = 67 THEN 'Prospecting frameworks with relevance and personalization focus'
    WHEN index = 69 THEN 'Sniper vs shotgun prospecting for targeted outreach'
    WHEN index = 71 THEN 'AI and automation-powered prospecting strategies'
    WHEN index = 73 THEN 'LinkedIn and solopreneur growth with audience-first, credibility-driven approach'
    WHEN index = 75 THEN 'Old-school cold email mastery with direct, simple templates'
    WHEN index = 77 THEN 'Sales training focused approach with appointment setting systems'
    WHEN index = 79 THEN 'Direct-response copywriting with human, punchy messaging'
  END
WHERE
  prompt_type = 'default'
  and MOD(index, 2) <> 0;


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


  UPDATE email_test_prompts 
SET 
  name = CASE 
    WHEN index = 40 THEN 'Test 41: Bold Offer-First'
    WHEN index = 42 THEN 'Test 43: Short & Human'
    WHEN index = 44 THEN 'Test 45: Aggressive Direct'
    WHEN index = 46 THEN 'Test 47: Tactical Modern'
    WHEN index = 48 THEN 'Test 49: Personalization'
    WHEN index = 50 THEN 'Test 51: LinkedIn Pro'
    WHEN index = 52 THEN 'Test 53: SDR Leadership'
    WHEN index = 54 THEN 'Test 55: Scrappy Scaling'
    WHEN index = 56 THEN 'Test 57: Strategic B2B'
    WHEN index = 58 THEN 'Test 59: Framework-Based'
  END
WHERE prompt_type = 'default' 
  AND email_prompt_type = 'send_email_3'
  AND index BETWEEN 40 AND 59
  AND MOD(index, 2) = 0;
