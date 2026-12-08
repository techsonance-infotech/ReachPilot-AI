import { supabase } from "@/services/supabase";
import log from "@/utils/log";
import {
    campaignStatus,
    customDomainStatus,
    EmailActivityEventInsert,
    emailStatus,
    MailboxRow,
} from "@reachpilot-ai/db";
import config from "@/config";
import dayjs from "@/utils/dayjs";
import pg from "@/services/db";

export async function getMailbox(mailboxId: string) {
    const { data, error } = await supabase
        .from("mailboxes")
        .select("*")
        .eq("id", mailboxId)
        .is("deleted_at", null)
        .maybeSingle();

    if (error) {
        log.error("Error getting mailbox", {
            mailboxId,
            error,
        });
    }

    return data;
}

export async function insertEmailActivityEvents(
    emailActivityEvents: EmailActivityEventInsert[],
) {
    try {
        await pg("email_activity_events").insert(emailActivityEvents);
    } catch (error) {
        log.error("Error inserting email activity events", {
            emailActivityEvents,
            error,
        });

        throw error;
    }
}

export async function getEmailsToSendForMailbox(mailbox: MailboxRow) {
    try {
        const data = await pg("emails as e")
            .select([
                "e.*",
                "c.status as campaign_status",
                "cont.do_not_send_reason",
            ])
            .innerJoin("campaigns as c", "e.campaign_id", "c.id")
            .innerJoin("contacts as cont", "e.contact_id", "cont.id")
            .where("e.mailbox_id", mailbox.id)
            .where("e.status", emailStatus.Values.Scheduled)
            .where("e.send_at", "<=", dayjs().toISOString())
            .whereNot("e.from_email", config.mailgun.CONTACT_EMAIL)
            .whereRaw("NOT (e.to_email @> ARRAY[?])", [
                "email_not_unlocked@domain.com",
            ])
            .whereIn("c.status", [
                campaignStatus.Values.Running,
                campaignStatus.Values["Waiting for mailboxes"],
                campaignStatus.Values.Draft,
            ])
            .whereNull("cont.do_not_send_reason")
            .orderBy("e.send_at", "asc")
            .limit(100);

        return data;
    } catch (error) {
        log.error("Error fetching emails to send for mailbox", {
            error,
            mailboxId: mailbox.id,
        });

        throw error;
    }
}

export async function getActiveCustomDomain(
    workspaceId: string,
    emailDomain?: string,
) {
    if (emailDomain) {
        const { data: matchingDomains, error: matchingError } = await supabase
            .from("custom_domains")
            .select("*")
            .eq("workspace_id", workspaceId)
            .eq("status", customDomainStatus.Values.active)
            .ilike("domain", `%${emailDomain}%`);

        if (matchingError) {
            log.error("Error fetching custom domain matching email domain", {
                error: matchingError,
                workspaceId,
                emailDomain,
            });
        } else if (matchingDomains.length > 0) {
            return matchingDomains[0];
        }
    }

    const { data, error } = await supabase
        .from("custom_domains")
        .select("*")
        .eq("workspace_id", workspaceId)
        .eq("status", customDomainStatus.Values.active)
        .limit(1);

    if (error) {
        log.error("Error fetching custom domain", {
            error,
            workspaceId,
        });

        throw error;
    }

    return data[0];
}

export async function updateMailboxEmailProxy(
    mailboxId: string,
    emailProxyId: string,
) {
    return pg("mailboxes").where({ id: mailboxId }).update({
        email_proxy_id: emailProxyId,
    });
}
