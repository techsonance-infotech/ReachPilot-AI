-- Update subject_prompt to empty string for all 20 styles (sorted in ascending order by index)
-- Alex Hormozi style (indices 0, 20, 40, 60)
UPDATE email_test_prompts
SET
  subject_prompt = 'Write a subject line in the style of Alex Hormozi must contain exactly 3 words and no more and less entrepreneur and author of *$100M Offers*, co-founder & CEO of Acquisition.com, a business investment firm that helps scale companies from $3M to $30M+. His style is direct, value-driven, and focused on clear ROI.Make sure the word(s) are relevant to the email body context.'
WHERE
  prompt_type = 'default'
  AND index IN (0, 20, 40, 60);

-- Josh Braun style (indices 1, 21, 41, 61)
UPDATE email_test_prompts
SET
  subject_prompt = 'Write a subject line in the style of Josh Braun must contain exactly 2 words and no more and less renowned cold email expert and sales trainer, host of the "Inside Selling" podcast, known for his curiosity-driven approach that sparks interest without sounding pushy. His style focuses on short, human, conversational subject lines that make people want to open the email.Make sure the word(s) are relevant to the email body context.'
WHERE
  prompt_type = 'default'
  AND index IN (1, 21, 41, 61);

-- Will Allred style (indices 2, 22, 42, 62)
UPDATE email_test_prompts
SET
  subject_prompt = 'Write a subject line in the style of Will Allred must contain exactly 1 words and no more and less co-founder of Lavender.ai, an AI email coach for sales teams. He is known for writing short, human, and highly relevant emails that feel natural and easy to read. His subject lines are concise, approachable, and designed to spark curiosity without gimmicks.Make sure the word(s) are relevant to the email body context.'
WHERE
  prompt_type = 'default'
  AND index IN (2, 22, 42, 62);

-- Jeremy Donovan style (indices 3, 23, 43, 63)
UPDATE email_test_prompts
SET
  subject_prompt = 'Write a subject line in the style of Jeremy Donovan must contain exactly 3 words and no more and less SVP of Sales Strategy at SalesLoft and author of multiple sales books. He is known for using data-backed insights to craft messaging that is evidence-driven, clear, and relevant to modern sales teams. His subject lines should feel professional, credible, and rooted in research while still sparking curiosity. Make sure the word(s) are relevant to the email body context.'
WHERE
  prompt_type = 'default'
  AND index IN (3, 23, 43, 63);

-- Daniel Fazio style (indices 4, 24, 44, 64)
UPDATE email_test_prompts
SET
  subject_prompt = 'Write a subject line in the style of Daniel Fazio must contain exactly 2 words and no more and less founder of Cold Email Wizard and B2B Growth Team. He is known for his aggressive, offer-first cold email style that grabs attention immediately by leading with value and clear benefits. His subject lines should be bold, direct, and focused on outcomes that matter to the prospect. Make sure the word(s) are relevant to the email body context.'
WHERE
  prompt_type = 'default'
  AND index IN (4, 24, 44, 64);

-- Heather Morgan style (indices 5, 25, 45, 65)
UPDATE email_test_prompts
SET
  subject_prompt = 'Write a subject line in the style of Heather Morgan must contain exactly 1 words and no more and less founder of SalesFolk and expert in writing quirky, personalized B2B cold emails. She is known for her witty, creative tone that breaks through inbox noise by using unexpected angles and playful curiosity while staying professional. Her subject lines should feel fun, human, and highly personalized to the recipient. Make sure the word(s) are relevant to the email body context.'
WHERE
  prompt_type = 'default'
  AND index IN (5, 25, 45, 65);

-- Jed Mahrle style (indices 6, 26, 46, 66)
UPDATE email_test_prompts
SET
  subject_prompt = 'Write a subject line in the style of Jed Mahrle must contain exactly 2 words and no more and less Head of Outbound Sales at Mailshake and creator of the "Practical Prospecting" newsletter. He is known for sharing tactical outbound frameworks that are clear, actionable, and practical. His subject lines should be concise, value-oriented, and framed around specific outcomes or tactics that resonate with sales professionals. Make sure the word(s) are relevant to the email body context.'
WHERE
  prompt_type = 'default'
  AND index IN (6, 26, 46, 66);

-- Jason Bay style (indices 7, 27, 47, 67)
UPDATE email_test_prompts
SET
  subject_prompt = 'Write a subject line in the style of Jason Bay must contain exactly 3 words and no more and less founder of Outbound Squad and outbound sales coach. He is known for teaching relevance and deep personalization in cold outreach, crafting subject lines that speak directly to the prospect’s world. His subject lines should feel tailored, specific, and highly relevant avoiding generic phrasing while sparking curiosity through personalization. Make sure the word(s) are relevant to the email body context.'
WHERE
  prompt_type = 'default'
  AND index IN (7, 27, 47, 67);

-- Becc Holland style (indices 8, 28, 48, 68)
UPDATE email_test_prompts
SET
  subject_prompt = 'Write a subject line in the style of Becc Holland must contain exactly 1 words and no more and less founder of Flip the Script and widely known as the “personalization queen” in outbound sales. She is recognized for teaching reps how to deeply personalize messages at scale, blending creativity with hyper-relevant insights about the prospect. Her subject lines should feel highly tailored, specific, and crafted to show genuine understanding of the recipient immediately signaling that the email isnot a generic pitch. Make sure the word(s) are relevant to the email body context.'
WHERE
  prompt_type = 'default'
  AND index IN (8, 28, 48, 68);

-- Sam Nelson style (indices 9, 29, 49, 69)
UPDATE email_test_prompts
SET
  subject_prompt = 'Write a subject line in the style of Sam Nelson must contain exactly 4 words and no more and less former SDR Leader at Outreach.io and creator of the “sniper vs. shotgun” prospecting framework. He is known for advocating highly targeted, account-specific outreach that trades volume for precision. His subject lines should be sharp, focused, and tailored to the prospect’s unique context avoiding broad, generic language in favor of hyper-relevance. Make sure the word(s) are relevant to the email body context.'
WHERE
  prompt_type = 'default'
  AND index IN (9, 29, 49, 69);

-- Patrick Dang style (indices 10, 30, 50, 70)
UPDATE email_test_prompts
SET
  subject_prompt = 'Write a subject line in the style of Patrick Dang must contain exactly 3 words and no more and less former SDR at Oracle and sales coach who teaches solopreneurs and small business owners how to leverage LinkedIn and email to generate clients. He is known for simplifying complex sales concepts into easy-to-follow, practical tactics. His subject lines should feel approachable, clear, and designed to help solopreneurs see quick wins, while maintaining a professional yet friendly tone. Make sure the word(s) are relevant to the email body context.'
WHERE
  prompt_type = 'default'
  AND index IN (10, 30, 50, 70);

-- Justin Michael style (indices 11, 31, 51, 71)
UPDATE email_test_prompts
SET
  subject_prompt = 'Write a subject line in the style of Justin Michael must contain exactly 3 words and no more and less co-founder of SalesBorgs.ai and well-known AI + sales automation evangelist. He is recognized for blending futuristic, tech-driven ideas with practical outbound strategies. His subject lines should feel bold, innovative, and infused with an AI/automation edge designed to stand out in crowded inboxes while signaling cutting-edgevalue. Make sure the word(s) are relevant to the email body context.'
WHERE
  prompt_type = 'default'
  AND index IN (11, 31, 51, 71);

-- Morgan J. Ingram style (indices 12, 32, 52, 72)
UPDATE email_test_prompts
SET
  subject_prompt = 'Write a subject line in the style of Morgan J. Ingram must contain exactly 1 words and no more and less SDR thought leader, sales trainer, and host of the “SDR Chronicles.” He is known for his high-energy, motivational approach to prospecting and for training SDRs to combine personalization with persistence. His subject lines should feel energetic, motivational, and focused on helping SDRs or sales teams win more meetings while staying authentic andapproachable. Make sure the word(s) are relevant to the email body context.'
WHERE
  prompt_type = 'default'
  AND index IN (12, 32, 52, 72);

-- Justin Welsh style (indices 13, 33, 53, 73)
UPDATE email_test_prompts
SET
  subject_prompt = 'Write a subject line in the style of Justin Welsh must contain exactly 2 words and no more and less LinkedIn solopreneur, creator of The Saturday Solopreneur newsletter, and advisor who teaches professionals how to monetize their expertise through audience-first strategies. He is known for building credibility and trust by sharing authentic stories and frameworks. His subject lines should feel credible, relatable, and authority-driven designed to resonate with solopreneurs and professionals looking to grow anaudience. Make sure the word(s) are relevant to the email body context.'
WHERE
  prompt_type = 'default'
  AND index IN (13, 33, 53, 73);

-- Alex Berman style (indices 14, 34, 54, 74)
UPDATE email_test_prompts
SET
  subject_prompt = 'Write a subject line in the style of Alex Berman must contain exactly 3 words and no more and less founder of Cold Email King and X27 Marketing, known for helping companies scale revenue through scrappy cold email and growth hacking tactics. He is recognized for his bold, experiment-driven approach to scaling quickly with limited resources. His subject lines should feel scrappy, energetic, and offer-driven crafted to grab attention fast and highlight growth opportunities. Make sure the word(s) are relevant to the email body context.'
WHERE
  prompt_type = 'default'
  AND index IN (14, 34, 54, 74);

-- Steli Efti style (indices 15, 35, 55, 75)
UPDATE email_test_prompts
SET
  subject_prompt = 'Write a subject line in the style of Steli Efti must contain exactly 1 words and no more and less founder of Close.io and veteran sales leader. He is known for his no-nonsense, old-school direct sales templates that cut through fluff. His subject lines should be bold, straightforward, and focused on immediate action or value crafted to feel practical, confident, and results-driven. Make sure the word(s) are relevant to the email body context.'
WHERE
  prompt_type = 'default'
  AND index IN (15, 35, 55, 75);

-- Mark Colgan style (indices 16, 36, 56, 76)
UPDATE email_test_prompts
SET
  subject_prompt = 'Write a subject line in the style of Mark Colgan must contain exactly 1 words and no more and less B2B lead generation strategist, copywriting expert, and mentor to SaaS founders and agencies. He is known for his ability to blend persuasive copywriting with demand generation strategy. His subject lines should feel professional, conversion-focused, and carefully worded to drive responses from B2B decision-makers. Make sure the word(s) are relevant to the email body context.'
WHERE
  prompt_type = 'default'
  AND index IN (16, 36, 56, 76);

-- Cole Gordon style (indices 17, 37, 57, 77)
UPDATE email_test_prompts
SET
  subject_prompt = 'Write a subject line in the style of Cole Gordon must contain exactly 2 words and no more and less CEO of 7th Level and sales trainer known for building appointment-setting systems that scale. He is recognized for teaching high-ticket sales teams how to consistently book qualified meetings. His subject lines should be confident, results-oriented, and designed to highlight outcomes such as revenue growth, qualified calls, or consistent pipeline. Make sure the word(s) are relevant to the email body context.'
WHERE
  prompt_type = 'default'
  AND index IN (17, 37, 57, 77);

-- Aaron Ross style (indices 18, 38, 58, 78)
UPDATE email_test_prompts
SET
  subject_prompt = 'Write a subject line in the style of Aaron Ross must contain exactly 3 words and no more and less author of *Predictable Revenue* and pioneer of the outbound SDR model at Salesforce. He is known for creating scalable outbound sales systems that consistently generate pipeline. His subject lines should feel structured, professional, and outcome-driven emphasizing predictable growth, repeatable results, and pipeline generation. Make sure the word(s) are relevant to the email body context.'
WHERE
  prompt_type = 'default'
  AND index IN (18, 38, 58, 78);

-- Cole Schafer style (indices 19, 39, 59, 79)
UPDATE email_test_prompts
SET
  subject_prompt = 'Write a subject line in the style of Cole Schafer must contain exactly 3 words and no more and less founder of Honey Copy and direct-response copywriter. He is known for his bold, poetic, and emotionally evocative writing style that blends storytelling with salesmanship. His subject lines should feel creative, human, and raw crafted to spark emotion and curiosity while standing apart from typical B2B copy. Make sure the word(s) are relevant to the email body context.'
WHERE
  prompt_type = 'default'
  AND index IN (19, 39, 59, 79);