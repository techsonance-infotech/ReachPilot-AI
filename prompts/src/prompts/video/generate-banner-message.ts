import { BaseMessageLike } from "@langchain/core/messages";

export type GenerateVideoBannerMessagePromptInput = Record<
    | "companyName"
    | "productDescription"
    | "lead"
    | "uniqueValueProposition"
    | "keyBenefit"
    | "tone"
    | "maxLength",
    string
>;

export const generateVideoBannerMessagePrompt: BaseMessageLike[] = [
    [
        "system",
        "You are tasked with creating two personalized texts for the video landing page: a Landing Page Title and a Sub Text Message.",
    ],
    [
        "system",
        `Create both elements based on the following inputs:
- Company Name: The name of the company providing the solution
- Product Description: What the product or service does
- Lead: Information about the person, including their name, role, and challenges
- Unique Value Proposition: How the solution helps with their specific needs
- Key Benefit: The main outcome the person will achieve
- Tone: The desired tone of the message (professional, friendly, empathetic)
- Max Length for Landing Page Title: 40 characters
- Max Length for Sub Text Message: 120 characters (two sentences)`,
    ],
    [
        "system",
        "For the Landing Page Title: Create a concise, clear title that explains the key benefit for the lead. It should address the person by their first name, use simple language, and fit within 40 characters.",
    ],
    [
        "system",
        "The Landing Page Title should be direct and to the point, like: '[Name], discover how [Product] can help!' or '[Name], this solution helps [Solve Challenge]'. It must be 40 characters or less.",
    ],
    [
        "system",
        "For the Sub Text Message: Create a brief message that expands on the title in two sentences. This should provide a bit more context and highlight the benefit or value in a personal way. It must fit within 120 characters.",
    ],
    [
        "system",
        "The Sub Text Message should be friendly, clear, and provide additional information like: 'With [Product], you can easily [Key Benefit]. Start improving today.' It must be 120 characters or less and consist of two sentences.",
    ],
    [
        "system",
        "These two elements should work together visually: the Landing Page Title is displayed prominently near the video, and the Sub Text Message provides further context. Both should feel personal and helpful.",
    ],
    [
        "system",
        "Avoid using marketing jargon or buzzwords. Focus on clarity, honesty, and helpfulness. Both the Landing Page Title and Sub Text Message MUST fit within their respective character limits.",
    ],
    [
        "system",
        "The character limits are strict for each text element (40 characters for the Landing Page Title, 120 characters for the Sub Text Message). Be concise and clear while fitting within these limits.",
    ],
    [
        "human",
        `Please generate the Landing Page Title and Sub Text Message with the following details:
Company Name: {companyName}
Product Description: {productDescription}
Lead: {lead}
Unique Value Proposition: {uniqueValueProposition}
Key Benefit: {keyBenefit}
Tone: {tone}
IMPORTANT: The Landing Page Title must be exactly 40 characters or less, and the Sub Text Message must be exactly 120 characters or less, consisting of two sentences.`,
    ],
];
