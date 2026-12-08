import pg from "@/services/db";
import {
    campaignStatus,
    MailboxRow,
    mailboxStatus,
    campaignType,
    CampaignRow,
    WorkspaceSettingRow,
} from "@reachpilot-ai/db";
import dayjs from "@/utils/dayjs";

export async function getCampaignMailboxes(campaignId: string) {
    const mailboxes = await pg("mailboxes")
        .innerJoin(
            "mailbox_seller_personas",
            "mailboxes.id",
            "mailbox_seller_personas.mailbox_id",
        )
        .innerJoin(
            "seller_personas",
            "mailbox_seller_personas.seller_persona_id",
            "seller_personas.id",
        )
        .innerJoin(
            "campaign_seller_personas",
            "seller_personas.id",
            "campaign_seller_personas.seller_persona_id",
        )
        .select("mailboxes.*")
        .where("campaign_seller_personas.campaign_id", campaignId)
        .where("mailboxes.deleted_at", null)
        .where("mailboxes.status", mailboxStatus.Values.Connected);

    return mailboxes as MailboxRow[];
}

export async function getOlderCampaignsInWorkspace(
    workspaceId: string,
    olderThan: string,
) {
    const campaigns = await pg("campaigns")
        .where("workspace_id", workspaceId)
        .where("status", campaignStatus.Values.Running)
        .where("started_at", "<", olderThan);

    return campaigns;
}

export async function getCampaignStats(campaign: CampaignRow) {
    const [stats] = await pg
        .with("email_metrics", (qb) =>
            qb
                .select("campaign_id")
                .select(
                    pg.raw(
                        "count(distinct case when status in ('Sent', 'Bounced') then id end) as emails_sent",
                    ),
                )
                .select(
                    pg.raw(
                        "count(distinct case when status = 'Scheduled' then id end) as scheduled",
                    ),
                )
                .from("emails")
                .where("campaign_id", campaign.id)
                .where("from_email", "!=", "hello@reachpilot.ai")
                .groupBy("campaign_id"),
        )
        .with("planned_emails", (qb) =>
            qb
                .select("c.id as campaign_id")
                .select(
                    pg.raw(
                        `c.lead_count * ${campaign.day_count_between_emails} - sum(case when next_action_status = 'send_email_2' then 1 when next_action_status = 'send_email_3' then 2 when next_action_status = 'send_email_4' then 3 when next_action_status = 'completed' then ${campaign.day_count_between_emails} else 0 end) as planned_emails`,
                    ),
                )
                .from("campaigns as c")
                .leftJoin("campaign_contacts as cc", "cc.campaign_id", "c.id")
                .where("c.id", campaign.id)
                .groupBy("c.id", "c.lead_count"),
        )
        .with("contacted_leads", (qb) =>
            qb
                .select("campaign_id")
                .select(pg.raw("count(distinct contact_id) as contacted_count"))
                .from("campaign_contacts")
                .where("campaign_id", campaign.id)
                .where("next_action_status", "in", [
                    "send_email_2",
                    "send_email_3",
                    "send_email_4",
                    "completed",
                ])
                .groupBy("campaign_id"),
        )
        .select({
            emailsSent: pg.raw("coalesce(em.emails_sent, 0)"),
            plannedEmails: pg.raw(
                "coalesce(pe.planned_emails, 0) + coalesce(em.scheduled, 0)",
            ),
            contactedLeads: pg.raw("coalesce(cl.contacted_count, 0)"),
        })
        .from("campaigns as c")
        .leftJoin("email_metrics as em", "em.campaign_id", "c.id")
        .leftJoin("planned_emails as pe", "pe.campaign_id", "c.id")
        .leftJoin("contacted_leads as cl", "cl.campaign_id", "c.id")
        .where("c.id", campaign.id);

    return stats;
}

export async function getRunningCampaigns() {
    const today = dayjs().tz("America/Los_Angeles").format("ddd");
    return pg("campaigns")
        .where("status", "Running")
        .whereNotIn("type", [
            campaignType.Values.LinkedIn,
            campaignType.Values["LinkedIn Basic Search"],
            campaignType.Values["LinkedIn Post Engagement"],
            campaignType.Values["LinkedIn Sales Navigator"],
            campaignType.Values["LinkedIn CSV Upload"],
        ])
        .where(function () {
            this.whereRaw("? = ANY(sending_schedule)", [today])
                .orWhereNull("sending_schedule")
                .orWhereRaw("cardinality(sending_schedule) = 0");
        })
        .select(
            "id",
            "name",
            "workspace_id",
            "started_at",
            "sending_schedule",
            "lead_count",
        );
}

export async function getWorkspaceSetting(workspaceId: string) {
    const setting = await pg<WorkspaceSettingRow>("workspace_settings")
        .where("workspace_id", workspaceId)
        .first();

    return setting;
}
