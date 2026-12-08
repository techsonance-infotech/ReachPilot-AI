import {
    getContactsFromApollo,
    validateContacts,
} from "@/components/campaign/contacts";
import {
    getCampaignContactsForCampaign,
    getHubspotList,
    getHubspotListContacts,
    getImportedContacts,
    getSalesforceCampaign,
    getSalesforceCampaignMembers,
    insertCampaignContacts,
} from "@/components/launcher/database";
import { supabase } from "@/services/supabase";
import { JobTypes } from "@/models/jobs";
import {
    getPersonaCountTracker,
    storePersonaCountTracker,
} from "@/tasks/base.task";
import chat, { call, withStructuredOutput } from "@/services/llm/openai";
import { splitIntoChunks } from "@/utils/array";
import { getEmailAndDomainInclusivity } from "@/utils/campaign";
import dayjs from "@/utils/dayjs";
import logger from "@/utils/log";
import {
    CampaignCompanyRow,
    CampaignRow,
    contactNextAction,
    ContactRow,
    CampaignOrganizationInsert,
    CampaignOffer,
    campaignType,
    CampaignContactInsert,
    isIntentCampaign,
    isLinkedInCampaignType,
    ContactInsert,
} from "@reachpilot-ai/db";
import type { Organization as _Organization } from "@/models/apollo";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { z } from "zod";
import { addJob } from "@/workers";
import {
    getValidCampaignContacts,
    getExcludedLeads,
    insertContacts,
    insertCampaignOrganizations,
    getOrganizationsDetailsByCampaignId,
    getOrganizationsByCampaignIdPaginated,
    getCampaignContacts as _getCampaignContacts,
    getSuppressionSetting,
    getSuppressedLeads,
} from "@/tasks/generateCampaignLeads/database";
import {
    getAvailableEmailSpotsTodayForCampaign,
    getCountOfGatherableNewContacts,
    getIsCampaignScheduledForToday,
} from "@/tasks/scheduleCampaignProcessing/controller";
import {
    checkBundleBalance,
    getActiveSubscriptionForWorkspace,
    getLeadSearchCreditsLeft,
} from "@/components/subscriptions/controller";
import axios, { AxiosError } from "axios";
import config from "@/config";
import { deductCredits } from "@/components/subscriptions/credit-manager";
import { CreditType } from "../../../../../db/src/types/knex";
import { getCompanyByCampaignId as getCompanyByCampaignId } from "@/components/launcher/database";
import { addContactsToLinkedInCampaign } from "@/services/linked-in";
import { Json } from "../../../../../db/src/types/supabase";
import { getCampaignCompany } from "@/components/subscriptions/database";
import { toName } from "@/utils/text/convert";
import { normalizeLinkedInUrl } from "@/utils/string";

type CampaignContact = ContactRow & {
    buyer_persona: NonNullable<CampaignOffer["buyer_personas"]>[number];
};

export async function generateLeadsForCampaign(
    campaign: CampaignRow,
    log = logger,
) {
    if (isIntentCampaign(campaign.type)) {
        log.info("Ignoring LINKEDIN_INTENT_SEARCH in generateLeadsForCampaign", {
            campaignId: campaign.id,
        });
        return;
    }

    log = log.child({
        campaignId: campaign.id,
    });

    const subscription = await getActiveSubscriptionForWorkspace(
        campaign.workspace_id,
    );

    if (campaign.account_fit_analysis && campaign.account_quantity) {
        // Get existing organizations and their count
        const existingOrgs = await getOrganizationsDetailsByCampaignId(
            campaign.id,
        );

        // Get current offset from metadata (default to 0 if not set)
        const currentOffset =
            campaign.metadata?.account_organization_offset ?? 0;

        // Check if we need more organizations based on quantity or if offset has reached limit
        const offsetLimitReached =
            currentOffset > 0 &&
            existingOrgs.length > 0 &&
            currentOffset >= existingOrgs.length * 2; // Using a threshold of 2x the org count

        // If we already have the required number of organizations, skip generating more
        // Unless offset has reached limit, which indicates we need fresh leads
        if (
            existingOrgs.length >= campaign.account_quantity &&
            !offsetLimitReached
        ) {
            log.info(
                `Campaign already has ${existingOrgs.length} organizations, which meets or exceeds the required ${campaign.account_quantity}`,
            );
        } else {
            if (offsetLimitReached) {
                log.info(
                    `Offset (${currentOffset}) has reached limit relative to organization count (${existingOrgs.length}). Fetching fresh leads.`,
                    {
                        offsetLimitReached: true,
                        currentOffset,
                        existingOrgsCount: existingOrgs.length,
                    },
                );
            }
            const { lookAlikeCompanies, company_profile } =
                campaign.account_fit_analysis;

            const searchQuery = lookAlikeCompanies.join(", ");

            const filters = {
                industries: company_profile.industries,
                sizes: company_profile.sizes,
                locations: company_profile.locations,
                technologies: company_profile.technologies,
            };

            const companiesToAnalyze = 10; // batch size
            const totalQuantity = campaign.account_quantity || 50;
            let remainingQuantity = totalQuantity - existingOrgs.length;

            // If offset limit reached, add more to the remaining quantity to fetch fresh leads
            if (offsetLimitReached) {
                const additionalQuantity = Math.min(
                    20,
                    Math.floor(remainingQuantity * 0.5),
                );
                log.info(
                    `Adding ${additionalQuantity} to remaining quantity due to offset limit reached`,
                    {
                        originalRemainingQuantity: remainingQuantity,
                        additionalQuantity,
                        newRemainingQuantity:
                            remainingQuantity + additionalQuantity,
                    },
                );
                remainingQuantity += additionalQuantity;
            }

            const totalBatches = Math.ceil(
                remainingQuantity / companiesToAnalyze,
            );

            log.info("Starting company search", {
                totalQuantity,
                remainingQuantity,
                totalBatches,
                filters,
            });

            let allSearchResults: Awaited<
                ReturnType<typeof findSimilarCompanies>
            > = [];
            let currentBatch = 1;
            let wasInterrupted = false;
            let findSimilarCompaniesCallCount = 0; // Counter for findSimilarCompanies calls

            // Pre-populate excluded URLs from existing organizations
            const excludedUrls = existingOrgs
                .filter((org) => !!org.website_url)
                .map((org) => org.website_url!);

            log.debug("Initialized search with excluded URLs", {
                excludedUrlsCount: excludedUrls.length,
            });

            try {
                while (
                    allSearchResults.length < remainingQuantity &&
                    currentBatch <= totalBatches * 2
                ) {
                    log.info(
                        `Processing batch ${currentBatch} of ${totalBatches} (Remaining: ${remainingQuantity - allSearchResults.length})`,
                    );

                    // Add newly found website URLs to exclude list
                    const newExcludedUrls = [
                        ...excludedUrls,
                        ...allSearchResults.map((result) => result.website_url),
                    ];

                    try {
                        // Check if we need to wait after every 10 calls
                        if (
                            findSimilarCompaniesCallCount > 0 &&
                            findSimilarCompaniesCallCount % 10 === 0
                        ) {
                            log.info(
                                `Waiting for 2 minutes after ${findSimilarCompaniesCallCount} calls to findSimilarCompanies`,
                            );
                            await new Promise((resolve) =>
                                setTimeout(resolve, 2 * 60 * 1000),
                            ); // 2 minutes in milliseconds
                        }

                        // Pre-check credits before calling AI research API
                        await deductCredits(subscription, {
                            creditType: CreditType.AiResearchCredits,
                            amount: 1 / 3,
                            description: "Company research",
                            campaignId: campaign.id,
                        });

                        try {
                            const batchResults = await findSimilarCompanies(
                                searchQuery,
                                Math.min(
                                    companiesToAnalyze,
                                    remainingQuantity - allSearchResults.length,
                                ),
                                filters,
                                log,
                                newExcludedUrls,
                            );

                            findSimilarCompaniesCallCount++; // Increment the counter after each call

                            log.debug("Batch search completed", {
                                batchNumber: currentBatch,
                                resultsFound: batchResults?.length || 0,
                                totalCallsMade: findSimilarCompaniesCallCount,
                            });

                            if (batchResults && batchResults.length > 0) {
                                allSearchResults = [
                                    ...allSearchResults,
                                    ...batchResults,
                                ];
                                const uniqueUrls = new Set<string>();
                                allSearchResults = allSearchResults
                                    .filter((result) => {
                                        if (
                                            uniqueUrls.has(result.website_url)
                                        ) {
                                            return false;
                                        }
                                        uniqueUrls.add(result.website_url);
                                        return true;
                                    })
                                    .slice(0, remainingQuantity);
                            }

                            if (allSearchResults.length >= remainingQuantity) {
                                break;
                            }

                            currentBatch++;
                        } catch (error) {
                            // Refund credits
                            await deductCredits(subscription, {
                                creditType: CreditType.AiResearchCredits,
                                amount: -(1 / 3),
                                description:
                                    "Refund credits for company research",
                                campaignId: campaign.id,
                            });

                            throw error;
                        }
                    } catch (batchError) {
                        log.error("Error processing batch", {
                            error: batchError,
                            currentBatch,
                            resultsCollected: allSearchResults.length,
                            totalCallsMade: findSimilarCompaniesCallCount,
                        });
                        wasInterrupted = true;
                        break; // Exit the loop but continue with existing results
                    }
                }
            } catch (error) {
                log.error("Critical error during batch processing", {
                    error,
                    currentBatch,
                    resultsCollected: allSearchResults.length,
                    totalCallsMade: findSimilarCompaniesCallCount,
                });
                wasInterrupted = true;
            }

            // Process whatever results we have, even if we hit an error
            allSearchResults = allSearchResults.slice(0, remainingQuantity);
            log.info("Company search completed", {
                totalCompaniesFound: allSearchResults.length,
                remainingQuantity,
            });
            log.debug("Final search results", { results: allSearchResults });

            if (allSearchResults.length === 0) {
                log.warn("No companies found during search", {
                    wasInterrupted,
                    searchQuery,
                    filters,
                });
            } else {
                // Transform search results into CampaignOrganizationInsert format
                const organizationsToInsert: CampaignOrganizationInsert[] =
                    allSearchResults.map((org) => ({
                        campaign_id: campaign.id,
                        name: org.name,
                        website_url: org.website_url || null,
                        linkedin_url: org.linkedin_url || null,
                        description: org.description || null,
                        matching_criteria: org.matching_criteria || null,
                        primary_industry: org.primary_industry || null,
                        match_percentage: org.match_percentage || null,
                    }));

                // Store the search results in campaign_organizations table using the existing function
                const data = await insertCampaignOrganizations(
                    organizationsToInsert,
                );
                log.info("Organizations inserted successfully", {
                    insertedCount: data.length,
                });
                log.debug("Inserted organization details", {
                    organizations: data,
                });
            }
        }
    }

    const isCampaignScheduledForToday =
        await getIsCampaignScheduledForToday(campaign);
    if (!isCampaignScheduledForToday) {
        log.info("Today is not a scheduled day for the campaign");
        return;
    }

    const company = await getCompanyByCampaignId(campaign.id);
    if (!company) {
        log.error("Company not found");
        return;
    }

    let campaignContacts: CampaignContact[] = [];
    const contactsToInsert: CampaignContactInsert[] = [];

    const next_action_at = dayjs().toISOString();

    if (campaign.lead_info.additionalTestingLeads?.listId) {
        const additionalTestingLeads =
            campaign.lead_info.additionalTestingLeads;
        log.info("Processing additional testing leads first", {
            listId: additionalTestingLeads.listId,
            listName: additionalTestingLeads.listName || "Unknown List",
        });

        const testingLeads = await processCsvContacts(
            additionalTestingLeads.listId!,
            campaign,
            100000,
            log,
        );

        contactsToInsert.push(
            ...testingLeads.map((contact) => ({
                campaign_id: campaign.id,
                contact_id: contact.id,
                workspace_id: campaign.workspace_id,
                buyer_persona: contact.buyer_persona,
                // Subtracting time which will prioritize sending email to these leads first
                next_action_at: dayjs(next_action_at)
                    .subtract(1, "second")
                    .toISOString(),
                next_action_status: contact.email
                    ? contactNextAction.Values.send_email_1
                    : contactNextAction.Values.error,
                error: contact.email ? undefined : "Contact has no email",
            })),
        );
        log.info("Added additional testing leads", {
            count: testingLeads.length,
            listName: additionalTestingLeads.listName || "Unknown List",
        });
    }

    // Skip email spots check for LinkedIn campaigns as they don't send emails
    let remainingSpots: number;
    if (isLinkedInCampaignType(campaign.type)) {
        // For LinkedIn campaigns, we don't limit by email spots
        remainingSpots = Number.MAX_SAFE_INTEGER;
        log.info("Skipping email spots check for LinkedIn campaign", {
            campaignType: campaign.type,
        });
    } else {
        const countOfAvailableEmails =
            await getAvailableEmailSpotsTodayForCampaign(campaign);

        remainingSpots = countOfAvailableEmails - contactsToInsert.length;
    }

    if (remainingSpots > 0) {
        log.info("Processing regular leads", {
            remainingSpots,
            testingLeadsCount: campaignContacts.length,
        });

        let regularContacts: CampaignContact[] = [];

        switch (campaign.lead_info.type) {
            case "New":
                regularContacts = await processNewContacts(
                    campaign,
                    company,
                    remainingSpots,
                    log,
                );
                break;
            case "Existing":
                if (campaign.type === "ABM") {
                    regularContacts = await processNewContacts(
                        campaign,
                        company,
                        remainingSpots,
                        log,
                    );
                    break;
                }
                regularContacts = await processExistingContacts(
                    campaign,
                    remainingSpots,
                    log,
                );
                break;
        }

        campaignContacts.push(...regularContacts);
    }

    if (campaignContacts.length === 0) {
        return;
    }

    const suppressedContacts = await getSuppressedContacts(
        campaignContacts,
        campaign,
        log,
    );
    campaignContacts = campaignContacts.filter(
        (contact) => !suppressedContacts.some((s) => s.id === contact.id),
    );

    contactsToInsert.push(
        ...campaignContacts.map((contact) => {
            // Don't enrich or email contacts without emails for existing leads campaigns
            if (
                !contact.email &&
                campaign.type === campaignType.Values["Existing leads"]
            ) {
                return {
                    campaign_id: campaign.id,
                    contact_id: contact.id,
                    workspace_id: campaign.workspace_id,
                    buyer_persona: contact.buyer_persona,
                    next_action_at: null,
                    next_action_status: contactNextAction.Values.error,
                    error: "Contact has no email",
                };
            }

            if (contact.do_not_send_reason) {
                return {
                    campaign_id: campaign.id,
                    contact_id: contact.id,
                    workspace_id: campaign.workspace_id,
                    buyer_persona: contact.buyer_persona,
                    next_action_at: null,
                    next_action_status: contactNextAction.Values.error,
                    error: "Risky email",
                };
            }

            return {
                campaign_id: campaign.id,
                contact_id: contact.id,
                workspace_id: campaign.workspace_id,
                buyer_persona: contact.buyer_persona,
                next_action_at,
                next_action_status:
                    // Existing leads campaigns don't enrich the contacts, immediately send email
                    campaign.type === campaignType.Values["Existing leads"]
                        ? contactNextAction.Values.send_email_1
                        : contactNextAction.Values.enrich_contact,
            };
        }),
    );

    contactsToInsert.push(
        ...suppressedContacts.map<CampaignContactInsert>((contact) => {
            return {
                campaign_id: campaign.id,
                contact_id: contact.id,
                workspace_id: campaign.workspace_id,
                buyer_persona: contact.buyer_persona,
                next_action_at: null,
                next_action_status: contactNextAction.Values.error,
                error: "Suppressed contact",
            };
        }),
    );

    log.info(`Inserting ${contactsToInsert.length} campaign contacts`);
    await insertCampaignContacts(contactsToInsert);
    log.info(
        `Successfully inserted ${campaignContacts.length} campaign contacts`,
    );

    if (campaign.type === campaignType.Values.LinkedIn) {
        // Simple CRM sync - store all contacts in crm_leads regardless of email
        try {
            log.info("Starting simple CRM sync for campaign contacts", {
                campaignId: campaign.id,
                totalContacts: contactsToInsert.length,
                campaignType: campaign.type,
            });

            // Use existing campaignContacts data instead of making redundant Supabase query
            if (campaignContacts && campaignContacts.length > 0) {
                // First, create CRM accounts from organization data
                // Use the actual count that will be inserted into crm_leads
                const actualLeadsToInsert = contactsToInsert.length;
                const leadsForAccounts = campaignContacts.slice(
                    0,
                    actualLeadsToInsert,
                );

                log.info("Processing CRM accounts for leads being inserted", {
                    campaignId: campaign.id,
                    totalLeads: campaignContacts.length,
                    actualLeadsToInsert,
                    leadsForAccounts: leadsForAccounts.length,
                    calculation: `Creating CRM accounts for all ${actualLeadsToInsert} leads being inserted`,
                });

                const crmAccountsToInsert = leadsForAccounts
                    .filter((contact) => contact.organization?.primary_domain)
                    .map((contact) => {
                        const org = contact.organization!;

                        // Get phone number from organization (try primary_phone first, then phone)
                        const phoneNumber =
                            org.primary_phone?.number || org.phone || null;

                        return {
                            workspace_id: campaign.workspace_id,
                            domain: org.primary_domain!,
                            name:
                                org.name ||
                                contact.company_name ||
                                "Unknown Company",
                            account_type: "prospect",
                            lead_source: "campaign_generation",
                            source_tables: ["campaign_contacts"],
                            website_url: org.website_url || null,
                            phone_number: phoneNumber,
                            custom_fields: {
                                apollo_organization_id: org.id,
                                linkedin_url: org.linkedin_url,
                                founded_year: org.founded_year,
                            },
                        };
                    });

                // Remove duplicate accounts based on domain
                const uniqueAccounts = crmAccountsToInsert.filter(
                    (account, index, self) =>
                        index ===
                        self.findIndex((a) => a.domain === account.domain),
                );

                // Create a map of domain to CRM account ID for linking leads
                const domainToAccountIdMap = new Map<string, string>();

                if (uniqueAccounts.length > 0) {
                    log.info("Inserting CRM accounts", {
                        campaignId: campaign.id,
                        totalAccounts: uniqueAccounts.length,
                        sampleDomains: uniqueAccounts
                            .slice(0, 3)
                            .map((a) => a.domain),
                        sampleNames: uniqueAccounts
                            .slice(0, 3)
                            .map((a) => a.name),
                    });

                    // Insert CRM accounts and get their IDs
                    const { data: insertedAccounts, error: accountError } =
                        await supabase
                            .from("crm_accounts")
                            .upsert(uniqueAccounts, {
                                onConflict: "workspace_id,domain",
                                ignoreDuplicates: false,
                            })
                            .select("id, domain");

                    if (accountError) {
                        log.error("Failed to insert CRM accounts", {
                            error: accountError,
                            campaignId: campaign.id,
                        });
                    } else {
                        log.info("Successfully inserted CRM accounts", {
                            count: insertedAccounts?.length || 0,
                        });

                        // Build domain to account ID mapping
                        if (insertedAccounts) {
                            insertedAccounts.forEach((account) => {
                                domainToAccountIdMap.set(
                                    account.domain,
                                    account.id,
                                );
                            });
                        }
                    }
                }

                // Create CRM leads for ALL contacts (with or without emails)
                const crmLeadsToInsert: Array<{
                    workspace_id: string;
                    crm_account_id: string | null;
                    email: string | null;
                    first_name: string | null;
                    last_name: string | null;
                    job_title: string | null;
                    department: string | null;
                    phone_number: string | null;
                    mobile_number: string | null;
                    linkedin_url: string | null;
                    twitter_handle: string | null;
                    country: string | null;
                    state: string | null;
                    city: string | null;
                    timezone: string | null;
                    lead_source: string;
                    source_tables: string[];
                    tags: string[];
                    custom_fields: {
                        campaign_id: string;
                        campaign_name: string | null;
                        contact_id: string;
                        has_real_email: boolean;
                        apollo_id: string | null;
                        apollo_organization_id: string | null;
                        organization_name: string | null;
                        organization_domain: string | null;
                        company_name: string | null;
                        departments: string[];
                        subdepartments: string[];
                        functions: string[];
                        seniority: string | null;
                        headline: string | null;
                        website_url: string | null;
                        photo_url: string | null;
                        employment_history: Json;
                        buyer_persona: Json;
                        source: string | null;
                    };
                }> = campaignContacts.map((campaignContact) => {
                    const contact = campaignContact;

                    const email =
                        contact.email && contact.email.trim() !== ""
                            ? contact.email
                            : null;

                    // Get phone number from organization if available, otherwise from contact
                    const phoneNumber =
                        contact.organization?.phone ||
                        contact.phone_number ||
                        null;

                    // Get CRM account ID based on organization domain
                    // Link CRM accounts for all leads being inserted
                    const isLeadInAccountRange =
                        campaignContacts.indexOf(contact) < actualLeadsToInsert;
                    const crmAccountId =
                        isLeadInAccountRange &&
                        contact.organization?.primary_domain
                            ? domainToAccountIdMap.get(
                                  contact.organization.primary_domain,
                              ) || null
                            : null;

                    return {
                        workspace_id: campaign.workspace_id,
                        crm_account_id: crmAccountId,
                        email: email,
                        first_name: contact.first_name || null,
                        last_name: contact.last_name || null,
                        job_title: contact.title || null,
                        department:
                            contact.departments &&
                            contact.departments.length > 0
                                ? contact.departments[0]
                                : null,
                        phone_number: phoneNumber,
                        mobile_number: null, // Not available in current data
                        linkedin_url: contact.linkedin_url || null,
                        twitter_handle: contact.twitter_url || null,
                        country: contact.country || null,
                        state: contact.state || null,
                        city: contact.city || null,
                        timezone: contact.timezone || null,
                        lead_source: "campaign_generation",
                        source_tables: ["campaign_contacts"],
                        tags: [
                            campaign.name || "Campaign",
                            ...(contact.departments || []),
                            ...(contact.subdepartments || []),
                            ...(contact.functions || []),
                            contact.seniority,
                        ].filter((tag): tag is string => Boolean(tag)),
                        custom_fields: {
                            campaign_id: campaign.id,
                            campaign_name: campaign.name,
                            contact_id: contact.id,
                            has_real_email: !!contact.email,
                            apollo_id: contact.apollo_id,
                            apollo_organization_id:
                                contact.apollo_organization_id,
                            organization_name:
                                contact.organization?.name || null,
                            organization_domain:
                                contact.organization?.primary_domain || null,
                            company_name:
                                contact.organization?.name ||
                                contact.company_name ||
                                null,
                            departments: contact.departments || [],
                            subdepartments: contact.subdepartments || [],
                            functions: contact.functions || [],
                            seniority: contact.seniority || null,
                            headline: contact.headline || null,
                            website_url: contact.website_url || null,
                            photo_url: contact.photo_url || null,
                            employment_history:
                                contact.employment_history || [],
                            buyer_persona: contact.buyer_persona || null,
                            source: contact.source || null,
                        },
                    };
                });

                // Count how many leads will have CRM account links
                const leadsWithAccountLinks = crmLeadsToInsert.filter(
                    (lead) => lead.crm_account_id !== null,
                ).length;

                log.info(
                    "Inserting ALL contacts into crm_leads (with or without emails)",
                    {
                        campaignId: campaign.id,
                        totalLeads: crmLeadsToInsert.length,
                        leadsWithAccountLinks,
                        leadsWithoutAccountLinks:
                            crmLeadsToInsert.length - leadsWithAccountLinks,
                        actualLeadsToInsert,
                    },
                );

                // Before inserting, check for existing leads to avoid duplicates
                const existingEmails = crmLeadsToInsert
                    .filter((lead) => lead.email !== null)
                    .map((lead) => lead.email);

                let filteredLeadsToInsert = crmLeadsToInsert;

                if (existingEmails.length > 0) {
                    // Query existing leads with these emails
                    const { data: existingLeads, error: queryError } =
                        await supabase
                            .from("crm_leads")
                            .select("email")
                            .eq("workspace_id", campaign.workspace_id)
                            .in("email", existingEmails);

                    if (queryError) {
                        log.warn(
                            "Failed to query existing leads, proceeding with insert",
                            {
                                error: queryError,
                                campaignId: campaign.id,
                            },
                        );
                    } else {
                        // Filter out leads that already exist
                        const existingEmailSet = new Set(
                            existingLeads?.map((lead) => lead.email) || [],
                        );
                        filteredLeadsToInsert = crmLeadsToInsert.filter(
                            (lead) =>
                                lead.email === null ||
                                !existingEmailSet.has(lead.email),
                        );

                        log.info("Filtered out existing leads", {
                            originalCount: crmLeadsToInsert.length,
                            filteredCount: filteredLeadsToInsert.length,
                            duplicatesRemoved:
                                crmLeadsToInsert.length -
                                filteredLeadsToInsert.length,
                        });
                    }
                }

                // Insert filtered leads into crm_leads table
                const { data: insertResult, error: insertError } =
                    await supabase
                        .from("crm_leads")
                        .upsert(filteredLeadsToInsert, {
                            ignoreDuplicates: true,
                        });

                if (insertError) {
                    log.error("Failed to insert contacts into crm_leads", {
                        error: insertError,
                        campaignId: campaign.id,
                    });
                } else {
                    log.info(
                        "Successfully inserted ALL contacts into crm_leads",
                        {
                            count: crmLeadsToInsert.length,
                            result: insertResult,
                        },
                    );
                }
            }
        } catch (crmError) {
            log.error("Exception during CRM insertion", {
                campaignId: campaign.id,
                error:
                    crmError instanceof Error
                        ? crmError.message
                        : String(crmError),
            });
        }

        log.info("Adding contacts to LinkedIn campaign", {
            campaignId: campaign.id,
            campaignContacts: campaignContacts.map((c) => c.linkedin_url),
            campaignContact: campaignContacts,
        });
        await addContactsToLinkedInCampaign(
            campaign.id,
            {
                prospects: campaignContacts
                    .filter((campaignContact) => !!campaignContact.linkedin_url)
                    .map((campaignContact) => ({
                        linkedInUrl: campaignContact.linkedin_url!,
                        prospectName: campaignContact.name || undefined,
                        prospectFirstName:
                            campaignContact.first_name || undefined,
                        prospectLastName:
                            campaignContact.last_name || undefined,
                        company: campaignContact.company_name || undefined,
                        location:
                            campaignContact.city && campaignContact.state
                                ? `${campaignContact.city}, ${campaignContact.state}`
                                : campaignContact.city ||
                                  campaignContact.state ||
                                  campaignContact.country ||
                                  undefined,
                        title: campaignContact.title || undefined,
                    })),
            },
            log,
        );
    }

    // LinkedIn CSV Upload: Send leads to automation DB via /add-list endpoint and return early
    if (campaign.type === campaignType.Values["LinkedIn CSV Upload"]) {
        try {
            const listId = campaign.lead_info?.include?.emailList?.listId;
            if (!listId) {
                log.error("Missing listId for LinkedIn CSV Upload campaign", {
                    listId,
                });
                return;
            }
            // Fetch contacts from imported_contacts
            const importedContacts = await getImportedContacts(
                listId,
                campaign.workspace_id,
                log,
            );
            // Build prospects array
            const prospects = importedContacts
                .filter(
                    (
                        contact,
                    ): contact is typeof contact & { linkedin_url: string } =>
                        typeof contact.linkedin_url === "string" &&
                        contact.linkedin_url.trim() !== "",
                )
                .map((contact) => ({
                    linkedInUrl: contact.linkedin_url,
                    prospectName: contact.name || undefined,
                    prospectFirstName: contact.first_name || undefined,
                    prospectLastName: contact.last_name || undefined,
                    company: contact.company_name || undefined,
                    location: contact.country || undefined,
                    title: contact.job_title || undefined,
                }));
            log.info(
                `[LinkedIn CSV Upload] Preparing to send ${prospects.length} prospects in chunks`,
                { campaignId: campaign.id },
            );

            const CHUNK_SIZE = 500;
            const chunks = splitIntoChunks(prospects, CHUNK_SIZE);
            let globalIdx = 0;
            for (const chunk of chunks) {
                try {
                    await addContactsToLinkedInCampaign(
                        campaign.id,
                        { prospects: chunk },
                        log,
                    );
                    log.info(
                        `[LinkedIn CSV Upload] Successfully uploaded chunk ${globalIdx + 1} to ${globalIdx + chunk.length}/${prospects.length}`,
                    );
                } catch (error) {
                    log.error(
                        `[LinkedIn CSV Upload] Failed to upload chunk ${globalIdx + 1} to ${globalIdx + chunk.length}`,
                        { error },
                    );
                }
                globalIdx += chunk.length;
            }
            // Log the list of all LinkedIn URLs attempted (single summary log)
            log.info(
                "[LinkedIn CSV Upload] All prospect LinkedIn URLs attempted:",
                {
                    urls: prospects.map((p) => p.linkedInUrl),
                },
            );
        } catch (error) {
            log.error(
                "[LinkedIn CSV Upload] Error sending leads to /add endpoint",
                { error: error instanceof Error ? error.message : error },
            );
        }
    }
}

async function processNewContacts(
    campaign: CampaignRow,
    company: CampaignCompanyRow,
    countOfAvailableEmails: number,
    log = logger,
): Promise<CampaignContact[]> {
    log.info("Starting processNewContacts", {
        campaignId: campaign.id,
        workspaceId: campaign.workspace_id,
    });

    if (!company.buyer_personas) {
        log.error("Campaign has no buyer personas", {
            campaign,
            company,
        });
        throw new Error("Invalid input data");
    }

    const countOfGatherableContacts = await getCountOfGatherableNewContacts(
        campaign,
        countOfAvailableEmails,
        log,
    );

    if (countOfGatherableContacts <= 0) {
        log.info(
            "No space today left in mailboxes or there are enough leads for today/the campaign. Skipping gathering leads.",
        );
        return [];
    }
    const subscription = await getActiveSubscriptionForWorkspace(
        campaign.workspace_id,
    );
    const leadSearchCreditsLeft = await getLeadSearchCreditsLeft(subscription);
    const bundleCreditLeft = await checkBundleBalance(subscription);
    const totalCreditsLeft = bundleCreditLeft + leadSearchCreditsLeft;

    if (totalCreditsLeft <= 0) {
        log.info("No credits left for lead search. Skipping gathering leads.");
        return [];
    }
    //TODO:Need to fix the buyer persona selection as per the job title.
    const buyerPersonas = campaign.offer[0].buyer_personas;

    const originalPersonaCountTracker = await getPersonaCountTracker(
        campaign,
        buyerPersonas,
    );
    const personaCountTracker = { ...originalPersonaCountTracker };
    const organizationQueryCount = campaign.metadata?.organizationQueryCount
        ? [...campaign.metadata.organizationQueryCount]
        : [];

    try {
        const existingContacts = await getValidCampaignContacts(campaign, log);

        const emailAndDomainFilters = await getEmailAndDomainInclusivity(
            campaign.lead_info,
            campaign.workspace_id,
        );

        // TODO: Add fetching from paginated organizations, add offset to metadata
        if (campaign.account_fit_analysis && campaign.account_quantity) {
            log.info("Using campaign_organizations for lead generation", {
                campaignId: campaign.id,
                countOfGatherableContacts,
            });

            // Process 1000 organizations at a time
            // Source: https://docs.apollo.io/reference/people-search#:~:text=This%20parameter%20accepts%20up%20to%201%2C000%20domains%20in%20a%20single%20request.
            const batchSize = 1000;
            log.info("Fetching next batch of organizations", {
                batchSize,
            });

            const organizationBatch =
                await getOrganizationsByCampaignIdPaginated(
                    campaign.id,
                    0,
                    batchSize,
                    log,
                );

            if (organizationBatch.length === 0) {
                log.warn("No more organizations available in the database", {
                    campaignId: campaign.id,
                });
            }

            const domains = organizationBatch
                .map((org) => org.website_url)
                .filter((url): url is string => !!url);

            if (domains.length !== 0) {
                emailAndDomainFilters.include = {
                    domains,
                };
            }
        }

        let contacts = await getContactsFromApollo({
            campaign,
            company,
            buyerPersonas,
            filters: emailAndDomainFilters,
            existingContacts: existingContacts.map((contact) => ({
                ...contact,
                employment_history:
                    contact.employment_history as ContactRow["employment_history"],
                organization:
                    contact.organization as ContactRow["organization"],
                buyer_persona: contact.campaign_contacts[0]
                    .buyer_persona as NonNullable<
                    CampaignOffer["buyer_personas"]
                >[number],
                company_fit_score:
                    contact.campaign_contacts[0].company_fit_score ?? 0,
            })),
            buyerPersonaQueryCount: personaCountTracker,
            limit: countOfGatherableContacts + existingContacts.length,
        });

        // The functions above return both existing and new contacts. We need to filter out the existing ones.
        // TODO: Maybe move this to inside of getContactsFromApollo?
        contacts = contacts.filter((contact) => {
            const existingContact = existingContacts.find(
                (c) => c.linkedin_url === contact.linkedin_url,
            );
            return !existingContact;
        });

        await storePersonaCountTracker(
            campaign,
            personaCountTracker,
            organizationQueryCount,
        );

        return contacts;
    } catch (error) {
        log.error("Error processing new contacts", {
            campaignId: campaign.id,
            error,
        });
        await storePersonaCountTracker(
            campaign,
            originalPersonaCountTracker,
            organizationQueryCount,
        );
        throw error;
    }
}

async function processExistingContacts(
    campaign: CampaignRow,
    remainingSpots: number,
    log = logger,
): Promise<CampaignContact[]> {
    const listType = campaign.lead_info.include?.emailList?.type;
    const listId = campaign.lead_info.include?.emailList?.listId;

    if (!listId || !listType) {
        log.error("List type or list ID missing for existing contacts");
        return [];
    }
    log.info("Processing existing contacts", {
        listType,
        listId,
    });

    switch (listType) {
        case "CSV":
            return processCsvContacts(listId, campaign, remainingSpots, log);
        case "Salesforce":
            return processSalesforceContacts(listId, campaign, log);
        case "Hubspot":
            return processHubspotContacts(listId, campaign, log);
    }
}

async function processCsvContacts(
    listId: string,
    campaign: CampaignRow,
    remainingSpots: number,
    log = logger,
): Promise<CampaignContact[]> {
    const missingContacts = await getImportedContacts(
        listId,
        campaign.workspace_id,
        log,
        campaign.id,
        remainingSpots,
    );

    if (missingContacts.length === 0) {
        log.info(
            `Skipping CSV list ${listId} as it has already been processed`,
        );
        return [];
    }

    const emailsToExclude = await getExcludedLeads(campaign, log);

    const contactsWithoutEmails = missingContacts.filter(
        (contact) => !contact.email,
    );
    const contactsWithEmails = missingContacts.filter(
        (contact) => !!contact.email,
    );

    // Skip email validation for LinkedIn campaigns as they don't send emails
    const verifiedContacts = isLinkedInCampaignType(campaign.type)
        ? contactsWithEmails
        : await validateContacts(contactsWithEmails);

    const contactsToInsert = [...verifiedContacts, ...contactsWithoutEmails]
        .filter((contact) => {
            return !contact.email || !emailsToExclude.includes(contact.email);
        })
        .map<ContactInsert>((contact) => ({
            first_name: contact.first_name,
            last_name: contact.last_name,
            name: toName(contact),
            email: contact.email,
            company_name: contact.company_name,
            phone_number: contact.phone_number,
            website_url: contact.website_url,
            country: contact.country,
            email_validated_at:
                "email_validated_at" in contact
                    ? contact.email_validated_at
                    : undefined,
            email_validation_status:
                "email_validation_status" in contact
                    ? contact.email_validation_status
                    : undefined,
            linkedin_url: contact.linkedin_url
                ? normalizeLinkedInUrl(contact.linkedin_url)
                : undefined,
            title:
                "title" in contact
                    ? contact.title
                    : "job_title" in contact
                      ? contact.job_title
                      : undefined,
            source: "csv",
            source_id: contact.id,
            enriched_at: dayjs().toISOString(),
            do_not_send_reason:
                "do_not_send_reason" in contact
                    ? contact.do_not_send_reason
                    : undefined,
        }));

    const contacts = await insertContacts(contactsToInsert, log);
    log.info(`Found ${contacts.length} contacts from CSV list ${listId}`);
    const campaignCompany = await getCampaignCompany(campaign.id, log);
    const jobTitlesWithPersonas = await processJobTitles(
        contacts,
        campaignCompany?.product_description ?? undefined,
        log,
    );

    // Create campaign contacts with proper next_action fields
    if (campaign.type === campaignType.Values.Event) {
        const campaignContacts = contacts.map((contact) => {
            const persona = jobTitlesWithPersonas.find(
                (j) => j.id === contact.id,
            )?.persona;

            return {
                contact_id: contact.id,
                campaign_id: campaign.id,
                workspace_id: campaign.workspace_id,
                buyer_persona: {
                    persona_name: persona || "Unknown",
                    job_titles: [contact.title || "Unknown"],
                    challenges: [],
                    solutions: [],
                    tantalizing_offers: [],
                    company_name: contact.company_name || "",
                    leads: {
                        people: [],
                        pagination: {
                            page: 1,
                            per_page: 1,
                            total_entries: 0,
                            total_pages: 0,
                        },
                    },
                    isLeadCountAccurate: false,
                    selected: false,
                    isUserAdded: false,
                },
                next_action_status: contactNextAction.Values.send_email_1,
                next_action_at: dayjs().toISOString(),
            };
        });

        // Insert campaign contacts
        await insertCampaignContacts(campaignContacts);
    }

    return contacts.map((contact) => {
        const persona = jobTitlesWithPersonas.find(
            (j) => j.id === contact.id,
        )?.persona;

        return {
            ...contact,
            buyer_persona: {
                persona_name: persona || "Unknown",
                job_titles: [contact.title || "Unknown"],
                challenges: [],
                solutions: [],
                tantalizing_offers: [],
                company_name: contact.company_name || "",
                leads: {
                    people: [],
                    pagination: {
                        page: 1,
                        per_page: 1,
                        total_entries: 0,
                        total_pages: 0,
                    },
                },
                isLeadCountAccurate: false,
                selected: false,
                isUserAdded: false,
            },
        };
    }) as unknown as CampaignContact[];
}

/**
 * This function takes all the job titles from leads in an existing leads
 * groups them, generalizes them and assigns a persona to each job title (lead)
 */
async function processJobTitles(
    contacts: ContactRow[],
    productDescription?: string,
    log = logger,
) {
    log.info(`Processing job titles for ${contacts.length} contacts`);
    const jobTitles = contacts.map((c) => c.title || "Unknown");

    const jobTitleChunks = splitIntoChunks(jobTitles, 100);

    const allPersonas: string[] = [];
    await Promise.allSettled(
        jobTitleChunks.map(async (jobTitles) => {
            const personas = await categorizeIntoPersonas(
                jobTitles,
                productDescription,
                log,
            );

            allPersonas.push(...personas);
        }),
    );

    const personaChunks = splitIntoChunks(allPersonas, 10);
    const finalPersonas: string[] = [];
    await Promise.allSettled(
        personaChunks.map(async (personas) => {
            const streamlinedPersonas = await streamlinePersonas(
                personas,
                productDescription,
            );

            finalPersonas.push(...streamlinedPersonas);
        }),
    );

    const jobTitlesWithPersonas: {
        persona?: string;
        jobTitle: string;
        id: string;
    }[] = [];
    const contactChunk = splitIntoChunks(contacts, 50);
    let index = 0;
    await Promise.allSettled(
        contactChunk.map(async (contacts) => {
            const batchWithPersonas = await associateJobTitlesWithPersonas(
                contacts.map((c) => ({
                    jobTitle: c.title || "Unknown",
                    id: c.id,
                    emailAlias: `email${index++}@email.com`,
                })),
                finalPersonas,
                productDescription,
                log,
            );
            jobTitlesWithPersonas.push(...batchWithPersonas);
        }),
    );

    return jobTitlesWithPersonas;
}

async function categorizeIntoPersonas(
    jobTitles: string[],
    productDescription?: string,
    log = logger,
) {
    log.info(`Categorizing ${jobTitles.length} job titles into personas`);
    const model = chat();
    const llm = withStructuredOutput({
        chat: model,
        name: "personas",
        schema: z.object({
            personas: z.array(z.string()),
        }),
    });

    const prompt = ChatPromptTemplate.fromMessages([
        [
            "system",
            "You are a helpful assistant that categorizes job titles into personas for {productDescription}. Make sure to differentiate and group them into execs, managers, directors, individual contributors etc.",
        ],
        [
            "system",
            "A persona encompasses a group of job titles that perform similar roles.",
        ],
        ["system", "The job titles you need to categorize are:\n{jobTitles}"],
        [
            "human",
            "Group the job titles into buyer personas. Give me the names of 5 to 10 relevant personas that can fit all the job titles.",
        ],
    ]);
    const data = {
        jobTitles: jobTitles.join("\n"),
        productDescription: productDescription || "a company",
    };

    const result = await call(prompt, llm, data);
    log.info(`Categorized job titles into ${result.personas.length} personas`, {
        personas: result.personas,
    });

    return result.personas;
}

async function streamlinePersonas(
    personas: string[],
    productDescription?: string,
    log = logger,
) {
    log.info(`Streamlining ${personas.length} personas`);
    const model = chat();
    const llm = withStructuredOutput({
        chat: model,
        name: "streamlined_personas",
        schema: z.object({
            job_titles: z.array(z.string()),
        }),
    });

    const prompt = ChatPromptTemplate.fromMessages([
        [
            "system",
            "You are a helpful assistant that streamlines personas into exactly six relevant job titles for {productDescription}. Ensure that the job titles are distinct and not very similar. Return the titles in an array, separated by a dash. The titles should represent a hierarchy of roles, including execs, managers, directors, and individual contributors.",
        ],
        [
            "human",
            "Please provide exactly SIX JOB TITLES. The array job_titles should contain exaclty 6 items. Do not return more or less than six. Group the following personas into the most relevant job titles for {productDescription}. Ensure that the titles are distinct and do not include similar roles with differences in seniority:\n{personas}",
        ],
    ]);
    const data = {
        personas: personas.join("\n"),
        productDescription: productDescription || "a company",
    };

    const result = await call(prompt, llm, data);
    log.info(
        `Streamlined personas into ${result.job_titles.length} job titles`,
        {
            jobTitles: result.job_titles,
        },
    );
    return result.job_titles;
}

async function associateJobTitlesWithPersonas(
    jobTitlesAndEmails: {
        jobTitle: string;
        id: string;
    }[],
    personas: string[],
    productDescription?: string,
    log = logger,
) {
    const jobTitles = jobTitlesAndEmails.map(
        (item) => "Job title: " + item.jobTitle + " - Idd: " + item.id,
    );

    const model = chat();
    const llm = withStructuredOutput({
        chat: model,
        name: "data",
        schema: z.object({
            data: z.array(
                z.object({
                    jobTitle: z.string(),
                    id: z.string(),
                    persona: z.string(),
                }),
            ),
        }),
    });

    const data = {
        personas: personas.join("\n"),
        jobTitles: jobTitles.join("\n"),
        productDescription: productDescription || "a company",
    };

    const prompt = ChatPromptTemplate.fromMessages([
        [
            "system",
            "You are a helpful assistant that associates job titles with the most relevant persona for a {productDescription} product.",
        ],
        ["system", "You are provided with a list of job titles and their ids."],
        ["system", "The list of job titles with their ids is:\n{jobTitles}"],
        [
            "system",
            "The personas you need to associate the job titles with are:\n{personas}",
        ],
        [
            "human",
            "Associate each job title with the most relevant persona from the list of personas",
        ],
    ]);

    const result = await call(prompt, llm, data); // Use the call function
    log.info(`Associated job titles with personas`, {
        data: result.data,
    });

    return jobTitlesAndEmails.map((item) => {
        const match = result.data.find(
            (d) => d.jobTitle === item.jobTitle && d.id === item.id,
        );
        return match ? { ...item, persona: match.persona } : item;
    });
}

async function processSalesforceContacts(
    listId: string,
    campaign: CampaignRow,
    log = logger,
): Promise<CampaignContact[]> {
    try {
        const currentLeads = await getCampaignContactsForCampaign(
            campaign.id,
            log,
        );

        const salesforceCampaign = await getSalesforceCampaign(
            listId,
            campaign.workspace_id,
        );
        const salesforceCampaignMembers = await getSalesforceCampaignMembers(
            salesforceCampaign.campaign_id,
            campaign.workspace_id,
        );

        if (
            currentLeads >=
            salesforceCampaignMembers.filter((c) => c.email || c.linkedin_url)
                .length
        ) {
            log.info(
                `Skipping Salesforce campaign ${listId} as it has already been processed`,
            );
            return [];
        }

        const emailsToExclude = await getExcludedLeads(campaign, log);
        const contacts = await insertContacts(
            salesforceCampaignMembers
                .filter((contact) => {
                    return !emailsToExclude.includes(
                        contact.email ?? "imported@noemail.com",
                    );
                })
                .map((contact) => ({
                    email: contact.email,
                    name: contact.name,
                    company_name: contact.account_id,
                    title: contact.title,
                    linkedin_url: contact.linkedin_url,
                    source: "salesforce",
                    source_id: contact.id,
                })),
            log,
        );
        return contacts as CampaignContact[];
    } catch (error) {
        log.error("Error processing Salesforce contacts", { listId, error });
        throw error;
    }
}

async function processHubspotContacts(
    hubspotListId: string,
    campaign: CampaignRow,
    log = logger,
): Promise<CampaignContact[]> {
    try {
        const currentLeads = await getCampaignContactsForCampaign(
            campaign.id,
            log,
        );

        const hubspotList = await getHubspotList(
            hubspotListId,
            campaign.workspace_id,
        );
        if (!hubspotList) {
            log.error("Hubspot list not found", {
                hubspotListId,
                campaignId: campaign.id,
            });
            return [];
        }
        const hubspotContacts = await getHubspotListContacts(
            hubspotList.list_id,
            campaign.workspace_id,
            log,
        );

        if (
            currentLeads >=
            hubspotContacts.filter((c) => c.email || c.linkedin_url).length
        ) {
            log.info(
                `Skipping Hubspot list ${hubspotListId} as it has already been processed`,
            );
            return [];
        }

        const emailsToExclude = await getExcludedLeads(campaign, log);
        const contacts = await insertContacts(
            hubspotContacts
                .filter((contact) => {
                    return !emailsToExclude.includes(
                        contact.email ?? "imported@noemail.com",
                    );
                })
                .map((contact) => ({
                    first_name: contact.firstname,
                    last_name: contact.lastname,
                    email: contact.email,
                    phone_number: contact.phone,
                    company_name: contact.company,
                    title: contact.jobtitle,
                    city: contact.city,
                    state: contact.state,
                    linkedin_url: contact.linkedin_url,
                    source: "hubspot",
                    source_id: contact.id,
                })),
            log,
        );
        return contacts as CampaignContact[];
    } catch (error) {
        log.error("Error processing Hubspot contacts", {
            listId: hubspotListId,
            error,
        });
        throw error;
    }
}

export async function scheduleCampaignEnrichment(campaign: CampaignRow) {
    await addJob(
        JobTypes.EnrichCampaignLeads,
        { campaignId: campaign.id },
        {
            maxAttempts: 5,
        },
    );
}

async function findSimilarCompanies(
    searchQuery: string,
    count: number,
    filters?: {
        industries?: string[];
        sizes?: string[];
        locations?: string[];
        technologies?: string[];
    },
    log = logger,
    excludedUrls: string[] = [],
): Promise<
    Array<{
        name: string;
        website_url: string;
        linkedin_url?: string;
        description?: string;
        matching_criteria?: string[];
        primary_industry?: string;
        match_percentage?: number;
    }>
> {
    log.info("Finding similar companies", {
        searchQuery,
        count,
        filters,
        excludedUrlsCount: excludedUrls.length,
    });

    try {
        // Format filter criteria for inclusion in the prompt
        let filterText = "";
        if (filters) {
            const filterParts = [];

            if (filters.industries && filters.industries.length > 0) {
                filterParts.push(`Industry: ${filters.industries.join(", ")}`);
            }

            if (filters.sizes && filters.sizes.length > 0) {
                filterParts.push(`Company Size: ${filters.sizes.join(", ")}`);
            }

            if (filters.locations && filters.locations.length > 0) {
                filterParts.push(`Locations: ${filters.locations.join(", ")}`);
            }

            if (filters.technologies && filters.technologies.length > 0) {
                filterParts.push(
                    `Technologies: ${filters.technologies.join(", ")}`,
                );
            }

            if (filterParts.length > 0) {
                filterText = `\n\nAdditional Filter Criteria:\n${filterParts.join("\n")}`;
            }
        }

        // Add excluded URLs to the prompt if any
        let excludeText = "";
        if (excludedUrls.length > 0) {
            excludeText = `\n\nExclude these companies (do not include them in results):\n${excludedUrls.join("\n")}`;
        }

        // Create a template for the chat
        const systemMessage = {
            role: "system",
            content:
                "You are a business researcher who finds similar companies based on given criteria. Return a valid JSON array that matches the schema. Do not include any companies from the excluded list. IMPORTANT:Only include companies that are currently active and operational.",
        };

        const userPrompt = `Find ${count} companies similar to: ${searchQuery}${filterText}${excludeText}

IMPORTANT FILTERING REQUIREMENTS:
- IMPORTANT:Only include companies that are currently active and operational (not defunct, shut down, or out of business)
- The company must be in the SAME INDUSTRY as the search query
- Verify that company websites are accessible and not dead links or placeholder pages
- Exclude companies that have been acquired and shut down, or have ceased operations
- Prioritize companies with recent business activity, news, or web presence
- Ensure all website URLs are valid, working domains (not parked domains or "for sale" pages)
- Do not include startups that have failed or companies that exist only on paper

Return a JSON array of companies with these fields:
- name: The company name (currently active companies only)
- website_url: The company website URL (must be unique, working, accessible, and not in the excluded list)
- linkedin_url: The company LinkedIn URL (if available)
- description: A brief one-line description (10-15 words max)
- matching_criteria: Array containing 2-3 short reasons why this company matches
- primary_industry: One-word industry name
- match_percentage: A number between 1-100 representing how well this company matches

Example:
[
  {
    "name": "Example Inc",
    "website_url": "https://example.com",
    "linkedin_url": "https://linkedin.com/company/example",
    "description": "AI-powered automation tools for developers with code completion and bug detection.",
    "matching_criteria": [
      "Similar product focus on AI development tools",
      "Targets enterprise developer market"
    ],
    "primary_industry": "Software",
    "match_percentage": 95
  }
]`;

        const userMessage = {
            role: "user",
            content: userPrompt,
        };

        // Use raw messages array
        const messages = [systemMessage, userMessage];

        // Make the API call with proper parsing and error handling
        log.info("Calling Perplexity for similar companies search", {
            searchQuery,
            filters,
        });

        // Define axios request configuration with timeout
        const requestConfig = {
            timeout: 60000, // 60 seconds timeout
            headers: {
                Authorization: `Bearer ${config.perplexity.API_KEY}`,
                "Content-Type": "application/json",
            },
        };

        // Set up request data with json schema for proper output formatting
        const requestData = {
            model: "sonar", // Use sonar model
            messages,
            max_tokens: 4000,
            temperature: 0.5,
            return_citations: true,
            web_search_options: {
                search_context_size: "medium",
            },
            // Add the response_format with json_schema to enforce proper JSON output
            response_format: {
                type: "json_schema",
                json_schema: {
                    schema: {
                        type: "array",
                        items: {
                            type: "object",
                            properties: {
                                name: { type: "string" },
                                website_url: { type: "string" },
                                linkedin_url: { type: "string" },
                                description: { type: "string" },
                                matching_criteria: {
                                    type: "array",
                                    items: { type: "string" },
                                    minItems: 1,
                                    maxItems: 3,
                                },
                                primary_industry: { type: "string" },
                                match_percentage: { type: "number" },
                            },
                            required: [
                                "name",
                                "website_url",
                                "description",
                                "matching_criteria",
                                "match_percentage",
                            ],
                        },
                    },
                },
            },
        };

        // Call Perplexity API with retry logic
        let response;
        let retries = 3;

        while (retries > 0) {
            try {
                response = await axios.post(
                    "https://api.perplexity.ai/chat/completions",
                    requestData,
                    requestConfig,
                );
                break; // Success, exit the retry loop
            } catch (apiError: unknown) {
                retries--;
                const axiosError = apiError as AxiosError;
                const statusCode = axiosError?.response?.status;

                log.warn(
                    `Perplexity API call failed (${retries} retries left)`,
                    {
                        error: axiosError?.message,
                        statusCode,
                        retryCount: 3 - retries,
                    },
                );

                if (retries <= 0) {
                    throw apiError; // No more retries, rethrow the error
                }

                // Wait before retrying with exponential backoff
                const delay = Math.pow(2, 3 - retries) * 1000;
                await new Promise((resolve) => setTimeout(resolve, delay));
            }
        }

        if (!response) {
            throw new Error(
                "Failed to get response from Perplexity API after retries",
            );
        }

        log.info("Successfully received response from Perplexity API", {
            status: response.status,
        });

        // Parse the JSON response - should be direct JSON since we used json_schema
        const responseText = response.data.choices[0].message.content.trim();

        // With json_schema, the response should be clean JSON
        let companies;
        try {
            companies = JSON.parse(responseText);
            log.info("Successfully parsed response as JSON");
        } catch (parseError) {
            log.warn("Failed initial JSON parse, trying cleanup methods", {
                error:
                    parseError instanceof Error
                        ? parseError.message
                        : String(parseError),
            });

            // Try multiple parsing strategies
            const cleanupAttempts = [
                // Try basic cleanup first
                () => {
                    const cleaned = responseText.replace(/^['"`]|['"`]$/g, "");
                    return JSON.parse(cleaned);
                },
                // Try to extract from markdown code blocks
                () => {
                    const jsonMatch = responseText.match(
                        /```(?:json)?\s*([\s\S]*?)\s*```/,
                    );
                    if (jsonMatch) {
                        return JSON.parse(jsonMatch[1].trim());
                    }
                    return null;
                },
                // Try to find anything that looks like JSON array
                () => {
                    const jsonArrayMatch = responseText.match(
                        /\[\s*\{[\s\S]*\}\s*\]/,
                    );
                    if (jsonArrayMatch) {
                        return JSON.parse(jsonArrayMatch[0]);
                    }
                    return null;
                },
            ];

            // Try each strategy
            for (const attempt of cleanupAttempts) {
                try {
                    const result = attempt();
                    if (result) {
                        companies = result;
                        log.info(
                            "Successfully parsed JSON using cleanup method",
                        );
                        break;
                    }
                } catch (_error) {
                    // Continue to next attempt
                }
            }

            // If all parsing attempts fail, create fallback data
            if (!companies) {
                log.error(
                    "All JSON parsing attempts failed, using fallback data",
                    {
                        responseTextSample: responseText.substring(0, 200),
                    },
                );
                companies = [];
            }
        }

        // Validate the response
        if (!companies || !Array.isArray(companies)) {
            log.error(
                "Invalid response format from Perplexity - not an array",
                {
                    parsedResult: companies,
                    responseTextSample: responseText.substring(0, 200),
                },
            );
            throw new Error("Response is not a valid array");
        }

        // Validate and fix company data
        const processedCompanies = companies.map((company, index) => {
            // Debug log for individual company data
            if (index === 0) {
                log.info("First company data sample", {
                    company: JSON.stringify(company).substring(0, 300),
                });
            }

            // Ensure matching_criteria is an array with at least 2 items
            if (
                !company.matching_criteria ||
                !Array.isArray(company.matching_criteria) ||
                company.matching_criteria.length < 2
            ) {
                company.matching_criteria = [
                    `Similar to search query (${searchQuery})`,
                    `Operates in ${company.primary_industry || "similar"} industry`,
                    index === 0
                        ? "Best match for search criteria"
                        : "Highly relevant to search criteria",
                ];
            }

            // Ensure match_percentage is valid
            if (
                !company.match_percentage ||
                typeof company.match_percentage !== "number" ||
                company.match_percentage < 1 ||
                company.match_percentage > 100
            ) {
                // Fallback percentage based on position
                company.match_percentage = Math.max(70, 100 - index * 5);
            }

            return company;
        });

        // Sort by match_percentage (highest first)
        processedCompanies.sort(
            (a, b) => b.match_percentage - a.match_percentage,
        );

        log.info("Successfully parsed and sorted JSON data from Perplexity", {
            companiesCount: processedCompanies.length,
        });

        return processedCompanies;
    } catch (error) {
        log.error("Error finding similar companies", {
            error: error instanceof Error ? error.message : String(error),
            searchQuery,
            filters,
        });

        // Return fallback data for resilience
        return [];
    }
}

async function getSuppressedContacts(
    campaignContacts: CampaignContact[],
    campaign: CampaignRow,
    log = logger,
): Promise<CampaignContact[]> {
    const suppressionSetting = await getSuppressionSetting(
        campaign.workspace_id,
        log,
    );

    const suppressedLists = suppressionSetting?.suppressed_lists || [];
    let suppressedDomainPatterns: string[] = [];

    const suppressedLeads = await getSuppressedLeads(campaign.id, log);
    let suppressedEmails = suppressedLeads
        .filter((lead) => lead.email !== null)
        .map((lead) => lead.email!.toLowerCase());

    if (suppressedLists.length > 0) {
        const { data: domainLists, error: domainListsError } = await supabase
            .from("lists")
            .select("id")
            .eq("type", "DOMAIN")
            .in("id", suppressedLists);

        if (domainListsError) {
            log.error("Error fetching domain lists", {
                error: domainListsError,
            });
        } else if (domainLists && domainLists.length > 0) {
            const domainListIds = domainLists.map((list) => list.id);
            const { data: domains, error: domainsError } = await supabase
                .from("imported_domains")
                .select("name")
                .in("list_id", domainListIds);

            if (domainsError) {
                log.error("Error fetching domains from lists", {
                    error: domainsError,
                });
            } else if (domains && domains.length > 0) {
                suppressedDomainPatterns = domains
                    .filter((d) => d.name !== null)
                    .map((d) => d.name.toLowerCase());
                log.info("Found suppressed domains", {
                    count: suppressedDomainPatterns.length,
                });
            }
        }

        const { data: contactLists, error: contactListsError } = await supabase
            .from("lists")
            .select("id")
            .eq("type", "CONTACT")
            .in("id", suppressedLists);

        if (contactListsError) {
            log.error("Error fetching contact lists", {
                error: contactListsError,
            });
        } else if (contactLists && contactLists.length > 0) {
            const contactListIds = contactLists.map((list) => list.id);
            const { data: contacts, error: contactsError } = await supabase
                .from("imported_contacts")
                .select("email")
                .in("list_id", contactListIds);

            if (contactsError) {
                log.error("Error fetching contacts from lists", {
                    error: contactsError,
                });
            } else if (contacts && contacts.length > 0) {
                suppressedEmails = suppressedEmails.concat(
                    contacts
                        .filter(
                            (c) => c.email !== null && c.email !== undefined,
                        )
                        .map((c) => c.email!.toLowerCase()),
                );
            }
        }

        const { data: salesforceCampaigns, error: salesforceError } =
            await supabase
                .from("salesforce_campaigns")
                .select("campaign_id")
                .in("campaign_id", suppressedLists);

        if (salesforceError) {
            log.error("Error fetching Salesforce campaigns", {
                error: salesforceError,
            });
        } else if (salesforceCampaigns && salesforceCampaigns.length > 0) {
            const campaignIds = salesforceCampaigns.map((c) => c.campaign_id);
            const { data: members, error: membersError } = await supabase
                .from("salesforce_campaign_members")
                .select("email")
                .in("campaign_id", campaignIds);

            if (membersError) {
                log.error("Error fetching Salesforce campaign members", {
                    error: membersError,
                });
            } else if (members && members.length > 0) {
                suppressedEmails = suppressedEmails.concat(
                    members
                        .filter(
                            (m) => m.email !== null && m.email !== undefined,
                        )
                        .map((m) => m.email!.toLowerCase()),
                );
            }
        }

        const { data: hubspotLists, error: hubspotError } = await supabase
            .from("hubspot_contact_lists")
            .select("list_id")
            .in("id", suppressedLists);

        if (hubspotError) {
            log.error("Error fetching Hubspot lists", {
                error: hubspotError,
            });
        } else if (hubspotLists && hubspotLists.length > 0) {
            const listIds = hubspotLists.map((l) => l.list_id);
            const { data: contacts, error: contactsError } = await supabase
                .from("hubspot_contacts")
                .select("email")
                .in("list_id", listIds);

            if (contactsError) {
                log.error("Error fetching Hubspot contacts", {
                    error: contactsError,
                });
            } else if (contacts && contacts.length > 0) {
                suppressedEmails = suppressedEmails.concat(
                    contacts
                        .filter(
                            (c) => c.email !== null && c.email !== undefined,
                        )
                        .map((c) => c.email!.toLowerCase()),
                );
            }
        }

        log.info("Found suppressed emails", {
            count: suppressedEmails.length,
        });
    }

    let suppressedContacts: CampaignContact[] = [];

    if (suppressedEmails.length > 0 || suppressedDomainPatterns.length > 0) {
        suppressedContacts = campaignContacts.filter((contact) => {
            if (!contact.email) {
                return false;
            }

            const emailLower = contact.email.toLowerCase();
            if (suppressedEmails.includes(emailLower)) {
                return true;
            }

            const emailParts = emailLower.split("@");
            if (emailParts.length === 2) {
                const emailDomain = emailParts[1];
                if (
                    suppressedDomainPatterns.some((pattern) =>
                        emailDomain.includes(pattern),
                    )
                ) {
                    return true;
                }
            }

            return false;
        });
    }

    return suppressedContacts;
}
