import {
    CampaignCompanyRow,
    CampaignRow,
    ContactInsert,
    ContactRow,
    ContactUpdate,
    campaignStatus,
    contactDoNotSendReason,
    thirdPartyServiceEndpoint,
    CampaignOffer,
} from "@reachpilot-ai/db";
import {
    searchApolloContacts,
    searchOrganizations,
    getEmployeeCountRange,
    getPersonDetails,
} from "@/services/apollo";
import {
    getExistingContacts,
    upsertContacts,
} from "@/components/launcher/database";
import { transformApolloContactToContact } from "@/components/launcher/modeler";
import { supabase } from "@/services/supabase";
import log from "@/utils/log";
import { areLinkedInUrlsMatching as areLinkedInUrlsMatchingFunction } from "@/utils/convert";
import { toName } from "@/utils/text/convert";
import { EnrichedPerson } from "@/models/apollo";
import dayjs from "@/utils/dayjs";
import { getEmailVerifications } from "@/services/million-verifier";
import { insertCampaignsApolloUsage } from "@/components/subscriptions/database";
import { CreditType } from "../../../../../db/src/types/knex";
import { deductCredits } from "../subscriptions/credit-manager";
import { getWorkspaceByCampaignId } from "@/tasks/scheduleCampaignProcessing/database";
import { getActiveSubscriptionForWorkspace } from "../subscriptions/controller";
import { splitIntoChunks } from "@/utils/array";
import { getContactEmail } from "@/services/findymail";
import { fetchSearchResults, getBatchEmails } from "@/services/icy-peas";
import {
    IcyPeasBulkSearchRequest,
    IcyPeasSearchItem,
} from "@/services/icy-peas/types";
import { wait } from "@/utils/promise";
import { Resolver } from "dns";
import PLimit from "p-limit";
import config from "@/config";

export type CampaignContact = ContactRow & {
    buyer_persona?: NonNullable<CampaignOffer["buyer_personas"]>[number];
};

type GetContactsOptions = {
    campaign: CampaignRow;
    company: CampaignCompanyRow;
    buyerPersonas: NonNullable<CampaignOffer["buyer_personas"]>;
    existingContacts?: ApolloCampaignContact[];
    filters?: {
        include?: {
            domains: string[];
        };
    };
    buyerPersonaQueryCount?: Record<string, number>;
    skipPersona?: Record<string, boolean>;
    limit: number;
};

export type ApolloCampaignContact = ContactRow & {
    buyer_persona: NonNullable<CampaignOffer["buyer_personas"]>[number];
};

export async function getContactsFromApollo({
    campaign,
    company,
    buyerPersonas,
    existingContacts = [],
    filters,
    buyerPersonaQueryCount: buyerPersonaQueryCount = buyerPersonas.reduce(
        (acc, persona) => {
            acc[persona.persona_name] = 0;
            return acc;
        },
        {} as Record<string, number>,
    ),
    skipPersona = {},
    limit,
}: GetContactsOptions): Promise<ApolloCampaignContact[]> {
    log.info("Starting getContactsFromApollo", {
        campaignId: campaign.id,
        campaignType: campaign.type,
        limit,
        existingContactsCount: existingContacts.length,
    });

    const contacts: ApolloCampaignContact[] = [...existingContacts];

    const missingLeads = limit - contacts.length;

    const buyerPersonasCount = buyerPersonas.length;
    const maxLeadsPerPersona = Math.ceil(missingLeads / buyerPersonasCount);

    let apolloContactCount = 0;

    const newContacts: ApolloCampaignContact[] = [];
    let currentQualifiedCount = 0;

    // For LinkedIn campaigns, we'll use exact counts
    const isLinkedInCampaign = campaign.type === "LinkedIn";

    for await (const buyerPersona of buyerPersonas) {
        if (
            skipPersona[buyerPersona.persona_name] === true ||
            buyerPersonaQueryCount[buyerPersona.persona_name] === -1
        ) {
            continue;
        }

        // For LinkedIn campaigns, calculate exact remaining leads needed
        const remainingLeadsNeeded = isLinkedInCampaign
            ? limit - currentQualifiedCount
            : missingLeads - currentQualifiedCount;

        if (isLinkedInCampaign && remainingLeadsNeeded <= 0) {
            log.info("Collected enough leads, skipping remaining personas", {
                currentQualifiedCount,
                remainingLeadsNeeded,
                persona: buyerPersona.persona_name,
                campaignId: campaign.id,
                campaignType: campaign.type,
                maxLeadsPerPersona,
                currentPersonaCount:
                    buyerPersonaQueryCount[buyerPersona.persona_name] || 0,
            });
            break;
        }

        // Calculate exact number of leads to fetch for this persona
        const personaLeadTarget = Math.min(
            maxLeadsPerPersona,
            remainingLeadsNeeded,
        );

        log.info("Fetching leads for persona", {
            personaName: buyerPersona.persona_name,
            personaLeadTarget,
            remainingLeadsNeeded,
            currentTotal: currentQualifiedCount,
            totalNeeded: missingLeads,
            campaignId: campaign.id,
            campaignType: campaign.type,
        });

        const contacts = await searchApolloContacts({
            searchOptions: {
                person_titles: buyerPersona.job_titles,
                contact_email_status: ["verified"],
                person_locations: company.locations ?? ["United States"],
                q_organization_domains_list: filters?.include?.domains?.slice(
                    0,
                    1000,
                ), // Apollo's 1000 domain limit
                organization_num_employees_ranges: getEmployeeCountRange(
                    company.company_sizes,
                ),
                page: Math.ceil(
                    (buyerPersonaQueryCount[buyerPersona.persona_name] + 1) /
                        100,
                ),
            },
            ignoreContacts: existingContacts,
            total: isLinkedInCampaign ? personaLeadTarget : maxLeadsPerPersona,
            totalContactsQueried:
                buyerPersonaQueryCount[buyerPersona.persona_name],
            campaignId: campaign.id,
            workspaceId: campaign.workspace_id,
        });
        if (contacts.length === 0) {
            skipPersona[buyerPersona.persona_name] = true;
            buyerPersonaQueryCount[buyerPersona.persona_name] = -1;
            continue;
        }
        apolloContactCount += contacts.length;
        buyerPersonaQueryCount[buyerPersona.persona_name] += contacts.length;

        log.info({
            message: `Fetched ${contacts.length} contacts from Apollo`,
            personaName: buyerPersona.persona_name,
            campaignId: campaign.id,
            campaignType: campaign.type,
        });

        const filteredContacts = await filterUnavailableContacts(
            campaign,
            contacts,
        );
        log.info(
            `Found ${filteredContacts.length} contacts after filtering taken/unsubscribed contacts`,
            {
                personaName: buyerPersona.persona_name,
                campaignId: campaign.id,
                campaignType: campaign.type,
            },
        );

        const personaContacts = filteredContacts.map((contact) => {
            return {
                ...contact,
                buyer_persona: buyerPersona,
            };
        });

        newContacts.push(...personaContacts);
        currentQualifiedCount += personaContacts.length;

        log.info("Updated qualified contact count", {
            qualifiedPersonaContacts: personaContacts.length,
            currentQualifiedCount,
            targetCount: missingLeads,
            personaName: buyerPersona.persona_name,
            campaignId: campaign.id,
            campaignType: campaign.type,
        });

        // For LinkedIn campaigns, stop if we have exactly the number of leads needed
        if (isLinkedInCampaign && currentQualifiedCount >= limit) {
            log.info("Collected exact number of leads for LinkedIn campaign", {
                campaignId: campaign.id,
                currentQualifiedCount,
                targetCount: limit,
                persona: buyerPersona.persona_name,
            });
            break;
        }
    }

    if (apolloContactCount === 0) {
        log.warn(
            `No more contacts found for ${buyerPersonas.length} personas`,
            {
                campaignId: campaign.id,
                currentContactCount: existingContacts.length,
                campaignType: campaign.type,
            },
        );

        return contacts;
    }

    log.info(
        `Found ${newContacts.flat().length} contacts in a batch for ${buyerPersonas.length} personas`,
        {
            campaignId: campaign.id,
            campaignType: campaign.type,
        },
    );

    const dedupedContacts = dedupeContacts(newContacts.flat());
    log.info(`Found ${dedupedContacts.length} contacts after deduping`, {
        campaignId: campaign.id,
        campaignType: campaign.type,
    });

    // For LinkedIn campaigns, ensure we only add exactly the number of leads needed
    if (isLinkedInCampaign) {
        const remainingSlots = limit - contacts.length;
        if (remainingSlots > 0) {
            contacts.push(...dedupedContacts.slice(0, remainingSlots));
        }
    } else {
        contacts.push(...dedupedContacts);
    }

    const isQuotaFulfilled = contacts.length >= limit;
    if (isQuotaFulfilled || existingContacts.length === contacts.length) {
        return contacts;
    }

    return getContactsFromApollo({
        campaign,
        company,
        buyerPersonas,
        existingContacts: contacts,
        filters,
        buyerPersonaQueryCount,
        limit,
        skipPersona,
    });
}

type GetContactsFromApolloWithIndustriesOptions = Omit<
    GetContactsOptions,
    "buyerPersonaQueryCount"
> & {
    organizationQueryCount: Record<string, number>[];
    index?: number;
    industryCompanyDomains?: string[];
};

export async function getContactsFromApolloWithIndustries({
    campaign,
    company,
    buyerPersonas,
    existingContacts = [],
    filters,
    organizationQueryCount,
    index = 0,
    skipPersona = {},
    industryCompanyDomains = [],
    limit,
}: GetContactsFromApolloWithIndustriesOptions): Promise<
    ApolloCampaignContact[]
> {
    log.info("Starting getContactsFromApolloWithIndustries", {
        campaignId: campaign.id,
        index,
        skipPersona,
        industryCompanyDomains,
        organizationQueryCount,
    });
    const contacts: ApolloCampaignContact[] = [...existingContacts];

    const missingLeads = limit - contacts.length;

    if (missingLeads <= 0) {
        log.info("Already have enough contacts, skipping Apollo API calls", {
            existingCount: contacts.length,
            targetCount: limit,
            campaignId: campaign.id,
        });
        return contacts;
    }

    const buyerPersonasCount = buyerPersonas.length;
    const maxLeadsPerPersona = Math.ceil(missingLeads / buyerPersonasCount);

    if (organizationQueryCount[index] === undefined) {
        organizationQueryCount[index] = {};
    }

    let domains: string[] = [];
    if (industryCompanyDomains.length === 0) {
        industryCompanyDomains = await getDomainsFromIndustries(
            company,
            organizationQueryCount.length + 1,
            undefined,
            campaign.id,
        );
        domains = industryCompanyDomains;
    }
    if (industryCompanyDomains.length === 0) {
        log.debug("No more domains found", {
            campaignId: campaign.id,
            index,
        });
        return contacts;
    }

    if (filters?.include?.domains && filters?.include?.domains?.length > 0) {
        domains = domains.filter((domain) =>
            filters.include!.domains.includes(domain),
        );
    }
    const newContacts: ApolloCampaignContact[] = [];
    let apolloContactCount = 0;
    for await (const buyerPersona of buyerPersonas) {
        if (skipPersona[buyerPersona.persona_name]) {
            continue;
        }

        if (
            organizationQueryCount[index][buyerPersona.persona_name] ===
            undefined
        ) {
            organizationQueryCount[index][buyerPersona.persona_name] = 0;
        }

        const contacts = await searchApolloContacts({
            searchOptions: {
                person_titles: buyerPersona.job_titles,
                contact_email_status: ["verified"],
                person_locations: company.locations ?? ["United States"],
                q_organization_domains_list:
                    domains?.length > 0
                        ? domains.slice(0, 1000) // Apollo's 1000 domain limit
                        : (industryCompanyDomains ?? []).slice(0, 1000), // Apollo's 1000 domain limit
                organization_num_employees_ranges: getEmployeeCountRange(
                    company.company_sizes,
                ),
                page: Math.ceil(
                    (organizationQueryCount[index][buyerPersona.persona_name] +
                        1) /
                        100,
                ),
            },
            ignoreContacts: existingContacts,
            total: maxLeadsPerPersona,
            totalContactsQueried:
                organizationQueryCount[index][buyerPersona.persona_name],
            campaignId: campaign.id,
            workspaceId: campaign.workspace_id,
        });
        if (contacts.length === 0) {
            skipPersona[buyerPersona.persona_name] = true;
            continue;
        }
        apolloContactCount += contacts.length;
        organizationQueryCount[index][buyerPersona.persona_name] +=
            contacts.length;

        log.info({
            message: `Fetched ${contacts.length} contacts from Apollo`,
            buyerPersonaName: buyerPersona.persona_name,
            campaignId: campaign.id,
        });

        const filteredContacts = await filterUnavailableContacts(
            campaign,
            contacts,
        );
        log.info({
            message: `Found ${filteredContacts.length} contacts after filtering taken/unsubscribed contacts`,
            buyerPersonaName: buyerPersona.persona_name,
            campaignId: campaign.id,
        });

        newContacts.push(
            ...filteredContacts.map((contact) => {
                return {
                    ...contact,
                    buyer_persona: buyerPersona,
                };
            }),
        );
    }

    log.info({
        message: `Found ${newContacts.flat().length} contacts in a batch for ${buyerPersonas.length} personas`,
        campaignId: campaign.id,
    });
    const dedupedContacts = dedupeContacts(newContacts.flat());
    log.info({
        message: `Found ${dedupedContacts.length} contacts after deduping`,
        campaignId: campaign.id,
    });
    contacts.push(...dedupedContacts);

    log.info(`Found ${contacts.length} contacts total`, {
        campaignId: campaign.id,
    });

    const isQuotaFulfilled = contacts.length >= limit;
    if (isQuotaFulfilled || existingContacts.length === contacts.length) {
        return contacts;
    }

    if (apolloContactCount === 0) {
        log.warn(
            `No more contacts found for ${buyerPersonas.length} personas. Trying next organizations page`,
            {
                campaignId: campaign.id,
                currentContactCount: existingContacts.length,
                index,
            },
        );

        return getContactsFromApolloWithIndustries({
            campaign,
            company,
            buyerPersonas,
            existingContacts: contacts,
            filters,
            organizationQueryCount,
            index: index + 1,
            limit,
        });
    }

    return getContactsFromApolloWithIndustries({
        campaign,
        company,
        buyerPersonas,
        existingContacts: contacts,
        filters,
        organizationQueryCount,
        skipPersona,
        industryCompanyDomains,
        index,
        limit,
    });
}

export async function getDomainsFromIndustries(
    _campaignCompany: CampaignCompanyRow,
    _index: number,
    _fetchPages = 4,
    _campaignId: string,
) {
    log.info(
        "Apollo API disabled - returning empty domains for getDomainsFromIndustries",
    );
    return [];
}

/**
 * Get contacts that are not in the database (both not in database and not enriched)
 * Searches using `email`, `linkedin_url`, and `apollo_id`
 */
export function filterExistingContacts(
    contacts: ContactUpdate[],
    existingContacts: ContactRow[],
) {
    return contacts.filter(
        (contact) =>
            !existingContacts.some((ec) => {
                const isMatch =
                    contact.apollo_id === ec.apollo_id ||
                    contact.email === ec.email ||
                    contact.linkedin_url === ec.linkedin_url;
                if (!isMatch) {
                    return false;
                }

                return ec.enriched_at !== null;
            }),
    );
}

/**
 * Get the provided contacts with enriched details, also validate their emails
 *
 *
 * If they're not in the database, they will be enriched, saved to the database, and returned
 * If they're in the database, they won't be enriched and the contact row will be returned as-is
 * @param newContacts all contacts (new and/or existing) that want to be enriched
 * @returns enriched contacts
 */
export async function enrichContacts(
    newContacts: ContactUpdate[],
    campaignId: string,
) {
    const existingContacts = await getExistingContacts(newContacts);
    log.info(`Found ${existingContacts.length} existing contacts`, {
        contactIds: existingContacts.map((c) => c.id),
    });

    const missingContacts = filterExistingContacts(
        newContacts,
        existingContacts,
    );
    log.info(`Found ${missingContacts.length} missing contacts`, {
        contactIds: missingContacts.map((c) => c.id ?? c.email),
    });

    // Pre-check credits before starting enrichment process
    if (missingContacts.length > 0) {
        const workspace = await getWorkspaceByCampaignId(campaignId);
        const subscription = await getActiveSubscriptionForWorkspace(
            workspace.workspace_id,
        );

        // Check if we have enough credits for the maximum possible enrichment
        // We deduct for missingContacts.length as this is the max we might enrich
        await deductCredits(subscription, {
            creditType: CreditType.LeadEnrichmentCredits,
            amount: missingContacts.length,
            description: "Lead enrichment credit pre-check",
            campaignId,
        });

        log.info(
            `Credit pre-check passed for ${missingContacts.length} contacts`,
        );
    }

    const enrichedContactsFromIcyPeas =
        await getEmailsViaIcyPeas(missingContacts);

    const contactsForFindymail = missingContacts.filter((contact) => {
        const icyPeasContact = enrichedContactsFromIcyPeas.find(
            (c) => c.id === contact.id,
        );

        return !icyPeasContact || !icyPeasContact.email;
    });

    log.debug(
        `Enriched ${missingContacts.length - contactsForFindymail.length}/${missingContacts.length} contacts from IcyPeas`,
        {
            contacts: enrichedContactsFromIcyPeas.map((c) => ({
                id: c.id,
                linkedin_url: c.linkedin_url,
                email: c.email,
            })),
        },
    );

    const enrichedContactsFromFindymail =
        await getEmailsViaFindymail(contactsForFindymail);

    const contactsForApollo = contactsForFindymail.filter((contact) => {
        const findyMailContact = enrichedContactsFromFindymail.find(
            (c) => c.id === contact.id,
        );

        return !findyMailContact || !findyMailContact.email;
    });
    log.debug(
        `Enriched ${enrichedContactsFromFindymail.length - contactsForApollo.length}/${enrichedContactsFromFindymail.length} contacts from Findymail`,
        {
            contacts: enrichedContactsFromFindymail.map((c) => ({
                id: c.id,
                linkedin_url: c.linkedin_url,
                email: c.email,
            })),
        },
    );

    const enrichedContactsFromApollo = await getEmailsViaApollo(
        contactsForApollo.map((contact) => {
            return {
                id: contact.apollo_id || undefined,
                email:
                    contact.email !== "email_not_unlocked@domain.com"
                        ? contact.email
                        : undefined,
                first_name: contact.first_name,
                last_name: contact.last_name,
                linkedin_url: contact.linkedin_url,
                organization_name: contact.company_name,
                name: contact.name,
            };
        }),
    );

    log.debug(
        `Enriched ${enrichedContactsFromApollo.filter((c) => c.email).length}/${enrichedContactsFromApollo.length} contacts from Apollo`,
        {
            contacts: enrichedContactsFromApollo.map((c) => ({
                id: c.id,
                linkedin_url: c.linkedin_url,
                email: c.email,
            })),
        },
    );

    const enrichedContacts = [
        ...enrichedContactsFromIcyPeas.filter((c) => c.email),
        ...enrichedContactsFromFindymail.filter((c) => c.email),
        ...enrichedContactsFromApollo.filter((c) => c.email),
    ];

    await insertCampaignsApolloUsage(
        campaignId,
        thirdPartyServiceEndpoint.Values.enrich_people,
        enrichedContacts.length,
    );

    const enrichedAndExistingContacts = enrichedContacts.concat(
        existingContacts.map(({ apollo_id, ...contact }) => ({
            ...contact,
            id: apollo_id!,
        })),
    ) as EnrichedPerson[];

    const contacts = newContacts.map<ContactInsert>((missingContact) => {
        const enrichedContact = enrichedAndExistingContacts.find(
            (enrichedContact) => {
                const areApolloIdsMatching =
                    enrichedContact.id &&
                    missingContact.apollo_id &&
                    enrichedContact.id === missingContact.apollo_id;
                if (areApolloIdsMatching) {
                    return true;
                }

                const areEmailsMatching =
                    enrichedContact.email &&
                    missingContact.email &&
                    enrichedContact.email === missingContact.email;
                if (areEmailsMatching) {
                    return true;
                }

                const areLinkedInUrlsMatching =
                    !!enrichedContact.linkedin_url &&
                    !!missingContact.linkedin_url &&
                    areLinkedInUrlsMatchingFunction(
                        enrichedContact.linkedin_url,
                        missingContact.linkedin_url,
                    );
                if (areLinkedInUrlsMatching) {
                    return true;
                }

                const areNamesAndCompanyMatching =
                    missingContact.company_name &&
                    enrichedContact.organization?.name ===
                        missingContact.company_name &&
                    toName(enrichedContact) === toName(missingContact);
                if (areNamesAndCompanyMatching) {
                    return true;
                }

                return false;
            },
        );
        if (enrichedContact) {
            const contact = transformApolloContactToContact(enrichedContact);
            const hasEmail =
                contact.email &&
                contact.email !== "email_not_unlocked@domain.com";
            if (!hasEmail) {
                log.warn("Enriched contact found but email is not unlocked", {
                    enrichedContact,
                    missingContact,
                });
            }

            return {
                ...contact,
                id: missingContact.id,
                enriched_at: dayjs().toISOString(),
            };
        }
        log.warn("No enriched contact found for contact", {
            contact: missingContact,
        });

        const hasEmail =
            missingContact.email &&
            missingContact.email !== "email_not_unlocked@domain.com";
        if (!hasEmail) {
            log.warn(
                "Couldn't match contact with enriched contact and contact has no email",
                {
                    contact: missingContact,
                },
            );
        }

        return {
            ...missingContact,
            enriched_at: dayjs().toISOString(),
        };
    });

    log.debug(`Upserting ${contacts.length} contacts`, {
        contacts: contacts.map((c) => ({
            id: c.id,
            apollo_id: c.apollo_id,
            linkedin_url: c.linkedin_url,
            email: c.email,
            enriched_at: c.enriched_at,
        })),
    });

    const upsertedContacts = await upsertContacts(contacts);

    return upsertedContacts;
}

export async function getEmailsViaFindymail(
    contacts: ContactInsert[],
): Promise<ContactInsert[]> {
    const chunks = splitIntoChunks(contacts, 10);

    const contactsWithEmails: ContactInsert[] = [];
    const contactsWithoutEmails: ContactInsert[] = [];

    log.debug(`Getting emails for ${contacts.length} contacts`, {
        contacts: contacts.map((c) => ({
            id: c.id,
            linkedin_url: c.linkedin_url,
        })),
    });

    for (const chunk of chunks) {
        const results = await Promise.allSettled(
            chunk.map(async (contact) => {
                if (!contact.linkedin_url) {
                    return { type: "no_linkedin", contact };
                }

                const contactWithEmail = await getContactEmail(
                    contact.linkedin_url,
                );

                const enrichedContact = {
                    ...contact,
                    email: contactWithEmail?.contact.email,
                };

                if (enrichedContact.email) {
                    return { type: "with_email", contact: enrichedContact };
                } else {
                    return { type: "no_email", contact };
                }
            }),
        );

        results.forEach((result) => {
            if (result.status === "fulfilled" && result.value) {
                const { type, contact } = result.value;
                if (type === "with_email") {
                    contactsWithEmails.push(contact);
                } else {
                    contactsWithoutEmails.push(contact);
                }
            }
        });
    }

    const validatedContactsWithEmails =
        await validateContacts(contactsWithEmails);

    return [...validatedContactsWithEmails, ...contactsWithoutEmails];
}

export async function getEmailsViaApollo(
    contacts: ContactInsert[],
): Promise<ContactInsert[]> {
    log.info(
        "Apollo API disabled - returning contacts without enrichment for getEmailsViaApollo",
    );
    return contacts;
}

const FILTER_PATTERNS: Record<string, string[]> = {
    Barracuda: ["barracuda", "barracudanetworks"],
    Proofpoint: ["proofpoint", "pphosted", "pcehosted"],
    Mimecast: ["mimecast"],
    IronPort: ["courier", "ironport", "cisco", "emaildelivery"],
    "Proofpoint TAP": ["protection.outlook.com"],
    SendGrid: ["sendgrid"],
    Cloudmark: ["cloudmark"],
    MxLogic: ["mxlogic"],
    SpamExperts: ["spamexperts"],
    "Google-Filter": ["google.com"],
};

// Global in-memory cache for ESG lookups
const esgCache: Record<string, string | null | undefined> = {};

function extractDomain(email: string): string | null {
    if (!email || typeof email !== "string" || !email.includes("@")) {
        return null;
    }
    return email.split("@").pop()?.trim().toLowerCase() || null;
}

async function lookupESG(
    domains: Set<string>,
    timeout: number = 10_000,
): Promise<Record<string, string | null>> {
    const resolver = new Resolver();
    const limit = PLimit(8); // ECS-safe concurrency
    const results: Record<string, string | null> = {};
    await Promise.all(
        Array.from(domains).map((domain) =>
            limit(async () => {
                // Return cached if present
                if (esgCache[domain] !== undefined) {
                    results[domain] = esgCache[domain];
                    return;
                }
                try {
                    const mxs = await new Promise<string[]>(
                        (resolve, reject) => {
                            let finished = false;
                            const timer = setTimeout(() => {
                                if (!finished) {
                                    finished = true;
                                    reject(new Error("timeout"));
                                }
                            }, timeout);
                            resolver.resolveMx(domain, (err, addresses) => {
                                clearTimeout(timer);
                                if (finished) {
                                    return;
                                }
                                finished = true;
                                if (
                                    err ||
                                    !addresses ||
                                    addresses.length === 0
                                ) {
                                    return resolve([]);
                                }
                                resolve(
                                    addresses.map((mx) =>
                                        mx.exchange.toLowerCase(),
                                    ),
                                );
                            });
                        },
                    );
                    let found: string | null = null;
                    for (const mx of mxs) {
                        for (const [gateway, patterns] of Object.entries(
                            FILTER_PATTERNS,
                        )) {
                            for (const pat of patterns) {
                                if (mx.includes(pat)) {
                                    found = gateway;
                                    break;
                                }
                            }
                            if (found) {
                                break;
                            }
                        }
                        if (found) {
                            break;
                        }
                    }
                    results[domain] = found;
                    esgCache[domain] = found;
                } catch {
                    results[domain] = null;
                    esgCache[domain] = null;
                }
            }),
        ),
    );
    return results;
}

/**
 * Attempt to validate contacts' emails so the emails wouldn't bounce
 */
export async function validateContacts(contacts: ContactInsert[]) {
    const contactsWithESG: ContactInsert[] = [];
    let contactsWithoutESG: ContactInsert[] = [];

    if (config.esg.DISABLED) {
        contactsWithoutESG = contacts;
    } else {
        const domains = new Set(
            contacts
                .filter(
                    (c): c is ContactInsert & { email: string } => !!c.email,
                )
                .map((c) => extractDomain(c.email) as string)
                .filter(Boolean),
        );
        const domainToESG = await lookupESG(domains);

        for (const contact of contacts) {
            const domain = contact.email ? extractDomain(contact.email) : null;
            if (domain && domainToESG[domain]) {
                contactsWithESG.push(contact);
            } else {
                contactsWithoutESG.push(contact);
            }
        }
    }

    // Only verify emails for contacts without ESG
    const emailValidationResults = await getEmailVerifications(
        contactsWithoutESG
            .filter(
                (contact): contact is ContactInsert & { email: string } =>
                    !!contact.email &&
                    contact.email !== "email_not_unlocked@domain.com",
            )
            .map((contact) => contact.email),
    );

    // Merge results back
    const contactsWithEmailValidationStatus: ContactInsert[] = [];

    for (const contact of contactsWithESG) {
        contactsWithEmailValidationStatus.push({
            ...contact,
            email_validation_status: null,
            email_validated_at: dayjs().toISOString(),
            do_not_send_reason: "Has ESG",
        });
    }
    for (const contact of contactsWithoutESG) {
        const emailResult = emailValidationResults.find(
            (emailResult) => emailResult.email === contact.email,
        );
        if (!emailResult) {
            contactsWithEmailValidationStatus.push({
                ...contact,
                email_validation_status: {
                    error: "No result from email verifier",
                },
                email_validated_at: dayjs().toISOString(),
                do_not_send_reason:
                    contactDoNotSendReason.Values["Invalid email"],
            });
            continue;
        }
        if (emailResult.result !== "ok") {
            contactsWithEmailValidationStatus.push({
                ...contact,
                email_validation_status: emailResult,
                email_validated_at: dayjs().toISOString(),
                do_not_send_reason:
                    contactDoNotSendReason.Values["Invalid email"],
            });
            continue;
        }
        contactsWithEmailValidationStatus.push({
            ...contact,
            email_validation_status: emailResult,
            email_validated_at: dayjs().toISOString(),
        });
    }

    return contactsWithEmailValidationStatus;
}

/**
 * Filters out contacts that are unsubscribed, in a campaign or have a do not send reason (e.g. bounce)
 */
export async function filterUnavailableContacts<T extends ContactRow>(
    campaign: CampaignRow,
    contacts: T[],
) {
    const { data: campaignContacts, error } = await supabase
        .from("campaign_contacts")
        .select(
            "unsubscribed_at, contact_id, campaigns!inner(status), contacts!inner(do_not_send_reason)",
        )
        .eq("workspace_id", campaign.workspace_id)
        .in(
            "contact_id",
            contacts.map((contact) => contact.id),
        );

    if (error) {
        log.error({
            campaign,
            contacts,
            error,
            message: "Error fetching campaign contacts",
        });
        throw error;
    }

    if (campaignContacts.length === 0) {
        return contacts;
    }

    return contacts.filter((contact) => {
        if (
            contact.do_not_send_reason !== null &&
            contact.do_not_send_reason !== undefined
        ) {
            return false;
        }

        const existingCampaignContact = campaignContacts.find(
            (campaignContact) => {
                return campaignContact.contact_id === contact.id;
            },
        );

        if (!existingCampaignContact) {
            return true;
        }

        const hasUnsubscribed =
            existingCampaignContact.unsubscribed_at !== null;

        if (hasUnsubscribed) {
            return false;
        }

        const isCurrentlyInCampaign =
            existingCampaignContact.campaigns.status !==
                campaignStatus.Values.Completed &&
            existingCampaignContact.campaigns.status !==
                campaignStatus.Values.Draft;

        if (isCurrentlyInCampaign) {
            return false;
        }

        if (existingCampaignContact.contacts.do_not_send_reason !== null) {
            return false;
        }

        return true;
    });
}

/**
 * Filters out duplicate contacts - removing company_fit_score prioritization
 */
function dedupeContacts<T extends ContactRow>(contacts: T[]) {
    return Array.from<T>(
        contacts
            .reduce((map, contact) => {
                const existingContact = map.get(contact.linkedin_url);

                if (!existingContact) {
                    map.set(contact.linkedin_url, contact);
                }

                return map;
            }, new Map())
            .values(),
    );
}

export async function getEmailsViaIcyPeas(
    contacts: ContactInsert[],
): Promise<ContactInsert[]> {
    if (contacts.length === 0) {
        return [];
    }

    const dataRows: [string, string, string][] = contacts.map((c) => [
        c.first_name ?? "",
        c.last_name ?? "",
        c.organization?.primary_domain || c.company_name || "",
    ]);

    const bulkRequest: IcyPeasBulkSearchRequest = {
        task: "email-search",
        name: `reachpilot-${Date.now()}`,
        data: dataRows,
    };

    log.debug(`Getting emails for ${contacts.length} contacts`, {
        contacts: contacts.map((c) => ({
            id: c.id,
            linkedin_url: c.linkedin_url,
        })),
    });

    let fileId: string;
    try {
        const batchResponse = await getBatchEmails(bulkRequest);
        fileId = batchResponse.file;
    } catch (error) {
        log.error("IcyPeas bulk search initiation failed", { error });
        return [];
    }

    const found: Map<number, IcyPeasSearchItem> = new Map();
    const timeoutMs = 2 * 60 * 1000; // 2 minutes
    const start = Date.now();

    async function fetchAllPages() {
        const limit = 100;
        let nextSorts: [number, string][] | undefined;
        let hasMore = true;

        while (hasMore) {
            const result = await fetchSearchResults({
                mode: "bulk",
                file: fileId,
                limit,
                ...(nextSorts ? { next: true, sorts: nextSorts } : {}),
            });

            for (const item of result.items) {
                if (item.status === "FOUND" || item.status === "DEBITED") {
                    found.set(item.order, item);
                }
            }

            if (result.items.length < limit) {
                hasMore = false;
            } else {
                nextSorts = result.sorts;
            }
        }
    }

    while (Date.now() - start < timeoutMs) {
        try {
            await fetchAllPages();

            if (found.size === contacts.length) {
                break;
            }
        } catch (error) {
            log.error("Error polling IcyPeas results", { error, fileId });
        }

        await wait(3000);
    }

    const contactsWithEmails: ContactInsert[] = [];
    const contactsWithoutEmails: ContactInsert[] = [];
    const processedContactIndices = new Set<number>();

    found.forEach((item) => {
        const original = contacts[item.order];
        const primaryEmail = item.results.emails?.[0]?.email;
        processedContactIndices.add(item.order);

        if (!primaryEmail) {
            contactsWithoutEmails.push(original);
            return;
        }
        contactsWithEmails.push({
            ...original,
            email: primaryEmail,
        });
    });

    contacts.forEach((contact, index) => {
        if (!processedContactIndices.has(index)) {
            contactsWithoutEmails.push(contact);
        }
    });

    const validatedContactsWithEmails =
        await validateContacts(contactsWithEmails);

    return [...validatedContactsWithEmails, ...contactsWithoutEmails];
}
