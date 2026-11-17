import { BaseMessageLike } from "@langchain/core/messages";

export type GenerateSellerPersonaPromptInput = Record<
    "companyName" | "sellerPersona" | "emailPsychology",
    string
>;

export const generateSellerPersonaPrompt: BaseMessageLike[] = [
    [
        "system",
        "Generate a sender persona for {companyName}. Either find a real persona (real person) from the internet or create one.",
    ],
    [
        "system",
        "Ensure the chosen job title and persona is someone tipically associated with the company.",
    ],
    [
        "system",
        "The persona can't be CEO, but they are usually on a higher position.",
    ],
    [
        "system",
        "Please list three key responsibilities or duties typically associated with the chosen job title for company {companyName}",
    ],
    [
        "system",
        "Please list three key goals or duties typically associated with the chosen job title for company {companyName}",
    ],
    ["system", "This is the sender persona's information: {sellerPersona}"],
    [
        "system",
        "Create an email signature for this sender persona. The signature includes their name, company and job title. Add the company's phone number if there is one. Also add a link to the company's website. If there is a LinkedIn URL, also add that. The signature is in plain text format, don't format any of the links.",
    ],
    ["system", "Select email_psychology from enum {emailPsychology}"],
];
