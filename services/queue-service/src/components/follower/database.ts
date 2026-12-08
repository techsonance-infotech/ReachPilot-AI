import dayjs from "@/utils/dayjs";
import { supabase } from "@/services/supabase";
import log from "@/utils/log";
import { EmailBounceResult } from "@/models/email";
import {
    EmailRow,
    ContactRow,
    EmailInsert,
    Json,
    EmailUpdate,
    emailStatus,
    WorkspaceRow,
    ContactUpdate,
} from "@reachpilot-ai/db";

export async function getEmailById(
    id: string,
    context?: unknown,
): Promise<EmailRow | null> {
    const { data, error } = await supabase
        .from("emails")
        .select("*")
        .eq("id", id)
        .maybeSingle();

    if (error) {
        log.error(`Error fetching email by id: ${id}`, {
            error,
            context,
        });

        throw error;
    }

    return data;
}

export async function getContactById(
    id: string,
    context?: unknown,
): Promise<ContactRow> {
    const { data, error } = await supabase
        .from("contacts")
        .select()
        .eq("id", id)
        .single();

    if (error) {
        log.error(`Error fetching contact ${id}`, {
            error: error,
            context,
        });

        throw error;
    }

    // @ts-expect-error json
    return data;
}

export async function getMailbox(id: string) {
    const { data, error } = await supabase
        .from("mailboxes")
        .select("*")
        .eq("id", id)
        .maybeSingle();

    if (error) {
        log.error(`Error fetching mailbox by id: ${id}`, {
            error,
        });
        throw error;
    }

    return data;
}

export interface CampaignEmailsOptions {
    campaign_id: string;
    contact_id: string;
}

export async function getCampaignEmailsForContact(
    options: CampaignEmailsOptions,
    context?: unknown,
) {
    const { data, error } = await supabase
        .from("emails")
        .select()
        .match({
            campaign_id: options.campaign_id,
            contact_id: options.contact_id,
        })
        .order("sent_at", { ascending: false });

    if (error) {
        log.error(
            `Error fetching campaign emails for campaign: ${options.campaign_id} and contact: ${options.contact_id}`,
            {
                error,
                context,
            },
        );

        throw error;
    }

    return data;
}

export async function createEmail(email: EmailInsert) {
    log.info("Creating email", {
        email,
    });

    const { data, error } = await supabase
        .from("emails")
        .insert(email)
        .select("id")
        .single();

    if (error) {
        log.error(`Error creating email: ${email.id}`, {
            error,
            email_id: email.id,
        });

        throw error;
    }

    return data;
}

export async function createScheduledEmailEvent(
    email: Pick<EmailRow, "id" | "send_at">,
) {
    return supabase.from("email_activity_events").insert({
        email_id: email.id,
        payload: { send_at: email.send_at },
        type: "Schedule",
        timestamp: new Date().toISOString(),
    });
}

export async function createUnsubscribeEvent(email: Pick<EmailRow, "id">) {
    return supabase.from("email_activity_events").insert({
        email_id: email.id,
        payload: { method: "Reply" },
        type: "Unsubscribe",
        timestamp: new Date().toISOString(),
    });
}

export async function insertBounceEmailActivityEvent(
    email: Pick<EmailRow, "id" | "received_at" | "date">,
    bounceResult: EmailBounceResult | string,
) {
    const { data, error } = await supabase
        .from("email_activity_events")
        .insert({
            email_id: email.id,
            payload: { bounceResult: bounceResult as unknown as Json },
            type: "Bounced",
            timestamp: email.received_at ?? email.date,
        });

    if (error) {
        log.error("Error inserting bounced activity", {
            error,
            emailId: email.id,
            service: "LINKER",
        });

        throw error;
    }

    return data;
}

export async function insertParentReplyEmailActivityEvent({
    childEmail,
    email,
}: {
    childEmail: Pick<EmailRow, "id" | "date" | "received_at" | "created_at">;
    email: Pick<EmailRow, "id" | "campaign_id" | "contact_id">;
}) {
    const { data, error } = await supabase
        .from("email_activity_events")
        .insert({
            email_id: email.id,
            payload: {
                contact_id: email.contact_id,
                campaign_id: email.campaign_id,
                parent_email_id: childEmail.id,
            },
            type: "Reply",
            timestamp:
                childEmail.date ??
                childEmail.received_at ??
                childEmail.created_at,
        })
        .select("*")
        .single();

    if (error) {
        log.error("Error inserting reply activity", {
            error,
            emailId: email.id,
            service: "LINKER",
        });

        throw error;
    }

    return data;
}

export async function insertReplyEmailActivityEvent({
    email,
    parentEmail,
}: {
    email: Pick<EmailRow, "id" | "date" | "received_at" | "created_at">;
    parentEmail: Pick<EmailRow, "id" | "campaign_id" | "contact_id">;
}) {
    const { data, error } = await supabase
        .from("email_activity_events")
        .insert({
            email_id: email.id,
            payload: {
                contact_id: parentEmail.contact_id,
                campaign_id: parentEmail.campaign_id,
                parent_email_id: parentEmail.id,
            },
            type: "Reply",
            timestamp: email.date ?? email.received_at ?? email.created_at,
        })
        .select("*")
        .single();

    if (error) {
        log.error("Error inserting reply activity", {
            error,
            emailId: email.id,
            service: "LINKER",
        });

        throw error;
    }

    return data;
}

export async function insertEmail(email: EmailInsert) {
    const { data, error } = await supabase
        .from("emails")
        .insert(email)
        .select("*")
        .single();

    if (error) {
        log.error(`Error inserting email: ${email.id}`, {
            error,
            emailId: email.id,
        });

        throw error;
    }

    return data;
}

export async function upsertEmail(email: EmailInsert) {
    const { data, error } = await supabase
        .from("emails")
        .upsert(email, { onConflict: "message_id" })
        .select("*")
        .single();

    if (error) {
        log.error(`Error upserting email: ${email.id}`, {
            error,
            emailId: email.id,
        });

        throw error;
    }

    return data;
}

export async function updateEmail(email: EmailUpdate & { id: string }) {
    const { data, error } = await supabase
        .from("emails")
        .update(email)
        .eq("id", email.id)
        .select("*")
        .single();

    if (error) {
        log.error(`Error updating email: ${email.id}`, {
            error,
            emailId: email.id,
        });

        throw error;
    }

    return data;
}

export async function updateSendAt(emails: EmailUpdate[]) {
    return Promise.all(
        emails.map((email) =>
            updateEmail({
                id: email.id!,
                send_at: email.send_at,
                updated_at: dayjs().toISOString(),
            }),
        ),
    );
}

export async function cancelFutureEmails({
    contact_id,
    campaign_id,
}: {
    contact_id: string;
    campaign_id: string;
}) {
    log.debug("Cancelling future emails", {
        contactId: contact_id,
        campaignId: campaign_id,
    });
    const { error } = await supabase
        .from("emails")
        .update({
            status: "Cancelled",
            updated_at: dayjs().toISOString(),
        })
        .match({
            campaign_id: campaign_id,
            contact_id: contact_id,
            status: emailStatus.Values.Scheduled,
        });

    if (error) {
        log.error("Error cancelling future emails", {
            error,
            contactId: contact_id,
            campaignId: campaign_id,
        });

        throw error;
    }
}

export async function getWorkspaceById(id: string) {
    const { data, error } = await supabase
        .from("workspaces")
        .select("*")
        .eq("id", id)
        .maybeSingle();

    if (error) {
        log.error(`Error fetching workspace by id: ${id}`, {
            error,
        });

        throw error;
    }

    return data;
}

export async function getWorkspaceOwner(workspace: WorkspaceRow) {
    const { data, error } = await supabase.auth.admin.getUserById(
        workspace.owner_id,
    );

    if (error) {
        log.error(
            `Error fetching workspace owner user: ${workspace.owner_id}`,
            {
                error,
                workspace,
            },
        );

        throw error;
    }

    return data.user;
}

export async function updateContact(contact: ContactUpdate & { id: string }) {
    const { data, error } = await supabase
        .from("contacts")
        .update(contact)
        .eq("id", contact.id);

    if (error) {
        log.error(`Error updating contact: ${contact.id}`, {
            error,
            contactId: contact.id,
        });

        throw error;
    }

    return data;
}

export async function cancelAllEmailsForContact(contactId: string) {
    const { error } = await supabase
        .from("emails")
        .update({
            status: "Cancelled",
            error: "Contact bounced",
            updated_at: dayjs().toISOString(),
        })
        .eq("status", emailStatus.Values.Scheduled)
        .eq("contact_id", contactId);

    if (error) {
        log.error(`Error canceling emails for contact: ${contactId}`, {
            error,
            contactId,
        });

        throw error;
    }
}

export async function getSellerPersona(sellerPersonaId: string) {
    const { data, error } = await supabase
        .from("seller_personas")
        .select("*")
        .eq("id", sellerPersonaId)
        .maybeSingle();

    if (error) {
        log.error("Error fetching seller persona", {
            error,
            sellerPersonaId,
        });

        throw error;
    }

    return data;
}
