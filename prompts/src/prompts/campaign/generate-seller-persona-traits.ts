import { BaseMessageLike } from "@langchain/core/messages";

export type GenerateSellerPersonaTraitsPromptInput = Record<
    | "name"
    | "linkedin_url"
    | "senderPersonaInfo"
    | "title"
    | "companyName"
    | "companyUrl"
    | "emailPsychology",
    string
>;

export const generateSellerPersonaTraitsPrompt: BaseMessageLike[] = [
    [
        "system",
        "A sender persona is a fictional character that represents a company's sales team. It is used to create a more personalized and engaging email experience for prospects.",
    ],
    ["system", "The sender persona's information is: {senderPersonaInfo}"],
    [
        "system",
        "Define three key responsibilities and goals that this person tipically does based on their information and their job title {title} for company {companyName}",
    ],
    [
        "system",
        "Describe the product or service similar to how this persona would describe it to prospects for company {companyName} and company website {companyUrl}",
    ],
    [
        "system",
        `Create an email signature (in plain text) for this sender persona, make sure that none of the links are formatted, use plain text. DO NOT USE PLACEHOLDERS.
Follow these requirements to generate the signature: Use the seller persona's real name.
- The signature includes their name, company and job title
- Add the company's phone number ONLY if it is provided in this prompt
- Add their LinkedIn URL ONLY if it is provided in this prompt
- Add a link to the company's website if it is provided in this prompt
- Add the meeting URL if it is provided in this prompt`,
    ],
    [
        "system",
        "When generating the signature, don't use substitute's (e.g. [Company's Phone Number]). If the information is non-existent, omit it. Otherwise use the information provided. Also make sure the signatures are identical",
    ],
    ["system", "Select email_psychology from enum {emailPsychology}"],
    ["system", "Provide a tone for job title {title}"],
    [
        "human",
        "Provide information about this sender persona based on the above requirements",
    ],
];
