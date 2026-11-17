-- Migration: Improve final email prompts (Test 61-80) for better LLM output
-- Created: 2025-01-24 17:00:00
-- Focus: Final email sequence with genuine, plain-talk approaches to get responses
-- Updated: Remove challenge/solution dependencies, keep it real, explicitly state this is the last email

-- Test 61: The Permission Close (IMPROVED: More genuine final email)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 30-50 words total. Start with: Hi {recipient_first_name}, this is my last email to you - I promised myself I wouldn''t become one of those people who keeps reaching out without getting a response. Be genuine about respecting their time and decision. Ask for simple yes/no permission to stop contacting them. Make it easy to respond with just one word. Be warm and completely remove sales pressure.',
    subject_prompt = 'Keep under 30 characters. Write: Last email - permission to close?',
    video_subject_prompt = 'Keep under 30 characters. Write: Final video before closing',
    video_body_prompt = 'Write 30-50 words total. Start with: Hi {recipient_first_name}, this is my last email to you - I promised myself I wouldn''t become one of those people who keeps reaching out without getting a response. Mention you made a quick 30-second video before closing their file. Ask for simple yes/no permission to stop. Be genuine and warm.'
WHERE name = 'Test 61: The Permission Close' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_4';

-- Test 62: The Curious Question (IMPROVED: Genuine curiosity final attempt)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 35-55 words total. Start with: Hi {recipient_first_name}, this is my last email and I''m genuinely curious - what approach is {recipient_company} currently using for your biggest business challenge right now? Show authentic curiosity about their approach. Make it clear you value their input regardless of business outcome. Ask what''s working well and what isn''t. Keep tone conversational and collegial.',
    subject_prompt = 'Keep under 30 characters. Write: One genuine question',
    video_subject_prompt = 'Keep under 30 characters. Write: Curious question video',
    video_body_prompt = 'Write 35-55 words total. Start with: Hi {recipient_first_name}, this is my last email and I''m genuinely curious - what approach is {recipient_company} currently using for your biggest business challenge? Made a video asking about their approach. Value their input regardless of outcome. Keep conversational and collegial.'
WHERE name = 'Test 62: The Curious Question' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_4';

-- Test 63: The Gift Offer (IMPROVED: Valuable no-strings resource)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 35-55 words total. Start with: Hi {recipient_first_name}, I''ve prepared a valuable resource for {recipient_company} and want to give it to you whether we work together or not. Explain it''s a practical guide with proven strategies. Make the gift genuinely valuable. Remove all obligations. Make accepting incredibly easy with just "yes" reply. Be clear this is final outreach.',
    subject_prompt = 'Keep under 30 characters. Write: Gift for you - no strings',
    video_subject_prompt = 'Keep under 30 characters. Write: Free resource video',
    video_body_prompt = 'Write 35-55 words total. Start with: Hi {recipient_first_name}, I''ve created a valuable resource for {recipient_company} and want to give it to you whether we work together or not. Made a video explaining the practical guide. Make gift genuinely valuable with no obligations. Just reply "yes" if interested.'
WHERE name = 'Test 63: The Gift Offer' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_4';

-- Test 64: The Goodbye Method (IMPROVED: Simple goodbye to trigger response)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 35-50 words total. Start with: Hi {recipient_first_name}, I wanted to say a proper goodbye and let you know this will be my final message. Be completely genuine in goodbye. Add brief context about respecting how busy they are. Share one valuable insight as parting gift. Close with warm farewell wishing them success. Remove all calls to action.',
    subject_prompt = 'Keep under 30 characters. Write: Wishing you all the best',
    video_subject_prompt = 'Keep under 30 characters. Write: Quick goodbye video',
    video_body_prompt = 'Write 35-50 words total. Start with: Hi {recipient_first_name}, I wanted to say a proper goodbye and let you know this will be my final message. Made a quick farewell video with one valuable insight. Be completely genuine with warm farewell wishing success.'
WHERE name = 'Test 64: The Goodbye Method' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_4';

-- Test 65: The Reverse Psychology (IMPROVED: Subtle reverse psychology)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 35-55 words total. Start with: Hi {recipient_first_name}, after several attempts to connect, I''ve realized {recipient_company} probably already has a great solution in place. Add subtle reverse angle - assume they''re among companies who solved this effectively. Reference how others achieve results but assume they found different approach. Close asking them to correct you if wrong.',
    subject_prompt = 'Keep under 30 characters. Write: You''ve probably solved this',
    video_subject_prompt = 'Keep under 30 characters. Write: You solved this already?',
    video_body_prompt = 'Write 35-55 words total. Start with: Hi {recipient_first_name}, after several attempts to connect, I''ve realized {recipient_company} probably already has a great solution. Made a video showing how others achieve results but assume you found different approach. Feel free to correct me if wrong.'
WHERE name = 'Test 65: The Reverse Psychology' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_4';

-- Test 66: The Gratitude Close (IMPROVED: Genuine gratitude approach)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 35-50 words total. Start with: Hi {recipient_first_name}, I wanted to express genuine gratitude for your time, even though we haven''t connected. Add specific appreciation for their work and respect how busy industry leaders are. Offer value with no pressure. Make future engagement entirely their control. Keep warm and appreciative.',
    subject_prompt = 'Keep under 30 characters. Write: Thank you, {recipient_first_name}',
    video_subject_prompt = 'Keep under 30 characters. Write: Thank you video',
    video_body_prompt = 'Write 35-50 words total. Start with: Hi {recipient_first_name}, I wanted to express genuine gratitude for your time, even though we haven''t connected. Made a video to personally thank them. Add appreciation for their work. Offer value with no pressure.'
WHERE name = 'Test 66: The Gratitude Close' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_4';

-- Test 67: The 9-Word Email (IMPROVED: Ultra-brief message)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 10-15 words maximum. Use single question approximately 9 words: "Hi {recipient_first_name}, are you still looking for solutions for {recipient_company}?" No additional content, no explanation, no context. Keep shockingly brief. Use question that assumes previous interest. Remove all pressure. Let brevity create curiosity.',
    subject_prompt = 'Keep under 30 characters. Write: Quick question',
    video_subject_prompt = 'Keep under 30 characters. Write: 30-second question',
    video_body_prompt = 'Write 10-15 words maximum. Use single question in video: "Hi {recipient_first_name}, are you still looking for solutions for {recipient_company}?" Keep video equally brief and direct.'
WHERE name = 'Test 67: The 9-Word Email' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_4';

-- Test 68: The Confession (IMPROVED: Vulnerable confession)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 35-55 words total. Start with: Hi {recipient_first_name}, I need to confess something - I''ve been trying to reach you but I think I''ve been doing it all wrong. Be genuinely vulnerable about your approach. Ask what they would prefer or how they like to be contacted. Make it about learning, not selling. Show authentic humility.',
    subject_prompt = 'Keep under 30 characters. Write: I need to confess something',
    video_subject_prompt = 'Keep under 30 characters. Write: Confession video',
    video_body_prompt = 'Write 35-55 words total. Start with: Hi {recipient_first_name}, I need to confess something - I''ve been trying to reach you but I think I''ve been doing it all wrong. Made a confession video about my approach. Ask what they prefer and show authentic humility.'
WHERE name = 'Test 68: The Confession' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_4';

-- Test 69: The Movie Reference (IMPROVED: Pop culture connection)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 35-55 words total. Start with: Hi {recipient_first_name}, this reminds me of that scene in [relevant movie] where [character] keeps trying to get [other character''s] attention. Use appropriate movie reference that fits business context. Keep it light and relatable. Connect back to genuine business value. Make it memorable but professional.',
    subject_prompt = 'Keep under 30 characters. Write: Like that movie scene...',
    video_subject_prompt = 'Keep under 30 characters. Write: Movie reference video',
    video_body_prompt = 'Write 35-55 words total. Start with: Hi {recipient_first_name}, this reminds me of that scene in [relevant movie] where [character] keeps trying to get attention. Made a video with movie reference that fits business context. Keep relatable and memorable.'
WHERE name = 'Test 69: The Movie Reference' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_4';

-- Test 70: The Pattern Interrupt (IMPROVED: Unexpected approach) 
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 35-55 words total. Start with: Hi {recipient_first_name}, this isn''t another typical email. Create pattern interruption from previous outreach. Ask one specific question about their biggest priority. Focus on learning rather than selling. Make response incredibly easy. Keep tone conversational and curious. Avoid typical sales language.',
    subject_prompt = 'Keep under 30 characters. Write: This isn''t what you think',
    video_subject_prompt = 'Keep under 30 characters. Write: Not another typical video',
    video_body_prompt = 'Write 35-55 words total. Start with: Hi {recipient_first_name}, this isn''t another typical video. Made a video with pattern interruption asking one specific question about priorities. Focus on learning, not selling. Keep conversational and curious.'
WHERE name = 'Test 70: The Pattern Interrupt' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_4';

-- Test 71: The Ridiculous Honesty (IMPROVED: Surprising honesty)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 40-60 words total. Start with: Hi {recipient_first_name}, let''s be ridiculously honest - I''ve been trying to get your attention and failing spectacularly. Add self-deprecating humor about manager asking about them. Be genuinely vulnerable and human. Use appropriate humor. Make response extremely easy. Avoid sounding manipulative.',
    subject_prompt = 'Keep under 30 characters. Write: Ridiculous honesty time',
    video_subject_prompt = 'Keep under 30 characters. Write: Embarrassingly honest video',
    video_body_prompt = 'Write 40-60 words total. Start with: Hi {recipient_first_name}, let''s be ridiculously honest - I''ve been trying to get your attention and failing spectacularly. Made an embarrassing video confessing about manager questions. Be vulnerable and human with appropriate humor.'
WHERE name = 'Test 71: The Ridiculous Honesty' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_4';

-- Test 72: The Puppy Dog Close (IMPROVED: No-risk trial offer)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 40-60 words total. Start with: Hi {recipient_first_name}, instead of more emails, how about this - we''ll let {recipient_company} try our solution with zero commitment. Explain trial details: specific timeframe, full functionality, no credit card, no contracts. Make offer completely no-risk. Remove all barriers. Make accepting incredibly easy with simple reply.',
    subject_prompt = 'Keep under 30 characters. Write: Zero-risk trial offer',
    video_subject_prompt = 'Keep under 30 characters. Write: Risk-free trial video',
    video_body_prompt = 'Write 40-60 words total. Start with: Hi {recipient_first_name}, instead of more emails, how about zero-commitment trial for {recipient_company}? Made a video showing trial details - timeframe, functionality, no credit card needed. Completely no-risk with simple acceptance.'
WHERE name = 'Test 72: The Puppy Dog Close' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_4';

-- Test 73: The Coffee Invitation (IMPROVED: Casual coffee chat)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 40-60 words total. Start with: Hi {recipient_first_name}, let''s forget about formal meetings - how about a quick, no-pressure virtual coffee? No demos, no presentations - just casual conversation with zero expectations. Make it feel genuinely casual and low-pressure. Focus on conversation, not selling. Create human connection rather than business transaction.',
    subject_prompt = 'Keep under 30 characters. Write: Virtual coffee instead?',
    video_subject_prompt = 'Keep under 30 characters. Write: Coffee chat video invite',
    video_body_prompt = 'Write 40-60 words total. Start with: Hi {recipient_first_name}, let''s forget formal meetings - how about no-pressure virtual coffee? Made a video invitation explaining why casual conversation would be more valuable. No demos, just human connection.'
WHERE name = 'Test 73: The Coffee Invitation' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_4';

-- Test 74: The Diagnostic Offer (IMPROVED: Valuable assessment)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 40-60 words total. Start with: Hi {recipient_first_name}, instead of more messages, I''d like to offer {recipient_company} a free diagnostic session. Explain specific value - identify opportunity areas and provide custom assessment. No sales pitch, just actionable insights. Make accepting incredibly easy. Position as giving valuable information with no strings.',
    subject_prompt = 'Keep under 30 characters. Write: Free diagnostic offer',
    video_subject_prompt = 'Keep under 30 characters. Write: Diagnostic offer video',
    video_body_prompt = 'Write 40-60 words total. Start with: Hi {recipient_first_name}, instead of more messages, offering {recipient_company} free diagnostic session. Made a video explaining specific value and insights you''ll receive. No sales pitch, just actionable information.'
WHERE name = 'Test 74: The Diagnostic Offer' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_4';

-- Test 75: The Question Close (IMPROVED: Targeted question)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 35-55 words total. Start with: Hi {recipient_first_name}, quick question: What would solving your biggest challenge most significantly impact at {recipient_company} - efficiency, revenue, or satisfaction? Make question genuinely thought-provoking. Focus on their business outcomes. Make responding beneficial to them. Keep tone consultative.',
    subject_prompt = 'Keep under 30 characters. Write: Quick impact question',
    video_subject_prompt = 'Keep under 30 characters. Write: Impact question video',
    video_body_prompt = 'Write 35-55 words total. Start with: Hi {recipient_first_name}, quick question about biggest challenge impact at {recipient_company}. Made a video exploring different priority areas. Focus on their outcomes, not our solution.'
WHERE name = 'Test 75: The Question Close' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_4';

-- Test 76: The Burning Bridge (IMPROVED: Gentle urgency)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 40-60 words total. Start with: Hi {recipient_first_name}, heads up - we''re making changes to our offerings next month. Add specific change details about implementation and pricing based on demand. Reference current results and grandfathering. Create legitimate urgency. Make response easy with clear deadline.',
    subject_prompt = 'Keep under 30 characters. Write: Changes coming next month',
    video_subject_prompt = 'Keep under 30 characters. Write: Upcoming changes video',
    video_body_prompt = 'Write 40-60 words total. Start with: Hi {recipient_first_name}, heads up about changes to our offerings next month. Made a video explaining upcoming changes to implementation and pricing. Current results and grandfathering details.'
WHERE name = 'Test 76: The Burning Bridge' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_4';

-- Test 77: The Referral Request (IMPROVED: Alternative contact)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 35-55 words total. Start with: Hi {recipient_first_name}, since we haven''t connected, I''m wondering if there''s someone else on your team I should be talking to? Focus on finding right person rather than selling. Be genuinely respectful of their time. Offer clear closure option. Show appreciation for any direction.',
    subject_prompt = 'Keep under 30 characters. Write: Right contact for this?',
    video_subject_prompt = 'Keep under 30 characters. Write: Right person video?',
    video_body_prompt = 'Write 35-55 words total. Start with: Hi {recipient_first_name}, since we haven''t connected, wondering about right person on your team? Made a video to help identify right contact. Respect your time and offer closure option.'
WHERE name = 'Test 77: The Referral Request' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_4';

-- Test 78: The Emoji Close (IMPROVED: Playful emoji approach)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 35-50 words total. Start with: Hi {recipient_first_name}, my outreach in emojis: 👋 → 📧📧📧 → 😶 (silence). Add emoji story continuation and translation. Keep emoji use playful and appropriate. Ensure message is still clear. Create pattern interruption through unexpected approach. Make responding easy with emoji options.',
    subject_prompt = 'Keep under 30 characters. Write: Final attempt... with emojis 😊',
    video_subject_prompt = 'Keep under 30 characters. Write: Quick emoji video 👋',
    video_body_prompt = 'Write 35-50 words total. Start with: Hi {recipient_first_name}, my outreach in emojis: 👋 → 📧📧📧 → 😶 (silence). Made a fun video with emojis showing our solution. Keep playful and clear with emoji response options.'
WHERE name = 'Test 78: The Emoji Close' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_4';

-- Test 79: The Closure Question (IMPROVED: Direct closure request)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 40-60 words total. Start with: Hi {recipient_first_name}, it''s clear {recipient_company} may not need our solution right now, and I want to respect your inbox. Provide clear options: A) Not interested, stop contacting B) Wrong timing, try in 6 months C) Actually interested but busy. Be completely respectful.',
    subject_prompt = 'Keep under 30 characters. Write: Final question before closing',
    video_subject_prompt = 'Keep under 30 characters. Write: Closure video question',
    video_body_prompt = 'Write 40-60 words total. Start with: Hi {recipient_first_name}, {recipient_company} may not need our solution now, respecting your inbox. Made a farewell video with clear options: A) Stop contacting B) Try in 6 months C) Actually interested.'
WHERE name = 'Test 79: The Closure Question' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_4';

-- Test 80: The Humor Break-up (IMPROVED: Light humor final attempt)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 40-60 words total. Start with: Hi {recipient_first_name}, this is awkward... I think our relationship might be one-sided. I''ve been doing all the emailing, you''ve been doing all the ignoring. Add self-deprecating humor about therapist and rejection. Keep humor light and appropriate. End on genuinely positive note.',
    subject_prompt = 'Keep under 30 characters. Write: It''s not you, it''s... me',
    video_subject_prompt = 'Keep under 30 characters. Write: Awkward break-up video',
    video_body_prompt = 'Write 40-60 words total. Start with: Hi {recipient_first_name}, this is awkward... our relationship seems one-sided. Made a slightly uncomfortable but amusing break-up video. Self-deprecating humor about therapist advice. End positively regardless of outcome.'
WHERE name = 'Test 80: The Humor Break-up' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_4';

 