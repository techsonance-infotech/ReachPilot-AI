import pg from "@/services/db";
import logger from "@/utils/log";
import { mailboxStatus } from "@reachpilot-ai/db";
import { getSellerPersonasWithMailboxes } from "@/tasks/generateEmails/database";
import { getMailboxStats } from "@/tasks/generateEmails/controller";
import dayjs from "@/utils/dayjs";
import config from "@/config";
import { getOrCreateWorkspaceSetting } from "@/tasks/base.task";

export async function getDisconnectedMailboxesForCampaign(campaignId: string) {
    const result = await pg("emails")
        .join("mailboxes", "emails.mailbox_id", "mailboxes.id")
        .where("emails.campaign_id", campaignId)
        .where("mailboxes.status", mailboxStatus.Values.Disconnected)
        .whereIn("emails.status", ["Scheduled", "Draft"])
        .select("mailboxes.id", "mailboxes.workspace_id")
        .groupBy("mailboxes.id", "mailboxes.workspace_id");

    return result;
}

export async function rotateMailboxesForEmails(
    mailboxId: string,
    log = logger,
) {
    const mailbox = await pg("mailboxes")
        .where("id", mailboxId)
        .select("workspace_id", "status")
        .first();

    if (!mailbox) {
        log.error("Mailbox not found", { mailboxId });
        return;
    }

    if (mailbox.status !== mailboxStatus.Values.Disconnected) {
        log.info("Mailbox is not disconnected, skipping rotation", {
            mailboxId,
        });
        return;
    }

    // Get all scheduled emails for this mailbox with their seller persona info
    const emailsToRotate = await pg("emails")
        .where("mailbox_id", mailboxId)
        .where("status", "Scheduled")
        .select("id", "campaign_id", "seller_persona_id");

    if (emailsToRotate.length === 0) {
        log.info("No scheduled emails to rotate", { mailboxId });
        return;
    }

    // Get unique combinations of campaign and seller persona
    const campaignSellerPersonaCombos = [
        ...new Set(
            emailsToRotate.map(
                (e) => `${e.campaign_id}:${e.seller_persona_id}`,
            ),
        ),
    ].map((combo) => {
        const [campaign_id, seller_persona_id] = combo.split(":");
        return { campaign_id, seller_persona_id };
    });

    // Get all connected mailboxes for the same seller personas in each campaign
    const availableMailboxes = [];
    for (const combo of campaignSellerPersonaCombos) {
        const sellerPersonasWithMailboxes =
            await getSellerPersonasWithMailboxes(combo.campaign_id, log);

        const targetSellerPersona = sellerPersonasWithMailboxes.find(
            (sp) => sp.id === combo.seller_persona_id,
        );

        if (!targetSellerPersona) {
            log.warn("Seller persona not found for campaign", {
                campaignId: combo.campaign_id,
                sellerPersonaId: combo.seller_persona_id,
            });
            continue;
        }

        for (const mailboxData of targetSellerPersona.mailboxes) {
            // Don't include the disconnected mailbox in the rotation targets
            if (mailboxData.id !== mailboxId) {
                availableMailboxes.push({
                    mailbox_id: mailboxData.id,
                    mailbox_email: mailboxData.email,
                    seller_persona_id: combo.seller_persona_id,
                    campaign_id: combo.campaign_id,
                });
            }
        }
    }

    if (availableMailboxes.length === 0) {
        log.warn(
            "No connected mailboxes available for rotation within the same seller personas",
            {
                mailboxId,
                workspaceId: mailbox.workspace_id,
                campaignSellerPersonaCombos,
            },
        );
        return;
    }

    // Group emails by campaign and seller persona for proper rotation
    const emailsByCampaignAndPersona = emailsToRotate.reduce(
        (acc, email) => {
            const key = `${email.campaign_id}:${email.seller_persona_id}`;
            if (!acc[key]) {
                acc[key] = [];
            }
            acc[key].push(email);
            return acc;
        },
        {} as Record<
            string,
            Array<{
                id: string;
                campaign_id: string;
                seller_persona_id: string;
            }>
        >,
    );

    let totalRotated = 0;
    let currentDay = 0;

    // Rotate emails for each campaign-seller persona combination
    for (const [key, emails] of Object.entries(emailsByCampaignAndPersona) as [
        string,
        Array<{ id: string; campaign_id: string; seller_persona_id: string }>,
    ][]) {
        const [campaignId, sellerPersonaId] = key.split(":");

        const campaignPersonaMailboxes = availableMailboxes.filter(
            (mb) =>
                mb.campaign_id === campaignId &&
                mb.seller_persona_id === sellerPersonaId,
        );

        if (campaignPersonaMailboxes.length === 0) {
            log.warn(
                "No mailboxes available for campaign-seller persona combination",
                {
                    campaignId,
                    sellerPersonaId,
                },
            );
            continue;
        }

        // Get unique mailboxes for this campaign-seller persona combination
        const uniqueMailboxes = Array.from(
            new Map(
                campaignPersonaMailboxes.map((mb) => [mb.mailbox_id, mb]),
            ).values(),
        );

        let emailIndex = 0;
        // Don't reset currentDay - continue from where previous combination left off

        while (emailIndex < emails.length) {
            const startTime = dayjs()
                .tz(config.campaigns.timezone)
                .add(currentDay, "day")
                .startOf("day")
                .toISOString();
            const endTime = dayjs()
                .tz(config.campaigns.timezone)
                .add(currentDay, "day")
                .endOf("day")
                .toISOString();

            // Get the last send_at time for this day to space emails by +6 minutes
            // Only check emails in the same workspace for efficiency
            const lastEmailForDay = await pg("emails")
                .join("mailboxes", "emails.mailbox_id", "mailboxes.id")
                .where("mailboxes.workspace_id", mailbox.workspace_id)
                .where("emails.send_at", ">=", startTime)
                .where("emails.send_at", "<=", endTime)
                .orderBy("emails.send_at", "desc")
                .select("emails.send_at")
                .first();

            let nextSendTime = lastEmailForDay?.send_at
                ? dayjs(lastEmailForDay.send_at).add(6, "minutes")
                : dayjs(startTime).hour(9).minute(0).second(0); // Start at 9 AM if no emails for the day

            // Get full mailbox objects for getMailboxStats
            const fullMailboxes = await pg("mailboxes")
                .whereIn(
                    "id",
                    uniqueMailboxes.map((cm) => cm.mailbox_id),
                )
                .select("*");

            const workspaceSetting = await getOrCreateWorkspaceSetting(
                mailbox.workspace_id,
                log,
            );

            // Get available spots for each mailbox for this day
            const mailboxStats = await getMailboxStats(
                fullMailboxes,
                workspaceSetting.max_emails_per_mailbox_per_day,
                workspaceSetting.max_emails_per_domain_per_day,
                startTime,
                endTime,
                log,
            );

            // Sort mailboxes by available spots (least available first - fill up mailboxes with fewer spots)
            const sortedMailboxes = uniqueMailboxes
                .map((cm) => ({
                    ...cm,
                    available_spots: mailboxStats[cm.mailbox_id] || 0,
                }))
                .filter((cm) => cm.available_spots > 0)
                .sort((a, b) => a.available_spots - b.available_spots);

            if (sortedMailboxes.length === 0) {
                log.debug(
                    `No available spots for day ${currentDay}, moving to next day`,
                    {
                        campaignId,
                        sellerPersonaId,
                        remainingEmails: emails.length - emailIndex,
                    },
                );
                currentDay++;
                if (currentDay > 30) {
                    // Safety limit
                    log.warn(
                        "Reached maximum day limit (30), stopping rotation",
                        {
                            campaignId,
                            sellerPersonaId,
                            emailsRemaining: emails.length - emailIndex,
                            totalRotatedSoFar: totalRotated,
                        },
                    );
                    break;
                }
                continue;
            }

            // Round-robin assignment for this day
            let dayEmailsAssigned = 0;
            const totalAvailableSpots = sortedMailboxes.reduce(
                (sum, mb) => sum + mb.available_spots,
                0,
            );
            const emailsToAssignToday = Math.min(
                emails.length - emailIndex,
                totalAvailableSpots,
            );

            // Create a pool of mailbox assignments for proper round-robin
            const mailboxPool = [];
            for (const targetMailbox of sortedMailboxes) {
                for (let i = 0; i < targetMailbox.available_spots; i++) {
                    mailboxPool.push(targetMailbox);
                }
            }

            for (
                let i = 0;
                i < emailsToAssignToday && emailIndex < emails.length;
                i++
            ) {
                const email = emails[emailIndex];
                const targetMailbox = mailboxPool[i];

                if (!targetMailbox) {
                    log.error("No target mailbox available in pool", {
                        poolIndex: i,
                        poolLength: mailboxPool.length,
                        emailIndex,
                        campaignId,
                    });
                    break;
                }

                await pg("emails").where("id", email.id).update({
                    mailbox_id: targetMailbox.mailbox_id,
                    from_email: targetMailbox.mailbox_email,
                    send_at: nextSendTime.toISOString(),
                    updated_at: new Date().toISOString(),
                });

                // Increment send time by 6 minutes for next email
                nextSendTime = nextSendTime.add(6, "minutes");

                emailIndex++;
                totalRotated++;
                dayEmailsAssigned++;
            }

            log.debug(
                `Assigned ${dayEmailsAssigned} emails for day ${currentDay}`,
                {
                    campaignId,
                    sellerPersonaId,
                    day: currentDay,
                    emailsAssigned: dayEmailsAssigned,
                },
            );

            currentDay++;
        }
    }

    log.info("Rotated emails from disconnected to connected mailboxes", {
        mailboxId,
        emailsRotated: totalRotated,
        campaignPersonaCombinationsProcessed: Object.keys(
            emailsByCampaignAndPersona,
        ).length,
        availableMailboxes: availableMailboxes.length,
    });
}
