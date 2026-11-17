UPDATE email_test_prompts
SET
  name = case
    when index = 1 then 'Test 2: Friendly Curiosity Connector'
    when index = 21 then 'Test 22: Friendly Curiosity Connector'
    when index = 41 then 'Test 42: Friendly Curiosity Connector'
    when index = 61 then 'Test 62: Friendly Curiosity Connector'
  end,
  description = 'Uses a warm, approachable tone to spark curiosity. Goal is to open a light conversation without agenda, making the message feel like it’s from a thoughtful peer.',
  subject_prompt = 'Write a subject line that feels like a genuine note from a peer who is curious, approachable, and not trying to sell anything. Keep it short, personal, and curiosity-driven—something that could plausibly come from a colleague or industry peer rather than a salesperson. Avoid buzzwords, promotional tone, or clickbait. The subject line should make the recipient think, “This looks like a real person reaching out to me.',
  body_prompt = CASE
    WHEN index = 1 THEN 'Write a short cold message in a conversational, peer-to-peer tone. The goal is to start a genuine dialogue, not to sell or promote anything. The message should feel natural, curious, and human, as if someone is reaching out to connect, learn, or share perspectives. Show authentic interest in the recipient’s work or background, ask a thoughtful question that invites reply, and avoid using any marketing, offer-driven, or transactional language. Keep it warm, approachable, and easy to respond to—like a real person trying to make a connection.'
    ELSE 'Write a short cold follow-up message in a conversational, peer-to-peer tone. The goal is to start a genuine dialogue, not to sell or promote anything. The message should feel natural, curious, and human, as if someone is reaching out to connect, learn, or share perspectives. Show authentic interest in the recipient’s work or background, ask a thoughtful question that invites reply, and avoid using any marketing, offer-driven, or transactional language. Keep it warm, approachable, and easy to respond to—like a real person trying to make a connection.'
  END
WHERE
  prompt_type = 'default'
  AND index IN (1, 21, 41, 61);

UPDATE email_test_prompts
SET
  name = case
    when index = 3 then 'Test 4: Shared Experience Opener'
    when index = 23 then 'Test 24: Shared Experience Opener'
    when index = 43 then 'Test 44: Shared Experience Opener'
    when index = 63 then 'Test 64: Shared Experience Opener'
  end,
  description = 'Centers on finding common ground or shared experiences to begin a relationship. Frames the message like a natural introduction between peers who have overlapping interests, challenges, or networks.',
  subject_prompt = 'Write a subject line that highlights common ground or a shared experience between the sender and recipient. It should feel natural, like something one peer would write to another when they notice overlap (e.g., industry, role, event, or mutual connection). Keep it conversational, avoid sales or corporate jargon, and make it feel like a human-to-human message rather than a business pitch.',
  body_prompt = CASE
    WHEN index = 3 THEN 'Write a cold message in a warm, conversational style that emphasizes a shared experience, interest, or challenge. The message should feel like a peer noticing something in common and reaching out to start a dialogue, not to sell. Show authentic recognition of what the recipient is doing and naturally weave in the shared element (such as attending the same event, working in the same industry, or facing similar challenges). Avoid any promotional, sales, or pushy language. The goal is to open a relationship by building trust and relatability, encouraging the recipient to reply because the sender feels relevant and genuine.'
    ELSE 'Write a cold follow-up message in a warm, conversational style that emphasizes a shared experience, interest, or challenge. The message should feel like a peer noticing something in common and reaching out to start a dialogue, not to sell. Show authentic recognition of what the recipient is doing and naturally weave in the shared element (such as attending the same event, working in the same industry, or facing similar challenges). Avoid any promotional, sales, or pushy language. The goal is to open a relationship by building trust and relatability, encouraging the recipient to reply because the sender feels relevant and genuine.'
  END
WHERE
  prompt_type = 'default'
  AND index IN (3, 23, 43, 63);

UPDATE email_test_prompts
SET
  name = case
    when index = 5 then 'Test 6: Value-First Sharer'
    when index = 25 then 'Test 26: Value-First Sharer'
    when index = 45 then 'Test 46: Value-First Sharer'
    when index = 65 then 'Test 66: Value-First Sharer'
  end,
  description = 'Positions the sender as someone who shares useful insights or resources without asking for anything in return. The focus is on generosity and providing value upfront to build goodwill and trust.',
  subject_prompt = 'Write a subject line that makes it clear the sender is sharing something genuinely helpful or insightful, not selling. It should feel like a friendly peer passing along a resource, idea, or perspective that could be useful. Keep it short, approachable, and framed around curiosity or value—not promotional language or clickbait.',
  body_prompt = CASE
    WHEN index = 5 THEN 'Write a cold message in a peer-to-peer tone that focuses on sharing something of value—such as an article, insight, small tip, or resource—that’s relevant to the recipient’s role or challenges. The message should feel thoughtful and generous, not transactional. Avoid making offers, pitching services, or asking for a meeting. Instead, the message should simply provide the resource or idea with a friendly note, perhaps including a light question that makes it easy for the recipient to respond if they want to. The goal is to establish trust and goodwill by being helpful first, building a foundation for future dialogue.'
    ELSE 'Write a cold follow-up message in a peer-to-peer tone that focuses on sharing something of value—such as an article, insight, small tip, or resource—that’s relevant to the recipient’s role or challenges. The message should feel thoughtful and generous, not transactional. Avoid making offers, pitching services, or asking for a meeting. Instead, the message should simply provide the resource or idea with a friendly note, perhaps including a light question that makes it easy for the recipient to respond if they want to. The goal is to establish trust and goodwill by being helpful first, building a foundation for future dialogue.'
  END
WHERE
  prompt_type = 'default'
  AND index IN (5, 25, 45, 65);

UPDATE email_test_prompts
SET
  name = case
    when index = 7 then 'Test 8: Mutual Connection Builder'
    when index = 27 then 'Test 28: Mutual Connection Builder'
    when index = 47 then 'Test 48: Mutual Connection Builder'
    when index = 67 then 'Test 68: Mutual Connection Builder'
  end,
  description = 'Leverages mutual connections, networks, or communities to create familiarity. The sender positions themselves as part of the same circle, making the outreach feel natural and less cold.',
  subject_prompt = 'Write a subject line that references a mutual connection, community, or shared network in a natural and conversational way. It should feel like a warm introduction or a casual nudge from someone within the same circle, not a formal business email. Keep it personal, friendly, and curiosity-sparking, without sales or promotional tone.',
  body_prompt = CASE
    WHEN index = 7 THEN 'Write a cold message in a conversational, peer-like style that highlights a mutual connection, community, or network as the reason for reaching out. The message should feel less like a pitch and more like a warm introduction—something that builds on familiarity and reduces friction. Mention the shared element naturally and respectfully, and keep the tone friendly and approachable. Avoid sales language, offers, or pushy CTAs. Instead, focus on creating a sense of common ground and suggesting a light, relationship-first exchange that feels genuine and easy to reply to.'
    ELSE 'Write a cold follow-up message in a conversational, peer-like style that highlights a mutual connection, community, or network as the reason for reaching out. The message should feel less like a pitch and more like a warm introduction—something that builds on familiarity and reduces friction. Mention the shared element naturally and respectfully, and keep the tone friendly and approachable. Avoid sales language, offers, or pushy CTAs. Instead, focus on creating a sense of common ground and suggesting a light, relationship-first exchange that feels genuine and easy to reply to.'
  END
WHERE
  prompt_type = 'default'
  AND index IN (7, 27, 47, 67);

UPDATE email_test_prompts
SET
  name = case
    when index = 9 then 'Test 10: Thoughtful Question Starter'
    when index = 29 then 'Test 30: Thoughtful Question Starter'
    when index = 49 then 'Test 50: Thoughtful Question Starter'
    when index = 69 then 'Test 70: Thoughtful Question Starter'
  end,
  description = 'Focuses on asking a smart, relevant, and genuine question that sparks conversation. The goal is to show curiosity and respect for the recipient’s expertise, building rapport without pitching.',
  subject_prompt = 'Write a subject line that teases a thoughtful question the sender has for the recipient. Keep it short, curiosity-driven, and natural—like something a peer would send when seeking advice or perspective. Avoid sales language, clickbait, or anything that feels promotional.',
  body_prompt = CASE
    WHEN index = 9 THEN 'Write a cold message in a friendly, conversational tone where the sender reaches out to ask a thoughtful question related to the recipient’s expertise, industry, or recent work. The message should feel genuine, as if the sender truly values the recipient’s perspective, and should not contain any sales language, offers, or agendas. Keep the message short, approachable, and easy to respond to. The goal is to create dialogue and open a relationship by showing curiosity and respect for the recipient’s experience.'
    ELSE 'Write a cold follow-up message in a friendly, conversational tone where the sender reaches out to ask a thoughtful question related to the recipient’s expertise, industry, or recent work. The message should feel genuine, as if the sender truly values the recipient’s perspective, and should not contain any sales language, offers, or agendas. Keep the message short, approachable, and easy to respond to. The goal is to create dialogue and open a relationship by showing curiosity and respect for the recipient’s experience.'
  END
WHERE
  prompt_type = 'default'
  AND index IN (9, 29, 49, 69);

UPDATE email_test_prompts
SET
  name = case
    when index = 11 then 'Test 12: Compliment + Curiosity'
    when index = 31 then 'Test 32: Compliment + Curiosity'
    when index = 51 then 'Test 52: Compliment + Curiosity'
    when index = 71 then 'Test 72: Compliment + Curiosity'
  end,
  description = 'Centers on giving a genuine compliment about the recipient’s work or achievements, followed by a light curiosity-driven question. Builds rapport through appreciation before opening dialogue.',
  subject_prompt = 'Write a subject line that conveys genuine admiration or positive recognition for the recipient’s work, achievements, or ideas. Keep it warm, natural, and curiosity-driven so it feels like a real peer giving a compliment rather than a generic flattery or sales hook.',
  body_prompt = CASE
    WHEN index = 11 THEN 'Write a cold message in a conversational, peer-to-peer tone that starts with a sincere and specific compliment about the recipient’s work, project, or contribution. Avoid generic praise—make it feel authentic and thoughtful. After the compliment, ask a light, curiosity-driven question that invites reply and opens dialogue. Do not include any sales language, offers, or meeting requests. The goal is to build goodwill and start a relationship by making the recipient feel seen and appreciated.'
    ELSE 'Write a cold follow-up message in a conversational, peer-to-peer tone that starts with a sincere and specific compliment about the recipient’s work, project, or contribution. Avoid generic praise—make it feel authentic and thoughtful. After the compliment, ask a light, curiosity-driven question that invites reply and opens dialogue. Do not include any sales language, offers, or meeting requests. The goal is to build goodwill and start a relationship by making the recipient feel seen and appreciated.'
  END
WHERE
  prompt_type = 'default'
  AND index IN (11, 31, 51, 71);

UPDATE email_test_prompts
SET
  name = case
    when index = 13 then 'Test 14: Insight Exchange Initiator'
    when index = 33 then 'Test 34: Insight Exchange Initiator'
    when index = 53 then 'Test 54: Insight Exchange Initiator'
    when index = 73 then 'Test 74: Insight Exchange Initiator'
  end,
  description = 'Positions the sender as someone interested in exchanging ideas, insights, or perspectives. Focuses on collaborative dialogue rather than pitching or selling.',
  subject_prompt = 'Write a subject line that signals an interest in exchanging ideas or insights with the recipient. It should feel conversational, peer-to-peer, and curiosity-driven, encouraging the recipient to open the message for a collaborative discussion rather than a sales pitch.',
  body_prompt = CASE
    WHEN index = 13 THEN 'Write a cold message in a friendly, conversational tone that invites the recipient to share their perspective or exchange insights. Highlight a specific topic, trend, or challenge relevant to the recipient’s work, showing genuine interest in their expertise. Avoid sales language, promotional offers, or pushy CTAs. The goal is to create an engaging dialogue, demonstrate respect for the recipient’s knowledge, and build a relationship through collaborative conversation.'
    ELSE 'Write a cold follow-up message in a friendly, conversational tone that invites the recipient to share their perspective or exchange insights. Highlight a specific topic, trend, or challenge relevant to the recipient’s work, showing genuine interest in their expertise. Avoid sales language, promotional offers, or pushy CTAs. The goal is to create an engaging dialogue, demonstrate respect for the recipient’s knowledge, and build a relationship through collaborative conversation.'
  END
WHERE
  prompt_type = 'default'
  AND index IN (13, 33, 53, 73);

UPDATE email_test_prompts
SET
  name = case
    when index = 15 then 'Test 16: Resource Share Connector'
    when index = 35 then 'Test 36: Resource Share Connector'
    when index = 55 then 'Test 56: Resource Share Connector'
    when index = 75 then 'Test 76: Resource Share Connector'
  end,
  description = 'Focuses on sharing a helpful resource, article, or insight with the recipient without asking for anything in return. Builds trust by being genuinely helpful first.',
  subject_prompt = 'Write a subject line that highlights a useful resource, insight, or tip being shared with the recipient. It should feel friendly, peer-to-peer, and curiosity-driven, without sounding like a sales pitch or marketing email.',
  body_prompt = CASE
    WHEN index = 15 THEN 'Write a cold message in a conversational, approachable tone that shares a resource, insight, or article relevant to the recipient’s work or interests. The message should focus on providing value first, without including any offers, sales language, or requests for meetings. Keep it genuine, thoughtful, and easy to respond to. The goal is to build rapport and trust by demonstrating helpfulness and thoughtfulness before any transactional engagement.'
    ELSE 'Write a cold follow-up message in a conversational, approachable tone that shares a resource, insight, or article relevant to the recipient’s work or interests. The message should focus on providing value first, without including any offers, sales language, or requests for meetings. Keep it genuine, thoughtful, and easy to respond to. The goal is to build rapport and trust by demonstrating helpfulness and thoughtfulness before any transactional engagement.'
  END
WHERE
  prompt_type = 'default'
  AND index IN (15, 35, 55, 75);

UPDATE email_test_prompts
SET
  name = case
    when index = 17 then 'Test 18: Mutual Benefit Conversation'
    when index = 37 then 'Test 38: Mutual Benefit Conversation'
    when index = 57 then 'Test 58: Mutual Benefit Conversation'
    when index = 77 then 'Test 78: Mutual Benefit Conversation'
  end,
  description = 'Frames the message around exploring ways to share knowledge or collaborate in a mutually beneficial way, without pushing a product or service.',
  subject_prompt = 'Write a subject line that hints at exploring a mutually beneficial conversation or collaboration. It should feel peer-to-peer, approachable, and curiosity-driven, avoiding any sales, offers, or pushy language.',
  body_prompt = CASE
    WHEN index = 17 THEN 'Write a cold message in a friendly, conversational tone that positions the sender as someone interested in a mutually beneficial exchange of ideas or collaboration. Highlight potential areas of shared interest or complementary experience without pitching or selling. Keep the message human, approachable, and easy to reply to. The goal is to open a dialogue based on value and shared benefit rather than a transactional interaction.'
    ELSE 'Write a cold follow-up message in a friendly, conversational tone that positions the sender as someone interested in a mutually beneficial exchange of ideas or collaboration. Highlight potential areas of shared interest or complementary experience without pitching or selling. Keep the message human, approachable, and easy to reply to. The goal is to open a dialogue based on value and shared benefit rather than a transactional interaction.'
  END
WHERE
  prompt_type = 'default'
  AND index IN (17, 37, 57, 77);

UPDATE email_test_prompts
SET
  name = case
    when index = 19 then 'Test 20: Industry Insight Inquiry'
    when index = 39 then 'Test 40: Industry Insight Inquiry'
    when index = 59 then 'Test 60: Industry Insight Inquiry'
    when index = 79 then 'Test 80: Industry Insight Inquiry'
  end,
  description = 'Positions the sender as curious about trends, challenges, or insights in the recipient’s industry, fostering dialogue and relationship-building.',
  subject_prompt = 'Write a subject line that sparks curiosity about industry trends, challenges, or insights. It should feel like a peer genuinely seeking perspective, approachable and conversation-focused, without any sales or promotional tone.',
  body_prompt = CASE
    WHEN index = 19 THEN 'Write a cold message in a friendly, conversational style where the sender asks a thoughtful question about the recipient’s industry, recent trends, or challenges they face. The message should feel human and genuinely curious, showing respect for the recipient’s expertise. Avoid including sales language, offers, or pushy CTAs. The goal is to start a meaningful dialogue, build rapport, and establish a relationship through shared professional interest.'
    ELSE 'Write a cold follow-up message in a friendly, conversational style where the sender asks a thoughtful question about the recipient’s industry, recent trends, or challenges they face. The message should feel human and genuinely curious, showing respect for the recipient’s expertise. Avoid including sales language, offers, or pushy CTAs. The goal is to start a meaningful dialogue, build rapport, and establish a relationship through shared professional interest.'
  END
WHERE
  prompt_type = 'default'
  AND index IN (19, 39, 59, 79);