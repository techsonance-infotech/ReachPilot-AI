import {
    getCampaignEmailsForContact,
    updateEmail,
    createEmail,
    createScheduledEmailEvent,
    cancelFutureEmails,
    createUnsubscribeEvent,
    getWorkspaceById,
    getEmailById,
    getContactById,
    cancelAllEmailsForContact,
    insertBounceEmailActivityEvent,
    updateContact,
    getSellerPersona,
    getMailbox,
} from "@/components/follower/database";
import {
    getCampaignById,
    updateAllContactsInCampaignContacts,
    updateCampaignContact,
    updateEmailSentiment,
} from "@/components/launcher/database";
import config from "@/config";
import { SQSMessage } from "@/models/common";
import { EmailBounceResult } from "@/models/email";
import { EmailSentimentFromLLM } from "@/models/llm";
import { followMessageMessage } from "@/models/queue/follower";
import {
    generateOOOFollowUpEmail,
    getEmailSentiment,
    selectBestFAQForQuestion,
    generateFAQBasedResponse,
} from "@/services/llm";
import perplexityPrompt from "@/services/llm/perplexity";
import { sqs } from "@/services/sqs";
import {
    getActiveCustomDomain,
    getCompanyDetail,
} from "@/tasks/generateEmails/database";
import dayjs from "@/utils/dayjs";
import { extractDomainFromEmail } from "@/utils/email";
import log from "@/utils/log";
import { toName } from "@/utils/text/convert";
import {
    EmailRow,
    emailRow,
    emailStatus,
    ContactRow,
    emailSentiment,
    contactDoNotSendReason,
    contactNextAction,
    CampaignRow,
    responseType,
    responseMode,
} from "@reachpilot-ai/db";
import { AIResponseService, CompanyContext } from "@reachpilot-ai/prompts";
import { createReplySubject } from "@/utils/email";
import { supabase } from "@/services/supabase";
import { getCampaignCompany } from "@/components/subscriptions/database";

function isValidEmail(email: EmailRow): boolean {
    return (
        email.to_email !== null &&
        email.to_email.length > 0 &&
        typeof email.contact_id === "string" &&
        typeof email.campaign_id === "string" &&
        typeof email.subject === "string" &&
        typeof email.body_text === "string" &&
        typeof email.body_html === "string"
    );
}

async function getCampaignEmailSequence(email: EmailRow) {
    const campaignEmails = await getCampaignEmailsForContact(
        {
            campaign_id: email.campaign_id as string,
            contact_id: email.contact_id as string,
        },
        {
            email_id: email.id,
            campaign_id: email.campaign_id,
            contact_id: email.contact_id,
        },
    );

    let lastSentEmailInSequence: (typeof campaignEmails)[number] | null = null;

    for (let i = 0; i < campaignEmails.length; ++i) {
        const e = campaignEmails[i];

        if (typeof e.sequence_number !== "number") {
            continue;
        } else if (e.status !== emailStatus.Values.Sent) {
            continue;
        }

        if (!lastSentEmailInSequence) {
            lastSentEmailInSequence = e;
        } else if (dayjs(lastSentEmailInSequence.sent_at).isBefore(e.sent_at)) {
            lastSentEmailInSequence = e;
        }
    }

    if (!lastSentEmailInSequence) {
        log.error(
            `Couldn't find last sent email in sequence before ${email.id}`,
            {
                email_id: email.id,
                service,
            },
        );

        return {
            campaignEmails,
            lastSentEmailInSequence: null,
        };
    }

    return {
        campaignEmails,
        lastSentEmailInSequence,
    };
}

async function handleOutOfOffice(
    email: EmailRow,
    contact: ContactRow,
    sentiment: EmailSentimentFromLLM,
    campaign: CampaignRow,
) {
    log.info("Handling OOO email", {
        email,
        sentiment,
        service,
    });

    // Check if there's a response handling rule for out_of_office with dont_respond mode
    const responseHandlingRules =
        campaign.metadata?.wizard?.steps?.responseHandling?.rules?.filter(
            (rule) => rule.is_enabled,
        );

    const oooRule = responseHandlingRules?.find(
        (rule) => rule.response_type === "out_of_office",
    );

    const shouldCreateFollowUp =
        oooRule?.response_mode !== responseMode.Values.dont_respond;

    if (!shouldCreateFollowUp) {
        log.info(
            "OOO rule specifies dont_respond, will skip creating follow-up email",
            {
                emailId: email.id,
                ruleId: oooRule?.id,
                responseMode: oooRule?.response_mode,
            },
        );
    }
    const { campaignEmails, lastSentEmailInSequence } =
        await getCampaignEmailSequence(email);

    // Variables to hold follow-up email data (only generated if needed)
    let followUpEmail = null;
    let lastSentEmailInSequenceForFollowUp = null;

    if (shouldCreateFollowUp) {
        if (!lastSentEmailInSequence) {
            log.warn("Couldn't find last sent email in sequence", {
                emailId: email.id,
            });

            return;
        }

        const companyDetails = await getCompanyDetail(email.workspace_id);

        if (!companyDetails) {
            log.warn("Company details not found", {
                workspaceId: email.workspace_id,
                emailId: email.id,
            });

            return;
        }

        if (!lastSentEmailInSequence.seller_persona_id) {
            log.warn("Email has no seller persona id", {
                emailId: email.id,
            });

            return;
        }

        const sellerPersona = await getSellerPersona(
            lastSentEmailInSequence.seller_persona_id,
        );

        if (!sellerPersona) {
            log.warn("Seller persona not found", {
                workspaceId: email.workspace_id,
                emailId: email.id,
            });

            return;
        }

        const customDomain = await getActiveCustomDomain(
            email.workspace_id,
            extractDomainFromEmail(email.to_email![0]),
        );

        followUpEmail = await generateOOOFollowUpEmail({
            reply: {
                id: email.id as string,
                subject: email.subject as string,
                body_text: email.body_text as string,
                body_html: email.body_html as string,
            },
            original: {
                id: lastSentEmailInSequence.id,
                subject: lastSentEmailInSequence.subject as string,
                body_text: lastSentEmailInSequence.body_text as string,
                body_html: lastSentEmailInSequence.body_html as string,
            },
            companyDetail: {
                companyAddress: companyDetails.company_address,
            },
            sellerPersona: {
                signatureHtml: campaign.type.toLowerCase().includes("linkedin")
                    ? ""
                    : sellerPersona.signature_html,
                signatureText: campaign.type.toLowerCase().includes("linkedin")
                    ? ""
                    : sellerPersona.signature_text,
            },
            customDomain,
            recipientEmail: email.to_email![0],
            campaign,
        });

        lastSentEmailInSequenceForFollowUp = lastSentEmailInSequence;
    }

    let time = dayjs()
        .tz(contact.timezone ?? config.campaigns.timezone)
        .add(3, "weeks")
        .startOf("day")
        .add(9, "hours");

    if (dayjs(sentiment.out_of_office_until).isValid()) {
        time = dayjs(sentiment.out_of_office_until)
            .add(1, "day")
            .tz(contact.timezone ?? config.campaigns.timezone)
            .startOf("day")
            .add(9, "hours");
    }

    if (time.isBefore(dayjs())) {
        time.add(1, "day");
    }

    const sequenceEmails = campaignEmails.filter((email) => {
        return (
            typeof email.sequence_number === "number" &&
            email.status === emailStatus.Values.Scheduled
        );
    });

    let restTime = time.clone();

    await Promise.all(
        sequenceEmails
            .sort((a, b) => {
                return Number(a.sequence_number) - Number(b.sequence_number);
            })
            .map((email) => {
                restTime = restTime.add(2, "days");

                return updateEmail({
                    id: email.id,
                    send_at: restTime.toISOString(),
                    updated_at: dayjs().toISOString(),
                });
            }),
    );

    await updateCampaignContact({
        contact_id: contact.id,
        campaign_id: email.campaign_id!,
        next_action_at: time.toISOString(),
    });

    await updateEmailSentiment(email.id, [
        emailSentiment.Values.Replied,
        emailSentiment.Values["Out of office"],
    ]);

    // Only create follow-up email if response mode is not dont_respond
    if (
        shouldCreateFollowUp &&
        followUpEmail &&
        lastSentEmailInSequenceForFollowUp
    ) {
        const createdEmail = await createEmail({
            workspace_id: lastSentEmailInSequenceForFollowUp.workspace_id,
            contact_id: contact.id as string,
            campaign_id: lastSentEmailInSequenceForFollowUp.campaign_id!,
            mailbox_id: lastSentEmailInSequenceForFollowUp.mailbox_id,
            seller_persona_id:
                lastSentEmailInSequenceForFollowUp.seller_persona_id,
            from_email: lastSentEmailInSequenceForFollowUp.from_email,
            to_email: lastSentEmailInSequenceForFollowUp.to_email,
            subject: followUpEmail.subject,
            body_text: followUpEmail.body_text,
            body_html: followUpEmail.body_html,
            sequence_number:
                (lastSentEmailInSequenceForFollowUp.sequence_number as number) +
                1,
            send_at: time.toISOString(),
            subject_psychology:
                lastSentEmailInSequenceForFollowUp.subject_psychology,
            body_psychology: lastSentEmailInSequenceForFollowUp.body_psychology,
            subject_length: followUpEmail.subject_length,
            word_count: followUpEmail.word_count,
            question_count: followUpEmail.question_count,
            reading_level: followUpEmail.reading_level,
            positivity: followUpEmail.positivity,
            spam_word_count: followUpEmail.spam_word_count,
            has_attachments: false,
            status: emailStatus.Values.Scheduled,
            sentiments: [emailSentiment.Values.Scheduled],
        });

        await createScheduledEmailEvent({
            id: createdEmail.id,
            send_at: time.toISOString(),
        });
    }

    sqs.sendMessage(config.syncer.AWS_SQS_URL, {
        MessageBody: {
            emailId: email.id,
        },
    }).catch((error) => {
        log.error("Error sending message to integration-syncer queue", {
            error,
        });
    });
}

export async function handleBouncedEmail(
    email: EmailRow,
    bounceError: EmailBounceResult | string,
) {
    log.info("Handling bounced email", {
        email,
        service,
    });
    if (!email.campaign_id || !email.contact_id) {
        return;
    }

    if (!email.parent_email_id) {
        log.warn("Email has no parent email id, skipping", {});
        return;
    }

    const parentEmail = await getEmailById(email.parent_email_id);
    if (!parentEmail) {
        log.warn("Parent email not found for bounced email", {
            emailId: email.id,
        });
        return;
    }

    await updateEmail({
        id: parentEmail.id,
        status: emailStatus.Values.Bounced,
        error:
            typeof bounceError === "string"
                ? bounceError
                : JSON.stringify(bounceError),
    });
    await updateEmailSentiment(parentEmail.id, emailSentiment.Values.Bounced);
    await updateEmailSentiment(email.id, emailSentiment.Values.Bounced);
    await insertBounceEmailActivityEvent(
        {
            date: email.date,
            received_at: email.received_at,
            id: parentEmail.id,
        },
        bounceError,
    );
    await updateContact({
        id: parentEmail.contact_id!,
        do_not_send_reason: contactDoNotSendReason.Values.Bounce,
    });
    await updateAllContactsInCampaignContacts({
        contact_id: parentEmail.contact_id!,
        next_action_status: contactNextAction.Values.completed,
        error: "Bounce",
    });
    await cancelAllEmailsForContact(parentEmail.contact_id!);
    sqs.sendMessage(config.syncer.AWS_SQS_URL, {
        MessageBody: {
            emailId: email.id,
        },
    }).catch((error) => {
        log.warn("Error sending message to integration-syncer queue", {
            error,
        });
    });
}

async function createNotifyEmailForWorkspaceOwner(
    email: EmailRow,
    contact: ContactRow,
    subject: string,
    bodyText: string,
    bodyHtml: string,
) {
    log.debug("Creating notify email for workspace owner", {
        emailId: email.id,
        contactId: contact.id,
    });
    const { lastSentEmailInSequence } = await getCampaignEmailSequence(email);

    if (!lastSentEmailInSequence) {
        log.warn("Couldn't find last sent email in sequence", {
            emailId: email.id,
        });

        return;
    }

    const workspace = await getWorkspaceById(email.workspace_id);

    if (!workspace) {
        log.error("Workspace not found", {
            emailId: email.id,
            contactId: contact.id,
            campaignId: email.campaign_id,
            workspaceId: email.workspace_id,
            service,
        });

        return;
    }

    const campaign = await getCampaignById(email.campaign_id!);
    if (!campaign) {
        log.error(`Campaign not found for email ${email.id}`, {
            emailId: email.id,
            contactId: contact.id,
            campaignId: email.campaign_id,
            workspaceId: email.workspace_id,
            service,
        });

        return;
    }
    log.info(
        `Found ${campaign.campaign_owners?.length ?? 0} campaign owners for campaign ${email.campaign_id}`,
        {
            emailId: email.id,
            contactId: contact.id,
            campaignId: email.campaign_id,
            workspaceId: email.workspace_id,
            campaignOwners: campaign.campaign_owners,
            service,
        },
    );

    if (!campaign.campaign_owners || campaign.campaign_owners.length === 0) {
        return;
    }

    await Promise.all(
        campaign.campaign_owners.map((campaignOwnerEmail) => {
            return createEmail({
                workspace_id: lastSentEmailInSequence.workspace_id,
                mailbox_id: lastSentEmailInSequence.mailbox_id,
                contact_id: contact.id,
                campaign_id: email.campaign_id,
                from_email: config.common.REACHPILOT_CONTACT_EMAIL,
                to_email: [campaignOwnerEmail],
                subject,
                body_text: bodyText,
                body_html: bodyHtml,
                send_at: dayjs().toISOString(),
                has_attachments: false,
                status: emailStatus.Values.Scheduled,
            });
        }),
    );
}

const service = "FOLLOWER";

export async function followMessage(message: SQSMessage): Promise<boolean> {
    const { body, id: messageId } = message;

    const { data, error } = followMessageMessage.safeParse(JSON.parse(body));
    if (error) {
        log.error("Zod error parsing message", {
            error,
            body,
            messageId,
            service,
        });

        return false;
    }
    const { email_id: emailId } = data;

    const email = await getEmailById(emailId, {
        emailId,
        messageId,
    });

    if (!email) {
        log.error("Email not found", {
            emailId,
            messageId,
            service,
        });

        return true;
    }
    if (!isValidEmail(email)) {
        log.error("Email content invalid and/or missing", {
            emailId,
            messageId,
            service,
        });

        return true;
    }

    const campaign = await getCampaignById(email.campaign_id!);
    if (!campaign) {
        log.error("Campaign not found", {
            emailId,
            messageId,
            service,
        });

        return true;
    }

    const contact = await getContactById(email.contact_id as string, {
        emailId,
        campaignId: email.campaign_id,
        contactId: email.contact_id,
        messageId,
    });
    const mailbox = await getMailbox(email.mailbox_id as string);
    if (!mailbox) {
        log.error("Mailbox not found", {
            emailId,
            messageId,
            service,
        });

        throw new Error("Mailbox not found");
    }
    const responseHandlingRules =
        campaign.metadata?.wizard?.steps?.responseHandling?.rules?.filter(
            (rule) => rule.is_enabled,
        );
    const isAiResearchAndResponseEnabled = responseHandlingRules?.some(
        (rule) => rule.response_mode === responseMode.Values.ai_research,
    );

    // 🎯 ENHANCED: Fetch thread context BEFORE sentiment analysis for better accuracy
    let threadEmails: EmailRow[] = [];
    let threadContext: Array<{
        role: "initial_message" | "follow_up";
        sender: "company" | "prospect";
        content: string;
        timestamp: Date;
        is_current_email: boolean;
    }> = [];

    try {
        // Fetch all related emails in this thread
        const { data: threadData, error: threadError } = await supabase
            .from("emails")
            .select("*")
            .or(`id.eq.${email.id},parent_email_id.eq.${email.id}`)
            .not("status", "eq", "Cancelled")
            .not("status", "eq", "Preview")
            .order("created_at", { ascending: true });

        if (threadError) {
            throw threadError;
        }

        if (threadData) {
            // Parse and validate thread emails
            threadEmails = threadData
                .map((emailData) => {
                    const parsed = emailRow.safeParse(emailData);
                    return parsed.success ? parsed.data : null;
                })
                .filter((email): email is EmailRow => email !== null);

            // Sort chronologically and structure for LLM clarity
            const sortedEmails = threadEmails.sort((a, b) => {
                const timeA = new Date(
                    a.created_at || a.sent_at || a.date || 0,
                ).getTime();
                const timeB = new Date(
                    b.created_at || b.sent_at || b.date || 0,
                ).getTime();
                return timeA - timeB;
            });

            // Structure thread context with clear roles
            threadContext = sortedEmails.map((threadEmail, index) => ({
                role:
                    index === 0
                        ? ("initial_message" as const)
                        : ("follow_up" as const),
                sender: threadEmail.from_email.includes("@reachpilot.ai")
                    ? ("company" as const)
                    : ("prospect" as const),
                content: threadEmail.body_text || threadEmail.body_html || "",
                timestamp: new Date(threadEmail.created_at),
                is_current_email: threadEmail.id === email.id,
            }));
        }

        log.debug("Retrieved thread context for sentiment analysis", {
            emailId: email.id,
            threadLength: threadEmails.length,
            threadContextCount: threadContext.length,
        });
    } catch (error) {
        log.warn(
            "Failed to fetch thread context for sentiment analysis, proceeding without",
            {
                emailId: email.id,
                error: error instanceof Error ? error.message : String(error),
            },
        );
    }

    const sentiment = await getEmailSentiment({
        email: {
            body_text: email.body_text as string,
        },
        patterns_to_match:
            campaign.metadata.wizard.steps.responseHandling?.rules
                ?.map((rule) => rule.question_pattern)
                .filter((pattern) => pattern !== undefined),
        thread_context: threadContext.length > 1 ? threadContext : undefined, // Only send if there's actual thread history
        workspaceId: email.workspace_id,
        campaignId: email.campaign_id ?? undefined,
    });

    // 🛡️ REPETITION CHECK: Stop processing if email is repetitive
    if (sentiment.is_repetitive) {
        log.warn("Detected repetitive response, skipping response generation", {
            emailId: email.id,
            emailSentiment: sentiment.email_sentiment,
            reason: "Email flagged as repetitive by LLM analysis",
        });

        return true; // Exit early to prevent infinite loop
    }

    const rule = responseHandlingRules
        ?.sort((a, b) => a.priority - b.priority)
        .find(
            (rule) =>
                rule.question_pattern === sentiment.matched_pattern ||
                rule.response_type === sentiment.email_sentiment,
        );
    log.debug("Using response handling rule", {
        emailId,
        campaignId: email.campaign_id,
        contactId: email.contact_id,
        rule,
        sentiment,
    });

    if (rule) {
        log.info("Response rule matched", {
            emailId: email.id,
            matchedRule: {
                id: rule.id,
                response_type: rule.response_type,
                response_mode: rule.response_mode,
                priority: rule.priority,
                is_enabled: rule.is_enabled,
                question_pattern: rule.question_pattern,
            },
            matchingCriteria: {
                sentiment_email_sentiment: sentiment.email_sentiment,
                sentiment_matched_pattern: sentiment.matched_pattern,
                matched_by_pattern:
                    rule.question_pattern === sentiment.matched_pattern,
                matched_by_type:
                    rule.response_type === sentiment.email_sentiment,
            },
        });
    } else {
        log.info("No response rule matched", {
            emailId: email.id,
            availableRules: responseHandlingRules?.map((rule) => ({
                id: rule.id,
                response_type: rule.response_type,
                response_mode: rule.response_mode,
                priority: rule.priority,
                is_enabled: rule.is_enabled,
                question_pattern: rule.question_pattern,
            })),
            sentiment: {
                email_sentiment: sentiment.email_sentiment,
                matched_pattern: sentiment.matched_pattern,
            },
        });
    }

    if (!email.campaign_id || !email.contact_id) {
        log.error("Email is missing campaign or contact id", {
            emailId,
            messageId,
            service,
        });

        return true;
    }

    const isPositiveResponse =
        sentiment.email_sentiment === responseType.Values.positive_interested ||
        sentiment.email_sentiment === responseType.Values.positive_wants_cta;

    if (rule) {
        const hasNoRuleActions = Object.values(rule.actions).every(
            (action) => action === false,
        );

        if (hasNoRuleActions && sentiment.email_sentiment === "out_of_office") {
            await handleOutOfOffice(email, contact, sentiment, campaign);
            return true;
        }

        if (rule.actions.unsubscribe || rule.actions.stop_campaign) {
            await cancelFutureEmails({
                campaign_id: email.campaign_id,
                contact_id: email.contact_id,
            });

            await updateCampaignContact({
                contact_id: email.contact_id,
                campaign_id: email.campaign_id,
                next_action_status: contactNextAction.Values.completed,
                error: rule.actions.unsubscribe
                    ? "Contact unsubscribed via rule"
                    : "Campaign stopped via rule",
                unsubscribed_at: rule.actions.unsubscribe
                    ? dayjs().toISOString()
                    : undefined,
            });

            // If rule specifies unsubscribe, create unsubscribe event and update sentiment
            if (rule.actions.unsubscribe) {
                await createUnsubscribeEvent({
                    id: email.id,
                });

                await updateEmailSentiment(email.id, [
                    emailSentiment.Values.Unsubscribed,
                    emailSentiment.Values.Replied,
                ]);
            }
        }
        if (rule.actions.update_crm) {
            await sqs.sendMessage(config.syncer.AWS_SQS_URL, {
                MessageBody: {
                    emailId: email.id,
                },
            });
        }
        if (rule.actions.cc_owner) {
            // Skip sending notification here as it's handled later
            if (!isPositiveResponse) {
                const { subject, bodyText, bodyHtml } = getEmailDetails(
                    sentiment,
                    contact,
                    email,
                );

                await createNotifyEmailForWorkspaceOwner(
                    email,
                    contact,
                    subject,
                    bodyText,
                    bodyHtml,
                );
            }
        }
    }

    if (
        sentiment.email_sentiment === responseType.Values.unsubscribe ||
        sentiment.email_sentiment ===
            responseType.Values.negative_nasty_unsubscribe
    ) {
        await createUnsubscribeEvent({
            id: email.id,
        });

        await updateEmailSentiment(email.id, [
            emailSentiment.Values.Unsubscribed,
            emailSentiment.Values.Replied,
        ]);

        await cancelFutureEmails({
            campaign_id: email.campaign_id,
            contact_id: email.contact_id,
        });

        await updateCampaignContact({
            contact_id: email.contact_id,
            campaign_id: email.campaign_id,
            next_action_status: contactNextAction.Values.completed,
            error: "Contact unsubscribed",
            unsubscribed_at: dayjs().toISOString(),
        });

        log.info("Stopped campaign for unsubscribe", {
            emailId: email.id,
            contactId: email.contact_id,
            campaignId: email.campaign_id,
            responseType: sentiment.email_sentiment,
        });
    }

    if (sentiment.email_sentiment === responseType.Values.bounce) {
        await handleBouncedEmail(email, "Determined by LLM");
    } else if (
        isPositiveResponse ||
        sentiment.email_sentiment ===
            responseType.Values.neutral_come_back_later
    ) {
        await updateEmailSentiment(email.id, [
            emailSentiment.Values.Replied,
            emailSentiment.Values.Positive,
        ]);

        await cancelFutureEmails({
            campaign_id: email.campaign_id,
            contact_id: email.contact_id,
        });
        await updateCampaignContact({
            contact_id: email.contact_id,
            campaign_id: email.campaign_id,
            next_action_status: contactNextAction.Values.completed,
        });

        try {
            const { subject, bodyText, bodyHtml } = getEmailDetails(
                sentiment,
                contact,
                email,
            );

            await createNotifyEmailForWorkspaceOwner(
                email,
                contact,
                subject,
                bodyText,
                bodyHtml,
            );

            // Send the reply-ready email (appears to come from the lead)
            await createReplyReadyEmailForWorkspaceOwner(email, contact);

            log.info(
                "Sent positive response notification and reply-ready email to workspace owner",
                {
                    emailId: email.id,
                    contactId: contact.id,
                    campaignId: email.campaign_id,
                    workspaceId: email.workspace_id,
                    responseType: sentiment.email_sentiment,
                },
            );
        } catch (error) {
            log.warn("Failed to send positive response notification", {
                error,
                emailId: email.id,
                contactId: contact.id,
                campaignId: email.campaign_id,
                workspaceId: email.workspace_id,
                responseType: sentiment.email_sentiment,
            });
        }
    } else if (
        sentiment.email_sentiment ===
        responseType.Values.negative_not_interested
    ) {
        await updateEmailSentiment(email.id, [
            emailSentiment.Values.Replied,
            emailSentiment.Values.Negative,
        ]);

        await cancelFutureEmails({
            campaign_id: email.campaign_id,
            contact_id: email.contact_id,
        });

        await updateCampaignContact({
            contact_id: email.contact_id,
            campaign_id: email.campaign_id,
            next_action_status: contactNextAction.Values.completed,
        });

        log.info("Stopped campaign for negative response", {
            emailId: email.id,
            contactId: email.contact_id,
            campaignId: email.campaign_id,
            responseType: sentiment.email_sentiment,
        });
    } else if (
        sentiment.email_sentiment === responseType.Values.out_of_office
    ) {
        await updateEmailSentiment(email.id, [emailSentiment.Values.Replied]);
        await handleOutOfOffice(email, contact, sentiment, campaign);
        return true;
    } else if (
        sentiment.email_sentiment === responseType.Values.neutral_wrong_person
    ) {
        await updateEmailSentiment(email.id, [
            emailSentiment.Values.Replied,
            emailSentiment.Values.Negative,
        ]);

        await cancelFutureEmails({
            campaign_id: email.campaign_id,
            contact_id: email.contact_id,
        });

        await updateCampaignContact({
            contact_id: email.contact_id,
            campaign_id: email.campaign_id,
            next_action_status: contactNextAction.Values.completed,
        });

        log.info("Stopped campaign - wrong person", {
            emailId: email.id,
            contactId: email.contact_id,
            campaignId: email.campaign_id,
            responseType: sentiment.email_sentiment,
        });
    } else if (
        sentiment.email_sentiment ===
            responseType.Values.neutral_with_question ||
        sentiment.email_sentiment ===
            responseType.Values.positive_with_question ||
        sentiment.email_sentiment === responseType.Values.question_not_matched
    ) {
        await updateEmailSentiment(email.id, [
            emailSentiment.Values.Replied,
            emailSentiment.Values.Question,
        ]);
        await cancelFutureEmails({
            campaign_id: email.campaign_id,
            contact_id: email.contact_id,
        });
        await updateCampaignContact({
            contact_id: email.contact_id,
            campaign_id: email.campaign_id,
            next_action_status: contactNextAction.Values.completed,
        });

        try {
            const { subject, bodyText, bodyHtml } = getEmailDetails(
                sentiment,
                contact,
                email,
            );

            await createNotifyEmailForWorkspaceOwner(
                email,
                contact,
                subject,
                bodyText,
                bodyHtml,
            );
        } catch {
            log.warn("Failed to send question response notification", {
                emailId: email.id,
                contactId: contact.id,
                campaignId: email.campaign_id,
                workspaceId: email.workspace_id,
            });
        }
    } else {
        await updateEmailSentiment(email.id, [emailSentiment.Values.Replied]);
    }

    if (rule && rule.response_mode === responseMode.Values.dont_respond) {
        log.info(
            "Matched rule specifies dont_respond, skipping response generation",
            {
                emailId: email.id,
                ruleId: rule.id,
                ruleResponseType: rule.response_type,
                ruleResponseMode: rule.response_mode,
                rulePriority: rule.priority,
            },
        );
        return true;
    }

    if (
        isAiResearchAndResponseEnabled ||
        responseHandlingRules?.some(
            (rule) =>
                rule.response_mode === responseMode.Values.pattern_match &&
                rule.custom_message,
        )
    ) {
        log.info("Evaluating response generation options", {
            emailId: email.id,
            responseGenerationSettings: {
                isAiResearchAndResponseEnabled,
                hasPatternMatchRulesWithCustomMessage:
                    responseHandlingRules?.some(
                        (rule) =>
                            rule.response_mode ===
                                responseMode.Values.pattern_match &&
                            rule.custom_message,
                    ),
                matchedRuleResponseMode: rule?.response_mode,
                totalEnabledRules: responseHandlingRules?.length || 0,
            },
        });

        const campaignCompany = await getCampaignCompany(email.campaign_id);

        const { lastSentEmailInSequence } =
            await getCampaignEmailSequence(email);

        // Get seller persona from the parent email (the original email we sent)
        let sellerPersona = null;
        if (lastSentEmailInSequence?.seller_persona_id) {
            sellerPersona = await getSellerPersona(
                lastSentEmailInSequence.seller_persona_id,
            );
        }

        // If no seller persona found from parent email, log a warning
        if (!sellerPersona) {
            log.warn("No seller persona found for response email", {
                emailId: email.id,
                parentEmailId: email.parent_email_id,
                campaignId: email.campaign_id,
            });
        }

        // 🎯 REUSE: Use thread context already fetched for sentiment analysis
        const previousMessages = threadContext
            .filter((e) => !e.is_current_email) // Exclude current message
            .map((threadEmail) => ({
                sender: threadEmail.sender,
                content: threadEmail.content,
                timestamp: threadEmail.timestamp,
                sentiment: "neutral" as const, // We don't have sentiment for historical emails in this context
                channel: "email" as const,
            }));

        // Build CTA URL with fallback logic (shared by both FAQ and AI responses)
        const getCtaUrl = (): string => {
            // Find AI research rule to get research website and Calendly URL
            const aiResearchRule = responseHandlingRules?.find(
                (rule) =>
                    rule.response_mode === responseMode.Values.ai_research,
            );

            // 1. First try aiResearchRule CTA URL
            if (aiResearchRule?.cta_url) {
                return aiResearchRule.cta_url;
            }

            // 2. Then try campaign offer CTA URLs
            if (campaign.offer && campaign.offer.length > 0) {
                for (const offer of campaign.offer) {
                    if (offer.cta_url) {
                        return offer.cta_url;
                    }
                }
            }

            // 3. Finally try seller persona meeting URL
            if (sellerPersona?.meeting_url) {
                return sellerPersona.meeting_url;
            }

            // 4. Default fallback
            return "https://reachpilot.ai/book-demo";
        };

        const ctaUrl = getCtaUrl();

        // Get company context for AI response
        const companyDetail = await getCompanyDetail(email.workspace_id, log);

        const companyContext: CompanyContext = {
            name:
                campaignCompany?.company_name ||
                companyDetail?.company_name ||
                "",
            website:
                campaignCompany?.company_url ||
                companyDetail?.company_website ||
                "",
            industry: campaignCompany?.industries?.[0] || "",
            valueProps:
                campaignCompany?.products
                    ?.map((p) => p.description)
                    .filter(Boolean) || [],
            tone: "professional",
            campaign_offer: campaign.offer || [],
            seller_persona: sellerPersona,
            campaign_type: campaign.type,
        };

        // Enhanced senderInfo with seller persona details
        const senderInfo = {
            name: sellerPersona?.name || "",
            title: sellerPersona?.title || "",
            signature: sellerPersona?.signature_text || "",
        };

        let finalResponse: {
            subject: string;
            body_text: string;
            body_html: string;
        } | null = null;

        // Step 1: Try FAQ-based response first
        let faqBasedResponse = false;
        if (
            responseHandlingRules?.some(
                (rule) =>
                    rule.response_mode === responseMode.Values.pattern_match &&
                    rule.custom_message,
            )
        ) {
            const faqRules = responseHandlingRules.filter(
                (rule) =>
                    rule.response_mode === responseMode.Values.pattern_match &&
                    rule.custom_message,
            );

            if (faqRules.length > 0) {
                const selectedFAQ = await selectBestFAQForQuestion({
                    prospectQuestion: email.body_text || email.body_html || "",
                    availableFAQs: faqRules.map((rule) => ({
                        id: rule.id || "default",
                        name: rule.question_pattern || "",
                        priority: rule.priority || 1,
                        patterns: [rule.question_pattern || ""],
                        auto_response_text: rule.custom_message || null,
                        enabled: rule.is_enabled,
                    })),
                });

                if (selectedFAQ.selected_faq_id) {
                    const matchingRule = faqRules.find(
                        (rule) => rule.id === selectedFAQ.selected_faq_id,
                    );

                    if (matchingRule && matchingRule.custom_message) {
                        const faqResponse = await generateFAQBasedResponse({
                            prospectName: contact.first_name || "there",
                            prospectCompany: contact.company_name || "",
                            prospectQuestion:
                                email.body_text || email.body_html || "",
                            selectedFAQContent: matchingRule.custom_message,
                            sellerName: senderInfo.name,
                            sellerTitle: senderInfo.title,
                            companyContext: companyContext.name,
                            ctaUrl: ctaUrl,
                        });

                        finalResponse = {
                            subject: createReplySubject(email.subject || ""),
                            body_text: faqResponse.body_text,
                            body_html: faqResponse.body_html,
                        };

                        faqBasedResponse = true;

                        log.debug("Generated FAQ-based response", {
                            emailId: email.id,
                            faqId: selectedFAQ.selected_faq_id,
                            responseLength: finalResponse.body_text.length,
                        });
                    }
                }
            }
        }

        // Step 2: If no FAQ match, try AI research response
        if (!finalResponse && isAiResearchAndResponseEnabled) {
            const aiResearchRule = responseHandlingRules?.find(
                (rule) =>
                    rule.response_mode === responseMode.Values.ai_research,
            );

            const aiService = new AIResponseService(
                companyContext,
                "email",
                senderInfo,
                perplexityPrompt,
            );

            // Use the shared CTA URL that was already calculated
            const calendlyUrl = ctaUrl;

            // Generate response using Perplexity with enhanced context including research website and Calendly
            const messageResponse = await aiService.generateResponse(
                (email.body_text ?? email.body_html)!,
                {
                    channel: "email",
                    lead: contact,
                    previousMessages: previousMessages, // ✅ Now includes full thread context
                    customData: {
                        campaignName: campaign.name,
                        campaignType: campaign.type,
                        sellerPersonaId: sellerPersona?.id,
                    },
                },
                {
                    aiConfig: {
                        usePerplexity: true,
                        perplexityContext: {
                            companyFeatures: companyContext.valueProps,
                        },
                    },
                    researchWebsite:
                        aiResearchRule?.research_website ||
                        companyContext.website,
                    calendlyUrl,
                },
            );

            finalResponse = {
                subject: createReplySubject(email.subject || ""),
                body_text: messageResponse.message.text,
                body_html: messageResponse.message.html,
            };

            log.debug("Generated AI research response", {
                emailId: email.id,
                responseLength: finalResponse.body_text.length,
                threadContextUsed: previousMessages.length > 0,
            });
        }

        // Step 3: Send the response if we have one
        if (finalResponse) {
            const createdEmail = await createEmail({
                workspace_id: email.workspace_id,
                contact_id: contact.id,
                campaign_id: email.campaign_id,
                mailbox_id: email.mailbox_id,
                seller_persona_id: sellerPersona?.id || null,
                from_email: mailbox.email,
                to_email: [email.from_email],
                subject: finalResponse.subject,
                body_text: finalResponse.body_text,
                body_html: finalResponse.body_html,
                send_at: dayjs().toISOString(),
                has_attachments: false,
                status: emailStatus.Values.Scheduled,
                sentiments: [emailSentiment.Values.Scheduled],
                parent_email_id: email.id,
            });

            await createScheduledEmailEvent({
                id: createdEmail.id,
                send_at: dayjs().toISOString(),
            });

            log.info("Successfully created response email", {
                emailId: email.id,
                responseEmailId: createdEmail.id,
                responseType: faqBasedResponse ? "FAQ-based" : "AI-research",
                threadContextUsed: previousMessages.length > 0,
                conversationLength: previousMessages.length,
            });
        } else {
            log.info("No response generated", {
                emailId: email.id,
                reason: "No FAQ match and AI research disabled",
            });
        }
    }

    return true;
}

export function getEmailDetails(
    emailSentiment: EmailSentimentFromLLM,
    contact: ContactRow,
    email: EmailRow,
) {
    const contactDetails = `${toName(contact)} (${contact.email})`;

    let subject = "ReachPilot-AI - Response from a lead";
    let bodyText = `${contactDetails} has responded to one of our emails.\nPlease see below for the conversation.\n\nThanks,\nReachPilot AI Team\n-------------------------------\n${email.body_text}`;
    let bodyHtml = `<p>${contactDetails} has responded to one of our emails.</p><p>Please see below for the conversation.</p><br><p>Thanks,<br>ReachPilot-AI Team</p><br><br><hr><br><br>${email.body_html}`;

    if (
        emailSentiment.email_sentiment ===
        responseType.Values.positive_interested
    ) {
        subject = "ReachPilot-AI - Positive response from a lead";
        bodyText = `${contactDetails} has responded positively to one of our emails.\nPlease see below for the conversation.\n\nThanks,\nReachPilot AI Team\n-------------------------------\n${email.body_text}`;
        bodyHtml = `<p>${contactDetails} has responded positively to one of our emails.</p><p>Please see below for the conversation.</p><br><p>Thanks,<br>ReachPilot-AI Team</p><br><br><hr><br><br>${email.body_html}`;
    }

    if (
        emailSentiment.email_sentiment ===
        responseType.Values.negative_nasty_unsubscribe
    ) {
        subject = "ReachPilot-AI - Negative response from a lead";
        bodyText = `${contactDetails} has responded negatively to one of our emails.\nPlease see below for the conversation.\n\nThanks,\nReachPilot AI Team\n-------------------------------\n${email.body_text}`;
        bodyHtml = `<p>${contactDetails} has responded negatively to one of our emails.</p><p>Please see below for the conversation.</p><br><p>Thanks,<br>ReachPilot-AI Team</p><br><br><hr><br><br>${email.body_html}`;
    }

    if (
        emailSentiment.email_sentiment ===
            responseType.Values.neutral_with_question ||
        emailSentiment.email_sentiment ===
            responseType.Values.positive_with_question ||
        emailSentiment.email_sentiment ===
            responseType.Values.question_not_matched
    ) {
        subject = "ReachPilot-AI - Question from a lead";
        bodyText = `${contactDetails} has responded with a question to one of our emails.\nPlease see below for the conversation.\n\nThanks,\nReachPilot AI Team\n-------------------------------\n${email.body_text}`;
        bodyHtml = `<p>${contactDetails} has responded with a question to one of our emails.</p><p>Please see below for the conversation.</p><br><p>Thanks,<br>ReachPilot-AI Team</p><br><br><hr><br><br>${email.body_html}`;
    }

    return {
        contactDetails,
        subject,
        bodyText,
        bodyHtml,
    };
}

async function createReplyReadyEmailForWorkspaceOwner(
    email: EmailRow,
    contact: ContactRow,
) {
    log.debug("Creating reply-ready email for workspace owner", {
        emailId: email.id,
        contactId: contact.id,
    });

    const { lastSentEmailInSequence } = await getCampaignEmailSequence(email);

    if (!lastSentEmailInSequence) {
        log.warn("Couldn't find last sent email in sequence", {
            emailId: email.id,
        });
        return;
    }

    const workspace = await getWorkspaceById(email.workspace_id);
    if (!workspace) {
        log.error("Workspace not found", {
            emailId: email.id,
            contactId: contact.id,
            campaignId: email.campaign_id,
            workspaceId: email.workspace_id,
            service,
        });
        return;
    }

    const campaign = await getCampaignById(email.campaign_id!);
    if (!campaign) {
        log.error(`Campaign not found for email ${email.id}`, {
            emailId: email.id,
            contactId: contact.id,
            campaignId: email.campaign_id,
            workspaceId: email.workspace_id,
            service,
        });
        return;
    }

    if (!campaign.campaign_owners || campaign.campaign_owners.length === 0) {
        return;
    }

    // Create reply-ready emails that appear to come from the lead
    await Promise.all(
        campaign.campaign_owners.map(async (campaignOwnerEmail) => {
            return createEmail({
                workspace_id: lastSentEmailInSequence.workspace_id,
                mailbox_id: lastSentEmailInSequence.mailbox_id,
                contact_id: contact.id,
                campaign_id: email.campaign_id,
                from_email: email.from_email, // Email appears to come from the lead
                to_email: [campaignOwnerEmail],
                reply_to: [email.from_email], // Replies go back to the lead
                subject: email.subject || "Response from lead",
                body_text: email.body_text || "No text content",
                body_html: email.body_html || email.body_text || "No content",
                send_at: dayjs().toISOString(),
                has_attachments: false,
                status: emailStatus.Values.Scheduled,
            });
        }),
    );
}
