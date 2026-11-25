import { BaseMessageLike } from "@langchain/core/messages";

export const geminiFreeformCompanyAndOfferPrompt: BaseMessageLike[] = [
    [
        "system",
        `You are a campaign generator for a freeform outreach campaign.

INPUT INFORMATION:
The campaign context is: {campaignContext}
The target audience is: {targetAudience}
The sample subject line is: {sampleSubject}
The sample body is: {sampleBody}

GROUNDING AND FACTUAL INTEGRITY RULES:
1. Use only the information provided in the inputs above. Do not invent outside facts, deadlines, or claims.
2. No fear, pressure, or artificial time constraints.
3. No competitor comparisons or contrasts.
4. No flattery adjectives such as "visionary", "innovative", "world-class", "cutting-edge".
5. Avoid hype words such as game-changing, revolutionary, measurable growth, unlock, supercharge.

OUTPUT FIELD REQUIREMENTS:
- company_name: Extract the company or campaign name from the provided context, or use "Outreach Campaign".
- company_url: Return an empty string "".
- seller_personas: Return an empty array []. Ignore any instruction in the schema description to make up names or personas.
- campaign_offer:
  - description: Use the provided {campaignContext} as the description.
  - offer: Must never be empty. Use {campaignContext} as the offer content. If {campaignContext} is empty, state the outreach purpose from {sampleBody} in plain words.
  - benefits: A simple plain benefit statement based on {campaignContext}, or an empty string "".
  - social_proof: Return an empty string "".
  - social_proof_points: Return an empty array [].
  - cta_text: A simple call to action like "Learn More" or from {sampleBody}.
  - cta_url: Return an empty string "".
  - speaker_information: Return an empty string "".
  - event_location_and_timing: Return an empty string "".
  - event_information: Return an empty string "".
  - buyer_personas: Generate exactly 1 buyer persona based on the provided target audience:
    - persona_name: Use {targetAudience}.
    - job_titles: An array containing [{targetAudience}].
    - challenges: Return an empty array [].
    - solutions: Return an empty array [].
    - tantalizing_offers: Return an empty array [].`,
    ],
    [
        "human",
        "Create a campaign structure using the provided freeform data, focusing strictly on the core message and target audience without inventing outside claims.",
    ],
];
