import {
    getImportedDomains,
    getImportedContacts,
} from "@/components/launcher/database";
import config from "@/config";
import dayjs from "@/utils/dayjs";
import log from "@/utils/log";
import { CampaignLeadInfo, CampaignRow, Weekday } from "@reachpilot-ai/db";

export async function getEmailAndDomainInclusivity(
    leadInfo: CampaignLeadInfo,
    workspaceId: string,
) {
    const { include, exclude } = leadInfo;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const fetchDomains = async (domainsInfo: any) => {
        if (domainsInfo?.type === "CSV") {
            if (domainsInfo.domains?.length) {
                return domainsInfo.domains;
            }
            if (domainsInfo.listId) {
                const importedDomains = await getImportedDomains(
                    domainsInfo.listId,
                    workspaceId,
                );
                return importedDomains?.map((d) => d.name) ?? [];
            }
        }
        return [];
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const fetchEmails = async (emailList: any) => {
        if (emailList?.type === "CSV") {
            if (emailList.emails?.length) {
                return emailList.emails;
            }
            if (emailList.listId) {
                const importedEmails = await getImportedContacts(
                    emailList.listId,
                    workspaceId,
                );
                return (
                    importedEmails
                        ?.map((e) => e.email)
                        .filter((email): email is string => email !== null) ??
                    []
                );
            }
        }
        return [];
    };

    // Fetch include and exclude in parallel
    const [includeDomains, excludeDomains, excludeEmails] = await Promise.all([
        include?.domains ? fetchDomains(include.domains) : [],
        exclude?.domains ? fetchDomains(exclude.domains) : [],
        exclude?.emailList ? fetchEmails(exclude.emailList) : [],
    ]);

    return {
        include: includeDomains.length
            ? { domains: includeDomains }
            : undefined,
        exclude: {
            domains: excludeDomains.length ? excludeDomains : undefined,
            emails: excludeEmails.length ? excludeEmails : undefined,
        },
    };
}

/**
 * Find the next day that is in a campaign's sending schedule (can be today)
 */
export function getNextScheduledDateForCampaign(
    campaign: CampaignRow,
    // From which point in time to start looking for the next scheduled date
    timeReference = dayjs().tz(config.campaigns.timezone),
) {
    let nextDate = timeReference.clone();

    while (
        campaign.sending_schedule.length !== 0 &&
        !campaign.sending_schedule.includes(nextDate.format("ddd") as Weekday)
    ) {
        nextDate = nextDate
            .startOf("day")
            .add(1, "day")
            .add(config.campaigns.startWorkingHours, "hours");

        // Force break after 8 days
        if (nextDate.diff(timeReference, "day") > 8) {
            log.error("No next scheduled day found", {
                campaignId: campaign.id,
                campaignSendingSchedule: campaign.sending_schedule,
            });
            throw new Error("No next scheduled day found");
        }
    }

    // Check if it's after the working hours
    // If so, try to find another day starting with the next day at start of working hours
    const endOfNextDateDay = nextDate
        .startOf("day")
        .add(config.campaigns.endWorkingHours, "hours");
    if (nextDate.isAfter(endOfNextDateDay)) {
        return getNextScheduledDateForCampaign(
            campaign,
            nextDate
                .add(1, "day")
                .startOf("day")
                .add(config.campaigns.startWorkingHours, "hours"),
        );
    }

    // If it's before the start of the working hours, return the start of the working hours
    // At the same day
    const startOfNextDateDay = nextDate
        .startOf("day")
        .add(config.campaigns.startWorkingHours, "hours");
    if (nextDate.isBefore(startOfNextDateDay)) {
        return startOfNextDateDay;
    }

    return nextDate;
}
