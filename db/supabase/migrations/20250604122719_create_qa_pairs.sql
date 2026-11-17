-- Create qa_pairs table
CREATE TABLE
  IF NOT EXISTS qa_pairs (
    id UUID DEFAULT gen_random_uuid () PRIMARY KEY,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    created_at TIMESTAMP
    WITH
      TIME ZONE DEFAULT TIMEZONE ('utc', NOW ()) NOT NULL,
      updated_at TIMESTAMP
    WITH
      TIME ZONE DEFAULT TIMEZONE ('utc', NOW ()) NOT NULL
  );

-- Add RLS policies
ALTER TABLE qa_pairs ENABLE ROW LEVEL SECURITY;

-- Create policy to allow read access to authenticated users
CREATE POLICY "Allow read access for authenticated users" ON qa_pairs FOR
SELECT
  TO authenticated USING (true);

-- Insert existing QA pairs
INSERT INTO
  qa_pairs (question, answer)
VALUES
  (
    'How are you better than this other product?',
    'Thanks for your question! Our product stands out by focusing on [unique feature/benefit]. I''d be happy to share a quick comparison to see if it fits your needs.'
  ),
  (
    'I''m not interested right now.',
    'I understand, thanks for letting me know! I''ll check back in a couple of months to see if your priorities have changed.'
  ),
  (
    'Contact me next week.',
    'Absolutely, I''ll reach out next week as requested. Looking forward to connecting then!'
  ),
  (
    'I''m not the right person to talk to.',
    'Thanks for the heads-up! Could you kindly point me to the best contact for this?'
  ),
  (
    'Send me more information.',
    'Happy to! I''ll send over some details shortly for your review.'
  ),
  (
    'We don''t have the budget.',
    'I appreciate the transparency. Let me know if there''s a better time to discuss or if we can tailor options to fit your budget.'
  ),
  (
    'We already have a solution.',
    'Great to hear you have something in place! If you''re open, I''d love to share how we complement or enhance what you''re currently using.'
  ),
  (
    'I''m busy right now.',
    'Totally understand! When would be a better time for a quick chat?'
  ),
  (
    'Please remove me from your list.',
    'Understood, I''ll make sure you''re removed from future communications.'
  ),
  (
    'What''s the cost?',
    'Thanks for asking! Pricing varies based on your needs—I''d be happy to provide a tailored quote.'
  ),
  (
    'Can you send a case study?',
    'Certainly! I''ll send over a relevant case study that aligns with your industry.'
  ),
  (
    'I''m interested but want to think it over.',
    'No problem at all—feel free to reach out whenever you''re ready, and I''m here to help.'
  ),
  (
    'We handle this internally.',
    'Makes sense! If you ever want to explore external options, I''d be happy to assist.'
  ),
  (
    'Can you provide a demo?',
    'Absolutely! Let me know your availability, and I''ll schedule a demo at your convenience.'
  ),
  (
    'We''re focusing on other priorities right now.',
    'Thanks for letting me know. I''ll circle back when the timing might be better.'
  ),
  (
    'I''ve never heard of your company.',
    'I appreciate the honesty! I''d love to introduce our company and how we''re helping clients like you.'
  ),
  (
    'I''m already working with a competitor.',
    'That''s great! If you''re open to a quick comparison, I''d be happy to show what makes us different.'
  ),
  (
    'Can you send a proposal?',
    'Happy to prepare a proposal tailored to your needs. Could you share a few details first?'
  ),
  (
    'I don''t make the decisions.',
    'Thanks for clarifying! Could you connect me with the right decision-maker?'
  ),
  (
    'We don''t need this right now.',
    'Understood. I''ll check in down the line to see if your needs change.'
  ),
  (
    'Your timing is off.',
    'Thanks for the feedback! When might be a better time to reconnect?'
  ),
  (
    'I need to discuss with my team.',
    'Of course! Let me know if you''d like me to join a call with your team.'
  ),
  (
    'I''m skeptical about the benefits.',
    'Fair point! I''d be happy to share some success stories to address your concerns.'
  ),
  (
    'Please stop messaging me.',
    'I respect your wishes and will stop contacting you.'
  ),
  (
    'Can you share references?',
    'Sure! I''ll send over some references from clients in your industry.'
  ),
  (
    'How does this integrate with our systems?',
    'Great question! Our solution integrates seamlessly with most platforms. I can share more details.'
  ),
  (
    'Is there a trial period?',
    'Yes, we offer a trial so you can test the product risk-free.'
  ),
  (
    'What support do you offer?',
    'We provide 24/7 customer support and dedicated onboarding to ensure success.'
  ),
  (
    'Can you customize the solution?',
    'Absolutely! We tailor our offerings to meet specific client needs.'
  ),
  (
    'Thanks, but no thanks.',
    'Thanks for your time! If anything changes, I''m here to help.'
  );