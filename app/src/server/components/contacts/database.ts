import {
    CampaignContactUpdate,
    CampaignOffer,
    ContactInsert,
    ContactRow,
    ContactUpdate,
} from "@reachpilot-ai/db";
import { createSupabaseServiceClient } from "@/server/services/supabase";
import log from "@/server/utils/log";
import { splitIntoChunks } from "@/server/utils/array";
import {
    getHubspotList,
    getSalesforceCampaign,
} from "@/server/components/contactLists/database";
import pg from "@/server/services/db";
import dayjs from "@/common/utils/dayjs";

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

    const supabase = createSupabaseServiceClient();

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
                            contacts: chunk,
                        });

                        throw error;
                    }
                    if (data) {
                        updatedContacts = updatedContacts.concat(
                            data as ContactRow,
                        );
                    } else {
                        updatedContacts = updatedContacts.concat(
                            contact as ContactRow,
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
    const supabase = createSupabaseServiceClient();

    const updatedContacts: ContactRow[] = [];
    const chunks = splitIntoChunks(contacts, 50);
    for (const chunk of chunks) {
        const { data, error } = await supabase
            .from("contacts")
            .upsert(chunk)
            .select();

        if (error) {
            log.error("Error updating contacts", {
                error,
                contacts: chunk,
            });
            throw error;
        }

        updatedContacts.push(...(data as ContactRow[]));
    }

    return updatedContacts;
}

export async function getContactListCount(
    sourceType: string,
    listId: string,
    workspaceId: string,
) {
    const supabase = createSupabaseServiceClient();

    switch (sourceType) {
        case "CSV": {
            const { error, count } = await supabase
                .from("imported_contacts")
                .select("*", { count: "exact" })
                .eq("list_id", listId)
                .eq("workspace_id", workspaceId);

            if (error) {
                log.error("Failed to get contact list count", {
                    error,
                    listId,
                });

                throw error;
            }

            return count!;
        }

        case "Salesforce": {
            const salesforceCampaign = await getSalesforceCampaign(
                workspaceId,
                listId,
            );
            const { error, count } = await supabase
                .from("salesforce_campaign_members")
                .select("*", { count: "exact" })
                .eq("campaign_id", salesforceCampaign.campaign_id)
                .eq("workspace_id", workspaceId);

            if (error) {
                log.error("Failed to get contact list count", {
                    error,
                    listId,
                    sourceType,
                });

                throw error;
            }

            return count!;
        }

        case "Hubspot": {
            const hubspotList = await getHubspotList(workspaceId, listId);

            const { error, count } = await supabase
                .from("hubspot_contacts")
                .select("*", { count: "exact" })
                .eq("list_id", hubspotList.list_id)
                .eq("workspace_id", workspaceId);

            if (error) {
                log.error("Failed to get contact list count", {
                    error,
                    listId,
                    sourceType,
                });

                throw error;
            }

            return count!;
        }

        default: {
            throw new Error("Unknown source type");
        }
    }
}

export async function insertContacts(
    contacts: ContactInsert[],
): Promise<ContactRow[]> {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("contacts")
        .insert(contacts, { defaultToNull: false })
        .select();

    if (error) {
        log.error("Error inserting contacts", {
            error,
            contacts,
        });
        throw error;
    }

    return data as ContactRow[];
}

export async function getCampaignContactByEmail(
    campaignId: string,
    email: string,
) {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("campaign_contacts")
        .select("*, contacts!inner(email)")
        .eq("campaign_id", campaignId)
        .eq("contacts.email", email)
        .maybeSingle();
    if (!data) {
        return null;
    }

    if (error) {
        log.error("Error getting campaign contact by email", {
            error: error,
            campaignId: campaignId,
            email: email,
        });
        throw error;
    }

    return data;
}

export async function getCampaignContactByLinkedInUrl(
    campaignId: string,
    linkedinUrl: string,
): Promise<{
    contact: ContactRow;
    buyer_persona: CampaignOffer["buyer_personas"][number] | null;
} | null> {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("campaign_contacts")
        .select("*, contacts!inner(*)")
        .eq("campaign_id", campaignId)
        .eq("contacts.linkedin_url", linkedinUrl)
        .maybeSingle();

    if (error) {
        log.error("Error getting campaign contact by LinkedIn URL", {
            error: error,
            campaignId: campaignId,
            linkedinUrl: linkedinUrl,
        });
        throw error;
    }

    if (!data) {
        return null;
    }

    // Return both the contact data and buyer persona (which could be null)
    return {
        contact: data.contacts as ContactRow,
        buyer_persona: data.buyer_persona as
            | CampaignOffer["buyer_personas"][number]
            | null,
    };
}

export async function updateCampaignContact(
    campaignContact: CampaignContactUpdate & {
        contact_id: string;
        campaign_id: string;
    },
) {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("campaign_contacts")
        .update(campaignContact)
        .eq("contact_id", campaignContact.contact_id)
        .eq("campaign_id", campaignContact.campaign_id)
        .select()
        .single();

    if (error) {
        log.error("Error updating campaign contact", {
            error,
            campaignContact,
        });
        throw error;
    }

    return data;
}

export async function getOrCreateContactByLinkedInUrl(linkedinUrl: string) {
    const supabase = createSupabaseServiceClient();
    const { data: foundContact } = await supabase
        .from("contacts")
        .select("*")
        .eq("linkedin_url", linkedinUrl)
        .maybeSingle();
    if (foundContact) {
        return foundContact;
    }
    const [newContact] = await upsertContacts([
        {
            linkedin_url: linkedinUrl,
        },
    ]);
    return newContact;
}
