import {
    getCampaignMailboxes,
    getOlderCampaignsInWorkspace,
    getCampaignStats,
    getRunningCampaigns,
    getWorkspaceSetting,
} from "@/tasks/alertForLateCampaigns/database";
import { sendEmailsToAdmins } from "@/services/mailgun";
import dayjs from "@/utils/dayjs";
import { CampaignRow, Weekday } from "@reachpilot-ai/db";
import log from "@/utils/log";

export async function alertForLateCampaigns() {
    const runningCampaigns = await getRunningCampaigns();

    for (const campaign of runningCampaigns) {
        const estimatedEndDate = await getCampaignEstimatedEndDate(campaign);

        if (estimatedEndDate && dayjs().isAfter(estimatedEndDate)) {
            const daysLate = dayjs().diff(estimatedEndDate, "days");
            const stats = await getCampaignStats(campaign);
            const emailBody = `
Campaign: ${campaign.name} (${campaign.id})
Workspace ID: ${campaign.workspace_id}
Started At: ${dayjs(campaign.started_at).format("YYYY-MM-DD HH:mm:ss")}
Estimated End Date: ${estimatedEndDate.format("YYYY-MM-DD HH:mm:ss")}
Days Late: ${daysLate}
Lead Count: ${campaign.lead_count}
Progress: ${stats.emailsSent} sent / ${stats.plannedEmails} planned emails (${Math.round((stats.emailsSent / stats.plannedEmails) * 100)}%)
Leads Contacted: ${stats.contactedLeads} / ${campaign.lead_count} (${Math.round((stats.contactedLeads / campaign.lead_count) * 100)}%)
`;
            await sendEmailsToAdmins({
                subject: `Late Campaign Alert - ${campaign.name}`,
                bodyText: emailBody,
                bodyHtml: emailBody.replace(/\n/g, "<br>"),
            });
        }
    }
}

export async function getCampaignEstimatedEndDate(
    campaign: Pick<
        CampaignRow,
        "id" | "workspace_id" | "started_at" | "sending_schedule" | "lead_count"
    >,
    timeReference = dayjs(campaign.started_at),
) {
    const campaignMailboxes = await getCampaignMailboxes(campaign.id);
    const olderWorkspaceCampaigns = await getOlderCampaignsInWorkspace(
        campaign.workspace_id,
        timeReference.toISOString(),
    );

    if (campaignMailboxes.length === 0) {
        return null;
    }

    const workspaceSetting = await getWorkspaceSetting(campaign.workspace_id);
    if (!workspaceSetting) {
        log.error(
            "Workspace setting not found",
            {
                workspaceId: campaign.workspace_id,
            },
            {},
        );
        throw new Error(
            `Workspace setting not found for workspace ${campaign.workspace_id}`,
        );
    }

    const campaignDuration = getCampaignDuration(
        campaign,
        campaignMailboxes.length,
        workspaceSetting.max_emails_per_mailbox_per_day,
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

    const campaignMailboxesPromises = olderWorkspaceCampaigns.map((campaign) =>
        getCampaignMailboxes(campaign.id),
    );
    const allOlderCampaignMailboxes = await Promise.all(
        campaignMailboxesPromises,
    );

    const olderCampaignsDuration = olderWorkspaceCampaigns.reduce(
        (acc, campaign, index) => {
            const olderCampaignMailboxes = allOlderCampaignMailboxes[index];
            const sharedMailboxes = olderCampaignMailboxes.filter((m) =>
                campaignMailboxes.some((m2) => m2.id === m.id),
            );
            if (sharedMailboxes.length === 0) {
                return acc;
            }
            return (
                acc +
                getCampaignDuration(
                    campaign,
                    sharedMailboxes.length,
                    workspaceSetting.max_emails_per_mailbox_per_day,
                )
            );
        },
        0,
    );

    return timeReference
        .add(offset, "days")
        .add(campaignDuration, "days")
        .add(olderCampaignsDuration, "days");
}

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
