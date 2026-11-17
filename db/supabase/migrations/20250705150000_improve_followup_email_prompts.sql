-- Migration: Improve follow-up email prompts (Test 21-40) for better LLM output
-- Created: 2025-01-24 15:00:00
-- Focus: Remove problematic formatting, add optimal length, improve flow, add follow-up attention-grabbing language
-- Updated: Fix logical flow and transitions between sentences for follow-up context

-- Test 21: Bumping to Top (FLOW FIX: Better follow-up connection)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 60-90 words total. Start with attention-grabbing follow-up: Hi {recipient_first_name}, trying to keep this on top of your inbox. Share valuable industry insight about {challenge2} that shows you are thinking of them. Connect insight to how companies achieve {campaign_social_proof2} through {solution2}. Position {tantalizing_offer2} as natural next step to explore the insight further. Use value-first approach with thoughtful follow-up context.',
    subject_prompt = 'Keep under 40 characters. Write: Following up: {challenge2} insight',
    video_subject_prompt = 'Keep under 40 characters. Write: Video follow-up: {challenge2} trends',
    video_body_prompt = 'Write 60-90 words total. Start with attention-grabbing follow-up: Hi {recipient_first_name}, trying to keep this on top of your inbox. Created a video sharing industry insight about {challenge2} that shows you are thinking of them. Connect to how companies achieve {campaign_social_proof2} through {solution2}. Note the video includes {tantalizing_offer2} details. Use value-first video approach.'
WHERE name = 'Test 21: Bumping to Top' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_2';

-- Test 22: Quick Follow-up Reminder (FLOW FIX: Better follow-up agitation)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 60-90 words total. Start with follow-up attention grab: Hi {recipient_first_name}, hoping to get your attention on this. Ask thought-provoking question about hidden costs of {challenge2} that companies often miss. Share concerning industry statistic or trend. Mention companies solve this with {solution2} to achieve {campaign_social_proof2}. Offer {tantalizing_offer2} as diagnostic tool to uncover hidden costs. Use problem-focused approach with follow-up context.',
    subject_prompt = 'Keep under 40 characters. Write: Following up: hidden {challenge2} costs',
    video_subject_prompt = 'Keep under 40 characters. Write: Video follow-up: {challenge2} costs',
    video_body_prompt = 'Write 60-90 words total. Start with follow-up attention grab: Hi {recipient_first_name}, hoping to get your attention on this. Created a video exploring hidden costs of {challenge2} that companies miss. Share concerning statistic. Mention companies solve this with {solution2} to achieve {campaign_social_proof2}. Note the video includes {tantalizing_offer2} as diagnostic. Use problem-focused video approach.'
WHERE name = 'Test 22: Quick Follow-up Reminder' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_2';

-- Test 23: Following Up - Right Person Check (FLOW FIX: Better peer movement)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 70-100 words total. Start with follow-up grab: Hi {recipient_first_name}, circling back to keep this visible. Present 2-3 brief peer success stories as industry movement toward {solution2} for {challenge2}. Frame {campaign_social_proof2} as representative of broader trend rather than company bragging. Connect to {recipient_company} potentially facing similar {challenge2} challenges. Offer {tantalizing_offer2} to join the movement. Use industry trend framing with follow-up context.',
    subject_prompt = 'Keep under 40 characters. Write: Following up: {solution2} movement',
    video_subject_prompt = 'Keep under 40 characters. Write: Video follow-up: {solution2} trend',
    video_body_prompt = 'Write 70-100 words total. Start with follow-up grab: Hi {recipient_first_name}, circling back to keep this visible. Created a video showing 2-3 peer success stories moving toward {solution2} for {challenge2}. Frame {campaign_social_proof2} as broader trend. Connect to {recipient_company} facing similar challenges. Note the video includes {tantalizing_offer2} movement details. Use industry trend video approach.'
WHERE name = 'Test 23: Following Up - Right Person Check' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_2';

-- Test 24: Following Up on Timing (FLOW FIX: Better research follow-up)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 70-100 words total. Start with research follow-up: Hi {recipient_first_name}, following up with a research question about {challenge2} to keep this on your radar. Position as conducting research on {challenge2} approaches in your industry. Ask specific question about their current strategy. Share preliminary finding from companies achieving {campaign_social_proof2} through {solution2}. Offer to share research insights via {tantalizing_offer2}. Use research framing with follow-up context.',
    subject_prompt = 'Keep under 40 characters. Write: Research follow-up: {challenge2} strategies',
    video_subject_prompt = 'Keep under 40 characters. Write: Video research follow-up: {challenge2}',
    video_body_prompt = 'Write 70-100 words total. Start with research follow-up: Hi {recipient_first_name}, following up with research question about {challenge2} to keep this visible. Created a video about research on {challenge2} approaches. Ask about their current strategy. Share preliminary finding about {campaign_social_proof2} through {solution2}. Note the video includes research insights via {tantalizing_offer2}. Use research video approach.'
WHERE name = 'Test 24: Following Up on Timing' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_2';

-- Test 25: Nudging with Social Proof (FLOW FIX: Better contrarian follow-up)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 60-90 words total. Start with contrarian follow-up: Hi {recipient_first_name}, following up with a contrarian view to grab your attention. Present contrarian statement about common approach to {challenge2}. Share evidence of companies getting {campaign_social_proof2} through different {solution2} approach instead of conventional methods. Position {recipient_company} as potentially being ahead of the curve. Offer {tantalizing_offer2} to explore contrarian approach. Use contrarian framing with follow-up context.',
    subject_prompt = 'Keep under 40 characters. Write: Follow-up: contrarian {challenge2} view',
    video_subject_prompt = 'Keep under 40 characters. Write: Video follow-up: contrarian {challenge2}',
    video_body_prompt = 'Write 60-90 words total. Start with contrarian follow-up: Hi {recipient_first_name}, following up with contrarian view to grab your attention. Created a video presenting contrarian view on {challenge2}. Show evidence of {campaign_social_proof2} through different {solution2} approach. Position {recipient_company} as ahead of curve. Note the video includes {tantalizing_offer2} exploration. Use contrarian video approach.'
WHERE name = 'Test 25: Nudging with Social Proof' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_2';

-- Test 26: Checking Interest Level (FLOW FIX: Better urgency follow-up)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 70-100 words total. Start with urgent follow-up: Hi {recipient_first_name}, following up on urgent market shift affecting {challenge2} to keep this top of mind. Reference current market change creating time-sensitive opportunity. Position {solution2} as strategic response to market shift. Share how early adopters achieve {campaign_social_proof2} before competitors catch up. Frame {tantalizing_offer2} as market positioning opportunity with limited window. Use market urgency with follow-up context.',
    subject_prompt = 'Keep under 40 characters. Write: Follow-up: urgent {challenge2} shift',
    video_subject_prompt = 'Keep under 40 characters. Write: Video follow-up: {challenge2} urgency',
    video_body_prompt = 'Write 70-100 words total. Start with urgent follow-up: Hi {recipient_first_name}, following up on urgent market shift affecting {challenge2} to keep this top of mind. Created a video explaining market change creating time-sensitive opportunity. Position {solution2} as strategic response. Show early adopter {campaign_social_proof2}. Note the video includes {tantalizing_offer2} positioning details. Use urgent video approach.'
WHERE name = 'Test 26: Checking Interest Level' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_2';

-- Test 27: Soft Ask with Context (FLOW FIX: Better resource follow-up)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 60-90 words total. Start with helpful follow-up: Hi {recipient_first_name}, following up to keep this helpful resource visible. Offer to share useful resource related to {challenge2} that you thought would be valuable. Mention resource helped others achieve {campaign_social_proof2} through various approaches including {solution2}. Frame {tantalizing_offer2} as additional resource, not sales meeting. Use resource-first approach with thoughtful follow-up context.',
    subject_prompt = 'Keep under 40 characters. Write: Follow-up resource: {challenge2} guide',
    video_subject_prompt = 'Keep under 40 characters. Write: Video follow-up: {challenge2} resource',
    video_body_prompt = 'Write 60-90 words total. Start with helpful follow-up: Hi {recipient_first_name}, following up to keep this helpful resource visible. Created a video resource about {challenge2} that would be valuable. Mention resource helped achieve {campaign_social_proof2} through approaches including {solution2}. Note the video includes {tantalizing_offer2} as additional resource. Use educational video approach.'
WHERE name = 'Test 27: Soft Ask with Context' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_2';

-- Test 28: Last Attempt with Value (FLOW FIX: Better personal follow-up)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 60-90 words total. Start with personal follow-up: Hi {recipient_first_name}, following up to keep our connection active. Reference shared connection, event, or mutual experience that creates authentic bridge. Connect shared context to {challenge2} discussion naturally. Share relevant success story achieving {campaign_social_proof2} through {solution2}. Offer {tantalizing_offer2} as extension of personal conversation. Use authentic personal connection with follow-up context.',
    subject_prompt = 'Keep under 40 characters. Write: Following up on our connection',
    video_subject_prompt = 'Keep under 40 characters. Write: Video follow-up: our connection',
    video_body_prompt = 'Write 60-90 words total. Start with personal follow-up: Hi {recipient_first_name}, following up to keep our connection active. Created a video referencing shared connection or event. Connect context to {challenge2} discussion. Share success story: {campaign_social_proof2} through {solution2}. Note the video includes {tantalizing_offer2} as personal follow-up. Use authentic video connection.'
WHERE name = 'Test 28: Last Attempt with Value' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_2';

-- Test 29: Permission-Based Follow-up (FLOW FIX: Better vision follow-up)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 70-100 words total. Start with vision follow-up: Hi {recipient_first_name}, following up to keep this vision top of mind. Paint compelling picture of ideal future state for {recipient_company} without {challenge2} holding them back. Connect vision to transformation others achieve: {campaign_social_proof2} through {solution2}. Position offer as pathway to vision: {tantalizing_offer2} as first step toward future state. Use inspirational, future-focused language with follow-up context.',
    subject_prompt = 'Keep under 40 characters. Write: Follow-up vision: {recipient_company} future',
    video_subject_prompt = 'Keep under 40 characters. Write: Video follow-up: {recipient_company} vision',
    video_body_prompt = 'Write 70-100 words total. Start with vision follow-up: Hi {recipient_first_name}, following up to keep this vision top of mind. Created a video painting compelling future state for {recipient_company} without {challenge2}. Connect vision to transformation others achieve: {campaign_social_proof2} through {solution2}. Note the video includes {tantalizing_offer2} as pathway. Use inspirational video approach.'
WHERE name = 'Test 29: Permission-Based Follow-up' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_2';

-- Test 30: Final Value-Based Attempt (FLOW FIX: Better diagnostic follow-up)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 70-100 words total. Start with diagnostic follow-up: Hi {recipient_first_name}, following up with diagnostic questions to keep this assessment visible. Ask 2-3 specific diagnostic questions about {challenge2} situation that build on each other. Position questions as helping determine if {solution2} approach fits their needs. Reference success cases achieving {campaign_social_proof2}. Offer {tantalizing_offer2} as diagnostic conversation. Use question-led approach with follow-up context.',
    subject_prompt = 'Keep under 40 characters. Write: Follow-up diagnostic: {challenge2} check',
    video_subject_prompt = 'Keep under 40 characters. Write: Video follow-up: {challenge2} diagnostic',
    video_body_prompt = 'Write 70-100 words total. Start with diagnostic follow-up: Hi {recipient_first_name}, following up with diagnostic questions to keep this assessment visible. Created a video asking specific diagnostic questions about {challenge2} that build on each other. Position as determining {solution2} fit. Reference {campaign_social_proof2} success cases. Note the video includes {tantalizing_offer2} diagnostic. Use question-led video approach.'
WHERE name = 'Test 30: Final Value-Based Attempt' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_2';

-- Test 31: Different Angle Approach (FLOW FIX: Better intel follow-up)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 70-100 words total. Start with intel follow-up: Hi {recipient_first_name}, following up with competitive intelligence to keep this on your radar. Share competitive intelligence about {challenge2} approaches in their industry as valuable market research. Position insights as strategic information, not sales pitch. Reference companies achieving {campaign_social_proof2} through {solution2}. Offer {tantalizing_offer2} as competitive analysis. Use intelligence-sharing with follow-up context.',
    subject_prompt = 'Keep under 40 characters. Write: Follow-up intel: {challenge2} moves',
    video_subject_prompt = 'Keep under 40 characters. Write: Video follow-up: {challenge2} intel',
    video_body_prompt = 'Write 70-100 words total. Start with intel follow-up: Hi {recipient_first_name}, following up with competitive intelligence to keep this on your radar. Created a video sharing competitive intelligence about {challenge2} approaches. Position as strategic market research. Reference {campaign_social_proof2} through {solution2}. Note the video includes {tantalizing_offer2} competitive analysis. Use intelligence-focused video approach.'
WHERE name = 'Test 31: Different Angle Approach' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_2';

-- Test 32: Strategic Partnership Angle (FLOW FIX: Better cost follow-up)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 70-100 words total. Start with cost follow-up: Hi {recipient_first_name}, following up on hidden cost calculation to keep this financial insight visible. Introduce surprising cost findings for {challenge2} that companies often overlook. Reference ROI others achieve with {campaign_social_proof2} through {solution2}. Offer {tantalizing_offer2} as cost assessment tool to quantify their specific situation. Use financial focus with follow-up context.',
    subject_prompt = 'Keep under 40 characters. Write: Follow-up: {challenge2} cost analysis',
    video_subject_prompt = 'Keep under 40 characters. Write: Video follow-up: {challenge2} costs',
    video_body_prompt = 'Write 70-100 words total. Start with cost follow-up: Hi {recipient_first_name}, following up on hidden cost calculation to keep this financial insight visible. Created a video calculating surprising costs of {challenge2} that companies overlook. Reference ROI from {campaign_social_proof2} through {solution2}. Note the video includes {tantalizing_offer2} cost assessment. Use financial video approach.'
WHERE name = 'Test 32: Strategic Partnership Angle' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_2';

-- Test 33: Educational Content Offer (FLOW FIX: Better benchmark follow-up)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 70-100 words total. Start with benchmark follow-up: Hi {recipient_first_name}, following up on industry benchmarking to keep this performance insight visible. Share where top performers stand with {challenge2} and {campaign_social_proof2} metrics. Position {solution2} as how leaders achieve benchmark status in their industry. Offer {tantalizing_offer2} as benchmarking assessment to see where they stand. Use competitive positioning with follow-up context.',
    subject_prompt = 'Keep under 40 characters. Write: Follow-up benchmark: {challenge2} leaders',
    video_subject_prompt = 'Keep under 40 characters. Write: Video follow-up: {challenge2} benchmarks',
    video_body_prompt = 'Write 70-100 words total. Start with benchmark follow-up: Hi {recipient_first_name}, following up on industry benchmarking to keep this performance insight visible. Created a video showing where top performers stand with {challenge2} and {campaign_social_proof2} metrics. Show how {solution2} achieves benchmark status. Note the video includes {tantalizing_offer2} benchmarking assessment. Use competitive video approach.'
WHERE name = 'Test 33: Educational Content Offer' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_2';

-- Test 34: Industry Connection Approach (FLOW FIX: Better risk follow-up)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 70-100 words total. Start with risk follow-up: Hi {recipient_first_name}, following up on risk mitigation to keep this protection strategy visible. Identify key risks of not addressing {challenge2} with specific scenarios. Share how others mitigate risks achieving {campaign_social_proof2} through {solution2}. Offer {tantalizing_offer2} as risk assessment to identify exposures. Use risk-focused language with follow-up context.',
    subject_prompt = 'Keep under 40 characters. Write: Follow-up: {challenge2} risk mitigation',
    video_subject_prompt = 'Keep under 40 characters. Write: Video follow-up: {challenge2} risks',
    video_body_prompt = 'Write 70-100 words total. Start with risk follow-up: Hi {recipient_first_name}, following up on risk mitigation to keep this protection strategy visible. Created a video identifying key risks of not addressing {challenge2}. Show how others mitigate risks with {campaign_social_proof2} through {solution2}. Note the video includes {tantalizing_offer2} risk assessment. Use risk-focused video approach.'
WHERE name = 'Test 34: Industry Connection Approach' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_2';

-- Test 35: Thought Leadership Share (FLOW FIX: Better story follow-up)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 80-120 words total. Start with story follow-up: Hi {recipient_first_name}, following up with detailed success story to keep this transformation example visible. Tell detailed story of company solving {challenge2} with focus on lessons learned and process. Share specific transformation metrics: {campaign_social_proof2} through {solution2}. Offer {tantalizing_offer2} to explore similar transformation for their situation. Use story-driven approach with follow-up context.',
    subject_prompt = 'Keep under 40 characters. Write: Follow-up story: {challenge2} success',
    video_subject_prompt = 'Keep under 40 characters. Write: Video follow-up: {challenge2} story',
    video_body_prompt = 'Write 80-120 words total. Start with story follow-up: Hi {recipient_first_name}, following up with detailed success story to keep this transformation example visible. Created a video telling detailed story of company solving {challenge2} with lessons learned. Share transformation metrics: {campaign_social_proof2} through {solution2}. Note the video includes {tantalizing_offer2} for similar transformation. Use story-driven video approach.'
WHERE name = 'Test 35: Thought Leadership Share' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_2';

-- Test 36: Referral Request Approach (FLOW FIX: Better poll follow-up)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 60-90 words total. Start with poll follow-up: Hi {recipient_first_name}, following up on industry poll to keep this research opportunity visible. Request participation in quick industry poll about {challenge2} priorities. Share preliminary results showing {campaign_social_proof2} trends from companies using {solution2} approaches. Offer poll results plus {tantalizing_offer2} as thank you for participation. Use research engagement with follow-up context.',
    subject_prompt = 'Keep under 40 characters. Write: Follow-up poll: {challenge2} priorities',
    video_subject_prompt = 'Keep under 40 characters. Write: Video follow-up: {challenge2} poll',
    video_body_prompt = 'Write 60-90 words total. Start with poll follow-up: Hi {recipient_first_name}, following up on industry poll to keep this research opportunity visible. Created a video requesting participation in quick {challenge2} poll. Share preliminary results with {campaign_social_proof2} trends from {solution2} approaches. Note the video includes poll results plus {tantalizing_offer2}. Use research video approach.'
WHERE name = 'Test 36: Referral Request Approach' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_2';

-- Test 37: Executive Summary Approach (FLOW FIX: Better trend follow-up)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 70-100 words total. Start with trend follow-up: Hi {recipient_first_name}, following up on technology trend analysis to keep this market insight visible. Analyze emerging technology trend affecting {challenge2} with market implications for their industry. Reference early adopters achieving {campaign_social_proof2} through {solution2} before competitors. Offer {tantalizing_offer2} as trend readiness assessment. Use trend analysis with follow-up context.',
    subject_prompt = 'Keep under 40 characters. Write: Follow-up trend: {challenge2} tech shifts',
    video_subject_prompt = 'Keep under 40 characters. Write: Video follow-up: {challenge2} trends',
    video_body_prompt = 'Write 70-100 words total. Start with trend follow-up: Hi {recipient_first_name}, following up on technology trend analysis to keep this market insight visible. Created a video analyzing emerging tech trend affecting {challenge2} with market implications. Reference early adopters achieving {campaign_social_proof2} through {solution2}. Note the video includes {tantalizing_offer2} trend assessment. Use trend-focused video approach.'
WHERE name = 'Test 37: Executive Summary Approach' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_2';

-- Test 38: Final Soft Touch (FLOW FIX: Better ROI follow-up)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 70-100 words total. Start with ROI follow-up: Hi {recipient_first_name}, following up on ROI calculator to keep this financial tool visible. Introduce ROI calculator for {challenge2} solutions with typical ROI ranges. Share how companies achieve {campaign_social_proof2} through {solution2} as one approach covered. Offer {tantalizing_offer2} as personalized ROI analysis for their specific situation. Use financial focus with follow-up context.',
    subject_prompt = 'Keep under 40 characters. Write: Follow-up ROI: {challenge2} calculator',
    video_subject_prompt = 'Keep under 40 characters. Write: Video follow-up: {challenge2} ROI tool',
    video_body_prompt = 'Write 70-100 words total. Start with ROI follow-up: Hi {recipient_first_name}, following up on ROI calculator to keep this financial tool visible. Created a video demonstrating ROI calculator for {challenge2} with typical ranges. Share how companies achieve {campaign_social_proof2} through {solution2}. Note the video includes {tantalizing_offer2} personalized analysis. Use financial video approach.'
WHERE name = 'Test 38: Final Soft Touch' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_2';

-- Test 39: Permission to Remove (FLOW FIX: Better timeline follow-up)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 70-100 words total. Start with timeline follow-up: Hi {recipient_first_name}, following up on implementation timeline to keep this planning insight visible. Discuss implementation timeline for {challenge2} solutions with phased approach. Share how companies typically rollout to achieve {campaign_social_proof2} through {solution2}. Offer {tantalizing_offer2} as timeline planning session for their situation. Use implementation focus with follow-up context.',
    subject_prompt = 'Keep under 40 characters. Write: Follow-up timeline: {challenge2} planning',
    video_subject_prompt = 'Keep under 40 characters. Write: Video follow-up: {challenge2} timeline',
    video_body_prompt = 'Write 70-100 words total. Start with timeline follow-up: Hi {recipient_first_name}, following up on implementation timeline to keep this planning insight visible. Created a video discussing implementation timeline for {challenge2} with phased approach. Show how companies rollout to achieve {campaign_social_proof2} through {solution2}. Note the video includes {tantalizing_offer2} timeline planning. Use implementation-focused video approach.'
WHERE name = 'Test 39: Permission to Remove' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_2';

-- Test 40: Final Follow-up Close (FLOW FIX: Better strategic follow-up)
UPDATE public.email_test_prompts 
SET 
    body_prompt = 'Write 70-100 words total. Start with strategic follow-up: Hi {recipient_first_name}, following up with strategic question to keep this industry insight visible. Share brief insight about {challenge2} market evolution and implications. Reference companies achieving {campaign_social_proof2} through {solution2} as market leaders. End with strategic question positioning them as industry expert. Offer {tantalizing_offer2} as continuation of strategic discussion. Use strategic positioning with follow-up context.',
    subject_prompt = 'Keep under 40 characters. Write: Follow-up question: {challenge2} strategy',
    video_subject_prompt = 'Keep under 40 characters. Write: Video follow-up: {challenge2} strategy',
    video_body_prompt = 'Write 70-100 words total. Start with strategic follow-up: Hi {recipient_first_name}, following up with strategic question to keep this industry insight visible. Created a video sharing insight about {challenge2} market evolution. Reference {campaign_social_proof2} through {solution2} as market leaders. End with strategic question positioning as expert. Note the video includes {tantalizing_offer2} strategic discussion. Use strategic video approach.'
WHERE name = 'Test 40: Final Follow-up Close' 
AND prompt_type = 'default' 
AND email_prompt_type = 'send_email_2'; 