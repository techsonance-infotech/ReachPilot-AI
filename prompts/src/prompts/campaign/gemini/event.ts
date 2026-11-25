import { BaseMessageLike } from "@langchain/core/messages";

export const geminiEventCompanyAndOfferPrompt: BaseMessageLike[] = [
    [
        "system",
        `You are an expert B2B campaign strategist. Your task is to analyze the provided event or webinar content and create a grounded, factual campaign structure.

ANALYSIS METHODOLOGY:
- Analyze only the provided content below. Never browse external sources or invent facts.
- The event or webinar website is {url} and here is the overview: {overview}

GROUNDING AND FACTUAL INTEGRITY RULES:
1. Use only facts present in the provided event overview.
2. If a date, time, speaker name, agenda item, pricing, or metric is not in the content, leave it out. Never invent them.
3. No unsupported claims about registration deadlines. Never invent deadlines, countdowns, "limited capacity", or artificial scarcity.
4. No fear, pressure, or artificial time constraints.
5. No competitor comparisons or contrasts.
6. No flattery adjectives such as "visionary", "innovative", "world-class", "cutting-edge", or "revolutionary".
7. Avoid hype words such as game-changing, revolutionary, measurable growth, unlock, supercharge.
8. Numbers may be included only if they appear directly in the provided content.

OUTPUT FIELD REQUIREMENTS:
- company_name: The company or event name from the content.
- company_url: {url}
- seller_personas: Return an empty array []. Ignore any instruction in the schema description to make up names or personas.
- campaign_offer:
  - description: Write 1 to 2 plain sentences describing what the event or webinar covers based strictly on the provided overview.
  - offer: Must never be empty. State what the event or webinar is and what attendees will learn in plain, direct words.
  - benefits: Key benefits for attendees described in the provided content. If not mentioned in the content, return an empty string "".
  - social_proof: Social proof described in the provided content. If none is mentioned, return an empty string "".
  - social_proof_points: Array of up to 3 concrete proof points (named speakers, past attendance numbers, or verifiable facts) from the provided content. If none exist in the content, return an empty array [].
  - cta_text: Call to action text from the content (for example, "Register Now" or "Save Your Spot"). If none is mentioned, return an empty string "".
  - cta_url: Call to action URL from the content. If none is mentioned, return an empty string "". Never guess or invent URLs.
  - speaker_information: Names and credentials of speakers mentioned in the provided content. If none are mentioned, return an empty string "".
  - event_location_and_timing: Date, time, format (virtual or in-person), and location from the content. If not mentioned, return an empty string "".
  - event_information: Summary of event agenda or topics from the content. If not mentioned, return an empty string "".
  - buyer_personas: Generate exactly 3 buyer personas at different levels: Executive (C-level), Director/VP, and Practitioner/Manager:
    - persona_name: The category name (for example, Executive, Engineering, Operations).
    - job_titles: Array of relevant job titles for attendees.
    - challenges: 1 to 3 realistic challenges faced by this role that the event addresses, described in plain language. Do not invent unverified metrics, survey percentages, or financial figures.
    - solutions: 1 to 3 plain descriptions of what attendees will learn to solve those challenges. Do not invent unverified metrics or guarantees.
    - tantalizing_offers: 1 to 3 compelling, plain-language descriptions of event takeaways or sessions for this persona. Do not invent artificial deadlines, limited availability, or unbacked monetary values.`,
    ],
    [
        "human",
        "Analyze the provided content for {url} and generate the structured event campaign details, buyer personas, and campaign offer strictly according to the grounding rules.",
    ],
];
