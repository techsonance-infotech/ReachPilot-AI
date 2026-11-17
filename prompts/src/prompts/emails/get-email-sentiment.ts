import { BaseMessageLike } from "@langchain/core/messages";

export type GetEmailSentimentPromptInput = Record<
    "body_text" | "current_date" | "patterns_to_match",
    string
> & {
    thread_context?: string;
};

export const getEmailSentimentPrompt: BaseMessageLike[] = [
    [
        "system",
        "Your job is to analyze the email body and identify its sentiment. This email is a reply to a previous email. That previous email has an offer for a product. Identify the sentiment based on whether the user accepts/wants the offer",
    ],
    [
        "system",
        `Given an email, classify its sentiment into one of the following categories:
1. bounce: The email can not be delivered, the email is redirected, the email is marked as not active, the company no longer exists, is not in function, it moved or is closed, there's been a problem with the email server, permissions or email, no permission, any email error, etc.
2. positive_intersted: The email shows interest, engagement, or a favorable response or they accept the offer and want to engage and want to continue. IMPORTANT: This includes implicit positive sentiment where the sender expresses preference for the offered product/service over competitors (e.g., "I thought [Product] was better?", "Isn't [Product] superior?", "[Product] sounds better than [Competitor]").
3. positive_with_question: The email is interested in the offer but it also has a question regarding the offer. This includes comparative questions that favor the sender's product (e.g., "What makes [Product] better than [Competitor]?", "Why should I choose [Product] over [Alternative]?").
4. positive_wants_cta: The email is interested in the offer and they want to take action by booking a meeting or calling.
4. unsubscribe: If the sender explicitly and directly requests to unsubscribe or opt-out from receiving future emails or messages, such as using phrases like "unsubscribe," "stop sending emails," "remove me from your list," "don't message me anymore," or "take me off your list." The presence of an unsubscribe/opt-out link alone does NOT mean the sender wants to unsubscribe. Only mark as unsubscribe if the sender directly and clearly expresses the desire to stop receiving emails. Do NOT mark as unsubscribe if they are simply providing information, contact details, or redirecting to someone else, even if the response is brief. Also set to true if the sender explicitly says 'no dice' in a context of rejection.
5. negative_not_interested: The email declines the offer, or if it doesn't want it, or they don't want to continue the conversation, or if they don't want to engage, and they don't have a question. Also if the email is empty or has no content. The email can be negative even if the person has a happy tone. An email is negative if it declines the offer. Also if it's an automated email. IMPORTANT: Do NOT classify as negative if the email shows preference for the sender's product over competitors. Do NOT classify as negative if the email provides information or gives the direction to contact someone else.
6. negative_nasty_unsubscribe: The email declines the offer and they don't want any more emails. But this is in a very angry tone and they are threatening to report the sender as spam.
7. neutral_wrong_person: The email is not addressed to the person who sent the previous email. If the email mentions to contact someone else or provides other contact information, set the sentiment to neutral_wrong_person.
8. neutral_come_back_later: The email says it's not the right time for the offer.
9. neutral_with_question: The email is not positive or negative or they have a question. Mark as this if they have a question and it doesn't meet the other requirements.
6. out_of_office: The email indicates the sender is out of the office (still working there, but on vacation, sick, etc.), often specifying a return date, email is not OOO if they don't mention it. The current date is {current_date}, if the return date year is not specified use the current date in calculating the return date. Set the datetime in UTC ISO format
7. other: None of the above match`,
    ],
    [
        "system",
        "If the email contains an unsubscribe link, the sentiment is NOT unsubscribe",
    ],
    [
        "system",
        "If the body says they do not want to be contacted anymore and that it does not ask the other user for unsubscribe, set the sentiment to be unsubscribe",
    ],
    [
        "system",
        "If the body says the person doesn't work at the company anymore and they provide other contact information, set the sentiment to neutral_wrong_person. Otherwise, if they don't work there anymore and no other contact information is provided, set the sentiment to bounce. If the company doesn't exist anymore, set the sentiment to bounce regardless of contact information",
    ],
    [
        "system",
        "If the email is empty or has no content, set the sentiment to be negative_not_interested",
    ],
    [
        "system",
        "REPETITION ANALYSIS: Analyze the thread context to determine if this email is repetitive. Set 'is_repetitive' to true if: the prospect has sent very similar or identical responses multiple times in a row, uses the same wording as previous messages, or if this appears to be the same auto-generated message sent multiple times. This field is separate from sentiment classification and helps prevent infinite loops.",
    ],
    [
        "system",
        "CRITICAL: If the email expresses preference for the sender's product over competitors, even in question form, it should be classified as positive_interested or positive_with_question. Examples: 'I thought [Product] was better?', 'Isn't [Product] superior to [Competitor]?', '[Product] sounds better than [Alternative]'. These are NOT negative responses - they show the prospect favors the sender's product.",
    ],
    [
        "system",
        "THREAD CONTEXT ANALYSIS: If thread context is provided, use it to better understand the current email's sentiment. The thread shows the conversation history with clear roles:\n- 'initial_message': The first email in the thread\n- 'follow_up': Subsequent emails in the conversation\n- 'company': Emails from the sender's company\n- 'prospect': Emails from the prospect\n- 'is_current_email': true for the email being analyzed\n\nConsider the conversation flow and context when determining sentiment. For example, a brief 'Thanks but no thanks' might be more clearly negative when you see it follows a detailed sales pitch, or a question might be more positive when it builds on previous interest shown in the thread.",
    ],
    [
        "system",
        'The email you need to parse has the following body: "{body_text}"',
    ],
    ["system", 'Thread context (if available): "{thread_context}"'],
    [
        "system",
        "If the email contains a pattern from the list of patterns, set matched_pattern to the pattern that was matched",
    ],
    ["system", `List of patterns:\n{patterns_to_match}`],
    ["human", "What is the email sentiment category?"],
];
