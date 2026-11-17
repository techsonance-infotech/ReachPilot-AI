-- Migration: Improve second follow-up email prompts (Test 41-60) for better LLM output
-- Created: 2025-01-24 16:00:00
-- Focus: Remove problematic formatting, add optimal length, improve flow, add escalated follow-up attention-grabbing language
-- Updated: Fix logical flow and transitions between sentences for second follow-up context

-- Test 41: High-Value Insight Drop (FLOW FIX: Better escalated follow-up)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 40-65 words total. Start with escalated follow-up: Hi {recipient_first_name}, making one more attempt to keep this critical insight visible. Share high-value insight about {challenge3} that addresses their specific situation. Connect insight to how companies achieve {campaign_social_proof3} through {solution3}. Position {tantalizing_offer3} as immediate next step to act on insight. Use escalated urgency with value-first approach.',
    subject_prompt = 'Keep under 40 characters. Write: Critical insight: {challenge3}',
    video_subject_prompt = 'Keep under 40 characters. Write: Critical video: {challenge3} insight',
    video_body_prompt = 'Write 40-65 words total. Start with escalated follow-up: Hi {recipient_first_name}, making one more attempt to keep this critical insight visible. Created a video with high-value insight about {challenge3} addressing their situation. Connect to {solution3} achieving {campaign_social_proof3}. Note the video includes {tantalizing_offer3} immediate action. Use escalated video urgency.'
WHERE name = 'Follow-up Test 41: Third Time''s the Charm' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_3';

-- Test 42: Direct ROI Challenge (FLOW FIX: Better ROI follow-up)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 40-65 words total. Start with challenging follow-up: Hi {recipient_first_name}, final follow-up with direct ROI question to grab your attention. Challenge them with specific ROI calculation about {challenge3} losses. Present how {solution3} stops losses while achieving {campaign_social_proof3}. Offer {tantalizing_offer3} as ROI validation with urgency. Use specific numbers and loss prevention focus.',
    subject_prompt = 'Keep under 40 characters. Write: Are you okay losing $X monthly?',
    video_subject_prompt = 'Keep under 40 characters. Write: Video: Monthly loss calculation',
    video_body_prompt = 'Write 40-65 words total. Start with challenging follow-up: Hi {recipient_first_name}, final follow-up with direct ROI question to grab your attention. Created a video calculating monthly losses from {challenge3}. Show {campaign_social_proof3} ROI with {solution3}. Note the video includes {tantalizing_offer3} validation. Use ROI-focused video with loss prevention.'
WHERE name = 'Follow-up Test 42: Limited Availability' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_3';

-- Test 43: Ultimatum with Consequences (FLOW FIX: Better ultimatum follow-up)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 40-65 words total. Start with ultimatum follow-up: Hi {recipient_first_name}, last chance to grab your attention on this critical decision. Present clear ultimatum about implementing {solution3} now or watching competitors gain {campaign_social_proof3}. Show immediate consequences of waiting on {challenge3}. Offer {tantalizing_offer3} as urgent opportunity. Use clear consequences and competitive pressure.',
    subject_prompt = 'Keep under 40 characters. Write: Critical decision: Act now or fall behind',
    video_subject_prompt = 'Keep under 40 characters. Write: Video ultimatum: Act or fall behind',
    video_body_prompt = 'Write 40-65 words total. Start with ultimatum follow-up: Hi {recipient_first_name}, last chance to grab your attention on this critical decision. Created a video ultimatum about {solution3} implementation. Show competitors gaining {campaign_social_proof3} while addressing {challenge3}. Note the video includes {tantalizing_offer3} urgent opportunity. Use ultimatum video tone.'
WHERE name = 'Follow-up Test 43: Simple Yes/No' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_3';

-- Test 44: Scarcity with Social Proof (FLOW FIX: Better scarcity follow-up)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 40-65 words total. Start with scarcity follow-up: Hi {recipient_first_name}, circling back one more time on limited availability. Create scarcity around {solution3} implementation spots this quarter. Stack social proof showing multiple companies achieved {campaign_social_proof3} this month. Reference {challenge3} market momentum. Present {tantalizing_offer3} as final opportunity. Use real scarcity with social proof stack.',
    subject_prompt = 'Keep under 40 characters. Write: Only 2 spots left this quarter',
    video_subject_prompt = 'Keep under 40 characters. Write: Video: 2 spots remaining',
    video_body_prompt = 'Write 40-65 words total. Start with scarcity follow-up: Hi {recipient_first_name}, circling back one more time on limited availability. Created a video about 2 remaining {solution3} spots. Show multiple companies achieving {campaign_social_proof3}. Reference {challenge3} momentum. Note the video includes {tantalizing_offer3} final chance. Use scarcity-focused video.'
WHERE name = 'Follow-up Test 44: Curiosity Hook' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_3';

-- Test 45: Competitive Intelligence Drop (FLOW FIX: Better intel follow-up)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 40-65 words total. Start with intel follow-up: Hi {recipient_first_name}, final attempt with confidential competitive intelligence. Share that biggest competitor just implemented {solution3}. Show they are achieving {campaign_social_proof3} while recipient waits. Connect to {challenge3} competitive advantage. Present {tantalizing_offer3} as emergency response. Use confidential tone with competitive urgency.',
    subject_prompt = 'Keep under 40 characters. Write: Confidential: Your competitor moved',
    video_subject_prompt = 'Keep under 40 characters. Write: Confidential video: Competitor update',
    video_body_prompt = 'Write 40-65 words total. Start with intel follow-up: Hi {recipient_first_name}, final attempt with confidential competitive intelligence. Created a confidential video about competitor implementing {solution3}. Show they are achieving {campaign_social_proof3} on {challenge3}. Note the video includes {tantalizing_offer3} emergency response. Use confidential video tone.'
WHERE name = 'Follow-up Test 45: Competitor Alert' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_3';

-- Test 46: Loss Aversion Psychology (FLOW FIX: Better loss follow-up)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 40-65 words total. Start with loss follow-up: Hi {recipient_first_name}, one more attempt to prevent competitive loss. Highlight how every day without {solution3}, company loses competitive advantage on {challenge3}. Quantify competitors gaining {campaign_social_proof3} while they lose ground. Offer {tantalizing_offer3} to stop losses immediately. Use loss aversion focus with competitive falling behind.',
    subject_prompt = 'Keep under 40 characters. Write: Stop losing competitive advantage',
    video_subject_prompt = 'Keep under 40 characters. Write: Video: Stop the competitive loss',
    video_body_prompt = 'Write 40-65 words total. Start with loss follow-up: Hi {recipient_first_name}, one more attempt to prevent competitive loss. Created a video about losing advantage without {solution3} for {challenge3}. Show competitors gaining {campaign_social_proof3}. Note the video includes {tantalizing_offer3} to stop losses. Use loss aversion video.'
WHERE name = 'Follow-up Test 46: Social Proof Bomb' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_3';

-- Test 47: Direct Authority Challenge (FLOW FIX: Better authority follow-up)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 40-65 words total. Start with authority follow-up: Hi {recipient_first_name}, final follow-up challenging leadership on this decision. Challenge their authority regarding ignoring {campaign_social_proof3} improvements from {solution3}. Frame as leadership test - true leaders implement solutions for {challenge3}. Present {tantalizing_offer3} as proof of leadership. Use respectful authority challenge with reputation stakes.',
    subject_prompt = 'Keep under 40 characters. Write: Leadership test: Can you afford to ignore this?',
    video_subject_prompt = 'Keep under 40 characters. Write: Video leadership challenge',
    video_body_prompt = 'Write 40-65 words total. Start with authority follow-up: Hi {recipient_first_name}, final follow-up challenging leadership on this decision. Created a video challenging authority regarding {campaign_social_proof3} from {solution3}. Show true leaders implementing solutions for {challenge3}. Note the video includes {tantalizing_offer3} leadership proof. Use leadership challenge video.'
WHERE name = 'Follow-up Test 47: Vulnerable Honesty' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_3';

-- Test 48: FOMO with Peer Comparison (FLOW FIX: Better FOMO follow-up)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 40-65 words total. Start with FOMO follow-up: Hi {recipient_first_name}, last attempt to prevent missing out while peers dominate. Trigger FOMO - while they wait, similar companies dominate markets. Show peers achieving {campaign_social_proof3} with {solution3} for {challenge3}. Present {tantalizing_offer3} as final opportunity. Use strong FOMO with peer pressure and market timing urgency.',
    subject_prompt = 'Keep under 40 characters. Write: Your peers are dominating while you wait',
    video_subject_prompt = 'Keep under 40 characters. Write: Video: Peers dominating markets',
    video_body_prompt = 'Write 40-65 words total. Start with FOMO follow-up: Hi {recipient_first_name}, last attempt to prevent missing out while peers dominate. Created a video about peers dominating while they wait. Show similar companies achieving {campaign_social_proof3} through {solution3} for {challenge3}. Note the video includes {tantalizing_offer3} final opportunity. Use FOMO-driven video.'
WHERE name = 'Follow-up Test 48: Assumption Reversal' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_3';

-- Test 49: Market Reality Check (FLOW FIX: Better reality follow-up)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 40-65 words total. Start with reality follow-up: Hi {recipient_first_name}, final reality check to grab your attention. Present harsh market reality - companies not adopting {solution3} for {challenge3} falling behind permanently. Show consequences of missing {campaign_social_proof3}. Offer {tantalizing_offer3} to save market position. Use harsh reality with market consequences and critical warning tone.',
    subject_prompt = 'Keep under 40 characters. Write: Market reality: Adapt or become obsolete',
    video_subject_prompt = 'Keep under 40 characters. Write: Video reality: Adapt or obsolescence',
    video_body_prompt = 'Write 40-65 words total. Start with reality follow-up: Hi {recipient_first_name}, final reality check to grab your attention. Created a video about market reality and {solution3} adoption for {challenge3}. Show consequences of missing {campaign_social_proof3}. Note the video includes {tantalizing_offer3} to save position. Use reality check video.'
WHERE name = 'Follow-up Test 49: Pattern Interrupt' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_3';

-- Test 50: Enhanced Negotiation Attempt (FLOW FIX: Better negotiation follow-up)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 40-65 words total. Start with enhanced follow-up: Hi {recipient_first_name}, making final enhanced offer to grab your attention. Present enhanced negotiation - maximum value, minimum risk for {solution3}. Guarantee {campaign_social_proof3} or refund everything. Address {challenge3} personally. Offer {tantalizing_offer3} plus personal guarantee. Use enhanced negotiation tone with barrier removal.',
    subject_prompt = 'Keep under 40 characters. Write: Enhanced offer: Maximum value, zero risk',
    video_subject_prompt = 'Keep under 40 characters. Write: Enhanced negotiation video',
    video_body_prompt = 'Write 40-65 words total. Start with enhanced follow-up: Hi {recipient_first_name}, making final enhanced offer to grab your attention. Created a video with enhanced negotiation for {solution3}. Guarantee {campaign_social_proof3} or full refund for {challenge3}. Note the video includes {tantalizing_offer3} with personal guarantee. Use enhanced negotiation video.'
WHERE name = 'Follow-up Test 50: Time Scarcity' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_3';

-- Test 51: Reputation Stakes Challenge (FLOW FIX: Better reputation follow-up)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 40-65 words total. Start with reputation follow-up: Hi {recipient_first_name}, final follow-up about professional reputation stakes. Put professional reputation on line - depends on solving {challenge3}. Show career impact of missing {campaign_social_proof3} from {solution3}. Frame industry watching their decisions. Present {tantalizing_offer3} as career-defining move. Use professional reputation focus with career stakes.',
    subject_prompt = 'Keep under 40 characters. Write: Your reputation depends on this decision',
    video_subject_prompt = 'Keep under 40 characters. Write: Video: Reputation and career stakes',
    video_body_prompt = 'Write 40-65 words total. Start with reputation follow-up: Hi {recipient_first_name}, final follow-up about professional reputation stakes. Created a video about reputation depending on {challenge3} solution. Show career impact of missing {campaign_social_proof3} from {solution3}. Note the video includes {tantalizing_offer3} career-defining move. Use reputation-focused video.'
WHERE name = 'Follow-up Test 51: Direct Challenge' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_3';

-- Test 52: Emergency Response Protocol (FLOW FIX: Better emergency follow-up)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 40-65 words total. Start with emergency follow-up: Hi {recipient_first_name}, final emergency response attempt to get your attention. Frame as emergency business situation - {challenge3} requires immediate response. Show critical business risk of delaying {solution3}. Reference companies achieving {campaign_social_proof3} immediately. Present {tantalizing_offer3} as 24-hour emergency action. Use emergency tone with critical business risk.',
    subject_prompt = 'Keep under 40 characters. Write: Emergency: Immediate response required',
    video_subject_prompt = 'Keep under 40 characters. Write: Emergency response video',
    video_body_prompt = 'Write 40-65 words total. Start with emergency follow-up: Hi {recipient_first_name}, final emergency response attempt to get your attention. Created an emergency video about {challenge3} business situation. Show critical risk of delaying {solution3}. Note the video includes emergency {tantalizing_offer3} for 24 hours. Use emergency video tone.'
WHERE name = 'Follow-up Test 52: ROI Ultimatum' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_3';

-- Test 53: Industry Disruption Warning (FLOW FIX: Better disruption follow-up)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 40-65 words total. Start with disruption follow-up: Hi {recipient_first_name}, last warning about industry disruption to grab your attention. Warn about industry disruption - {challenge3} solutions required for survival. Show companies not adapting with {solution3} face extinction. Reference survivors achieving {campaign_social_proof3}. Present {tantalizing_offer3} as survival tool. Use disruption urgency with survival language.',
    subject_prompt = 'Keep under 40 characters. Write: Industry disruption: Adapt or face extinction',
    video_subject_prompt = 'Keep under 40 characters. Write: Video: Industry disruption survival',
    video_body_prompt = 'Write 40-65 words total. Start with disruption follow-up: Hi {recipient_first_name}, last warning about industry disruption to grab your attention. Created a video about industry disruption and {challenge3} solutions for survival. Show extinction risk without {solution3} adaptation. Note the video includes {tantalizing_offer3} survival tool. Use disruption video.'
WHERE name = 'Follow-up Test 53: Peer Pressure' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_3';

-- Test 54: Critical Opportunity Window (FLOW FIX: Better window follow-up)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 40-65 words total. Start with window follow-up: Hi {recipient_first_name}, final attempt before opportunity window closes in 24 hours. Create urgency around closing opportunity window for {solution3} implementation. Show limited availability and critical timing for {campaign_social_proof3} achievement. Present {tantalizing_offer3} as urgent decision. Use window closure urgency with limited availability.',
    subject_prompt = 'Keep under 40 characters. Write: Opportunity window closes in 24 hours',
    video_subject_prompt = 'Keep under 40 characters. Write: Video: Opportunity window closing',
    video_body_prompt = 'Write 40-65 words total. Start with window follow-up: Hi {recipient_first_name}, final attempt before opportunity window closes in 24 hours. Created a video about opportunity window closing for {solution3} implementation. Show limited availability for {campaign_social_proof3} timing. Note the video includes {tantalizing_offer3} urgent decision. Use window closure video.'
WHERE name = 'Follow-up Test 54: Success Guarantee' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_3';

-- Test 55: Legacy and Future Impact (FLOW FIX: Better legacy follow-up)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 40-65 words total. Start with legacy follow-up: Hi {recipient_first_name}, final question about legacy to grab your attention. Appeal to legacy - what legacy will they leave regarding {challenge3} solutions? Show decision on {solution3} affects company future and {campaign_social_proof3} achievement. Present {tantalizing_offer3} as legacy move. Use legacy thinking with historical importance and future impact.',
    subject_prompt = 'Keep under 40 characters. Write: What legacy will you leave?',
    video_subject_prompt = 'Keep under 40 characters. Write: Video: Legacy and future impact',
    video_body_prompt = 'Write 40-65 words total. Start with legacy follow-up: Hi {recipient_first_name}, final question about legacy to grab your attention. Created a video about legacy regarding {challenge3} solutions. Show future impact of {solution3} decision and {campaign_social_proof3}. Note the video includes {tantalizing_offer3} legacy move. Use legacy-focused video.'
WHERE name = 'Follow-up Test 55: Missed Opportunity' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_3';

-- Test 56: Personal Responsibility Appeal (FLOW FIX: Better responsibility follow-up)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 40-65 words total. Start with responsibility follow-up: Hi {recipient_first_name}, final appeal to personal responsibility. Appeal to personal responsibility - their team depends on {challenge3} decisions. Frame as ownership moment with team success depending on {solution3} achieving {campaign_social_proof3}. Present {tantalizing_offer3} as responsibility action. Use personal responsibility with team dependency and ownership moment.',
    subject_prompt = 'Keep under 40 characters. Write: Your team depends on this decision',
    video_subject_prompt = 'Keep under 40 characters. Write: Video: Personal responsibility moment',
    video_body_prompt = 'Write 40-65 words total. Start with responsibility follow-up: Hi {recipient_first_name}, final appeal to personal responsibility. Created a video about personal responsibility for {challenge3} decisions. Show ownership moment with team success depending on {solution3} and {campaign_social_proof3}. Note the video includes {tantalizing_offer3} responsibility action. Use responsibility-focused video.'
WHERE name = 'Follow-up Test 56: Momentum Building' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_3';

-- Test 57: Market Leadership Challenge (FLOW FIX: Better leadership follow-up)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 40-65 words total. Start with leadership follow-up: Hi {recipient_first_name}, final market leadership challenge. Challenge them - will company lead or follow in {challenge3}? Show leaders implement {solution3} now, followers wait. Reference market leaders achieving {campaign_social_proof3}. Present {tantalizing_offer3} as leadership proof. Use leadership vs follower challenge with market position stakes.',
    subject_prompt = 'Keep under 40 characters. Write: Market leader or follower?',
    video_subject_prompt = 'Keep under 40 characters. Write: Video: Leader or follower challenge',
    video_body_prompt = 'Write 40-65 words total. Start with leadership follow-up: Hi {recipient_first_name}, final market leadership challenge. Created a video challenging leadership in {challenge3} market. Show leaders implementing {solution3} vs followers waiting. Reference market leaders achieving {campaign_social_proof3}. Note the video includes {tantalizing_offer3} leadership proof. Use leadership challenge video.'
WHERE name = 'Follow-up Test 57: Decision Deadline' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_3';

-- Test 58: Maximum Value Stack (FLOW FIX: Better value follow-up)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 40-65 words total. Start with value follow-up: Hi {recipient_first_name}, final maximum value stack offer. Present maximum value stack for {solution3} - everything included with {tantalizing_offer3} plus premium bonuses. Guarantee {campaign_social_proof3} or full refund for {challenge3}. Frame as critical decision point. Use maximum value positioning with everything included.',
    subject_prompt = 'Keep under 40 characters. Write: Final offer: Maximum value stack',
    video_subject_prompt = 'Keep under 40 characters. Write: Video: Maximum value final offer',
    video_body_prompt = 'Write 40-65 words total. Start with value follow-up: Hi {recipient_first_name}, final maximum value stack offer. Created a video presenting maximum value stack for {solution3}. Show everything included with {tantalizing_offer3} plus bonuses. Guarantee {campaign_social_proof3} or refund for {challenge3}. Use maximum value video as final offer.'
WHERE name = 'Follow-up Test 58: Problem Amplification' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_3';

-- Test 59: Industry Transformation Moment (FLOW FIX: Better transformation follow-up)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 40-65 words total. Start with transformation follow-up: Hi {recipient_first_name}, final call about industry transformation moment. Position as industry transformation moment - {challenge3} solutions defining future winners. Frame as historical significance with {solution3} positioning companies for {campaign_social_proof3}. Present {tantalizing_offer3} to join transformation. Use historical moment with transformation significance.',
    subject_prompt = 'Keep under 40 characters. Write: Industry transformation moment is now',
    video_subject_prompt = 'Keep under 40 characters. Write: Video: Industry transformation moment',
    video_body_prompt = 'Write 40-65 words total. Start with transformation follow-up: Hi {recipient_first_name}, final call about industry transformation moment. Created a video about industry transformation moment and {challenge3} solutions. Show historical significance with {solution3} positioning for {campaign_social_proof3}. Note the video includes {tantalizing_offer3} transformation action. Use transformation video.'
WHERE name = 'Follow-up Test 59: Exclusive Invitation' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_3';

-- Test 60: Ultimate Strategic Decision (FLOW FIX: Better strategic follow-up)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 40-65 words total. Start with strategic follow-up: Hi {recipient_first_name}, final strategic decision point to grab your attention. Frame as ultimate strategic decision - {challenge3} solution defines company future. Show strategic crossroads requiring decisive action for {campaign_social_proof3} through {solution3}. Present {tantalizing_offer3} as strategic action. Use ultimate decision weight with strategic crossroads and future determination.',
    subject_prompt = 'Keep under 40 characters. Write: Ultimate strategic decision defines your future',
    video_subject_prompt = 'Keep under 40 characters. Write: Video: Ultimate strategic crossroads',
    video_body_prompt = 'Write 40-65 words total. Start with strategic follow-up: Hi {recipient_first_name}, final strategic decision point to grab your attention. Created a video about ultimate strategic decision on {challenge3} defining company future. Show crossroads requiring action for {campaign_social_proof3} through {solution3}. Note the video includes {tantalizing_offer3} strategic action. Use strategic decision video.'
WHERE name = 'Follow-up Test 60: Enhanced Value Drop' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_3'; 