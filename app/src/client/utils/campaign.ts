import { SellerPersonaRowWithMailboxes } from "@/common/models/api/sellerPersonas/relationships";
import dayjs from "@/common/utils/dayjs";
import {
    CampaignRow,
    CampaignRowLightweight,
    campaignStatus,
    mailboxStatus,
    Weekday,
} from "@reachpilot-ai/db";

// This function returns an estimate of the duration of the campaign in days
function getCampaignDuration(
    campaign: Pick<CampaignRow, "sending_schedule" | "lead_count">,
    mailboxCount: number,
    maxEmailsPerMailboxPerDay: number,
) {
    const x = Math.ceil(
        campaign.lead_count /
            Math.min(
                mailboxCount * maxEmailsPerMailboxPerDay,
                campaign.lead_count,
            ),
    );

    switch (campaign.sending_schedule.length) {
        case 7:
            return x % 2 === 1 ? 7 + 8 * ((x - 1) / 2) : 8 + 8 * ((x - 2) / 2);
        case 6:
            return x + 7 * Math.ceil(x / 2);
        case 5:
            return Math.round(x / 0.165);
        case 4:
            return x % 2 === 1
                ? 10 + 14 * ((x - 1) / 2)
                : 11 + 14 * ((x - 2) / 2);
        case 3:
            return Math.round(x / 0.105);
        case 2:
            return x % 2 === 1
                ? 22 + 28 * Math.floor(x / 2)
                : 23 + 28 * Math.floor((x - 1) / 2);

        case 1:
            return 22 + 28 * (x - 1);
        default:
            return x % 2 === 1
                ? 8 + 11 * ((x - 1) / 2)
                : 10 + 12 * ((x - 2) / 2);
    }
}

export function getCampaignEstimatedEndDate(
    campaign: CampaignRowLightweight,
    workspaceCampaigns: CampaignRowLightweight[],
    sellerPersonasWithMailboxes: SellerPersonaRowWithMailboxes[],
    maxEmailsPerMailboxPerDay: number,
    timeReference = dayjs(campaign.started_at),
) {
    const mailboxes = getMailboxesForCampaign(
        campaign,
        sellerPersonasWithMailboxes,
    );

    if (mailboxes.length === 0) {
        return null;
    }

    const campaignDuration = getCampaignDuration(
        campaign,
        mailboxes.length,
        maxEmailsPerMailboxPerDay,
    );

    let nextDate = timeReference.clone();

    while (
        campaign.sending_schedule.length !== 0 &&
        !campaign.sending_schedule.includes(nextDate.format("ddd") as Weekday)
    ) {
        nextDate = nextDate.add(1, "day");

        // Force break after 8 days
        if (nextDate.diff(timeReference, "day") > 8) {
            break;
        }
    }

    const offset = nextDate.diff(timeReference, "days");

    const olderCampaigns = workspaceCampaigns.filter((c) =>
        dayjs(c.started_at).isBefore(timeReference),
    );

    const olderCampaignsDuration = olderCampaigns
        .filter((campaign) => campaign.status === campaignStatus.Values.Running)
        .reduce((acc, campaign) => {
            const olderCampaignMailboxes = getMailboxesForCampaign(
                campaign,
                sellerPersonasWithMailboxes,
            );

            const sharedMailboxes = olderCampaignMailboxes.filter((m) =>
                mailboxes.some((m2) => m2.id === m.id),
            );
            if (sharedMailboxes.length === 0) {
                return acc;
            }

            return (
                acc +
                getCampaignDuration(
                    campaign,
                    sharedMailboxes.length,
                    maxEmailsPerMailboxPerDay,
                )
            );
        }, 0);

    return timeReference
        .add(offset, "days")
        .add(campaignDuration, "days")
        .add(olderCampaignsDuration, "days");
}

function getMailboxesForCampaign(
    campaign: CampaignRowLightweight,
    sellerPersonasWithMailboxes: SellerPersonaRowWithMailboxes[],
) {
    return Array.from(
        new Set(
            sellerPersonasWithMailboxes
                .filter((persona) =>
                    campaign.seller_personas.some((p) => p.id === persona.id),
                )
                .flatMap((persona) => persona.mailboxes ?? [])
                .filter((m) => m.status === mailboxStatus.Values.Connected),
        ),
    );
}

export function isVideoCampaign(
    campaign: Pick<CampaignRow, "pitch_video_url" | "intro_video_url">,
): boolean {
    const isValidUrl = (url: string | null): boolean =>
        Boolean(url && url.trim() !== "");
    return (
        isValidUrl(campaign.pitch_video_url) &&
        isValidUrl(campaign.intro_video_url)
    );
}

export const getFirstNameFromFullName = (fullName: string) => {
    const [firstName] = fullName?.trim().split(" ") || [];

    return typeof firstName === "string" ? firstName.trim() : "";
};
