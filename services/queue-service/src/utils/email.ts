import config from "@/config";
import { EmailQualityScore } from "@/models/email";
import log from "@/utils/log";
import TextStatistics from "@/utils/text/statistics";
import {
    CustomDomainRow,
    UnsubscribeType,
    unsubscribeType as unsubscribeTypeEnum,
} from "@reachpilot-ai/db";
import Baunsu, { BounceResult } from "baunsu";
import linkifyHtml from "linkify-html";

/**
 * Normalizes an email subject by removing all reply/forward prefixes
 *
 * This function strips away prefixes like "Re:", "Fwd:", "Re[2]:", "Reply to:", etc.
 * to get the original clean subject line. This is essential for preventing
 * accumulating prefixes like "Reply to: Re: Reply to: Re: Original Subject"
 *
 * @param subject - The email subject that may contain reply/forward prefixes
 * @returns The clean subject without prefixes, or false if no match found
 *
 * @example
 * normalizeSubject("Re: Meeting Tomorrow") // returns "Meeting Tomorrow"
 * normalizeSubject("Reply to: Re: Fwd: Important") // returns "Important"
 * normalizeSubject("Re[2]: Follow up") // returns "Follow up"
 */
export const normalizeSubject = (subject: string) => {
    const pattern = /^(?:(?:Re|Fwd)(?:\[\d+\])?:\s*)*(.+)/i;
    const match = subject.match(pattern);
    return match ? match[1].trim() : false;
};

export const isReplyOrForward = (subject: string) => {
    const pattern = /^(Re|Fwd)/i;
    const match = subject.match(pattern);
    return match ? true : false;
};

/**
 * Creates a proper reply subject by normalizing the original subject first
 *
 * @param originalSubject - The original email subject (may have prefixes)
 * @param prefix - The prefix to add (defaults to "Re")
 * @returns A clean reply subject with only the specified prefix
 *
 * @example
 * createReplySubject("Re: Meeting Tomorrow", "Reply to") // returns "Reply to: Meeting Tomorrow"
 * createReplySubject("Reply to: Re: Important", "Re") // returns "Re: Important"
 */
export const createReplySubject = (
    originalSubject: string,
    prefix: string = "Re",
): string => {
    // First normalize to get clean subject without any prefixes
    const normalized = normalizeSubject(originalSubject);
    const baseSubject = (normalized && normalized.trim()) || originalSubject;
    return `${prefix}: ${baseSubject}`;
};

export function calculateEmailQuality(
    subject: string,
    bodyText: string,
): EmailQualityScore {
    const subjectLength = new TextStatistics(subject).wordCount();
    const stats = new TextStatistics(bodyText);
    const wordCount = stats.wordCount();
    const questionCount = stats.questionCount();
    const readingLevel = stats.daleChallReadabilityScore();
    const sentimentResult = stats.sentimentAnalysis();
    const positivity = sentimentResult.comparative * 100; // Convert to percentage
    const spamWordCount = stats.spamWordCount();

    return {
        subject_length: subjectLength,
        word_count: wordCount,
        question_count: questionCount,
        reading_level: Math.round(readingLevel),
        positivity: positivity,
        spam_word_count: spamWordCount,
    };
}

export async function isEmailBounce(email: string): Promise<BounceResult> {
    return new Promise<BounceResult>((resolve, reject) => {
        const bounceParser = new Baunsu();

        bounceParser.on("end", (err, bounceResult) => {
            if (err) {
                log.error("Error parsing email for bounce", {
                    email,
                    err,
                });
                reject(bounceResult);
                return;
            }

            resolve(bounceResult);
        });

        bounceParser.detect(email);
    });
}

export function appendHTMLCompanyAddressToEmail(
    email: string,
    companyAddress: string,
) {
    const companyAddressHtml = `<div style="color: #888888; font-size: 14px;">Address: ${companyAddress}</div>`;
    return email + companyAddressHtml;
}

export function appendTextCompanyAddressToEmail(
    email: string,
    companyAddress: string,
) {
    const companyAddressText = `\n\n${companyAddress}`;

    return email + companyAddressText;
}

export function appendHTMLUnsubscribeTextToEmail(
    email: string,
    unsubscribeType: UnsubscribeType,
    campaignId: string,
    recipientEmail: string,
    customSignature: string | null,
    customDomain?: CustomDomainRow | null,
) {
    const unsubscribeLink = customDomain
        ? `${config.env.PROD ? "https" : "http"}://v.${customDomain.domain}/unsubscribe/${campaignId}?email=${recipientEmail}`
        : `${config.landingPageService.URL}/unsubscribe/${campaignId}?email=${recipientEmail}`;
    const unsubscribeText =
        unsubscribeType === unsubscribeTypeEnum.Values.NO_DICE
            ? `<div style="color: #888888; margin-top: 16px; font-size: 12px;">If you're not interested, reply with the words "No dice" and we'll no longer email you.</div>`
            : unsubscribeType === unsubscribeTypeEnum.Values.SIGNATURE
              ? `<br><br><div style="font-size: 12px;">${customSignature}</div>`
              : `<div style="color: #888888; margin-top: 16px; font-size: 12px;">If you're not interested, <a href="${unsubscribeLink}">click here to unsubscribe.</a></div>`;

    return email + unsubscribeText;
}

export function appendTextUnsubscribeTextToEmail(
    email: string,
    unsubscribeType: UnsubscribeType,
    campaignId: string,
    recipientEmail: string,
    customSignature: string | null,
    customDomain?: CustomDomainRow | null,
) {
    const unsubscribeLink = customDomain
        ? `${config.env.PROD ? "https" : "http"}://v.${customDomain.domain}/unsubscribe/${campaignId}?email=${recipientEmail}`
        : `${config.landingPageService.URL}/unsubscribe/${campaignId}?email=${recipientEmail}`;
    const unsubscribeText =
        unsubscribeType === unsubscribeTypeEnum.Values.NO_DICE
            ? `\n\nIf you're not interested, reply with the words "No dice" and we'll no longer email you`
            : unsubscribeType === unsubscribeTypeEnum.Values.SIGNATURE
              ? `\n\n${customSignature}`
              : `\n\nIf you're not interested, open this link to unsubscribe: ${unsubscribeLink}`;

    return email + unsubscribeText;
}

export function appendHtmlEmbedImageToEmail(
    bodyHtml: string,
    imageUrl: string,
): string {
    if (!imageUrl) {
        return bodyHtml;
    }

    const imageHtml = `<br><div style="max-width: 600px; margin: 0 auto;"><img src="${imageUrl}" alt="Embedded Image" style="width: 100%; height: auto;"/></div>`;

    return bodyHtml + imageHtml;
}

export function appendTextEmbedImageToEmail(
    bodyText: string,
    imageUrl: string,
): string {
    if (!imageUrl) {
        return bodyText;
    }

    return bodyText + `\n\n${imageUrl}`;
}

export function getCampaignVideoHTML(gifUrl?: string, videoUrl?: string) {
    if (!gifUrl || !videoUrl) {
        return "";
    }

    return `<div style="max-width: 600px"><a href="${videoUrl}" target="_blank"><img src="${gifUrl}" alt="Your GIF description" style="width: 100%; height: auto;"></a></div>`;
}

export function getCampaignVideoText(videoUrl?: string) {
    if (!videoUrl) {
        return "";
    }

    return `\n\n Check out this video: ${videoUrl}`;
}

export function appendHtmlSignatureToEmail(email: string, signature: string) {
    // Check if email already ends with a paragraph
    if (email.trim().endsWith("</p>")) {
        // If it ends with a paragraph, just add the signature div without extra breaks
        return `${email}<div>${signature.replace(/(?!<br>)\n/g, "<br>")}</div>`;
    }

    // Otherwise, use the original approach with line breaks
    return `${email}<br><div>${signature.replace(/(?!<br>)\n/g, "<br>")}</div>`;
}

export function convertEmailLinksToHtmlLinks(email: string) {
    const formattedEmail = linkifyHtml(email, {
        defaultProtocol: "https",
    });

    return formattedEmail;
}

export function appendTextSignatureToEmail(email: string, signature: string) {
    return `${email}\n\n${signature}`;
}

export function insertVideoIntoHtml(
    bodyHtml: string,
    videoHtml: string | null,
) {
    if (!videoHtml) {
        return bodyHtml;
    }

    try {
        const firstBrPos = bodyHtml.indexOf("<br>");

        if (firstBrPos !== -1) {
            const secondBrStartPos = bodyHtml.indexOf("<br>", firstBrPos + 4);

            if (secondBrStartPos !== -1) {
                const beforeInsert = bodyHtml.substring(0, firstBrPos + 4);
                const afterInsert = bodyHtml.substring(secondBrStartPos);

                return beforeInsert + videoHtml + afterInsert;
            }
        }

        return bodyHtml;
    } catch (error) {
        log.warn("Error inserting video into html", {
            bodyHtml,
            videoHtml,
            error,
        });
        return bodyHtml;
    }
}

export function insertVideoIntoText(
    bodyText: string,
    videoText: string | null,
) {
    if (!videoText) {
        return bodyText;
    }

    try {
        const firstBrPos = bodyText.indexOf("\\n");

        if (firstBrPos !== -1) {
            const secondBrStartPos = bodyText.indexOf("\\n", firstBrPos + 4);

            if (secondBrStartPos !== -1) {
                const beforeInsert = bodyText.substring(0, firstBrPos + 4);
                const afterInsert = bodyText.substring(secondBrStartPos);

                return beforeInsert + videoText + afterInsert;
            }
        }

        return bodyText;
    } catch (error) {
        log.warn("Error inserting video into text", {
            bodyText,
            videoText,
            error,
        });
        return bodyText;
    }
}

export function extractDomainFromEmail(email: string) {
    return email.split("@")[1];
}
