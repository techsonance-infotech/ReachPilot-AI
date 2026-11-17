import { BaseMessageLike } from "@langchain/core/messages";

export type FreeformCompanyAndOfferPromptInput = {
    campaignContext: string;
    targetAudience: string;
    sampleSubject: string;
    sampleBody: string;
};

export const freeformCompanyAndOfferPrompt: BaseMessageLike[] = [
    [
        "system",
        "You are a campaign generator for a freeform outreach campaign.",
    ],
    ["system", "The campaign context is: {campaignContext}"],
    ["system", "The target audience is: {targetAudience}"],
    ["system", "The sample subject line is: {sampleSubject}"],
    ["system", "The sample body is: {sampleBody}"],
    [
        "system",
        "Based on the provided information, create a simplified campaign structure that focuses on the core message and target audience.",
    ],
    [
        "system",
        "For the campaign_offer field, include the following required elements:",
    ],
    [
        "system",
        "1. description: Use the provided campaign context as the description",
    ],
    [
        "system",
        "2. buyer_personas: Generate exactly 1 buyer persona based on the provided target audience:",
    ],
    ["system", "   IMPORTANT: The persona should have:"],
    [
        "system",
        `a) persona_name: Use the provided target audience as the persona name
         b) job_titles: An array containing the provided target audience job title
         c) challenges: An empty array (not needed for freeform campaigns)
         d) solutions: An empty array (not needed for freeform campaigns)
         e) tantalizing_offers: An empty array (not needed for freeform campaigns)`,
    ],
    [
        "system",
        "3. social_proof_points: An empty array (not needed for freeform campaigns)",
    ],
    [
        "system",
        "4. offer: Use the provided campaign context as the offer content",
    ],
    [
        "system",
        "5. benefits: A simple generic benefit statement about personalized engagement",
    ],
    [
        "system",
        "6. social_proof: An empty string (not needed for freeform campaigns)",
    ],
    ["system", "7. cta_text: A simple call-to-action like 'Learn More'"],
    ["system", "8. cta_url: An empty string (to be filled later)"],
    [
        "human",
        "Create a campaign structure using the provided freeform data, focusing on the core message and target audience without generating additional content.",
    ],
];
