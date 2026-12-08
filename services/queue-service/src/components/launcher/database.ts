import dayjs from "@/utils/dayjs";
import log from "@/utils/log";
import logger from "@/utils/log";
import { supabase } from "@/services/supabase";
import { splitIntoChunks } from "@/utils/array";
import {
    contactNextAction,
    CampaignRow,
    CampaignCompanyRow,
    ContactInsert,
    ContactRow,
    ApolloContactInsert,
    EmailInsert,
    CampaignUpdate,
    CampaignContactInsert,
    EmailActivityEventInsert,
    ImportedContactRow,
    EmailRow,
    EmailSentiment,
    campaignStatus,
    campaignType,
    ContactUpdate,
    CampaignContactUpdate,
} from "@reachpilot-ai/db";
import { DomainFilters, ExtendedContact } from "@/tasks/base.task";
import pg from "@/services/db";

export async function getAllRunningCampaigns(
    logger = log,
): Promise<CampaignRow[]> {
    const { data, error } = await supabase
        .from("campaigns")
        .select()
        .in("status", [
            campaignStatus.Values.Running,
            campaignStatus.Values["Waiting for mailboxes"],
        ])
        .neq("type", campaignType.Values.LINKEDIN_INTENT_SEARCH)
        .order("started_at", { ascending: true });

    if (error) {
        logger.error("Failed to retrieve running campaigns", { error });
        throw error;
    }

    return data as CampaignRow[];
}

/**
 * - Insert new contacts if `linkedin_url` is not in database
 * - Updates existing contacts if they have an `id` field on them
 */
export async function upsertContacts(
    contacts: ContactInsert[],
): Promise<ContactRow[]> {
    const contactsWithIds = contacts.filter(
        (contact): contact is ContactRow & { id: string } => !!contact.id,
    );
    const contactsWithoutIds = contacts.filter(
        (contact): contact is ContactInsert & { id?: undefined } => !contact.id,
    );
    // Separate contacts into those with linkedin_url and those without
    const apolloContacts = contactsWithoutIds.filter(
        (contact) => contact.linkedin_url,
    ) as (ContactInsert & { linkedin_url: string })[];
    const emailContacts = contactsWithoutIds.filter(
        (contact) =>
            !contact.linkedin_url &&
            contact.email &&
            contact.email !== "email_not_unlocked@domain.com",
    ) as (ContactInsert & { email: string })[];

    // Step 1: Fetch existing contacts by linkedin_url and email
    const existingApolloContacts = await pg
        .from("contacts")
        .select("linkedin_url")
        .whereIn(
            "linkedin_url",
            apolloContacts.map((contact) => contact.linkedin_url),
        );

    const existingEmailContacts = await pg
        .from("contacts")
        .select("email")
        .whereIn(
            "email",
            emailContacts
                .map((contact) => contact.email)
                .filter((email): email is string => !!email),
        )
        .whereNull("linkedin_url");

    // Step 2: Separate contacts into new and existing
    const existingLinkedinUrls = new Set(
        existingApolloContacts.map((ec) => ec.linkedin_url),
    );
    const existingEmails = new Set(existingEmailContacts.map((ec) => ec.email));

    const newApolloContacts = apolloContacts.filter(
        (contact) => !existingLinkedinUrls.has(contact.linkedin_url),
    );
    const newEmailContacts = emailContacts.filter(
        (contact) => !existingEmails.has(contact.email),
    );

    // Filter out duplicates in the current insertion
    const uniqueNewApolloContacts = newApolloContacts.filter(
        (contact, index, self) =>
            index ===
            self.findIndex((c) => c.linkedin_url === contact.linkedin_url),
    );
    const uniqueNewEmailContacts = newEmailContacts.filter(
        (contact, index, self) =>
            index === self.findIndex((c) => c.email === contact.email),
    );

    // Using a Set to track unique linkedin_urls and emails
    const uniqueLinkedinUrls = new Set<string>();
    const uniqueEmails = new Set<string>();
    const uniqueUpdateApolloContacts = apolloContacts.filter((contact) => {
        const isInDatabase = existingLinkedinUrls.has(contact.linkedin_url);
        const willBeInserted = uniqueLinkedinUrls.has(contact.linkedin_url);
        const shouldBeUpdated = isInDatabase && !willBeInserted;

        if (shouldBeUpdated) {
            uniqueLinkedinUrls.add(contact.linkedin_url);
        }

        return shouldBeUpdated;
    });
    const uniqueUpdateEmailContacts = emailContacts.filter((contact) => {
        const isInDatabase = existingEmails.has(contact.email);
        const willBeInserted = uniqueEmails.has(contact.email);
        const shouldBeUpdated = isInDatabase && !willBeInserted;

        if (shouldBeUpdated) {
            uniqueEmails.add(contact.email);
        }

        return shouldBeUpdated;
    });

    log.info(
        `Inserting ${uniqueNewApolloContacts.length} + ${uniqueNewEmailContacts.length} email contacts and updating ${uniqueUpdateApolloContacts.length} + ${uniqueUpdateEmailContacts.length} existing contacts`,
    );

    // Step 3: Insert new contacts
    let insertedContacts: ContactRow[] = [];
    const allInsertContacts = [
        ...uniqueNewApolloContacts,
        ...uniqueNewEmailContacts,
    ];
    if (allInsertContacts.length > 0) {
        const insertChunks = splitIntoChunks(allInsertContacts, 50);

        for (const insertChunk of insertChunks) {
            const { data: insertData, error: insertError } = await supabase
                .from("contacts")
                .insert(insertChunk, { defaultToNull: false })
                .select("*");

            if (insertError) {
                log.error("Error inserting new contacts:", {
                    error: insertError,
                    chunk: insertChunk,
                });
                throw insertError;
            }

            insertedContacts = insertedContacts.concat(
                insertData as ContactRow[],
            );
        }
    }

    // Step 4: Update existing contacts
    let updatedContacts: ContactRow[] = [];
    const allUpdateContacts = [
        ...uniqueUpdateApolloContacts,
        ...uniqueUpdateEmailContacts,
    ];
    if (allUpdateContacts.length > 0) {
        const chunks = splitIntoChunks(allUpdateContacts, 50);

        for (const chunk of chunks) {
            await Promise.all(
                chunk.map(async (contact) => {
                    const { error, data } = await supabase
                        .from("contacts")
                        .update({
                            ...contact,
                            updated_at: dayjs().toISOString(),
                        })
                        .eq(
                            contact.email &&
                                contact.email !==
                                    "email_not_unlocked@domain.com"
                                ? "email"
                                : "linkedin_url",
                            contact.email &&
                                contact.email !==
                                    "email_not_unlocked@domain.com"
                                ? contact.email!
                                : contact.linkedin_url!,
                        )
                        .eq("source", "apollo")
                        .select("*")
                        .maybeSingle();

                    if (error) {
                        log.error("Error updating existing contact", {
                            error,
                            contact,
                        });

                        throw error;
                    }
                    if (data) {
                        updatedContacts = updatedContacts.concat(
                            data as ContactRow,
                        );
                    }
                }),
            );
        }
    }

    let updatedContactsWithIds: ContactRow[] = [];
    if (contactsWithIds.length !== 0) {
        updatedContactsWithIds = await updateContacts(contactsWithIds);
    }

    // Step 5: Return the combined list of inserted and updated contacts
    return [...updatedContactsWithIds, ...insertedContacts, ...updatedContacts];
}

export async function updateContacts(
    contacts: (ContactUpdate & { id: string })[],
) {
    log.debug(`Updating ${contacts.length} contacts`, {
        contacts: contacts.map((contact) => ({
            id: contact.id,
            apollo_id: contact.apollo_id,
            linkedin_url: contact.linkedin_url,
            email: contact.email,
        })),
    });

    const updatedContacts: ContactRow[] = [];
    const chunks = splitIntoChunks(contacts, 50);
    for (const chunk of chunks) {
        // Keep the source and source_id of the original contact
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        for (const { source, source_id, ...contact } of chunk) {
            const { data, error } = await supabase
                .from("contacts")
                .update({
                    updated_at: dayjs().toISOString(),
                    ...contact,
                })
                .eq("id", contact.id)
                .select();

            if (error) {
                log.error("Error updating contact", {
                    error,
                    contact,
                });
                throw error;
            }

            updatedContacts.push(...(data as ContactRow[]));
        }
    }

    return updatedContacts;
}

export async function getCurrentLeads(campaignId: string, workspaceId: string) {
    const { data, error } = await supabase
        .from("campaign_contacts")
        .select("*")
        .eq("workspace_id", workspaceId)
        .eq("campaign_id", campaignId)
        .not("unsubscribed_at", "is", null)
        .not("campaign_contacts.unsubscribed_at", "is", null);

    if (error) {
        log.error({
            message: "Failed to retrieve campaign contacts",
            error,
            workspaceId,
            campaignId,
        });

        throw error;
    }

    return data;
}

export async function getCurrentLeadsCount(
    campaignId: string,
): Promise<number> {
    const { count, error } = await supabase
        .from("campaign_contacts")
        .select("contact_id, contacts!inner(do_not_send_reason)", {
            count: "exact",
            head: true,
        })
        .eq("campaign_id", campaignId)
        .is("contacts.unsubscribed_at", null)
        .is("contacts.do_not_send_reason", null)
        .neq("next_action_status", contactNextAction.Values.error)
        .neq("next_action_status", contactNextAction.Values.not_fit)
        .neq("next_action_status", contactNextAction.Values.unable_to_enrich);

    if (error) {
        log.error("Failed to count campaign leads", {
            error,
            campaignId,
        });

        throw error;
    }

    return count ?? 0;
}

export async function getCampaignContactsForCampaign(
    campaignId: string,
    logger = log,
): Promise<number> {
    const { count, error } = await supabase
        .from("campaign_contacts")
        .select("contact_id", {
            count: "exact",
            head: true,
        })
        .eq("campaign_id", campaignId);

    if (error) {
        logger.error("Failed to get campaign contacts for campaign", {
            error,
            campaignId,
        });

        throw error;
    }

    return count ?? 0;
}

export async function getSchedulableContactsForCampaign(
    campaignId: string,
    limit: number,
    mailboxCapacity: Record<string, number>,
    logger = log,
): Promise<ExtendedContact[]> {
    const currentTime = dayjs().toISOString();
    logger.info("Getting schedulable contacts", {
        currentTime,
        limit,
        campaignId,
        mailboxCapacity,
    });

    const availableMailboxIds = Object.entries(mailboxCapacity)
        .filter(([_, capacity]) => capacity > 0)
        .map(([mailboxId]) => mailboxId);

    if (availableMailboxIds.length === 0) {
        logger.info("No mailboxes with available capacity");
        return [];
    }

    logger.info(
        "PHASE 1: Fetching follow-up contacts with mailbox assignments",
        {
            availableMailboxIds,
        },
    );

    const followUpContacts = await pg
        .select(
            "contacts.*",
            pg.raw("to_json(campaign_contacts.*) as campaign_contact"),
            pg.raw("campaign_videos.id as campaign_video_id"),
            pg.raw("campaign_videos.video_status as campaign_video_status"),
            pg.raw(`(
                SELECT emails.mailbox_id 
                FROM emails 
                WHERE emails.contact_id = contacts.id 
                  AND emails.campaign_id = '${campaignId}'
                  AND emails.status IN ('Sent', 'Bounced', 'Scheduled')
                ORDER BY emails.created_at DESC 
                LIMIT 1
            ) as assigned_mailbox_id`),
        )
        .from("campaign_contacts")
        .innerJoin("contacts", "campaign_contacts.contact_id", "contacts.id")
        .leftJoin("campaign_videos", function () {
            this.on("campaign_videos.contact_id", "=", "contacts.id").andOn(
                "campaign_videos.campaign_id",
                "=",
                "campaign_contacts.campaign_id",
            );
        })
        .where("campaign_contacts.campaign_id", campaignId)
        .whereNull("campaign_contacts.unsubscribed_at")
        .whereNotNull("contacts.enriched_at")
        .whereNotNull("campaign_contacts.next_action_at")
        .whereNotNull("contacts.email")
        .where("campaign_contacts.next_action_status", "in", [
            "send_email_4",
            "send_email_3",
            "send_email_2",
        ])
        .where("campaign_contacts.next_action_at", "<=", currentTime)
        .whereNotExists(function () {
            this.select(1)
                .from("emails")
                .where(
                    "emails.contact_id",
                    "=",
                    pg.ref("campaign_contacts.contact_id"),
                )
                .where("emails.status", "=", "Scheduled")
                .where("emails.campaign_id", campaignId);
        })
        .where("contacts.do_not_send_reason", "is", null)
        .orderByRaw(
            "CASE WHEN campaign_videos.id IS NOT NULL AND campaign_videos.video_status != 'PROCESSING' THEN 0 ELSE 1 END",
        )
        .orderBy("campaign_contacts.next_action_status", "desc")
        .orderBy("campaign_contacts.next_action_at", "asc")
        .limit(limit);

    const usableFollowUps = followUpContacts.filter((contact) => {
        const mailboxId = contact.assigned_mailbox_id;
        if (!mailboxId) {
            logger.warn("Follow-up contact has no assigned mailbox", {
                contactId: contact.id,
                nextActionStatus: contact.campaign_contact.next_action_status,
            });
            return false;
        }
        return (mailboxCapacity[mailboxId] || 0) > 0;
    });

    logger.info("Follow-up contacts filtered by mailbox capacity", {
        totalFollowUps: followUpContacts.length,
        usableFollowUps: usableFollowUps.length,
        skippedDueToCapacity: followUpContacts.length - usableFollowUps.length,
    });

    const remainingSlots = Math.max(0, limit - usableFollowUps.length);

    let newContacts: ExtendedContact[] = [];
    if (remainingSlots > 0) {
        logger.info("PHASE 2: Fetching new contacts to fill remaining slots", {
            remainingSlots,
        });

        newContacts = await pg
            .select(
                "contacts.*",
                pg.raw("to_json(campaign_contacts.*) as campaign_contact"),
                pg.raw("campaign_videos.id as campaign_video_id"),
                pg.raw("campaign_videos.video_status as campaign_video_status"),
            )
            .from("campaign_contacts")
            .innerJoin(
                "contacts",
                "campaign_contacts.contact_id",
                "contacts.id",
            )
            .leftJoin("campaign_videos", function () {
                this.on("campaign_videos.contact_id", "=", "contacts.id").andOn(
                    "campaign_videos.campaign_id",
                    "=",
                    "campaign_contacts.campaign_id",
                );
            })
            .where("campaign_contacts.campaign_id", campaignId)
            .whereNull("campaign_contacts.unsubscribed_at")
            .whereNotNull("contacts.enriched_at")
            .whereNotNull("campaign_contacts.next_action_at")
            .whereNotNull("contacts.email")
            .where("campaign_contacts.next_action_status", "=", "send_email_1")
            .where("campaign_contacts.next_action_at", "<=", currentTime)
            .whereNotExists(function () {
                this.select(1)
                    .from("emails")
                    .where(
                        "emails.contact_id",
                        "=",
                        pg.ref("campaign_contacts.contact_id"),
                    )
                    .where("emails.status", "=", "Scheduled")
                    .where("emails.campaign_id", campaignId);
            })
            .where("contacts.do_not_send_reason", "is", null)
            .orderByRaw(
                "CASE WHEN campaign_videos.id IS NOT NULL AND campaign_videos.video_status != 'PROCESSING' THEN 0 ELSE 1 END",
            )
            .orderBy("campaign_contacts.next_action_at", "asc")
            .limit(remainingSlots);

        logger.info("New contacts fetched", {
            count: newContacts.length,
        });
    }

    const allContacts = [...usableFollowUps, ...newContacts];

    logger.info(`Found ${allContacts.length} schedulable contacts`, {
        campaignId,
        originalCount: allContacts.length,
        followUpCount: usableFollowUps.length,
        newContactCount: newContacts.length,
    });

    return allContacts as ExtendedContact[];
}

export async function filterUnavailableContactsV2(
    campaign: CampaignRow,
    contacts: ExtendedContact[],
): Promise<ExtendedContact[]> {
    if (!contacts || contacts.length === 0) {
        return [];
    }

    try {
        const contactIds = contacts
            .map((contact) => contact.id)
            .filter((id) => id != null);

        if (contactIds.length === 0) {
            return [];
        }

        if (!campaign.workspace_id) {
            log.error({
                campaign,
                message:
                    "filterUnavailableContactsV2: campaign.workspace_id is null",
            });
            return [];
        }

        const availableContacts = await pg
            .distinct("contacts.id")
            .from("contacts")
            .innerJoin(
                "campaign_contacts",
                "campaign_contacts.contact_id",
                "contacts.id",
            )
            .innerJoin(
                "campaigns",
                "campaigns.id",
                "campaign_contacts.campaign_id",
            )
            .whereIn("contacts.id", contactIds)
            .whereNull("campaign_contacts.unsubscribed_at")
            .where("campaign_contacts.workspace_id", campaign.workspace_id)
            .where("campaigns.status", "Completed");

        const availableContactIds = availableContacts.map(
            (contact: { id: string }) => contact.id,
        );

        return contacts.filter((contact) => {
            return availableContactIds.includes(contact.id);
        });
    } catch (error) {
        log.error("Error fetching filtered available contacts", {
            error,
            contactCount: contacts.length,
        });
        throw error;
    }
}

// Don't do anything with "include domains" because it's handled by Apollo API
export function filterContactsBasedOnEmailDomainFiltersV2(
    contacts: ExtendedContact[],
    filters: DomainFilters,
): ExtendedContact[] {
    const excludeEmails = new Set(
        filters?.exclude?.emails?.map((email) => email.toLowerCase()) || [],
    );
    const excludeDomains =
        filters?.exclude?.domains?.map((domain) => domain.toLowerCase()) || [];

    return contacts.filter((contact) => {
        const email = contact.email?.toLowerCase();

        if (!email) {
            return true;
        }

        // Check exclude domain filters
        if (excludeDomains.some((domain) => email.includes(domain))) {
            return false;
        }

        // Check exclude exact email filters
        if (excludeEmails.has(email)) {
            return false;
        }

        return true;
    });
}

export async function getCampaignById(
    campaignId: string,
    logger = log,
): Promise<CampaignRow | null> {
    const { data, error } = await supabase
        .from("campaigns")
        .select()
        .eq("id", campaignId)
        .maybeSingle();

    if (error) {
        logger.error(`Failed to retrieve campaign by id: ${campaignId}`, {
            error,
            campaign_id: campaignId,
        });

        throw error;
    }

    if (!data) {
        return null;
    }

    return data as CampaignRow;
}

export async function getCompanyByCampaignId(
    campaignId: string,
): Promise<CampaignCompanyRow | null> {
    const { data, error } = await supabase
        .from("campaign_companies")
        .select()
        .eq("campaign_id", campaignId)
        .limit(1)
        .single();

    if (error) {
        log.error(`Failed to retrieve company by campaign id: ${campaignId}`, {
            error,
            campaign_id: campaignId,
        });

        throw error;
    }

    // @ts-expect-error json
    return data;
}

export async function getContactsForWorkspace(workspaceId: string) {
    const { data, error } = await supabase
        .from("contacts")
        .select("email,id")
        .eq("workspace_id", workspaceId);

    if (error) {
        log.error(`Failed to retrieve contacts for workspace: ${workspaceId}`, {
            error,
            workspaceId,
        });

        throw error;
    }

    return data;
}

/**
 * Finds contacts that are already enriched and saved to the database
 * Lookup based on account the name, email, linkedin_url, or apollo_id
 */
export async function getExistingContacts(
    newContacts: ContactUpdate[],
): Promise<ContactRow[]> {
    try {
        const names = newContacts
            .map((c) => c.name)
            .filter((name): name is string => !!name);

        const emails = newContacts
            .map((c) => c.email)
            .filter((email): email is string => !!email);

        const linkedinUrls = newContacts
            .map((c) => c.linkedin_url)
            .filter((url): url is string => !!url);

        const ids = newContacts
            .map((c) => c.id)
            .filter((id): id is string => !!id);

        if (
            names.length === 0 &&
            emails.length === 0 &&
            linkedinUrls.length === 0 &&
            ids.length === 0
        ) {
            return [];
        }

        const query = pg("contacts")
            .select("*")
            .whereNotNull("enriched_at")
            .andWhere(function () {
                if (names.length > 0) {
                    this.orWhereIn("name", names);
                }

                if (emails.length > 0) {
                    this.orWhereIn("email", emails);
                }

                if (linkedinUrls.length > 0) {
                    this.orWhereIn("linkedin_url", linkedinUrls);
                }

                if (ids.length > 0) {
                    this.orWhereIn("apollo_id", ids);
                }
            })
            .where("source", "=", "apollo");

        const contacts = await query;

        return contacts as ContactRow[];
    } catch (error) {
        log.error({
            message: "Failed to fetch existing contacts for campaign",
            error,
            newContacts,
        });

        throw error;
    }
}

export async function insertApolloContacts(contacts: ApolloContactInsert[]) {
    log.info(`Inserting ${contacts.length} Apollo contacts into database`);
    const { error } = await supabase.from("apollo_contacts").upsert(
        contacts.map<ApolloContactInsert>((contact) => ({
            id: contact.id,
            account: contact.account,
            organization: contact.organization,
            employment_history: contact.employment_history,
            departments: contact.departments,
            subdepartments: contact.subdepartments,
            functions: contact.functions,
            seniority: contact.seniority,
            state: contact.state,
            city: contact.city,
            country: contact.country,
            account_id: contact.account_id,
            organization_id: contact.organization_id,
            created_at: contact.created_at,
            updated_at: contact.updated_at,
            email: contact.email,
            email_domain_catchall: contact.email_domain_catchall,
            is_likely_to_engage: contact.is_likely_to_engage,
            phone_numbers: contact.phone_numbers,
            intent_strength: contact.intent_strength,
            show_intent: contact.show_intent,
            revealed_for_current_team: contact.revealed_for_current_team,
            email_status: contact.email_status,
            headline: contact.headline,
            extrapolated_email_confidence:
                contact.extrapolated_email_confidence,
            facebook_url: contact.facebook_url,
            github_url: contact.github_url,
            twitter_url: contact.twitter_url,
            linkedin_url: contact.linkedin_url,
            first_name: contact.first_name,
            last_name: contact.last_name,
            name: contact.name,
            photo_url: contact.photo_url,
            timezone: contact.timezone,
            title: contact.title,
        })),
        {
            onConflict: "id",
            ignoreDuplicates: true,
            defaultToNull: false,
        },
    );

    if (error) {
        log.error(
            `Failed to insert ${contacts.length} Apollo contacts into database`,
            {
                error: error,
                contacts,
            },
        );

        throw error;
    }
}

export async function insertEmails(emails: EmailInsert[]) {
    const chunks = splitIntoChunks(emails, 50);
    let insertedEmails: Pick<EmailRow, "id" | "send_at">[] = [];

    for (const chunk of chunks) {
        const { data, error } = await supabase
            .from("emails")
            .insert(chunk)
            .select("id,send_at");

        if (error) {
            log.error(`Failed to insert ${chunk.length} emails into database`, {
                error,
                emails: chunk,
            });

            throw error;
        }

        insertedEmails = insertedEmails.concat(data);
    }

    return insertedEmails;
}

export async function updateCampaignStatus(
    campaign: CampaignUpdate & { id: string },
) {
    const { data, error } = await supabase
        .from("campaigns")
        // Type mismatch between app types and Supabase types for campaign status enum

        .update({
            ...campaign,
            updated_at: dayjs().toISOString(),
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } as any)
        .eq("id", campaign.id);

    if (error) {
        log.error({
            message: "Failed to update campaign status",
            error,
            campaign_id: campaign.id,
        });

        throw error;
    }

    return data;
}

export async function insertCampaignContacts(
    campaignContacts: CampaignContactInsert[],
) {
    const chunks = splitIntoChunks(campaignContacts, 50);

    for (const chunk of chunks) {
        try {
            const { error } = await supabase
                .from("campaign_contacts")
                .upsert(chunk, {
                    onConflict: "contact_id,campaign_id",
                    ignoreDuplicates: true,
                });

            if (error) {
                log.error(
                    `Failed to insert ${chunk.length} campaign contacts into database`,
                    {
                        error,
                    },
                );

                throw error;
            }
        } catch (error) {
            log.error(`Failed to insert ${chunk.length} campaign contacts`, {
                error,
                chunk,
            });
            throw error;
        }
    }
}

export async function updateCampaignContact(
    campaignContact: CampaignContactUpdate & {
        contact_id: string;
        campaign_id: string;
    },
) {
    const { error } = await supabase
        .from("campaign_contacts")
        .update({
            ...campaignContact,
            updated_at: dayjs().toISOString(),
        })
        .eq("contact_id", campaignContact.contact_id)
        .eq("campaign_id", campaignContact.campaign_id);

    if (error) {
        log.error("Failed to update campaign contact", {
            error,
            campaignContact,
        });

        throw error;
    }
}

export async function updateAllContactsInCampaignContacts(
    campaignContact: CampaignContactUpdate & {
        contact_id: string;
    },
) {
    const { error } = await supabase
        .from("campaign_contacts")
        .update({
            ...campaignContact,
            updated_at: dayjs().toISOString(),
        })
        .eq("contact_id", campaignContact.contact_id);

    if (error) {
        log.error("Failed to update campaign contacts", {
            error,
            campaignContact,
        });

        throw error;
    }
}

export async function getSalesforceCampaign(
    // ID from the database, not the salesforce source id
    salesforceCampaignId: string,
    workspaceId: string,
) {
    const { data, error } = await supabase
        .from("salesforce_campaigns")
        .select("*")
        .eq("id", salesforceCampaignId)
        .eq("workspace_id", workspaceId)
        .single();

    if (error) {
        log.error(
            `Failed to retrieve salesforce campaign: ${salesforceCampaignId}`,
            {
                error,
                salesforce_campaign_id: salesforceCampaignId,
            },
        );

        throw error;
    }

    return data;
}
export async function getSalesforceCampaignMembers(
    // This is the campaign id from salesforce, not in the database
    salesforceCampaignId: string,
    workspaceId: string,
) {
    const { data, error } = await supabase
        .from("salesforce_campaign_members")
        .select("*")
        .eq("campaign_id", salesforceCampaignId)
        .eq("workspace_id", workspaceId)
        .limit(Number.MAX_SAFE_INTEGER);

    if (error) {
        log.error(
            `Failed to retrieve salesforce campaign members: ${salesforceCampaignId}`,
            {
                error,
                campaign_id: salesforceCampaignId,
            },
        );

        throw error;
    }

    return data;
}

export async function getHubspotList(
    hubspotListId: string,
    workspaceId: string,
) {
    const { data, error } = await supabase
        .from("hubspot_contact_lists")
        .select("*")
        .eq("id", hubspotListId)
        .eq("workspace_id", workspaceId)
        .maybeSingle();

    if (error) {
        log.error(`Failed to retrieve hubspot list: ${hubspotListId}`, {
            error,
            hubspot_list_id: hubspotListId,
        });
    }

    return data;
}

export async function getHubspotListContacts(
    // This is the list id from hubspot, not the database id
    hubspotListId: number,
    workspaceId: string,
    log = logger,
) {
    const { data, error } = await supabase
        .from("hubspot_contacts")
        .select("*")
        .eq("list_id", hubspotListId)
        .eq("workspace_id", workspaceId);

    if (error) {
        log.error("Failed to retrieve all Hubspot contacts", {
            error,
        });

        throw error;
    }

    return data;
}

export async function getImportedContacts(
    listId: string,
    workspaceId: string,
    logger = log,
    // Any contacts already in campaign are excluded
    excludeCampaignId?: string,
    limit?: number,
): Promise<ImportedContactRow[]> {
    try {
        const query = pg("imported_contacts")
            .select("*")
            .where({ list_id: listId, workspace_id: workspaceId });
        if (excludeCampaignId) {
            query.whereNotIn(
                "id",
                pg("contacts")
                    .select(pg.raw("source_id::uuid"))
                    .whereIn(
                        "id",
                        pg("campaign_contacts")
                            .select("contact_id")
                            .where("campaign_id", excludeCampaignId),
                    )
                    .whereNotNull("source_id"),
            );
        }
        if (limit) {
            query.limit(limit);
        }
        const data = await query;
        return data as ImportedContactRow[];
    } catch (error) {
        logger.error("Failed to get imported contacts", {
            error:
                error instanceof Error
                    ? { message: error.message, stack: error.stack }
                    : String(error),
            listId,
            workspaceId,
        });
        throw error;
    }
}

export async function getImportedContactsCount(
    listId: string,
    workspaceId: string,
    logger = log,
): Promise<number> {
    const { count, error } = await supabase
        .from("imported_contacts")
        .select("*", { count: "exact" })
        .eq("list_id", listId)
        .eq("workspace_id", workspaceId);

    if (error) {
        logger.error("Failed to get imported contacts count", {
            error,
            listId,
        });

        throw error;
    }

    return count ?? 0;
}

export async function getImportedDomains(
    listId: string,
    workspaceId: string,
    logger = log,
) {
    const { data, error } = await supabase
        .from("imported_domains")
        .select("name")
        .eq("list_id", listId)
        .eq("workspace_id", workspaceId);

    if (error) {
        logger.error(`Failed to retrieve contact list: ${listId}`, {
            error,
            list_id: listId,
        });

        throw error;
    }

    return data;
}

export async function insertEmailActivityEvent(
    emailActivityEvent: EmailActivityEventInsert,
) {
    const { error } = await supabase
        .from("email_activity_events")
        .insert(emailActivityEvent);

    if (error) {
        log.error("Failed to insert email activity event", {
            error,
            emailActivityEvent,
        });

        throw error;
    }
}

export async function insertEmailActivityEvents(
    events: EmailActivityEventInsert[],
) {
    const chunks = splitIntoChunks(events, 100);

    for (const chunk of chunks) {
        const { error } = await supabase
            .from("email_activity_events")
            .insert(chunk);

        if (error) {
            log.error(
                `Failed to insert ${chunk.length} email activity events into database`,
                {
                    chunk,
                    error,
                },
            );

            throw error;
        }
    }
}

export const updateEmailSentiment = async (
    emailId: string,
    sentiments: EmailSentiment | EmailSentiment[],
) => {
    log.debug("Updating email sentiment", {
        emailId,
        sentiments,
    });

    const { data, error: queryError } = await supabase
        .from("emails")
        .select("sentiments")
        .eq("id", emailId)
        .maybeSingle();

    if (queryError) {
        log.error("Error fetching email to update email sentiment", {
            error: queryError,
            emailId,
            sentiments,
        });
        throw queryError;
    }

    if (!data) {
        log.error("Couldn't find email to update email sentiment", {
            emailId,
            sentiments,
        });

        throw new Error("Couldn't find email to update email sentiment");
    }

    const updatedSentiments = Array.from(
        new Set([
            ...(data.sentiments || []),
            ...(Array.isArray(sentiments) ? sentiments : [sentiments]),
        ]),
    );
    const { error: updateError } = await supabase
        .from("emails")
        .update({
            sentiments: updatedSentiments,
            updated_at: dayjs().toISOString(),
        })
        .eq("id", emailId);

    if (updateError) {
        log.error("Error updating email sentiments", {
            error: updateError,
            emailId,
            sentiments,
        });
        throw updateError;
    }
};
