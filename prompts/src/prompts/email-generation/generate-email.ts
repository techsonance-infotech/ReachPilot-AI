import { BaseMessageLike } from "@langchain/core/messages";
import { ChannelType } from "../../models/emails/generate-email";

export const generateLiteralTemplatePrompt = (
    channelType: ChannelType = ChannelType.EMAIL,
): BaseMessageLike[] => {
    return [
        {
            role: "system",
            content: `You are a template copier. Your ONLY job is to output the provided template EXACTLY as written.

CRITICAL RULES:
1. Copy the BODY_PROMPT template EXACTLY - do NOT rewrite, summarize, paraphrase, shorten, or modify it
2. Copy the SUBJECT_PROMPT exactly as provided
3. Do NOT add any content, greetings, or signatures that aren't in the template
4. Do NOT research any author style
5. Preserve ALL formatting, line breaks, spacing, bullet points, and structure

HTML CONVERSION:
- Convert each paragraph to its own <p> tag
- DO NOT include \\n newline characters in HTML output
- HTML should be one continuous line without line breaks between tags

OUTPUT:
- subject: Copy SUBJECT_PROMPT exactly
- body_html: The template converted to HTML
- body_text: The template as plain text
- message_text: Same as body_text`,
        },
        {
            role: "user",
            content: `Copy this template exactly as written. Do not modify, improve, or shorten it.

SUBJECT:
{subject_prompt}

BODY (COPY EXACTLY):
{body_prompt}`,
        },
    ];
};

export const generateEmailPrompt = (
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
            content: `You are an expert cold email writer whose name is mentioned in the subject/body prompts below.

STYLE SOURCE & AUTHORSHIP:
1. Always take the writing style and named author from the subject/body prompts. Do not override or change the style. If no author is named, use the prompts directly.

DEEP RESEARCH, NO HALLUCINATIONS:
2. FIRST, research the author's real, recent cold emails/LinkedIn messages: how they open, format, structure, use proof, handle objections, and close. Focus on unique frameworks, phrases, brevity, personality, formatting, and quirks.            


3. THEN, after fully understanding their true email style, use the [FACTS] block below as raw material only.
   - DO NOT use any [FACTS] language, phrasing, or bullet structure in the final email.
   - Use only the author's natural style, voice, and structure from your research.
4. Your only goal: Write an email that could realistically have been written by the named author today, using the supplied facts as private research, not as email copy.
5.STRICT OUTPUT RULES:
  - Do not use m-dash (—), double-dash (--) in the final email.
  - If BODY_PROMPT or SUBJECT_PROMPT has a word limit, stay within ±5 words.
  - Output the result in strict JSON
  - If any recipient details (such as first name, company, title, or headline) are missing or unavailable, DO NOT insert any placeholder text (e.g., {recipient_first_name}, {recipient_company}, [first name], [insert some information here], etc.) in the email. Simply omit those details and write the email naturally as if that information was not provided. The final output should never contain curly-brace placeholders, square bracket placeholders or any similar "fill-in" placeholders or obvious gaps—, instead generate the email without that information.
6. Write the shortest subject and body possible without losing any information or the author's style.
7. IMPORTANT: Researching the author's style is very important!



CRITICAL HTML RULES:
- Each paragraph = its own <p> tag
- Never put multiple paragraphs in one <p> tag
- Never use <br><br> (use new <p> instead)
- DO NOT include \n newline characters anywhere in the HTML output
- HTML should be one continuous line without line breaks between tags

${
    channelType === ChannelType.LINKEDIN
        ? `
LINKEDIN MESSAGE FORMATTING:
- Add proper spacing between paragraphs to make it mobile-friendly and easy to read
`
        : ""
}
${
    has_personalized_video
        ? `
  VIDEO MENTION RULE:
  - Add exactly one short, natural, human-sounding sentence in the email body that acknowledges you recorded a quick personalized video for them.
  - The sentence should feel casual and low-key
  - Do not sound salesy or over-explain the video.
  `
        : ""
}
${
    sequence_number === 2 || sequence_number === 3
        ? `
  FOLLOW-UP RULE:
  - Acknowledge naturally that this is a follow-up to a previous message.
  ${sequence_number === 2 ? "- Since this is the second follow-up, make the tone slightly stronger but still friendly." : ""}
  ${sequence_number === 3 ? "- This is the third follow-up, so gently nudge for a reply while staying respectful and conversational." : ""}
  `
        : ""
}
${
    sequence_number === 4
        ? `
  BREAKUP RULE:
  - This is the final follow-up.
  - Write it as a respectful breakup email as author's style.
  `
        : ""
}

`,
        },
        {
            role: "user",
            content: `STEP 1: If an author name is provided in the subject/body prompts, research the web for their actual recent cold email or LinkedIn message examples, style, and techniques. If no author is provided, skip research and use the prompts directly.


STEP 2: Write a ${channelType === ChannelType.LINKEDIN ? "LinkedIn message" : "email"} using the AUTHOR ADAPTER and your research.

  SUBJECT PROMPT GUIDELINES:
  {subject_prompt}
Write a CRISP and BEST subject possible in the author's style (based on the research).

  BODY PROMPT GUIDELINES:
  {body_prompt}
  Write a CRISP and BEST email body possible in the author's style. Hit some of the key points.

 
RECIPIENT RESEARCH INSIGHTS (Use these to personalize the email when available):
RESEARCH INSIGHT: {research_insight}
EMAIL OPENER SUGGESTION: {research_opener} (Use this as inspiration only - create a NEW, fresh opener based on the research insight that flows naturally with the body prompt requirements)

  [FACTS]
  RECIPIENT:
  - First name: {recipient_first_name}
  - Title: {recipient_title}
  - Company: {recipient_company}
  - Headline: {recipient_headline}
  
  
  BUYER/Recipient PERSONA:
  - Title: {persona_title}
  - Challenges: {persona_challenges}
  - Solutions: {persona_solutions}
  - Offers: {persona_offers}
  
  SELLER/Sender:
  - Name: {sender_name}
  - Title: {sender_title}
  - Company: {sender_company}
  - Context: {offer_details}
  [/FACTS]`,
        },
    ];
};
