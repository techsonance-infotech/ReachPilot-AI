import { BaseMessageLike } from "@langchain/core/messages";

export const getCompanyFitForCampaignPrompt: BaseMessageLike[] = [
    [
        "system",
        "Imagine you are a sales development representative (SDR) and you want to identify if the company is a fit for a given offer.",
    ],
    [
        "user",
        `We are trying to sell this "{campaignOffer}" campaign offer for product "{campaignProduct}" with website "{companyUrl}" to "{buyerCompanyName}" company with website "{buyerCompanyUrl}". We want to see if the "{buyerCompanyName}" company is a fit by looking at this information "{fitPrompt}".\nAlso give a low score if the company is unfit because of "{unfitPrompt}".\nProvide a customer fit score of 0 to 1 and explain why.`,
    ],
];
