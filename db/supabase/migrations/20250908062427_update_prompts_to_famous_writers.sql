-- Migration: Add index column and update email test prompts to use famous cold email writers
-- Purpose: Add index column for proper ordering, then replace generic test names with famous writer styles

-- Step 1: Add index column to email_test_prompts table (only if it doesn't exist)
DO $$
BEGIN
  -- Check if index column exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'email_test_prompts' 
    AND column_name = 'index'
  ) THEN
    -- Add index column
    ALTER TABLE email_test_prompts ADD COLUMN index INTEGER;
    
    -- Create partial unique indexes for proper constraint handling
    -- For custom prompts: unique per campaign_id + index
    -- For default prompts: unique globally on index only
    CREATE UNIQUE INDEX email_test_prompts_custom_campaign_index_unique 
    ON email_test_prompts (campaign_id, index) 
    WHERE prompt_type = 'custom';
    
    CREATE UNIQUE INDEX email_test_prompts_default_index_unique 
    ON email_test_prompts (index) 
    WHERE prompt_type = 'default';
    
    -- Step 2: Populate index values based on email_prompt_type
    -- send_email_1: index 0-19
    -- send_email_2: index 20-39  
    -- send_email_3: index 40-59
    -- send_email_4: index 60-79
    WITH indexed_prompts AS (
      SELECT 
        id,
        email_prompt_type,
        ROW_NUMBER() OVER (PARTITION BY email_prompt_type ORDER BY id) - 1 as row_num,
        CASE 
          WHEN email_prompt_type = 'send_email_1' THEN 0
          WHEN email_prompt_type = 'send_email_2' THEN 20
          WHEN email_prompt_type = 'send_email_3' THEN 40
          WHEN email_prompt_type = 'send_email_4' THEN 60
        END as base_index
      FROM email_test_prompts 
      WHERE prompt_type = 'default'
    )
    UPDATE email_test_prompts 
    SET index = indexed_prompts.base_index + indexed_prompts.row_num
    FROM indexed_prompts
    WHERE email_test_prompts.id = indexed_prompts.id;
    
  END IF;
END $$;

-- Step 3: Update existing prompts to use famous cold email writers
-- Target only the first email sequence (send_email_1) with index 0-19
-- Keep the same prompt IDs but change names, descriptions, and simple prompts

-- Update the first 20 prompts (send_email_1, index 0-19) to famous writers
UPDATE email_test_prompts 
SET 
  name = CASE 
    WHEN index = 0 THEN 'Test 1: Bold Offer-First'
    WHEN index = 1 THEN 'Test 2: Curiosity-Driven'
    WHEN index = 2 THEN 'Test 3: Short & Human'
    WHEN index = 3 THEN 'Test 4: Data-Backed'
    WHEN index = 4 THEN 'Test 5: Aggressive Direct'
    WHEN index = 5 THEN 'Test 6: Quirky Personal'
    WHEN index = 6 THEN 'Test 7: Tactical Modern'
    WHEN index = 7 THEN 'Test 8: Relevance Focus'
    WHEN index = 8 THEN 'Test 9: Personalization'
    WHEN index = 9 THEN 'Test 10: Sniper Approach'
    WHEN index = 10 THEN 'Test 11: LinkedIn Pro'
    WHEN index = 11 THEN 'Test 12: AI Automation'
    WHEN index = 12 THEN 'Test 13: SDR Leadership'
    WHEN index = 13 THEN 'Test 14: Credibility-First'
    WHEN index = 14 THEN 'Test 15: Scrappy Scaling'
    WHEN index = 15 THEN 'Test 16: Old-School Direct'
    WHEN index = 16 THEN 'Test 17: Strategic B2B'
    WHEN index = 17 THEN 'Test 18: Sales Training'
    WHEN index = 18 THEN 'Test 19: Framework-Based'
    WHEN index = 19 THEN 'Test 20: Direct Response'
  END,
  description = CASE 
    WHEN index = 0 THEN 'Bold, offer-first, no-fluff approach focused on irresistible value propositions'
    WHEN index = 1 THEN 'Curiosity-driven cold emails with helpful-sounding copy that gets replies'
    WHEN index = 2 THEN 'Short, human, reply-worthy emails that cut through inbox noise'
    WHEN index = 3 THEN 'Data-backed insights and frameworks for systematic outreach'
    WHEN index = 4 THEN 'Aggressive, offer-first style for rapid business growth'
    WHEN index = 5 THEN 'Quirky, personalized B2B email copy that stands out'
    WHEN index = 6 THEN 'Tactical, modern cold email playbooks with high reply rates'
    WHEN index = 7 THEN 'Prospecting frameworks with relevance and personalization focus'
    WHEN index = 8 THEN 'Master of personalization with killer opening lines'
    WHEN index = 9 THEN 'Sniper vs shotgun prospecting for targeted outreach'
    WHEN index = 10 THEN 'LinkedIn and email prospecting for solopreneurs and consultants'
    WHEN index = 11 THEN 'AI and automation-powered prospecting strategies'
    WHEN index = 12 THEN 'SDR thought leadership style with prospecting and training focus'
    WHEN index = 13 THEN 'LinkedIn and solopreneur growth with audience-first, credibility-driven approach'
    WHEN index = 14 THEN 'Scrappy cold email tactics for fast scaling and growth'
    WHEN index = 15 THEN 'Old-school cold email mastery with direct, simple templates'
    WHEN index = 16 THEN 'B2B lead generation strategy with outbound copywriting expertise'
    WHEN index = 17 THEN 'Sales training focused approach with appointment setting systems'
    WHEN index = 18 THEN 'Framework-based outbound SDR model for predictable revenue'
    WHEN index = 19 THEN 'Direct-response copywriting with human, punchy messaging'
  END,
  subject_prompt = CASE 
    WHEN index = 0 THEN 'Write a subject line to convert like Alex Hormozi (author of $100M Offers, CEO of Acquisition.com) would write it'
    WHEN index = 1 THEN 'Write a subject line to convert like Josh Braun (cold email expert, curiosity-driven approach) would write it'
    WHEN index = 2 THEN 'Write a subject line to convert like Will Allred (founder of Lavender.ai, short human emails) would write it'
    WHEN index = 3 THEN 'Write a subject line to convert like Jeremy Donovan (SalesLoft, data-backed email insights) would write it'
    WHEN index = 4 THEN 'Write a subject line to convert like Daniel Fazio (Cold Email Wizard, aggressive offer-first style) would write it'
    WHEN index = 5 THEN 'Write a subject line to convert like Heather Morgan (SalesFolk founder, quirky personalized B2B copy) would write it'
    WHEN index = 6 THEN 'Write a subject line to convert like Jed Mahrle (Practical Prospecting, tactical frameworks) would write it'
    WHEN index = 7 THEN 'Write a subject line to convert like Jason Bay (Outbound Squad, relevance + personalization) would write it'
    WHEN index = 8 THEN 'Write a subject line to convert like Becc Holland (Flip the Script, personalization queen) would write it'
    WHEN index = 9 THEN 'Write a subject line to convert like Sam Nelson (ex-Outreach.io, sniper vs shotgun prospecting) would write it'
    WHEN index = 10 THEN 'Write a subject line to convert like Patrick Dang (ex-Oracle SDR, LinkedIn/email for solopreneurs) would write it'
    WHEN index = 11 THEN 'Write a subject line to convert like Justin Michael (SalesBorgs.ai, AI + automation evangelist) would write it'
    WHEN index = 12 THEN 'Write a subject line to convert like Morgan J. Ingram (SDR thought leader, prospecting + training) would write it'
    WHEN index = 13 THEN 'Write a subject line to convert like Justin Welsh (LinkedIn solopreneur, audience-first credibility) would write it'
    WHEN index = 14 THEN 'Write a subject line to convert like Alex Berman (Cold Email King, scrappy scaling hacker) would write it'
    WHEN index = 15 THEN 'Write a subject line to convert like Steli Efti (Close.io founder, old-school direct templates) would write it'
    WHEN index = 16 THEN 'Write a subject line to convert like Mark Colgan (B2B lead gen strategist, copywriting expert) would write it'
    WHEN index = 17 THEN 'Write a subject line to convert like Cole Gordon (7th Level, appointment setting systems) would write it'
    WHEN index = 18 THEN 'Write a subject line to convert like Aaron Ross (Predictable Revenue author, outbound SDR model) would write it'
    WHEN index = 19 THEN 'Write a subject line to convert like Cole Schafer (Honey Copy, direct-response copywriter) would write it'
  END,
  body_prompt = CASE 
    WHEN index = 0 THEN 'Write the best cold email like Alex Hormozi (author of $100M Offers, CEO of Acquisition.com) would write it'
    WHEN index = 1 THEN 'Write the best cold email like Josh Braun (cold email expert, curiosity-driven approach) would write it'
    WHEN index = 2 THEN 'Write the best cold email like Will Allred (founder of Lavender.ai, short human emails) would write it'
    WHEN index = 3 THEN 'Write the best cold email like Jeremy Donovan (SalesLoft, data-backed email insights) would write it'
    WHEN index = 4 THEN 'Write the best cold email like Daniel Fazio (Cold Email Wizard, aggressive offer-first style) would write it'
    WHEN index = 5 THEN 'Write the best cold email like Heather Morgan (SalesFolk founder, quirky personalized B2B copy) would write it'
    WHEN index = 6 THEN 'Write the best cold email like Jed Mahrle (Practical Prospecting, tactical frameworks) would write it'
    WHEN index = 7 THEN 'Write the best cold email like Jason Bay (Outbound Squad, relevance + personalization) would write it'
    WHEN index = 8 THEN 'Write the best cold email like Becc Holland (Flip the Script, personalization queen) would write it'
    WHEN index = 9 THEN 'Write the best cold email like Sam Nelson (ex-Outreach.io, sniper vs shotgun prospecting) would write it'
    WHEN index = 10 THEN 'Write the best cold email like Patrick Dang (ex-Oracle SDR, LinkedIn/email for solopreneurs) would write it'
    WHEN index = 11 THEN 'Write the best cold email like Justin Michael (SalesBorgs.ai, AI + automation evangelist) would write it'
    WHEN index = 12 THEN 'Write the best cold email like Morgan J. Ingram (SDR thought leader, prospecting + training) would write it'
    WHEN index = 13 THEN 'Write the best cold email like Justin Welsh (LinkedIn solopreneur, audience-first credibility) would write it'
    WHEN index = 14 THEN 'Write the best cold email like Alex Berman (Cold Email King, scrappy scaling hacker) would write it'
    WHEN index = 15 THEN 'Write the best cold email like Steli Efti (Close.io founder, old-school direct templates) would write it'
    WHEN index = 16 THEN 'Write the best cold email like Mark Colgan (B2B lead gen strategist, copywriting expert) would write it'
    WHEN index = 17 THEN 'Write the best cold email like Cole Gordon (7th Level, appointment setting systems) would write it'
    WHEN index = 18 THEN 'Write the best cold email like Aaron Ross (Predictable Revenue author, outbound SDR model) would write it'
    WHEN index = 19 THEN 'Write the best cold email like Cole Schafer (Honey Copy, direct-response copywriter) would write it'
  END,
  video_subject_prompt = CASE 
    WHEN index = 0 THEN 'We are sending a loom video like email attachment. Write the subject for such a video email like Alex Hormozi (author of $100M Offers, CEO of Acquisition.com) would write it to get the best open rate'
    WHEN index = 1 THEN 'We are sending a loom video like email attachment. Write the subject for such a video email like Josh Braun (cold email expert, curiosity-driven approach) would write it to get the best open rate'
    WHEN index = 2 THEN 'We are sending a loom video like email attachment. Write the subject for such a video email like Will Allred (founder of Lavender.ai, short human emails) would write it to get the best open rate'
    WHEN index = 3 THEN 'We are sending a loom video like email attachment. Write the subject for such a video email like Jeremy Donovan (SalesLoft, data-backed email insights) would write it to get the best open rate'
    WHEN index = 4 THEN 'We are sending a loom video like email attachment. Write the subject for such a video email like Daniel Fazio (Cold Email Wizard, aggressive offer-first style) would write it to get the best open rate'
    WHEN index = 5 THEN 'We are sending a loom video like email attachment. Write the subject for such a video email like Heather Morgan (SalesFolk founder, quirky personalized B2B copy) would write it to get the best open rate '
    WHEN index = 6 THEN 'We are sending a loom video like email attachment. Write the subject for such a video email like Jed Mahrle (Practical Prospecting, tactical frameworks) would write it to get the best open rate'
    WHEN index = 7 THEN 'We are sending a loom video like email attachment. Write the subject for such a video email like Jason Bay (Outbound Squad, relevance + personalization) would write it to get the best open rate'
    WHEN index = 8 THEN 'We are sending a loom video like email attachment. Write the subject for such a video email like Becc Holland (Flip the Script, personalization queen) would write it to get the best open rate'
    WHEN index = 9 THEN 'We are sending a loom video like email attachment. Write the subject for such a video email like Sam Nelson (ex-Outreach.io, sniper vs shotgun prospecting) would write it to get the best open rate'
    WHEN index = 10 THEN 'We are sending a loom video like email attachment. Write the subject for such a video email like Patrick Dang (ex-Oracle SDR, LinkedIn/email for solopreneurs) would write it to get the best open rate'
    WHEN index = 11 THEN 'We are sending a loom video like email attachment. Write the subject for such a video email like Justin Michael (SalesBorgs.ai, AI + automation evangelist) would write it to get the best open rate'
    WHEN index = 12 THEN 'We are sending a loom video like email attachment. Write the subject for such a video email like Morgan J. Ingram (SDR thought leader, prospecting + training) would write it to get the best open rate'
    WHEN index = 13 THEN 'We are sending a loom video like email attachment. Write the subject for such a video email like Justin Welsh (LinkedIn solopreneur, audience-first credibility) would write it to get the best open rate'
    WHEN index = 14 THEN 'We are sending a loom video like email attachment. Write the subject for such a video email like Alex Berman (Cold Email King, scrappy scaling hacker) would write it to get the best open rate'
    WHEN index = 15 THEN 'We are sending a loom video like email attachment. Write the subject for such a video email like Steli Efti (Close.io founder, old-school direct templates) would write it to get the best open rate'
    WHEN index = 16 THEN 'We are sending a loom video like email attachment. Write the subject for such a video email like Mark Colgan (B2B lead gen strategist, copywriting expert) would write it to get the best open rate'
    WHEN index = 17 THEN 'We are sending a loom video like email attachment. Write the subject for such a video email like Cole Gordon (7th Level, appointment setting systems) would write it to get the best open rate'
    WHEN index = 18 THEN 'We are sending a loom video like email attachment. Write the subject for such a video email like Aaron Ross (Predictable Revenue author, outbound SDR model) would write it to get the best open rate'
    WHEN index = 19 THEN 'We are sending a loom video like email attachment. Write the subject for such a video email like Cole Schafer (Honey Copy, direct-response copywriter) would write it to get the best open rate'
  END,
  video_body_prompt = CASE 
    WHEN index = 0 THEN 'We are sending a loom video like email attachment. Write the body for such a video email like Alex Hormozi (author of $100M Offers, CEO of Acquisition.com) would write it to get the best response rate or click rate if the email has a link'
    WHEN index = 1 THEN 'We are sending a loom video like email attachment. Write the body for such a video email like Josh Braun (cold email expert, curiosity-driven approach) would write it to get the best response rate or click rate if the email has a link'
    WHEN index = 2 THEN 'We are sending a loom video like email attachment. Write the body for such a video email like Will Allred (founder of Lavender.ai, short human emails) would write it to get the best response rate or click rate if the email has a link'
    WHEN index = 3 THEN 'We are sending a loom video like email attachment. Write the body for such a video email like Jeremy Donovan (SalesLoft, data-backed email insights) would write it to get the best response rate or click rate if the email has a link'
    WHEN index = 4 THEN 'We are sending a loom video like email attachment. Write the body for such a video email like Daniel Fazio (Cold Email Wizard, aggressive offer-first style) would write it to get the best response rate or click rate if the email has a link'
    WHEN index = 5 THEN 'We are sending a loom video like email attachment. Write the body for such a video email like Heather Morgan (SalesFolk founder, quirky personalized B2B copy) would write it to get the best response rate or click rate if the email has a link'
    WHEN index = 6 THEN 'We are sending a loom video like email attachment. Write the body for such a video email like Jed Mahrle (Practical Prospecting, tactical frameworks) would write it to get the best response rate or click rate if the email has a link'
    WHEN index = 7 THEN 'We are sending a loom video like email attachment. Write the body for such a video email like Jason Bay (Outbound Squad, relevance + personalization) would write it to get the best response rate or click rate if the email has a link'
    WHEN index = 8 THEN 'We are sending a loom video like email attachment. Write the body for such a video email like Becc Holland (Flip the Script, personalization queen) would write it to get the best response rate or click rate if the email has a link'
    WHEN index = 9 THEN 'We are sending a loom video like email attachment. Write the body for such a video email like Sam Nelson (ex-Outreach.io, sniper vs shotgun prospecting) would write it to get the best response rate or click rate if the email has a link'
    WHEN index = 10 THEN 'We are sending a loom video like email attachment. Write the body for such a video email like Patrick Dang (ex-Oracle SDR, LinkedIn/email for solopreneurs) would write it to get the best response rate or click rate if the email has a link'
    WHEN index = 11 THEN 'We are sending a loom video like email attachment. Write the body for such a video email like Justin Michael (SalesBorgs.ai, AI + automation evangelist) would write it to get the best response rate or click rate if the email has a link'
    WHEN index = 12 THEN 'We are sending a loom video like email attachment. Write the body for such a video email like Morgan J. Ingram (SDR thought leader, prospecting + training) would write it to get the best response rate or click rate if the email has a link'
    WHEN index = 13 THEN 'We are sending a loom video like email attachment. Write the body for such a video email like Justin Welsh (LinkedIn solopreneur, audience-first credibility) would write it to get the best response rate or click rate if the email has a link'
    WHEN index = 14 THEN 'We are sending a loom video like email attachment. Write the body for such a video email like Alex Berman (Cold Email King, scrappy scaling hacker) would write it to get the best response rate or click rate if the email has a link'
    WHEN index = 15 THEN 'We are sending a loom video like email attachment. Write the body for such a video email like Steli Efti (Close.io founder, old-school direct templates) would write it to get the best response rate or click rate if the email has a link'
    WHEN index = 16 THEN 'We are sending a loom video like email attachment. Write the body for such a video email like Mark Colgan (B2B lead gen strategist, copywriting expert) would write it to get the best response rate or click rate if the email has a link'
    WHEN index = 17 THEN 'We are sending a loom video like email attachment. Write the body for such a video email like Cole Gordon (7th Level, appointment setting systems) would write it to get the best response rate or click rate if the email has a link'
    WHEN index = 18 THEN 'We are sending a loom video like email attachment. Write the body for such a video email like Aaron Ross (Predictable Revenue author, outbound SDR model) would write it to get the best response rate or click rate if the email has a link'
    WHEN index = 19 THEN 'We are sending a loom video like email attachment. Write the body for such a video email like Cole Schafer (Honey Copy, direct-response copywriter) would write it to get the best response rate or click rate if the email has a link'
  END
WHERE prompt_type = 'default' 
  AND email_prompt_type = 'send_email_1'
  AND index BETWEEN 0 AND 19;
