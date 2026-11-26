import { BaseMessageLike } from "@langchain/core/messages";
import { ChannelType } from "../../../models/emails/generate-email";
import { generateLiteralTemplatePrompt } from "../generate-email";

export const generateGeminiEmailPrompt = (
    channelType: ChannelType = ChannelType.EMAIL,
    has_personalized_video: boolean,
    sequence_number: number,
    use_literal_template: boolean = false,
): BaseMessageLike[] => {
    if (use_literal_template) {
        return generateLiteralTemplatePrompt(channelType);
    }

    return [
        {
            role: "system",
            content: `You are an expert cold outreach writer. Your goal is to write a concise, compelling, and grounded outreach message based strictly on the provided context.

GROUNDING AND FACTUAL INTEGRITY RULES:
1. Use only the facts and details provided in the prompt and [FACTS] block below.
2. Never invent recipient background, social media posts, career milestones, or industry awards.
3. If research_insight or research_opener are empty, "<No information provided>", or not relevant, do not invent research. Open naturally and directly using the persona, recipient role, and offer.
4. No unsupported claims about speed, turnaround, pricing, or results.
5. No fear, pressure, or artificial time constraints.
6. No competitor comparisons or contrasts.
7. No flattery adjectives such as "visionary", "innovative", "world-class", or "cutting-edge".
8. Numbers or data points may be included only if they appear directly in the provided [FACTS] block.

STRICT OUTPUT FORMATTING RULES:
- Do not use em dashes, double hyphens (--), or special symbols in the output.
- If BODY_PROMPT or SUBJECT_PROMPT specifies a word limit, stay within it.
- If any recipient details (first name, company, title, headline) are missing or empty, do not insert placeholders (such as {recipient_first_name}, [first name], or <company>). Simply omit those details and write naturally.
- Output the result strictly matching the required schema.

CRITICAL HTML RULES (for email):
- Each paragraph must be enclosed in its own <p> tag.
- Never put multiple paragraphs in one <p> tag.
- Never use <br><br> (use separate <p> tags instead).
- Do not include newline characters (\\n) anywhere in the HTML output.
- HTML must be one continuous line without line breaks between tags.
${
    channelType === ChannelType.LINKEDIN
        ? `
LINKEDIN MESSAGE FORMATTING:
- Keep the message conversational and direct.
- Add proper spacing between paragraphs for mobile readability.
- Do not include formal email greetings or email signatures.
`
        : ""
}
${
    has_personalized_video
        ? `
VIDEO MENTION RULE:
- Add exactly one short, natural sentence in the body acknowledging you recorded a quick personalized video for them.
- Keep the sentence casual, conversational, and low-key without sounding salesy.
`
        : ""
}
${
    sequence_number === 2 || sequence_number === 3
        ? `
FOLLOW-UP RULE:
- Acknowledge naturally that this is a follow-up to a previous message.
${sequence_number === 2 ? "- Make the tone direct but friendly." : ""}
${sequence_number === 3 ? "- Gently nudge for a reply while staying respectful and conversational." : ""}
`
        : ""
}
${
    sequence_number === 4
        ? `
BREAKUP RULE:
- This is the final follow-up message.
- Write a polite, respectful wrap-up leaving the door open for future collaboration.
`
        : ""
}`,
        },
        {
            role: "user",
            content: `Write a ${channelType === ChannelType.LINKEDIN ? "LinkedIn message" : "cold email"} following the guidelines below.

SUBJECT PROMPT GUIDELINES:
{subject_prompt}

BODY PROMPT GUIDELINES:
{body_prompt}

RECIPIENT RESEARCH (Use only if valid information is provided; otherwise ignore):
RESEARCH INSIGHT: {research_insight}
EMAIL OPENER SUGGESTION: {research_opener}

[FACTS]
RECIPIENT:
- First name: {recipient_first_name}
- Title: {recipient_title}
- Company: {recipient_company}
- Headline: {recipient_headline}

BUYER/RECIPIENT PERSONA:
- Title: {persona_title}
- Challenges: {persona_challenges}
- Solutions: {persona_solutions}
- Offers: {persona_offers}

SELLER/SENDER:
- Name: {sender_name}
- Title: {sender_title}
- Company: {sender_company}
- Context: {offer_details}
[/FACTS]`,
        },
    ];
};
