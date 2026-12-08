import logger from "@/utils/log";
import {
    CampaignCompanyRow,
    CampaignRow,
    CampaignVideoUpdate,
    videoJobStatus,
} from "@reachpilot-ai/db";
import { ExtendedContact } from "@/tasks/base.task";
import {
    getCampaignContactsForVideoGeneration,
    upsertCampaignVideos,
} from "@/tasks/submitVideoBatch/database";
import { generateVideoBannerMessage } from "@/services/llm";
import { getCompanyByCampaignId } from "@/components/launcher/database";
import { toName } from "@/utils/text/convert";
import { splitIntoChunks } from "@/utils/array";
import { getAvailableEmailSpotsTodayForCampaign } from "@/tasks/scheduleCampaignProcessing/controller";
import { GenerateVideoBannerMessageInput } from "@reachpilot-ai/prompts";

export async function processJob(
    campaign: CampaignRow,
    log = logger,
): Promise<string | undefined> {
    const urlRegex =
        // eslint-disable-next-line no-useless-escape
        /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/;

    const countOfAvailableEmails =
        await getAvailableEmailSpotsTodayForCampaign(campaign);
    if (countOfAvailableEmails <= 0) {
        log.info("No space today left in mailboxes");
        return;
    }

    const countOfContactsToGenerate = countOfAvailableEmails;
    const contacts = await getCampaignContactsForVideoGeneration(
        campaign.id,
        countOfContactsToGenerate,
        log,
    );
    if (contacts.length === 0) {
        log.info("No contacts to process video batch job for");
        return;
    }

    const company = await getCompanyByCampaignId(campaign.id);
    if (!company) {
        log.error("Company not found");
        throw new Error("Company not found");
    }

    const allContactData: (CampaignVideoUpdate & {
        contact_id: string;
        campaign_id: string;
        workspace_id: string;
    })[] = [];
    const chunks = splitIntoChunks(contacts, 5);
    for (const chunk of chunks) {
        const contactData = await Promise.all(
            chunk.map(async (contact) => {
                const isContactValid =
                    (contact.website_url
                        ? urlRegex.test(contact.website_url)
                        : false) &&
                    contact.email &&
                    contact.first_name;
                const status = isContactValid
                    ? videoJobStatus.Values.PROCESSING
                    : videoJobStatus.Values.ERROR;

                const bannerMessageResult = await getBannerMessage(
                    company,
                    contact,
                );
                return {
                    email: contact.email,
                    websiteUrl: contact.website_url,
                    bannerMsg: contact.title,
                    video_status: status,
                    contact_id: contact.id,
                    campaign_id: campaign.id,
                    workspace_id: campaign.workspace_id,
                    banner_text: bannerMessageResult.bannerText,
                    title: bannerMessageResult.landingPageTitle,
                };
            }),
        );
        allContactData.push(...contactData);
    }

    await upsertCampaignVideos(allContactData);
}

async function getBannerMessage(
    company: CampaignCompanyRow,
    contact: ExtendedContact,
) {
    const buyerPersona = contact.campaign_contact.buyer_persona;

    const params: GenerateVideoBannerMessageInput = {
        companyName: company.company_name || "",
        productDescription: company.products?.[0].description || "",
        lead: {
            name: toName(contact),
            title: contact.title,
            headline: contact.headline,
            company_name:
                contact.organization?.name ??
                contact.company_name ??
                contact.employment_history?.[0]?.organization_name ??
                "",
            departments: contact.departments,
            challenges:
                buyerPersona && buyerPersona.challenges.length > 0
                    ? buyerPersona.challenges.join(", ")
                    : "<No challenges provided>",
        },
        uniqueValueProposition: "",
        keyBenefit: company.products?.[0]?.description || "",
        tone: "professional",
        maxLength: 40,
    };

    const bannerMessage = await generateVideoBannerMessage(params);

    const isBannerValid =
        bannerMessage.message &&
        bannerMessage.message.length > 0 &&
        bannerMessage.message.length <= params.maxLength;

    const isLandingTitleValid =
        bannerMessage.landingPageTitle &&
        bannerMessage.landingPageTitle.length > 0 &&
        bannerMessage.landingPageTitle.length <= params.maxLength;

    if (!isBannerValid || !isLandingTitleValid) {
        // If either text exceeds max length, use default values

        const firstName =
            contact.first_name || contact.name?.split(" ")[0] || "you";

        // Default fallback for video header banner - ensure within maxLength
        const defaultBannerText = `${firstName}, see ${company.company_name} solutions`;

        // Default fallback for landing page title - ensure within maxLength
        const defaultLandingPageTitle = `Video for ${contact.first_name || contact.name?.split(" ")[0] || "you"}: ${company.company_name} Solutions`;

        return {
            bannerText: defaultBannerText,
            landingPageTitle: defaultLandingPageTitle,
        };
    }

    return {
        bannerText: bannerMessage.message,
        landingPageTitle: bannerMessage.landingPageTitle,
    };
}
