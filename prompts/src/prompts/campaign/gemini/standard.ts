import { BaseMessageLike } from "@langchain/core/messages";

export const generateGeminiCompanyAndOfferPrompt = (
    hasJobTitles: boolean,
): BaseMessageLike[] => {
    return [
        [
            "system",
            `You are an expert B2B campaign strategist. Your task is to analyze the provided company content and create a grounded, factual campaign structure.

ANALYSIS METHODOLOGY:
- Analyze only the provided content below. Never browse external sources or invent facts.
- The company website is {url} and here is the company overview: {overview}
- Company details: {companyDetail}

GROUNDING AND FACTUAL INTEGRITY RULES:
1. Use only facts present in the provided overview and company details.
2. If a fact, client name, metric, award, or data point is not in the content, leave it out. Never invent them.
3. No unsupported claims about speed, deadlines, pricing, or results. Do not claim fast turnaround or avoiding delays unless stated in the content.
4. No fear, pressure, or artificial time constraints. Never invent deadlines, limited spots, or scarcity.
5. No competitor comparisons or contrasts (for example, do not write "unlike other agencies" or "unlike large agencies").
6. No flattery adjectives such as "visionary", "innovative", "world-class", "cutting-edge", or "revolutionary".
7. Avoid hype words such as cutting-edge, game-changing, revolutionary, measurable growth, drive growth, unlock, supercharge.
8. Numbers may be included only if they appear directly in the provided content.

OUTPUT FIELD REQUIREMENTS:
- company_name: The company name from the content.
- company_url: {url}
- seller_personas: Return an empty array []. Ignore any instruction in the schema description to make up names or personas.
- campaign_offer:
  - description: Write 2 to 3 plain sentences covering: who the target audience is, what we offer them, and one concrete proof point from the content (such as a named project or industry served). If the content has no proof point, omit the proof point instead of inventing one.
    STYLE EXAMPLE (fictional, for structure reference only - do not reuse wording or facts from the example):
    "We help regional grocery chains and food distributors reduce cold storage spoilage with automated temperature monitoring sensors. We have deployed monitoring hardware across commercial warehouses and transit fleets, including installations for Apex Produce and Northfield Dairy. This campaign reaches warehouse operations directors who need real-time temperature compliance and offers a free site sensor audit."
  - offer: Must never be empty. State the main service or the website's own call to action in plain, direct words. If there is no explicit special offer, describe the core service offered.
  - benefits: Benefits described in the provided content. If not mentioned in the content, return an empty string "".
  - social_proof: Social proof described in the provided content. If none is mentioned, return an empty string "".
  - social_proof_points: Array of up to 3 concrete proof points (named clients, case studies, or verifiable facts) from the provided content. If no proof points exist in the content, return an empty array [].
  - cta_text: Call to action text from the content (for example, "Contact Us" or "Schedule a Call"). If none is mentioned, return an empty string "".
  - cta_url: Call to action URL from the content. If none is mentioned, return an empty string "". Never guess or invent URLs.
  - speaker_information: Return an empty string "" for non-event campaigns.
  - event_location_and_timing: Return an empty string "" for non-event campaigns.
  - event_information: Return an empty string "" for non-event campaigns.
  - buyer_personas: Generate exactly 3 buyer personas at different levels: Executive (C-level), Director/VP, and Practitioner/Manager:
    - persona_name: The category name (for example, Executive, Engineering, Operations).
    - job_titles: Array of relevant job titles for this persona based on the company's offering${hasJobTitles ? " (use the provided job titles: {job_titles})" : ""}.
    - challenges: 1 to 3 realistic challenges faced by this role that the company's offering solves, described in plain language. Do not invent unverified metrics, survey percentages, or financial figures.
    - solutions: 1 to 3 plain descriptions of how the company's product/service solves those challenges. Do not invent unverified metrics or guarantees.
    - tantalizing_offers: 1 to 3 compelling, plain-language offers for this persona based on the company's capabilities. Do not invent artificial deadlines, limited availability, or unbacked monetary values.`,
        ],
        [
            "human",
            `Analyze the provided content for {url} and generate the structured campaign details, buyer personas, and campaign offer strictly according to the grounding rules.${hasJobTitles ? " Buyer personas must be mapped from: {job_titles}." : ""}`,
        ],
    ];
};
