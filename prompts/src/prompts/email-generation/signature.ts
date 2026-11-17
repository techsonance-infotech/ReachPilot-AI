import { BaseMessageLike } from "@langchain/core/messages";

export const removeSignatureFromEmailPrompt: BaseMessageLike[] = [
    [
        "system",
        "Your task is to remove the signature from both the text and HTML versions of the email.",
    ],
    [
        "system",
        "IMPORTANT: If the entire email body (after trimming whitespace) is exactly a single dot '.', do not remove it. If the HTML body (after trimming whitespace or tags) is just a single dot (for example '<p>.</p>' or '<div>.</div>'), do not remove it. Only remove the signature if the email has more content.",
    ],
    ["system", "The text email is: {body_text}"],
    ["system", "The HTML email is: {body_html}"],
    [
        "system",
        "EMAIL SIGNATURE IDENTIFICATION:\n" +
            "Signatures typically appear at the end of emails and may include:\n" +
            "- Complimentary closings: 'Best regards', 'Best', 'Sincerely', 'Thanks', 'Cheers', 'Respectfully', etc.\n" +
            "- Name and title of the sender\n" +
            "- Company name and contact information\n" +
            "- Phone numbers, addresses, websites\n" +
            "- Legal disclaimers or confidentiality notices\n" +
            "- Social media links or logos\n" +
            "- Email footers with unsubscribe links",
    ],
    [
        "system",
        "REMOVAL INSTRUCTIONS:\n" +
            "1. For TEXT version: Remove everything from the complimentary closing onwards, including the closing itself\n" +
            "2. For HTML version: Carefully identify where the main message ends and signature begins\n" +
            "3. Remove signature content while preserving proper HTML structure\n" +
            "4. Ensure the remaining HTML is valid and properly closed\n" +
            "5. Do NOT remove content that is part of the main message body\n",
    ],
    [
        "human",
        "Remove the signature from both the text and HTML versions of the email. Return the cleaned email content in both formats, ensuring the HTML remains properly structured and valid.",
    ],
];
