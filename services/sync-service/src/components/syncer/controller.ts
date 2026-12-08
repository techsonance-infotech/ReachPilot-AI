import {
    getCampaign,
    getContactById,
    getEmailById,
} from "@/components/syncer/database";
import logger from "@/utils/log";
import {
    HubspotEmailDirection,
    hubspotEmailDirection,
    hubspotEmailStatus,
    HubspotEmailStatus,
    SyncMessageMessage,
} from "@/models/queues/syncer";
import { Client } from "@hubspot/api-client";
import { SimplePublicObjectInputForCreate } from "@hubspot/api-client/lib/codegen/crm/objects/emails/models/SimplePublicObjectInputForCreate";
import { AssociationSpecAssociationCategoryEnum } from "@hubspot/api-client/lib/codegen/crm/objects/emails/models/AssociationSpec";
import {
    EmailRow,
    EmailSentiment,
    EmailStatus,
    emailStatus,
} from "@reachpilot-ai/db";
import addressparser from "nodemailer/lib/addressparser";
import * as hubspot from "@/services/hubspot";
import * as salesforce from "@/services/salesforce";
import { BlobString, Connection, DateString, StandardSchema } from "jsforce";
import {
    getHubspotAuth,
    getHubspotContactFromEmail,
} from "@/tasks/syncHubspot/database";
import {
    convertImagesInEmailToBase64,
    convertImageToBase64,
} from "@/utils/convert";
import { queueLimiter } from "@/services/rate-limiter";
import {
    getSalesforceAuth,
    getSalesforceCampaignMemberFromEmail,
} from "@/tasks/syncSalesforce/database";

export type ProcessMessageOptions = {
    messageId: string;
    data: SyncMessageMessage;
};

const service = "SYNCER";

export async function processMessage({
    messageId,
    data: { emailId },
}: ProcessMessageOptions) {
    const log = logger.child({
        messageId,
        emailId,
        service,
    });

    log.debug("Processing message");
    const email = await getEmailById(emailId);
    log.debug("Got email", {
        email,
    });
    if (!email) {
        logger.error("Email not found");

        return true;
    }

    if (!email.contact_id || !email.campaign_id) {
        logger.error("Email has no contact_id or campaign_id. Skipping");

        return true;
    }

    const contact = await getContactById(email.contact_id);
    if (!contact) {
        logger.error("Contact not found");

        return true;
    }

    log.debug("Got contact", {
        contact,
    });

    const campaign = await getCampaign(email.campaign_id);
    if (!campaign) {
        log.error("Campaign not found", {
            email,
        });

        return true;
    }

    switch (contact.source) {
        case "hubspot": {
            const hubspotAuth = await getHubspotAuth(email.workspace_id);
            if (!hubspotAuth) {
                log.error("Hubspot auth not found");

                return true;
            }

            const hubspotClient = await hubspot.getClient(hubspotAuth, log);

            if (hubspotClient) {
                await processHubspotEmail(
                    email,
                    hubspotClient,
                    hubspotAuth.id,
                    hubspotAuth?.lead_status_field ?? null,
                    log,
                );
            }
            break;
        }
        case "salesforce": {
            const salesforceAuth = await getSalesforceAuth(email.workspace_id);
            if (!salesforceAuth) {
                log.error("Salesforce auth not found");

                return true;
            }

            const salesforceClient = await salesforce.getClient(salesforceAuth);

            if (salesforceClient) {
                await processSalesforceEmail(
                    email,
                    salesforceClient,
                    salesforceAuth.id,
                    salesforceAuth.lead_status_field,
                    log,
                );
            }
            break;
        }
    }
}

export function getEmailHubspotDirection(
    email: EmailRow,
): HubspotEmailDirection {
    return email.status === emailStatus.Values.Received
        ? hubspotEmailDirection.Values.INCOMING_EMAIL
        : hubspotEmailDirection.Values.EMAIL;
}

type HubspotLeadStatus =
    | "NEW"
    | "OPEN"
    | "IN_PROGRESS"
    | "OPEN_DEAL"
    | "UNQUALIFIED"
    | "ATTEMPTED_TO_CONTACT"
    | "CONNECTED"
    | "BAD_TIMING";

export function getHubspotLeadStatus(
    emailStatus: EmailStatus,
    sentiments: EmailSentiment[],
): HubspotLeadStatus {
    switch (emailStatus) {
        case "Sent":
            return "ATTEMPTED_TO_CONTACT";
        case "Received": {
            if (sentiments.includes("Negative")) {
                return "UNQUALIFIED";
            }
            if (
                sentiments.includes("Positive") ||
                sentiments.includes("Neutral") ||
                sentiments.includes("Question")
            ) {
                return "CONNECTED";
            }

            return "UNQUALIFIED";
        }
        default:
            return "UNQUALIFIED";
    }
}

export function getEmailHubspotStatus(email: EmailRow): HubspotEmailStatus {
    switch (email.status) {
        case emailStatus.Values.Bounced:
            return hubspotEmailStatus.Values.BOUNCED;
        case emailStatus.Values.Failed:
            return hubspotEmailStatus.Values.FAILED;
        case emailStatus.Values.Scheduled:
            return hubspotEmailStatus.Values.SCHEDULED;
        case emailStatus.Values.Sent:
        case emailStatus.Values.Received:
            return hubspotEmailStatus.Values.SENT;
        default:
            throw new Error(`Unknown email status: ${email.status}`);
    }
}

function getEmailDate(email: EmailRow): string {
    switch (email.status) {
        case emailStatus.Values.Received:
            return email.received_at || email.date || email.created_at;
        default:
            return email.sent_at || email.updated_at;
    }
}

async function processHubspotEmail(
    email: EmailRow,
    hubspotClient: Client,
    hubspotAuthId: string,
    leadStatusField: string | null,
    log = logger,
) {
    const hubspotContact = await getHubspotContactFromEmail(email);

    if (!hubspotContact) {
        log.warn("Hubspot contact not found", {
            email,
        });

        return false;
    }

    await queueLimiter.hubspot.removeTokens(1, hubspotAuthId);
    const contact = await hubspotClient.crm.contacts.basicApi.getById(
        hubspotContact.contact_id,
    );

    log.debug("Found contact in Hubspot", {
        contact,
    });

    // FIXME: Define json types on headers field in emails model
    const headers = email.headers as Record<string, string>;
    const from = headers.From
        ? addressparser(headers.From, { flatten: true })
        : null;
    const to = headers.To ? addressparser(headers.To, { flatten: true }) : null;
    const cc = headers.Cc ? addressparser(headers.Cc, { flatten: true }) : null;
    const bcc = headers.Bcc
        ? addressparser(headers.Bcc, { flatten: true })
        : null;
    const payload = {
        properties: {
            hs_timestamp: getEmailDate(email),
            hs_email_direction: getEmailHubspotDirection(email),
            hs_email_status: getEmailHubspotStatus(email),
            hs_email_subject: email.subject!,
            hs_email_text: email.body_text!,
            hs_email_html: email.body_html!,
            hs_email_headers: headers
                ? JSON.stringify({
                      from: from
                          ? {
                                email: from[0].address,
                                firstName: from[0].name.split(" ")[0],
                                lastName: from[0].name.split(" ")[1],
                            }
                          : {},
                      to: to
                          ? to.map((to) => ({
                                email: to.address,
                                firstName: to.name.split(" ")[0],
                                lastName: to.name.split(" ")[1],
                            }))
                          : [],
                      cc: cc
                          ? cc.map((cc) => ({
                                email: cc.address,
                                firstName: cc.name.split(" ")[0],
                                lastName: cc.name.split(" ")[1],
                            }))
                          : [],
                      bcc: bcc
                          ? bcc.map((bcc) => ({
                                email: bcc.address,
                                firstName: bcc.name.split(" ")[0],
                                lastName: bcc.name.split(" ")[1],
                            }))
                          : [],
                  })
                : "",
        },
        associations: [
            {
                to: {
                    id: contact.id,
                },
                types: [
                    {
                        associationCategory:
                            AssociationSpecAssociationCategoryEnum.HubspotDefined,
                        associationTypeId: 198,
                    },
                ],
            },
        ],
    } satisfies SimplePublicObjectInputForCreate;

    log.debug("Creating email in Hubspot", {
        hubspotContactId: hubspotContact.id,
        payload,
    });

    try {
        const emailObject =
            await hubspotClient.crm.objects.emails.basicApi.create(payload);

        log.debug("Created email in Hubspot", {
            emailObject,
        });
    } catch (error) {
        logger.error("Error creating email in hubspot", {
            error,
        });

        throw error;
    }

    try {
        const leadStatus = getHubspotLeadStatus(
            email.status,
            (email.sentiments ?? []) as EmailSentiment[],
        );

        await queueLimiter.hubspot.removeTokens(1, hubspotAuthId);
        await hubspotClient.crm.contacts.basicApi.update(
            hubspotContact.contact_id,
            {
                properties: {
                    [leadStatusField ?? "hs_lead_status"]: leadStatus,
                },
            },
        );
    } catch (error) {
        logger.error("Error updating contact in hubspot", {
            error,
        });

        throw error;
    }

    return true;
}

export async function processSalesforceEmail(
    email: EmailRow,
    salesforceClient: Connection<StandardSchema>,
    salesforceAuthId: string,
    leadStatusField: string | null,
    log = logger,
) {
    const salesforceCampaignMember = await getSalesforceCampaignMemberFromEmail(
        email,
        log,
    );

    if (!salesforceCampaignMember) {
        log.warn("Salesforce campaign member not found", {
            email,
        });

        return false;
    }

    await queueLimiter.salesforce.removeTokens(1, salesforceAuthId);
    const campaignMember = await salesforceClient
        .sobject("CampaignMember")
        .retrieve(salesforceCampaignMember.campaign_member_id);
    if (!campaignMember.LeadOrContactId) {
        log.warn("Campaign member has no LeadOrContactId", {
            campaignMember,
        });

        return false;
    }

    log.debug("Found campaign member in Salesforce", {
        campaignMember,
    });

    let documentId: string | null = null;
    // TODO: Read properly from attachments field
    const hasFile = email.references !== null;
    if (hasFile) {
        try {
            const parsed = JSON.parse(email.references!);
            if ("path" in parsed && "filename" in parsed) {
                const encodedFile = await convertImageToBase64(parsed.path);

                const documentVersionPayload: Partial<
                    StandardSchema["SObjects"]["ContentVersion"]["Fields"]
                > = {
                    ContentLocation: "S",
                    VersionData: encodedFile as BlobString,
                    PathOnClient: parsed.path,
                    Title: parsed.filename,
                };

                await queueLimiter.salesforce.removeTokens(1, salesforceAuthId);
                const document = await salesforceClient
                    .sobject("ContentVersion")
                    .insert(documentVersionPayload);

                await queueLimiter.salesforce.removeTokens(1, salesforceAuthId);
                const contentDocument = await salesforceClient
                    .sobject("ContentVersion")
                    .retrieve(document.id!);

                documentId = contentDocument.ContentDocumentId;
            }
        } catch (error) {
            log.warn("Error parsing references field", {
                error,
            });
        }
    }

    const isIncoming = email.status === emailStatus.Values.Received;
    const payload: Partial<
        StandardSchema["SObjects"]["EmailMessage"]["Fields"]
    > = {
        FromAddress: email.from_email,
        ToAddress: isIncoming ? email.to_email![0] : undefined,
        ToIds: isIncoming
            ? undefined
            : ([campaignMember.LeadOrContactId] as unknown as string),
        Subject: email.subject,
        HtmlBody: email.body_html
            ? await convertImagesInEmailToBase64(email.body_html)
            : undefined,
        TextBody: email.body_text,
        Incoming: isIncoming,
        MessageDate: new Date(getEmailDate(email)).toISOString() as DateString,
        MessageIdentifier: email.message_id,
        IsClientManaged: true,
        [leadStatusField ?? "Status"]: isIncoming ? "2" : "3",
        ContentDocumentIds: (documentId
            ? [documentId]
            : undefined) as unknown as string,
    };

    await queueLimiter.salesforce.removeTokens(1, salesforceAuthId);
    const emailMessage = await salesforceClient
        .sobject("EmailMessage")
        .insert(payload);

    // Manually add the relation between the email and the campaign member
    if (isIncoming) {
        await queueLimiter.salesforce.removeTokens(1, salesforceAuthId);
        await salesforceClient.sobject("EmailMessageRelation").insert({
            EmailMessageId: emailMessage.id!,
            RelationId: campaignMember.LeadOrContactId!,
            RelationType: "FromAddress",
        });
    }

    log.debug("Created email in Salesforce", {
        emailMessage,
    });
}
