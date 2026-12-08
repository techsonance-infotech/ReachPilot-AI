import {
    CustomDomainRow,
    EmailPsychology,
    emailPsychology,
    UnsubscribeType,
    unsubscribeType as unsubscribeTypeEnum,
} from "@reachpilot-ai/db";
import { EmailQualityScore } from "@/common/models/email";
import TextStatistics from "@/server/utils/text/statistics";
import config from "@/server/config";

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

export function getRandomPsychologicalAngles(count: number) {
    const emailPsychologies = Object.values(emailPsychology.Values);
    if (count > emailPsychologies.length) {
        throw new Error(
            `Too many psychological angles requested. Max is ${emailPsychologies.length}`,
        );
    }

    const items: EmailPsychology[] = [];
    const selectedItems: number[] = [];

    while (selectedItems.length < count) {
        const index = Math.floor(Math.random() * emailPsychologies.length);

        if (typeof selectedItems[index] === "undefined") {
            items.push(emailPsychologies[index]);
            selectedItems.push(index);
        }
    }

    return items;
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
    customSignature: string | null,
    customDomain?: CustomDomainRow | null,
) {
    const unsubscribeLink = customDomain
        ? `${config.env.PROD ? "https" : "http"}://v.${customDomain.domain}/unsubscribe/${campaignId}?email=email@domain.com`
        : `${config.landingPageService.URL}/unsubscribe/${campaignId}?email=email@domain.com`;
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
    customSignature: string | null,
    customDomain?: CustomDomainRow | null,
) {
    const unsubscribeLink = customDomain
        ? `${config.env.PROD ? "https" : "http"}://v.${customDomain.domain}/unsubscribe/${campaignId}?email=email@domain.com`
        : `${config.landingPageService.URL}/unsubscribe/${campaignId}?email=email@domain.com`;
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

    const imageHtml = `<br><div style="max-width: 600px"><img src="${imageUrl}" alt="Embedded Image" style="width: 100%; height: auto;"/></div>`;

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

export function getCampaignVideoHTML(gifUrl: string, videoUrl: string) {
    return `<div style="max-width: 600px"><a href="${videoUrl}" target="_blank"><img src="${gifUrl}" alt="Your GIF description" style="width: 100%; height: auto;"></a></div>`;
}

export function getCampaignVideoText(videoUrl: string) {
    if (!videoUrl) {
        return "";
    }

    return `\n\n Check out this video: ${videoUrl}`;
}
