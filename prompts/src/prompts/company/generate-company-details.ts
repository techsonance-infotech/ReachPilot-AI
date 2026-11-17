import { BaseMessageLike } from "@langchain/core/messages";

export const generateCompanyDetailsPrompt: BaseMessageLike[] = [
    [
        "system",
        "Here is the company website url {companyWebsiteUrl} and here is the overview of the company: {overview} .",
    ],
    [
        "system",
        `Get the following information from this website and company {companyName}
               
                1. "use_in_campaigns" (set to false by default)
                2. "company_description"
                3. "offerings"
                4. "competitive_advantage"
                5. "competitors with website url in same string, have - sign between name and website"
                6. "buyers"
                7. "users"
                8. "industries"
                9. "linkedin_url"
                10. "twitter_url"
            
            `,
    ],
];
