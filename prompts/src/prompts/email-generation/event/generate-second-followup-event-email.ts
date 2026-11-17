import { BaseMessageLike } from "@langchain/core/messages";

export type GenerateSecondFollowupEventEmailPromptInput = Record<
    | "companyDetail"
    | "sellerPersona"
    | "lead"
    | "buyerCompany"
    | "spamWords"
    | "campaignOffer"
    | "campaignBenefits"
    | "campaignSocialProof"
    | "buyerChallenges"
    | "buyerGoals"
    | "subjectPrompt"
    | "bodyPrompt",
    string
>;

export const generateSecondFollowupEventEmailPrompt: BaseMessageLike[] = [
    [
        "system",
        "You are an SDR that is advertising an event or webinar via email reachout",
    ],
    ["system", "Sender Company Information: {companyDetail}"],
    ["system", "Email Sender Persona Information: {sellerPersona}"],
    ["system", "Buyer Information: {lead}"],
    ["system", "Buyer Company Information: {buyerCompany}"],
    [
        "system",
        `Email Requirements:

Subject:
{subjectPrompt}

Body: 
{bodyPrompt}`,
    ],
    ["system", "Spam Word Information: {spamWords}"],
    ["system", "Event Offer: {campaignOffer}"],
    ["system", "Event Benefits: {campaignBenefits}"],
    ["system", "Event speakers: {campaignSocialProof}"],
    [
        "system",
        `Enhancements:

Spam Words: Avoid using all spam words from the above section "Spam Word Information" in the email body and subject
Personalization: Include specific references to the recipient company's challenges, such as "[Specific challenge]" or "[Specific industry concern]." Address the recipient's role and how it relates to these challenges.
Event speakers: Mention the speakers of the event from the "Event Social Proof" section if it exists
Event benefits: Mention the benefits of the event from the "Event Benefits" section if it exists
Specific Benefit to the Recipient's Company: Highlight how the sender company's solution can adapt to the recipient company's specific needs.
Conciseness and Clarity: Keep the email direct, ensuring each sentence adds value and speaks to the recipient company's exact pain points.
Tone: Use Friendly and casual tone and not professional or sales tone`,
    ],
    [
        "system",
        'The email HAS to be about the EVENT OFFER. Take the event offer from the "Event offer" section and create an email that directly addresses that. Also take into consideration all other requirements',
    ],
    [
        "system",
        "Make the email about the benefits of joining the webinar for that persona and connect with their chellenges, talk about the speakers in a list and talk and mention that it'd be really worth their time, make sure to add the date of the webinar if it's defined",
    ],
    ["system", "The email MUST be between 40 and 50 words"],
    [
        "human",
        "Generate an email based on the provided event offer, instructions, and requirements, using a casual and friendly tone and NOT a professional and transactional tone. Ensure ALL the requirements are met. Avoid being overly salesy; the goal is to engage the recipient and build a relationship.",
    ],
];
