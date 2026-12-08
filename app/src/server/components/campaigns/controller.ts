import logger from "@/server/utils/log";
import {
    getCompanyWithCampaignOffer,
    generateVideoBannerMessage,
    getLeadFitAnalysisForLead,
    modifyEmail,
    ModifyEmailInput,
    getEmailSentiment,
    selectBestFAQForQuestion,
    generateFAQBasedResponse,
} from "@/server/services/llm";
import {
    getContactByApolloId,
    getContactById,
    getContactsWithDetails,
    transformApolloContactToContact,
} from "@/server/services/apollo";
import type {
    GenerateAccountFitAnalysisBody,
    GenerateCampaignBody,
    GenerateCampaignResponse,
    GenerateTestEmailBody,
    GenerateVideoPreviewBody,
    GenerateBuyerPersonasBody,
    VideoFormData,
    VideoUploadResponse,
    StopSequenceForLeadBody,
} from "@/common/models/api/campaigns/generate";
import {
    getCompanyUrl,
    linkedinNextActionToEmailIndex,
} from "@/common/utils/convert";
import * as sqs from "@/server/services/sqs";
import pg from "@/server/services/db";
import * as db from "./database";
import {
    AddLeadsToCampaignBody,
    AddLeadsToCampaignResponse,
    CloneCampaignResponse,
    CreateIntentCampaignBody,
    TriggerCampaignBody,
    UpdateCampaignSellerPersonas,
} from "@/common/models/api/campaigns/crud";
import { ApiError, HTTP_CODES } from "@/common/models/api/ApiError";
import {
    getHubspotList,
    getHubspotListContacts,
    getImportedContactsFromList,
    getSalesforceCampaign,
    getSalesforceCampaignMembers,
    getTopJobTitlesBySourceType,
} from "@/server/components/contactLists/database";
import config from "@/server/config";
import { toName } from "@/common/utils/text/convert";
import { Tuple } from "@/common/utils/types";
import axios, { AxiosError } from "axios";
import { getCompanyDetail } from "@/server/components/companyDetails/database";
import {
    getCampaignContactByEmail,
    getContactListCount,
    updateCampaignContact,
    upsertContacts,
    getCampaignContactByLinkedInUrl,
    insertContacts,
} from "@/server/components/contacts/database";
import {
    BuyerPersona,
    CampaignCompanyRow,
    CampaignCompanyUpdate,
    campaignRecipientTimezoneSetting,
    campaignStatus,
    CampaignType,
    campaignType,
    ContactRow,
    Person,
    weekday,
    WorkspaceRow,
    genericStatus,
    CampaignRow,
    thirdPartyServiceEndpoint,
    videoJobStatus,
    CampaignOffer,
    CampaignEmailSequence,
    EnabledEmailPromptIds,
    contactNextAction,
    ImportedDomainRow,
    emailPsychology,
    VideoLandingPageSettingsRow,
    CampaignVideoRow,
    emailSentiment,
    EmailRow,
    responseType,
    emailStatus,
    responseMode,
    ListRow,
    CampaignLeadListType,
} from "@reachpilot-ai/db";
import { CampaignRowWithRelationships } from "@/common/models/api/campaigns/relationships";
import { Person as ApolloPerson, EnrichedPerson } from "@/common/models/apollo";
import {
    EmailSentimentFromLLM,
    LeadForLLM,
    LinkedInMessageBody,
} from "@/common/models/llm";
import { json2csv } from "json-2-csv";
import { s3, uploadToS3 } from "@/server/services/aws-s3-upload";
import dayjs from "dayjs";
import {
    assertCanCreateCampaign,
    assertCanCreateLinkedInCampaign,
} from "@/server/components/subscription-usage/database";
import { getActiveSubscriptionForWorkspace } from "@/server/components/subscriptions/database";
import { upsertCampaignVideo } from "@/server/components/campaign-videos/database";
import {
    GenerateLeadFitAnalysisBody,
    stopSequenceForLeadBody,
} from "../../../common/models/api/campaigns/generate";
import { isVideoCampaign } from "@/client/utils/campaign";
import { getVideoLandingSettingPage } from "../video-landing-page-settings/database";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { requiredCampaignWizardSteps } from "@/client/components/campaigns/campaign-creation/campaignSteps";
import { wait } from "@/common/utils/promise";
import { v4, validate } from "uuid";
import { deductCredits } from "../subscription-credits/credit-manager";
import { CreditType, UnsubscribeType } from "../../../../../db/src/types/knex";
import _ from "lodash";
import { getAllImportedDomains } from "../domainsList/database";
import { isLinkedInCampaignType } from "@reachpilot-ai/db";
import {
    ChannelType,
    generateEmail,
    GenerateEmailOptions,
    getCustomBodyPrompt,
    getCustomSubjectPrompt,
} from "@reachpilot-ai/prompts";
import { getCustomDomainByDomain } from "@/server/components/custom-domains/database";
import { extractDomainFromEmail } from "@/common/utils/emails/convert";
import {
    getLastSentEmailToContactInCampaign,
    insertEmails,
    updateEmailSentiment,
} from "@/server/components/emails/database";
import { insertEmailActivityEvent } from "@/server/components/email-activity-events/database";
import {
    insertCampaignOrganizations,
    clearCampaignOrganizations,
    getOrganizationsByCampaignId,
    insertCampaignContacts,
} from "./database";
import { SellerPersonaRowWithMailboxes } from "@/common/models/api/sellerPersonas/relationships";
import { createOpenAI } from "@ai-sdk/openai";
import {
    SimilarCompany,
    similarCompanySchema,
} from "@/common/models/api/campaigns/companySearch";
import { CoreMessage, generateObject } from "ai";
import { withRetry } from "@/server/utils/retry";
import { getCampaign } from "./database";
import { AIResponseService } from "../../../../../prompts/src/functions/ai-response";
import {
    Channel,
    CompanyContext,
    MessageContext,
} from "../../../../../prompts/src/functions/ai-response/types";
import perplexityPrompt from "@/server/services/llm/perplexity/api";
import { ResponseHandlingRule } from "../../../../../db/src/models/db/campaignResponseHandling";
import { getWorkspace } from "@/server/components/workspaces/database";
import {
    clearResearchCache,
    getCacheStats,
} from "@reachpilot-ai/prompts/src/functions/emails/enhance-email";
import {
    createList,
    getNewListName,
    getList,
} from "@/server/components/lists/database";
import { createSupabaseServiceClient } from "@/server/services/supabase";
import { startImportOfContacts } from "@/app/api/lists/[id]/contacts/import/route";
import { processDomainImport } from "@/server/components/campaigns/router";
import { User } from "@supabase/supabase-js";
import { NextRequest } from "next/server";

// Helper function to ensure campaign has all required freeform fields
function ensureFreeformFields(
    campaign: Partial<CampaignRow> & { id: string; workspace_id: string },
): CampaignRow {
    return {
        ...campaign,
        freeform_target_audience: campaign.freeform_target_audience || null,
        freeform_sample_subject: campaign.freeform_sample_subject || null,
        freeform_sample_body: campaign.freeform_sample_body || null,
        freeform_context_description:
            campaign.freeform_context_description || null,
        is_freeform_campaign: campaign.is_freeform_campaign || false,
    } as CampaignRow;
}

// Add this interface near the top of the file with the other interface definitions
interface SearchResultCompany {
    name: string;
    website_url: string;
    linkedin_url?: string;
    description?: string;
    matching_criteria: string[];
    primary_industry?: string;
    match_percentage: number;
}

// Add a global definition for the metadata interface
interface AccountFitAnalysisExtendedMetadata {
    perplexityError?: string;
    researchAgentError?: string;
    status: string;
    companies: unknown[];
}

// Default response handling rules that are automatically populated for new campaigns
const DEFAULT_RESPONSE_HANDLING_RULES: ResponseHandlingRule[] = [
    {
        id: "default-bounce",
        response_type: "bounce",
        response_mode: "dont_respond",
        actions: {
            stop_campaign: true,
            unsubscribe: true,
            cc_owner: false,
            update_crm: true,
        },
        question_pattern: "Email delivery failed or bounced",
        custom_message: "",
        cta_url: "",
        priority: 1,
        is_enabled: false,
    },
    {
        id: "default-out-of-office",
        response_type: "out_of_office",
        response_mode: "dont_respond",
        actions: {
            stop_campaign: false,
            unsubscribe: false,
            cc_owner: false,
            update_crm: true,
        },
        question_pattern: "Out of office or vacation auto-reply",
        custom_message: "",
        cta_url: "",
        priority: 2,
        is_enabled: false,
    },
    {
        id: "default-unsubscribe",
        response_type: "unsubscribe",
        response_mode: "dont_respond",
        actions: {
            stop_campaign: true,
            unsubscribe: true,
            cc_owner: false,
            update_crm: true,
        },
        question_pattern: "Unsubscribe request",
        custom_message: "",
        cta_url: "",
        priority: 3,
        is_enabled: false,
    },
    {
        id: "default-negative-nasty",
        response_type: "negative_nasty_unsubscribe",
        response_mode: "pattern_match",
        actions: {
            stop_campaign: true,
            unsubscribe: true,
            cc_owner: false,
            update_crm: true,
        },
        question_pattern: "Stop emailing me or I'll report you as spam",
        custom_message:
            "I sincerely apologize for any inconvenience. You have been immediately removed from our mailing list and will not receive any further emails from us.",
        cta_url: "",
        priority: 6,
        is_enabled: false,
    },
    {
        id: "default-negative-not-interested",
        response_type: "negative_not_interested",
        response_mode: "pattern_match",
        actions: {
            stop_campaign: true,
            unsubscribe: true,
            cc_owner: false,
            update_crm: true,
        },
        question_pattern: "Thanks, but not interested",
        custom_message:
            "I completely understand. Thank you for taking the time to let me know. I'll make sure you don't receive any further emails from us.",
        cta_url: "",
        priority: 7,
        is_enabled: false,
    },
    {
        id: "default-neutral-wrong-person",
        response_type: "neutral_wrong_person",
        response_mode: "pattern_match",
        actions: {
            stop_campaign: true,
            unsubscribe: false,
            cc_owner: true,
            update_crm: true,
        },
        question_pattern: "I'm not the right person for this",
        custom_message:
            "I appreciate you letting me know. If they suggested someone specific, thank them and ask for a connection or contact information. If they didn't suggest anyone, politely ask who would be the best person to connect with for this type of partnership discussion.",
        cta_url: "",
        priority: 8,
        is_enabled: false,
    },
    {
        id: "default-neutral-come-back-later",
        response_type: "neutral_come_back_later",
        response_mode: "pattern_match",
        actions: {
            stop_campaign: true,
            unsubscribe: false,
            cc_owner: true,
            update_crm: true,
        },
        question_pattern: "Not right now, maybe later",
        custom_message:
            "I completely understand timing is important. When you mentioned checking back later, I want to respect that. Could you let me know what timeframe would work better for you? I'll make a note to follow up then instead of continuing to send emails now.",
        cta_url: "",
        priority: 9,
        is_enabled: false,
    },
    {
        id: "default-questions-statements",
        response_type: "other",
        response_mode: "ai_research",
        actions: {
            stop_campaign: false,
            unsubscribe: false,
            cc_owner: true,
            update_crm: true,
        },
        question_pattern: "",
        custom_message: "",
        cta_url: "",
        research_website: "",
        priority: 100,
        is_enabled: false,
    },
];

const getFilteredDefaultRules = (
    campaignType: CampaignType,
    url?: string | null,
): ResponseHandlingRule[] => {
    const isLinkedInCampaign = isLinkedInCampaignType(campaignType);

    let rules = DEFAULT_RESPONSE_HANDLING_RULES;
    if (url) {
        rules = rules.map((rule) => ({
            ...rule,
            ...("research_website" in rule ? { research_website: url } : {}),
        }));
    }

    if (isLinkedInCampaign) {
        const excludedTypes = [
            "bounce",
            "out_of_office",
            "unsubscribe",
            "negative_nasty_unsubscribe",
        ];
        return rules.filter(
            (rule) => !excludedTypes.includes(rule.response_type),
        );
    }

    return rules;
};

async function getBuyerPersonasFromExistingLeads(
    campaign: CampaignRow,
): Promise<BuyerPersona[]> {
    const contacts = await getContactsFromList(
        campaign.workspace_id,
        campaign.id,
        campaign.lead_info.include?.emailList?.type!,
        campaign.lead_info.include?.emailList?.listId!,
    );

    return contacts.slice(0, 3).map((contact) => {
        return {
            name: toName(contact),
            title: contact.title!,
            company_name: contact.company_name || "",
            leads: {
                people: [contact],
                pagination: {
                    page: 1,
                    per_page: 1,
                    total_entries: 1,
                    total_pages: 1,
                },
            },
            isLeadCountAccurate: false,
            // traits are no longer used
            selected: true,
            isUserAdded: false,
        };
    });
}

async function getContactsFromList(
    workspaceId: string,
    campaignId: string,
    sourceType: string,
    listId: string,
): Promise<ContactRow[]> {
    let contacts: ContactRow[] = [];

    switch (sourceType) {
        case "CSV": {
            contacts = await getContactsFromImport(
                workspaceId,
                campaignId,
                listId,
            );
            // Ensure all contacts have a title
            contacts = contacts.filter((contact) => contact.title);
            break;
        }
        case "Salesforce": {
            contacts = await getContactsFromSalesforceCampaign(
                workspaceId,
                campaignId,
                listId,
            );
            contacts = contacts.filter((contact) => contact.title);
            break;
        }
        case "Hubspot": {
            contacts = await getContactsFromHubspotList(
                workspaceId,
                campaignId,
                listId,
            );
            contacts = contacts.filter((contact) => contact.title);
            break;
        }
        default: {
            throw new Error("Unknown source type");
        }
    }

    return contacts;
}

async function getJobTitlesFromList(
    workspaceId: string,
    sourceType: CampaignLeadListType,
    listId: string,
): Promise<string[]> {
    // Use the unified function to get top 10 job titles by count - optimized for large datasets (2-2M records)
    return await getTopJobTitlesBySourceType(
        workspaceId,
        sourceType,
        listId,
        10, // Get top 10 job titles
    );
}

// TODO: Move these functions to another file
async function getContactsFromImport(
    workspaceId: string,
    campaignId: string,
    listId: string,
    count = 3,
) {
    const importedContacts = await getImportedContactsFromList(
        workspaceId,
        listId,
    );

    // Check if contacts have comprehensive CSV data (email, name, company, job title)
    const contactsWithComprehensiveData = importedContacts.filter((contact) => {
        // More robust checking that handles empty strings and whitespace
        const hasComprehensiveData = !!(
            contact.email &&
            contact.email !== "email_not_unlocked@domain.com" &&
            contact.email.trim() !== "" &&
            contact.first_name &&
            contact.first_name.trim() !== "" &&
            contact.last_name &&
            contact.last_name.trim() !== "" &&
            contact.company_name &&
            contact.company_name.trim() !== "" &&
            contact.job_title &&
            contact.job_title.trim() !== ""
        );
        return hasComprehensiveData;
    });

    const contactsNeedingEnrichment = importedContacts.filter((contact) => {
        return !(
            contact.email &&
            contact.email !== "email_not_unlocked@domain.com" &&
            contact.email.trim() !== "" &&
            contact.first_name &&
            contact.first_name.trim() !== "" &&
            contact.last_name &&
            contact.last_name.trim() !== "" &&
            contact.company_name &&
            contact.company_name.trim() !== "" &&
            contact.job_title &&
            contact.job_title.trim() !== ""
        );
    });

    logger.info(
        `CSV contacts analysis: ${contactsWithComprehensiveData.length} have comprehensive data, ${contactsNeedingEnrichment.length} need enrichment`,
    );

    // Convert contacts with comprehensive data directly to ContactRow format without enrichment
    const directContacts: ContactRow[] = [];

    for (const contact of contactsWithComprehensiveData.slice(0, count)) {
        const contactRow = {
            id: contact.id,
            apollo_account_id: null,
            apollo_id: null,
            company_id: null,
            account: null,
            apollo_organization_id: null,
            city: null,
            company_name: contact.company_name,
            country: contact.country,
            created_at: contact.created_at,
            departments: null,
            email: contact.email,
            email_status: null,
            employment_history: null,
            extrapolated_email_confidence: null,
            facebook_url: null,
            first_name: contact.first_name,
            functions: null,
            github_url: null,
            headline: null,
            last_name: contact.last_name,
            linkedin_url: contact.linkedin_url,
            name: contact.name,
            organization: contact.company_name
                ? {
                      name: contact.company_name,
                      website_url: contact.website_url || null,
                      id: null,
                      blog_url: null,
                      angellist_url: null,
                      linkedin_url: null,
                      twitter_url: null,
                      facebook_url: null,
                      primary_phone: null,
                      languages: null,
                      alexa_ranking: null,
                      phone: null,
                      linkedin_uid: null,
                      founded_year: null,
                      publicly_traded_symbol: null,
                      publicly_traded_exchange: null,
                      logo_url: null,
                      crunchbase_url: null,
                      primary_domain: null,
                      persona_counts: null,
                  }
                : null,
            phone_number: contact.phone_number,
            photo_url: null,
            seniority: null,
            source: "csv",
            state: null,
            subdepartments: null,
            timezone: null,
            title: contact.job_title,
            twitter_url: null,
            unsubscribed_at: null,
            updated_at: contact.updated_at,
            website_url: contact.website_url,
            do_not_send_reason: null,
            email_validation_status: null,
            email_validated_at: null,
            source_id: contact.id,
            enriched_at: dayjs().toISOString(), // Mark as enriched since they have all necessary data
        };

        // Insert the contact into the main contacts table
        try {
            const [insertedContact] = await upsertContacts([contactRow]);
            directContacts.push(insertedContact);
            logger.debug(
                "Successfully inserted CSV contact into contacts table",
                {
                    contactId: insertedContact.id,
                    email: insertedContact.email,
                },
            );
        } catch (error) {
            logger.error("Failed to insert CSV contact into contacts table", {
                error,
                contactId: contactRow.id,
                email: contactRow.email,
            });
            // If insertion fails, still add the contact to the list but it might cause issues later
            directContacts.push(contactRow);
        }
    }

    // If we have enough contacts with comprehensive data, return them
    if (directContacts.length >= count) {
        logger.info(
            `Returning ${directContacts.length} CSV contacts with comprehensive data (no enrichment needed)`,
        );
        return directContacts.slice(0, count);
    }

    // If we need more contacts, enrich the ones that need enrichment
    const remainingCount = count - directContacts.length;
    const fetchedContacts: ContactRow[] = [...directContacts];

    if (remainingCount > 0 && contactsNeedingEnrichment.length > 0) {
        for (
            let i = 0;
            i < contactsNeedingEnrichment.length;
            i += remainingCount
        ) {
            const contacts = await getContactsWithDetails(
                contactsNeedingEnrichment
                    .slice(i, i + remainingCount)
                    .map((contact) => {
                        return {
                            name: contact.name || undefined,
                            email: contact.email || undefined,
                            linkedin_url: contact.linkedin_url || undefined,
                            first_name: contact.first_name || undefined,
                            last_name: contact.last_name || undefined,
                            company_name: contact.company_name || undefined,
                            phone_number: contact.phone_number || undefined,
                            title: contact.job_title || undefined,
                            website_url: contact.website_url || undefined,
                        };
                    }),
                campaignId,
            );

            fetchedContacts.push(...contacts);
            if (fetchedContacts.length >= count) {
                break;
            }
        }
    }

    return fetchedContacts.slice(0, count);
}

// ID is from the database, not the salesforce id
async function getContactsFromSalesforceCampaign(
    workspaceId: string,
    campaignId: string,
    salesforceCampaignId: string,
    count = 3,
) {
    const salesforceCampaign = await getSalesforceCampaign(
        workspaceId,
        salesforceCampaignId,
    );
    const salesforceCampaignMembers = await getSalesforceCampaignMembers(
        workspaceId,
        salesforceCampaign.campaign_id,
    );

    const fetchedContacts: ContactRow[] = [];
    for (let i = 0; i < salesforceCampaignMembers.length; i += count) {
        const contacts = await getContactsWithDetails(
            salesforceCampaignMembers.slice(i, i + count).map((member) => {
                return {
                    name: member.name ?? undefined,
                    email: member.email ?? undefined,
                    linkedin_url: member.linkedin_url ?? undefined,

                    title: member.title,
                };
            }),
            campaignId,
        );

        fetchedContacts.push(...contacts);
        if (fetchedContacts.length >= count) {
            break;
        }
    }

    return fetchedContacts.slice(0, count);
}

async function getContactsFromHubspotList(
    workspaceId: string,
    campaignId: string,
    hubspotListId: string,
    count = 3,
) {
    const hubspotContactList = await getHubspotList(workspaceId, hubspotListId);
    if (!hubspotContactList) {
        throw new ApiError({
            status: 404,
            message: "Hubspot list not found",
        });
    }

    const hubspotContacts = await getHubspotListContacts(
        workspaceId,
        hubspotContactList.list_id,
    );

    const fetchedContacts: ContactRow[] = [];
    for (let i = 0; i < hubspotContacts.length; i += count) {
        const contacts = await getContactsWithDetails(
            hubspotContacts.slice(i, i + count).map((contact) => {
                return {
                    email: contact.email ?? undefined,
                    linkedin_url: contact.linkedin_url ?? undefined,
                    first_name: contact.firstname ?? undefined,
                    last_name: contact.lastname ?? undefined,
                    company_name: contact.company ?? undefined,

                    city: contact.city,
                    state: contact.state,
                    title: contact.jobtitle,
                    phone_number: contact.phone,
                };
            }),
            campaignId,
        );

        fetchedContacts.push(...contacts);
        if (fetchedContacts.length >= count) {
            break;
        }
    }

    return fetchedContacts.slice(0, count);
}

// A function to generate dummy buyer personas for a campaign
const getDummyBuyerPersonas = (jobTitles: string[]) => {
    return jobTitles.map((jobTitle, index) => {
        // Create realistic but dummy names
        const dummyNames = [
            { first: "Alex", last: "Johnson" },
            { first: "Jordan", last: "Smith" },
            { first: "Taylor", last: "Davis" },
            { first: "Casey", last: "Brown" },
            { first: "Riley", last: "Wilson" },
            { first: "Morgan", last: "Garcia" },
            { first: "Jamie", last: "Martinez" },
            { first: "Drew", last: "Anderson" },
            { first: "Quinn", last: "Thompson" },
            { first: "Sage", last: "White" },
        ];

        const nameIndex = index % dummyNames.length;
        const { first, last } = dummyNames[nameIndex];
        const fullName = `${first} ${last}`;
        const emailPrefix = `${first.toLowerCase()}.${last.toLowerCase()}`;

        return {
            company_name: "Demo Company Inc",
            leads: {
                people: [
                    {
                        id: `dummy-${jobTitle.replace(/\s+/g, "-").toLowerCase()}-${index}`,
                        first_name: first,
                        last_name: last,
                        name: fullName,
                        title: jobTitle,
                        email: `${emailPrefix}@democompany.example`,
                        organization: {
                            name: "Demo Company Inc",
                            website_url: "https://democompany.example",
                        },
                        employment_history: [
                            {
                                organization_name: "Demo Company Inc",
                                title: jobTitle,
                            },
                        ],
                        headline: `${jobTitle} at Demo Company Inc`,
                        linkedin_url: `https://linkedin.com/in/${first.toLowerCase()}-${last.toLowerCase()}-demo`,
                        country: "United States",
                        state: "California",
                        city: "San Francisco",
                        departments: [],
                        subdepartments: [],
                        functions: [],
                        seniority: null,
                        timezone: null,
                        photo_url: null,
                    },
                ],
                pagination: {
                    page: 1,
                    per_page: 1,
                    total_entries: 1,
                    total_pages: 1,
                },
            },
            first_name: first,
            last_name: last,
            name: `${first} ${last}`,
            title: jobTitle,
            selected: true,
            isLeadCountAccurate: false,
            isUserAdded: false,
        };
    }) as BuyerPersona[];
};

export async function regenerateBuyerPersonasForCampaign({
    campaignId,
    workspaceId,
    jobTitles,
    companySizes,
    personLocations,
    includeLeadsOnlyFromAccountFits,
    includeSimilarTitles,
    jobSeniorities,
    regenerateEmails,
    existingUserAddedPersonas = [],
}: GenerateBuyerPersonasBody & {
    campaignId: string;
    workspaceId: string;
    regenerateEmails?: boolean;
    existingUserAddedPersonas?: BuyerPersona[];
}): Promise<CampaignRow & { campaign_company: CampaignCompanyRow }> {
    const campaign = await db.getCampaignOnly(workspaceId, campaignId);
    if (!campaign) {
        throw new ApiError({
            message: "Campaign not found",
            status: HTTP_CODES.HTTP_CLIENT_ERROR,
        });
    }

    const campaignCompany = await db.getCampaignCompany(campaignId);
    if (!campaignCompany) {
        throw new ApiError({
            message: "Campaign company not found",
            status: HTTP_CODES.HTTP_CLIENT_ERROR,
        });
    }

    if (!jobTitles || jobTitles.length === 0) {
        throw new ApiError({
            message: "Job titles are required",
            status: HTTP_CODES.HTTP_CLIENT_ERROR,
        });
    }

    let updatedCampaign = await db.updateCampaignMetadataPath(
        campaign.id,
        "wizard.steps.buyerPersonas",
        { status: genericStatus.Values.Loading },
    );

    if (regenerateEmails) {
        updatedCampaign = await db.updateCampaignMetadataPath(
            campaign.id,
            "wizard.steps.emails",
            { status: genericStatus.Values.Loading, emailSequences: [] },
        );
    }

    const campaignCompanyUpdate = { ...campaignCompany };
    campaignCompanyUpdate.job_titles = jobTitles; // Use limited job titles here
    campaignCompanyUpdate.company_sizes = companySizes ?? null;
    campaignCompanyUpdate.locations = personLocations ?? null;
    campaignCompanyUpdate.include_similar_titles = includeSimilarTitles ?? null;
    campaignCompanyUpdate.job_seniorities = jobSeniorities ?? null;

    (async () => {
        try {
            const isABMCampaign = campaign.type === campaignType.Values["ABM"];
            const domainsListIdToInclude =
                campaign.lead_info.include?.domains?.listId;
            const domainsListIdToExclude =
                campaign.lead_info.exclude?.domains?.listId;

            // Apollo supports up to 1000 domains per request
            const pagination = { page: "0", page_size: "1000" };
            let domainsToInclude: ImportedDomainRow[] | undefined;
            let domainsToExclude: ImportedDomainRow[] | undefined;
            if (isABMCampaign) {
                if (domainsListIdToInclude) {
                    domainsToInclude = (
                        await getAllImportedDomains(
                            workspaceId,
                            domainsListIdToInclude,
                            pagination,
                        )
                    ).importedDomains;
                }

                if (domainsListIdToExclude) {
                    domainsToExclude = (
                        await getAllImportedDomains(
                            workspaceId,
                            domainsListIdToExclude,
                            pagination,
                        )
                    ).importedDomains;
                }
            }

            const hasExcludedDomains = !!domainsToExclude?.length;

            // Filter out domains that are in the excluded list
            const filteredOrganizationDomains = domainsToInclude?.filter(
                (domain) => {
                    if (!hasExcludedDomains) {
                        return true;
                    }

                    // Check if the domain is in the excluded list
                    const shouldExclude = domainsToExclude?.some(
                        (excludedDomain) => excludedDomain.name === domain.name,
                    );

                    return !shouldExclude;
                },
            );
            const organizationDomains = filteredOrganizationDomains
                ?.map((domain) => domain.name)
                .slice(0, 1000); // Ensure we don't exceed Apollo's 1000 domain limit

            const companyDomains =
                campaign.metadata?.wizard?.steps?.accountFitAnalysis?.companies
                    ?.map((company) => company.primary_domain)
                    ?.filter(
                        (companyDomain): companyDomain is string =>
                            !!companyDomain,
                    );

            // Get company domains from campaign_organizations table if account search is enabled
            let accountSearchDomains: string[] | undefined;
            if (includeLeadsOnlyFromAccountFits) {
                try {
                    const campaignOrganizations =
                        await getOrganizationsByCampaignId(campaign.id);
                    accountSearchDomains = campaignOrganizations
                        .map((org: { website_url?: string | null }) => {
                            if (org.website_url) {
                                try {
                                    return new URL(org.website_url).hostname;
                                } catch {
                                    // If URL parsing fails, try to extract domain manually
                                    return org.website_url
                                        .replace(/^https?:\/\//, "")
                                        .replace(/^www\./, "")
                                        .split("/")[0];
                                }
                            }
                            return null;
                        })
                        .filter((domain): domain is string => !!domain);

                    logger.info(
                        "Using account search domains from database for lead generation",
                        {
                            campaignId: campaign.id,
                            domainsCount: accountSearchDomains.length,
                            sampleDomains: accountSearchDomains.slice(0, 3),
                        },
                    );
                } catch (error) {
                    logger.error(
                        "Failed to fetch campaign organizations for lead search:",
                        error,
                    );
                    // Fallback to metadata approach
                    accountSearchDomains = companyDomains;
                }
            }

            const isDummyBuyerPersonaVisible: string[] = [
                campaignType.Values["LinkedIn Basic Search"],
                campaignType.Values["LinkedIn Sales Navigator"],
                campaignType.Values["Trigger-Based"],
            ];

            const hasExistingLeads =
                campaign.lead_info.type === "Existing" &&
                !!campaign.lead_info.include?.emailList?.listId;

            const allBuyerPersonas =
                campaign.type === campaignType.Values["Existing leads"] ||
                hasExistingLeads
                    ? await getBuyerPersonasFromExistingLeads(campaign)
                    : isDummyBuyerPersonaVisible.includes(campaign.type)
                      ? // For linkedIn or trigger-based campaigns, create dummy buyer personas
                        getDummyBuyerPersonas(jobTitles)
                      : await (async () => {
                            logger.info(
                                "Apollo API disabled - returning dummy buyer personas",
                            );
                            return getDummyBuyerPersonas(jobTitles);
                        })();

            logger.info("asdasdasda here it returns the buyer persona :>> ");

            // First update with just the new personas
            await db.updateCampaignCompany({
                id: campaignCompany.id,
                workspace_id: campaign.workspace_id,
                buyer_personas: allBuyerPersonas,
            });

            await db.updateCampaignMetadataPath(
                campaign.id,
                "wizard.steps.buyerPersonas",
                { status: genericStatus.Values.Success },
            );

            const updatedPersonas = await Promise.all(
                allBuyerPersonas.map(async (persona) => {
                    persona.leads.people.map((lead) => {
                        return apolloPersonToPerson(lead) as LeadForLLM;
                    });

                    // Since we no longer generate traits, just return the persona as is
                    return persona;
                }),
            );

            // Then update with both existing and new personas
            await db.updateCampaignCompany({
                id: campaignCompany.id,
                workspace_id: campaign.workspace_id,
                buyer_personas: [
                    ...existingUserAddedPersonas,
                    ...updatedPersonas,
                ],
            });

            if (regenerateEmails) {
                regenerateEmailsForCampaign({
                    campaignId: campaign.id,
                    workspaceId,
                });
            }
        } catch (error) {
            await db.updateCampaignMetadataPath(
                campaign.id,
                "wizard.steps.buyerPersonas",
                { status: genericStatus.Values.Error },
            );

            await updateCampaignCompany(workspaceId, campaign.id, {
                company_name: campaignCompany.company_name,
                products: campaignCompany.products,
                industries: campaignCompany.industries,
                keywords: campaignCompany.keywords,
                job_titles: campaignCompany.job_titles,
                locations: campaignCompany.locations,
                company_sizes: campaignCompany.company_sizes,
                buyer_personas: existingUserAddedPersonas, // Keep existing user-added personas on error
            });

            throw error;
        }
    })();

    return {
        ...updatedCampaign,
        campaign_company: campaignCompany,
    } as CampaignRow & { campaign_company: CampaignCompanyRow };
}

export async function regenerateEmailsForCampaign({
    campaignId,
    workspaceId,
}: {
    campaignId: string;
    workspaceId: string;
}): Promise<CampaignRow> {
    const log = logger.child({
        campaignId,
        workspaceId,
    });
    const campaign = await db.getCampaign(workspaceId, campaignId);
    if (!campaign) {
        throw new ApiError({
            status: 404,
            message: "Campaign not found",
        });
    }

    const campaignCompany = await db.getCampaignCompany(campaignId);
    if (!campaignCompany) {
        throw new ApiError({
            status: 404,
            message: "Campaign company not found",
        });
    }

    const areBuyerPersonasGenerated =
        campaign.metadata.wizard.steps.buyerPersonas.status ===
        genericStatus.Values.Success;
    if (!areBuyerPersonasGenerated) {
        throw new ApiError({
            status: 400,
            message: "Buyer personas must be generated before emails",
        });
    }

    const updatedCampaign = await db.updateCampaignMetadataPath(
        campaignId,
        "wizard.steps.emails",
        {
            status: genericStatus.Values.Loading,
            emailSequences: [],
            progress: {
                current: 0,
                total: 12,
                lastUpdated: new Date().toISOString(),
            },
        },
    );

    log.info("Generating email sequences");

    // Generate emails asynchronously to avoid blocking the request
    (async () => {
        try {
            const emailTestPrompts = await db.getEmailTestPrompts(
                campaign.enabled_prompt_ids,
            );
            const isLinkedInCampaign = isLinkedInCampaignType(campaign.type);

            // Define categorized prompts by email prompt type
            const categorizedPrompts = {
                [contactNextAction.Values.send_email_1]:
                    emailTestPrompts.filter(
                        (p) =>
                            p.email_prompt_type ===
                            contactNextAction.Values.send_email_1,
                    ),
                [contactNextAction.Values.send_email_2]:
                    emailTestPrompts.filter(
                        (p) =>
                            p.email_prompt_type ===
                            contactNextAction.Values.send_email_2,
                    ),
                [contactNextAction.Values.send_email_3]:
                    emailTestPrompts.filter(
                        (p) =>
                            p.email_prompt_type ===
                            contactNextAction.Values.send_email_3,
                    ),
                [contactNextAction.Values.send_email_4]:
                    emailTestPrompts.filter(
                        (p) =>
                            p.email_prompt_type ===
                            contactNextAction.Values.send_email_4,
                    ),
            };

            // Log the count of prompts in each category
            logger.info("Email test prompts categorized:", {
                campaignId,
                totalPrompts: emailTestPrompts.length,
                email1Count:
                    categorizedPrompts[contactNextAction.Values.send_email_1]
                        .length,
                email2Count:
                    categorizedPrompts[contactNextAction.Values.send_email_2]
                        .length,
                email3Count:
                    categorizedPrompts[contactNextAction.Values.send_email_3]
                        .length,
                email4Count:
                    categorizedPrompts[contactNextAction.Values.send_email_4]
                        .length,
            });

            const getPrompt = (
                type:
                    | typeof contactNextAction.Values.send_email_1
                    | typeof contactNextAction.Values.send_email_2
                    | typeof contactNextAction.Values.send_email_3
                    | typeof contactNextAction.Values.send_email_4,
            ) => {
                const promptsForType = categorizedPrompts[type];
                if (!promptsForType || promptsForType.length === 0) {
                    // If no prompts of this type, get a default prompt
                    return (
                        emailTestPrompts.find(
                            (p) => p.prompt_type === "default",
                        ) || emailTestPrompts[0]
                    );
                }

                const randomIndex = Math.floor(
                    Math.random() * promptsForType.length,
                );
                const selectedPrompt = promptsForType[randomIndex];

                return selectedPrompt;
            };

            const companyDetail = await getCompanyDetail(workspaceId);

            const leadsAndPersonasToGenerate: {
                lead: Person;
                buyerPersona: BuyerPersona;
            }[] = [];

            const buyerPersonas = campaignCompany.buyer_personas || [];

            const campaignOffer = campaign.offer[0];

            leadsAndPersonasToGenerate.length = 0;
            leadsAndPersonasToGenerate.push(
                ...selectLeadsForEmailGeneration(buyerPersonas, campaignOffer),
            );

            const emailSequences: (CampaignEmailSequence & {
                contact_id: string;
            })[] = [];

            // Initialize the email sequences structure
            await db.updateCampaignMetadataPath(
                campaignId,
                "wizard.steps.emails",
                {
                    status: genericStatus.Values.Loading,
                    emailSequences: [],
                    progress: {
                        current: 0,
                        total: 12,
                        lastUpdated: new Date().toISOString(),
                    },
                },
            );

            // For LinkedIn campaigns, only run once; for other campaigns, run for all personas
            const maxIterations = isLinkedInCampaign
                ? 1
                : leadsAndPersonasToGenerate.length;
            // Tasks accumulator and global progress counters
            const emailGenerationTasks: Promise<unknown>[] = [];
            let completedEmails = 0;
            const totalEmails = maxIterations * 4;

            for (
                let personaIndex = 0;
                personaIndex < maxIterations;
                personaIndex++
            ) {
                const { buyerPersona, lead } =
                    leadsAndPersonasToGenerate[personaIndex];

                let databaseContact = campaign.lead_info.include?.emailList
                    ?.listId
                    ? await getContactById(lead.id!)
                    : await getContactByApolloId(lead.id!);

                // The contact ID may be a UUID or an Apollo ID
                if (!databaseContact && validate(lead.id!)) {
                    databaseContact = await getContactById(lead.id!);
                }

                if (!databaseContact) {
                    log.warn("Contact not found", {
                        contactId: lead.id,
                        campaignId: updatedCampaign.id,
                    });

                    const [upsertedContact] = await upsertContacts([
                        transformApolloContactToContact(lead as EnrichedPerson),
                    ]);

                    databaseContact = upsertedContact;
                }

                const personaEmailSequence: CampaignEmailSequence["emails"] =
                    [];
                const persona = enrichPersonaWithLeadData(buyerPersona, lead);

                emailSequences.push({
                    contact_id: databaseContact.id,
                    emails: personaEmailSequence,
                    persona,
                });

                let videoLandingPage: VideoLandingPageSettingsRow | null = null;
                if (updatedCampaign.video_landing_page_id) {
                    videoLandingPage = await getVideoLandingSettingPage(
                        workspaceId,
                        updatedCampaign.video_landing_page_id,
                    );
                }

                const randomSellerPersona =
                    campaign.seller_personas[
                        personaIndex % campaign.seller_personas.length
                    ];
                const randomMailbox =
                    randomSellerPersona.mailboxes[
                        personaIndex % randomSellerPersona.mailboxes.length
                    ];

                const customDomain = randomMailbox
                    ? await getCustomDomainByDomain(
                          extractDomainFromEmail(randomMailbox.email),
                      )
                    : null;

                const getData = function (emailIndex: number) {
                    // Map emailIndex to the correct email_prompt_type
                    const emailPromptType =
                        emailIndex === 0
                            ? contactNextAction.Values.send_email_1
                            : emailIndex === 1
                              ? contactNextAction.Values.send_email_2
                              : emailIndex === 2
                                ? contactNextAction.Values.send_email_3
                                : contactNextAction.Values.send_email_4;

                    // Always select a prompt of the right type for the sequence position
                    const promptsForType = categorizedPrompts[emailPromptType];
                    let emailTestPrompt;

                    if (!promptsForType || promptsForType.length === 0) {
                        // If no prompts of the correct type are available, fall back to any prompt
                        logger.warn(
                            `No email prompts found for type ${emailPromptType}`,
                            {
                                campaignId: updatedCampaign.id,
                                emailIndex,
                                availablePromptTypes: Object.keys(
                                    categorizedPrompts,
                                ).map(
                                    (key) =>
                                        `${key}: ${categorizedPrompts[key as keyof typeof categorizedPrompts].length} prompts`,
                                ),
                            },
                        );
                        emailTestPrompt = getPrompt(emailPromptType);
                    } else {
                        // Select a random prompt of the correct type for this position in the sequence
                        const randomIndex = Math.floor(
                            Math.random() * promptsForType.length,
                        );
                        emailTestPrompt = promptsForType[randomIndex];
                        logger.info(`Selected prompt for ${emailPromptType}`, {
                            promptName: emailTestPrompt.name,
                            emailIndex,
                        });
                    }

                    const campaignOffer = campaign.offer[emailIndex];
                    const shouldAddCta = !!campaignOffer.cta_url;

                    // Find the matching buyer persona from the campaign offer
                    const matchingBuyerPersona =
                        campaignOffer.buyer_personas[0];

                    // Check if this is a freeform campaign
                    const isFreeFormCampaign =
                        !!campaign.freeform_context_description;

                    const subjectPrompt = getCustomSubjectPrompt(
                        emailTestPrompt.subject_prompt || "",
                        emailPromptType,
                        ensureFreeformFields(updatedCampaign),
                        campaignOffer,
                        emailTestPrompt.prompt_type,
                        emailTestPrompt.freeform_subject_prompt,
                    );

                    const bodyPrompt = getCustomBodyPrompt(
                        emailTestPrompt.body_prompt || "",
                        emailPromptType,
                        ensureFreeformFields(updatedCampaign),
                        campaignOffer,
                        emailTestPrompt.prompt_type,
                        emailTestPrompt.freeform_body_prompt,
                    );
                    const isVideoCampaignFlagForEmail: boolean = Boolean(
                        isVideoCampaign(ensureFreeformFields(campaign)) &&
                            videoLandingPage &&
                            campaign.add_video_to_emails[emailIndex],
                    );
                    return {
                        generateEmailOptions: {
                            campaign_type: campaign.type,
                            buyer_persona: matchingBuyerPersona,
                            company: {
                                ...campaignCompany,
                                campaign_offer: {
                                    ...campaignOffer,
                                    offer: campaignOffer.details,
                                },
                            },
                            companyDetail: companyDetail
                                ? {
                                      ...companyDetail,
                                      use_in_campaigns:
                                          companyDetail.use_in_campaigns,
                                  }
                                : null,
                            lead: databaseContact,
                            seller_persona: randomSellerPersona,
                            subject_prompt: subjectPrompt,
                            body_prompt: bodyPrompt,
                            add_cta: shouldAddCta,
                            recipient_traits: {
                                challenges: isFreeFormCampaign
                                    ? []
                                    : matchingBuyerPersona.challenges,
                                solutions: isFreeFormCampaign
                                    ? []
                                    : matchingBuyerPersona.solutions,
                                tantalizing_offers: isFreeFormCampaign
                                    ? []
                                    : matchingBuyerPersona.tantalizing_offers,
                            },
                            email_number: emailIndex + 1,
                            channel_type: isLinkedInCampaign
                                ? ChannelType.LINKEDIN
                                : ChannelType.EMAIL,
                            has_personalized_video: isVideoCampaignFlagForEmail,
                            use_literal_template:
                                emailTestPrompt.use_literal_template ?? false,
                        },
                        modifyEmailInput: {
                            ctaText:
                                campaign.offer[emailIndex].cta_text ||
                                undefined,
                            ctaUrl:
                                campaign.offer[emailIndex].cta_url || undefined,
                            signatureHtml: campaign.type
                                .toLowerCase()
                                .includes("linkedin")
                                ? ""
                                : randomSellerPersona.signature_html,
                            signatureText: campaign.type
                                .toLowerCase()
                                .includes("linkedin")
                                ? ""
                                : randomSellerPersona.signature_text,
                            companyAddress: campaign.type
                                .toLowerCase()
                                .includes("linkedin")
                                ? undefined
                                : (companyDetail?.company_address ?? ""),
                            unsubscribeType: campaign.type
                                .toLowerCase()
                                .includes("linkedin")
                                ? undefined
                                : campaign.unsubscribe_type,
                            customDomain,
                            campaignId: updatedCampaign.id,
                            customSignature: campaign.custom_signature,
                        },
                        emailTestPromptName: emailTestPrompt.name,
                        emailTestPromptIndex: emailTestPrompt.index,
                    } satisfies {
                        generateEmailOptions: GenerateEmailOptions;
                        modifyEmailInput: ModifyEmailInput;
                        emailTestPromptName: string;
                        emailTestPromptIndex: number;
                    };
                };

                // Ensure persona node exists and pre-create 4 placeholders to avoid race conditions
                const placeholderEmail = {
                    status: genericStatus.Values.Loading,
                    subject: "",
                    body_text: "",
                    body_html: "",
                    email_test_prompt_name: "",
                    psychology: emailPsychology.Values.Curiosity,
                    video: undefined as unknown as CampaignEmailSequence["emails"][number]["video"],
                };

                const emailSequence = {
                    contact_id: databaseContact.id,
                    emails: [
                        placeholderEmail,
                        placeholderEmail,
                        placeholderEmail,
                        placeholderEmail,
                    ],
                    persona,
                };
                await db.updateCampaignMetadataPath(
                    campaignId,
                    `wizard.steps.emails.emailSequences.${personaIndex}`,
                    emailSequence,
                );

                const genEmail = async (emailIndex: number) => {
                    const startedAt = new Date().toISOString();
                    try {
                        const data = getData(emailIndex);

                        const email = await generateEmail(
                            data.generateEmailOptions,
                            0.3,
                            campaign.deep_research_enabled &&
                                data.emailTestPromptIndex % 2 != 0,
                        );

                        await deductCredits({
                            creditType: CreditType.AiResearchCredits,
                            amount: 2 / 3,
                            description: "Email generation",
                        });

                        const modifiedEmail = await modifyEmail(
                            data.modifyEmailInput,
                            email,
                        );

                        let campaignVideo: CampaignVideoRow | null = null;
                        if (
                            isVideoCampaign(ensureFreeformFields(campaign)) &&
                            videoLandingPage &&
                            campaign.add_video_to_emails[emailIndex]
                        ) {
                            const matchingBuyerPersona = campaign.offer[
                                emailIndex
                            ].buyer_personas?.find(
                                (persona) =>
                                    persona.persona_name?.toLowerCase() ===
                                        "executive" ||
                                    (persona.job_titles &&
                                        persona.job_titles.some((title) =>
                                            buyerPersona.title
                                                .toLowerCase()
                                                .includes(title.toLowerCase()),
                                        )),
                            );

                            const bannerText = await generateVideoBannerMessage(
                                {
                                    companyName: lead.organization?.name ?? "",
                                    productDescription:
                                        campaignCompany.product_description ??
                                        "",
                                    lead: {
                                        name: toName(lead),
                                        title: lead.title,
                                        headline: lead.headline,
                                        company_name:
                                            lead.organization?.name ??
                                            lead.employment_history?.[0]
                                                ?.organization_name ??
                                            "",
                                        departments: lead.departments,
                                        challenges:
                                            matchingBuyerPersona?.challenges ||
                                            [],
                                    },
                                    uniqueValueProposition: "",
                                    keyBenefit:
                                        campaign.offer[0].benefits ?? "",
                                    tone: "professional",
                                    maxLength: 40,
                                },
                            );

                            campaignVideo = await upsertCampaignVideo({
                                banner_text: bannerText.message,
                                campaign_id: updatedCampaign.id,
                                workspace_id: updatedCampaign.workspace_id,
                                video_url: null,
                                video_status: videoJobStatus.Values.PROCESSING,
                                contact_id: databaseContact.id,
                                title:
                                    bannerText.landingPageTitle ||
                                    `Video for ${lead.first_name || lead.name?.split(" ")[0] || "you"}`,
                                calendly_url: videoLandingPage.embed_url,
                                gif_url: null,
                                meeting_url:
                                    videoLandingPage.call_to_action_url,
                                message_html: null,
                                message_text: null,
                            });
                        }

                        const emailData = {
                            ...modifiedEmail,
                            email_test_prompt_name: data.emailTestPromptName,
                            psychology: Object.values(emailPsychology.Values)[
                                Math.floor(
                                    Math.random() *
                                        Object.values(emailPsychology.Values)
                                            .length,
                                )
                            ],
                            video: campaignVideo
                                ? {
                                      status: videoJobStatus.Values.PROCESSING,
                                      campaign_video_id: campaignVideo.id,
                                  }
                                : undefined,
                            status: genericStatus.Values.Success,
                            startedAt,
                            completedAt: new Date().toISOString(),
                        } as const;

                        // Overwrite the placeholder at the specific index
                        await db.updateCampaignMetadataPath(
                            campaignId,
                            `wizard.steps.emails.emailSequences.${personaIndex}.emails.${emailIndex}`,
                            emailData,
                        );
                    } catch (error) {
                        const errorEmailData = {
                            status: genericStatus.Values.Error,
                            error:
                                error instanceof Error
                                    ? error.message
                                    : "Unknown error occurred",
                            email_test_prompt_name: "Error",
                            psychology: emailPsychology.Values.Curiosity,
                            video: undefined,
                            subject: "",
                            body_text: "",
                            body_html: "",
                            startedAt,
                            completedAt: new Date().toISOString(),
                        } as const;

                        await db.updateCampaignMetadataPath(
                            campaignId,
                            `wizard.steps.emails.emailSequences.${personaIndex}.emails.${emailIndex}`,
                            errorEmailData,
                        );

                        throw error;
                    }
                };

                for (let i = 0; i < 4; i++) {
                    emailGenerationTasks.push(genEmail(i));
                }
            }

            // Await all tasks; update progress as each finishes
            await Promise.allSettled(
                emailGenerationTasks.map(async (task) => {
                    try {
                        await task;
                        return true;
                    } finally {
                        completedEmails++;
                        await db.updateCampaignMetadataPath(
                            campaignId,
                            "wizard.steps.emails.progress",
                            {
                                current: completedEmails,
                                total: totalEmails,
                                lastUpdated: new Date().toISOString(),
                            },
                        );
                    }
                }),
            );

            // After processing all personas, update only the final status
            await db.updateCampaignMetadataPath(
                campaignId,
                "wizard.steps.emails.status",
                genericStatus.Values.Success,
            );
        } catch (error) {
            log.error("Error generating email sequences", {
                error,
                campaignId,
            });

            await db.updateCampaignMetadataPath(
                campaignId,
                "wizard.steps.emails",
                {
                    status: genericStatus.Values.Error,
                    emailSequences: [],
                    errorMessage:
                        error instanceof Error
                            ? error.message
                            : "Unknown error occurred during email generation",
                },
            );
        }
    })();

    return updatedCampaign as CampaignRowWithRelationships;
}

function apolloPersonToPerson(
    lead: Omit<ApolloPerson, "account" | "id"> & {
        id?: string | null | undefined;
    },
    persona?: BuyerPersona,
): Person {
    return {
        city: lead.city,
        id: lead.id,
        email: lead.email,
        employment_history: lead.employment_history,
        country: lead.country,
        departments: lead.departments,
        subdepartments: lead.subdepartments,
        functions: lead.functions,
        headline: lead.headline,
        name: toName(lead) ?? persona?.name,
        first_name: lead.first_name,
        last_name: lead.last_name,
        linkedin_url: lead.linkedin_url,
        organization: lead.organization,
        seniority: lead.seniority,
        state: lead.state,
        title:
            lead.title ?? lead.employment_history?.[0]?.title ?? persona?.title,
    };
}

/*
 * Generates a new campaign based on a URL. Saves a draft campaign to the database. Optionally generates email
 * sequences.
 */
export async function generateCampaign(
    { url, companyOverview, options, type }: GenerateCampaignBody,
    workspace: WorkspaceRow,
    user: User,
): Promise<GenerateCampaignResponse> {
    try {
        const isFreeformCampaign =
            !!options?.freeformData?.isFreeformSelected ||
            !!options?.freeformData?.campaignContext;
        const workspaceId = workspace.id;
        logger.info(`Generating campaign for workspace ${workspaceId}`, {
            url,
            companyOverview,
            options,
        });

        const subscription = await getActiveSubscriptionForWorkspace(workspace);

        // Check LinkedIn campaign credits for LinkedIn campaign types
        const isLinkedInCampaign = isLinkedInCampaignType(type);
        if (isLinkedInCampaign) {
            await assertCanCreateLinkedInCampaign(subscription);
        } else {
            await assertCanCreateCampaign(subscription);
        }

        // Require either URL, companyOverview, or freeform data
        if (!url && !companyOverview && !options?.freeformData) {
            throw new ApiError({
                status: 400,
                message:
                    "Either URL, company overview, or freeform campaign data is required",
            });
        }

        const companyDetail = await getCompanyDetail(workspaceId);
        if (!companyDetail) {
            throw new ApiError({
                status: 400,
                message:
                    "Company details not populated. Please first update your company information before generating a campaign",
            });
        }

        if (typeof url === "string" && url !== "") {
            url = getCompanyUrl(url);
        }

        let companyFromLLM;
        try {
            // For campaigns with existing lead info, extract job titles from the data source to pass to LLM
            let jobTitles: string[] | undefined;
            if (options?.existingLeadInfo) {
                try {
                    jobTitles = await getJobTitlesFromList(
                        workspaceId,
                        options.existingLeadInfo.sourceType,
                        options.existingLeadInfo.listId,
                    );
                    logger.info(
                        `Extracted ${jobTitles.length} unique job titles from ${options.existingLeadInfo.sourceType} for LLM categorization`,
                        {
                            jobTitles: jobTitles,
                        },
                    );
                } catch (error) {
                    logger.warn(
                        `Failed to extract job titles from ${options.existingLeadInfo.sourceType} for LLM, proceeding without them`,
                        {
                            error,
                        },
                    );
                }
            }
            companyFromLLM = await getCompanyWithCampaignOffer({
                url,
                companyOverview,
                companyDetail,
                campaignType: type,
                retryIfEmptyCampaignOffer: true,
                options,
                jobTitles,
            });
        } catch (error) {
            logger.error("Error getting company information from LLM", {
                url,
                companyOverview,
                error,
            });
            if (error instanceof ApiError) {
                throw error;
            }
            throw new ApiError({
                status: 500,
                message:
                    "Unable to analyze the provided company information. Please check the URL or company details and try again.",
            });
        }

        logger.debug("Received company information from LLM", {
            companyFromLLM,
        });

        if (companyFromLLM.campaign_offer.offer === "") {
            logger.error(`Got empty campaign offer for ${url}`, {
                url,
                companyOverview,
                options,
                companyFromLLM,
            });
            throw new ApiError({
                status: 500,
                message:
                    "Unable to generate a campaign offer based on the provided information. Please check the URL or company details and try again.",
            });
        }

        const havePersonas = await db.haveSellerPersonas(workspaceId);

        if (!havePersonas) {
            throw new ApiError({
                status: 500,
                message:
                    "Seller personas not found in db. Please create a seller persona before generating a campaign",
            });
        }

        const sellerPersonas =
            await db.getSellerPersonasWithMailboxes(workspaceId);

        // Draft the new campaign, and insert the company and seller personas
        const campaignOffer = {
            ...companyFromLLM.campaign_offer,
            // Add CTA and media data from freeform or regular form if available
            ...(options?.freeformData?.ctaText && {
                cta_text: options.freeformData.ctaText,
            }),
            ...(options?.freeformData?.ctaUrl && {
                cta_url: options.freeformData.ctaUrl,
            }),
            ...(options?.freeformData?.embedImageUrl && {
                embed_image_url: options.freeformData.embedImageUrl,
            }),
            ...(options?.freeformData?.attachFileUrl && {
                attach_file_url: options.freeformData.attachFileUrl,
            }),
        };
        logger.info("Campaign offer", { campaignOffer });
        const newCampaignName = await db.getNewCampaignName({
            name: isFreeformCampaign
                ? "Freeform campaign"
                : `Campaign for ${companyFromLLM.company_name}`,
            workspace_id: workspaceId,
        });
        let leadCount = type == campaignType.Values.LinkedIn ? 600 : 1000;
        if (typeof options?.existingLeadInfo !== "undefined") {
            leadCount = await getContactListCount(
                options?.existingLeadInfo.sourceType,
                options?.existingLeadInfo.listId,
                workspaceId,
            );
        }
        const responseHandlingRules = getFilteredDefaultRules(
            type,
            url ?? companyFromLLM.company_url,
        );

        // For trigger-based campaigns, set lead_count to 0 since leads will be added via API
        if (type === campaignType.Values["Trigger-Based"]) {
            leadCount = 0;
        }

        const newCampaign = await db.insertCampaign({
            name: newCampaignName,
            status: campaignStatus.Values.Draft,
            url_submitted: url,
            workspace_id: workspaceId,
            offer: new Array(4).fill(0).map<CampaignOffer>((_, index) => ({
                details: campaignOffer.offer,
                benefits: campaignOffer.benefits,
                social_proof: campaignOffer.social_proof,
                description: campaignOffer.description,
                speaker_information: campaignOffer.speaker_information,
                event_location_and_timing:
                    campaignOffer.event_location_and_timing,
                event_information: campaignOffer.event_information,
                buyer_personas:
                    campaignOffer.buyer_personas?.map((persona) => ({
                        ...persona,
                    })) || [],
                social_proof_points: campaignOffer.social_proof_points || [],
                // Don't include CTA in the initial email
                // For event campaigns, we include CTA in all emails
                ...(type !== campaignType.Values.Event && index === 0
                    ? {}
                    : {
                          cta_text: campaignOffer.cta_text,
                          cta_url: campaignOffer.cta_url,
                      }),
            })) as Tuple<CampaignOffer, 4>,
            lead_count: leadCount,
            account_quantity: null,
            recipient_timezone:
                campaignRecipientTimezoneSetting.Values.Automatic,
            lead_info: options?.existingLeadInfo
                ? {
                      type: "Existing",
                      include: {
                          emailList: {
                              listId: options.existingLeadInfo.listId,
                              type: options.existingLeadInfo.sourceType,
                          },
                      },
                  }
                : options?.leadInfo
                  ? {
                        type: "New",
                        include: options.leadInfo.include,
                        exclude: options.leadInfo.exclude,
                    }
                  : {
                        type: "New",
                    },
            metadata: {
                wizard: {
                    visitedSteps: requiredCampaignWizardSteps,
                    lastVisitedStep: "campaign-offer",
                    steps: {
                        buyerPersonas: {
                            status: genericStatus.Values.Loading,
                        },
                        leadFitAnalysis: {
                            status: genericStatus.Values.Ready,
                            leads: [],
                            signals: [],
                            leadsCount: "5", // Changed from "50" to "5"
                        },
                        emails: {
                            status: genericStatus.Values.Ready,
                            emailSequences: [],
                        },
                        video: {
                            preview: {
                                status: genericStatus.Values.Ready,
                            },
                        },
                        accountFitAnalysis: {
                            status: genericStatus.Values.Ready,
                            companies: [],
                        },
                        abTesting: {
                            preview: {},
                        },
                        responseHandling: {
                            rules: responseHandlingRules,
                            enableResponseHandling: false,
                        },
                        linkedinsequence: {
                            workflowId:
                                type ===
                                campaignType.Values["LinkedIn Sales Navigator"]
                                    ? config.linkedIn.workflowIds
                                          .salesNavigatorAccount
                                    : config.linkedIn.workflowIds.basicAccount,
                        },
                    },
                },
            },
            add_video_to_emails: [true, false, false, false],
            type: type as CampaignType,
            sending_schedule: [
                weekday.Values.Mon,
                weekday.Values.Tue,
                weekday.Values.Wed,
                weekday.Values.Thu,
                weekday.Values.Fri,
            ],
            auto_purchase_bundle_credit: false,
            performance_tracking_enabled: true,
            unsubscribe_type: UnsubscribeType.Signature,
            custom_signature: "Sent from my iPhone",
            freeform_target_audience:
                options?.freeformData?.targetAudience || null,
            freeform_sample_subject:
                options?.freeformData?.sampleSubject || null,
            freeform_sample_body: options?.freeformData?.sampleBody || null,
            freeform_context_description:
                options?.freeformData?.campaignContext || null,
            is_freeform_campaign:
                !!options?.freeformData?.isFreeformSelected ||
                !!options?.freeformData?.campaignContext,
            campaign_owners: user.email ? [user.email] : [],
        });
        logger.info("Created new campaign", {
            campaignId: newCampaign.id,
            campaignName: newCampaignName,
        });

        // Deduct LinkedIn campaign credits for LinkedIn campaign types
        if (newCampaign.id && isLinkedInCampaign) {
            await deductCredits({
                creditType: CreditType.LinkedinCampaigns,
                amount: 1,
                description: "LinkedIn campaign creation",
            });
        }

        // For LinkedIn campaigns, we need to get personas with LinkedIn accounts
        const chosenSellerPersonaId = selectSellerPersonaForCampaign(
            sellerPersonas,
            type,
        );

        await db.upsertCampaignSellerPersonas([
            {
                campaign_id: newCampaign.id,
                seller_persona_id: chosenSellerPersonaId,
            },
        ]);

        const campaignCompany = await db.insertCampaignCompany({
            ...companyFromLLM,
            company_overview: companyOverview,
            workspace_id: workspaceId,
            campaign_id: newCampaign.id,
            buyer_personas: [], // Remove reference to companyFromLLM.buyer_personas
            locations: ["United States"],
            keywords: [],
            fit_scoring_filters: null,
            include_similar_titles: true,
            job_seniorities: [],
        });

        const selectedPersona = sellerPersonas.find(
            (persona) => persona.id === chosenSellerPersonaId,
        );
        if (!selectedPersona) {
            logger.error("Could not find seller persona", {
                chosenSellerPersonaId,
                workspaceId,
            });
            throw new ApiError({
                status: 500,
                message:
                    "Unable to configure sender persona for this campaign. Please ensure you have valid sender personas set up.",
            });
        }

        const campaign: CampaignRowWithRelationships = {
            ...newCampaign,
            campaign_company: campaignCompany,
            seller_personas: [selectedPersona],
        };

        await regenerateBuyerPersonasForCampaign({
            campaignId: newCampaign.id,
            workspaceId,
            jobTitles:
                (
                    newCampaign.offer[0] as CampaignOffer
                )?.buyer_personas?.flatMap((persona) => persona.job_titles) ??
                [],
            companySizes: campaignCompany.company_sizes ?? [],
            personLocations: campaignCompany.locations ?? [],
            includeLeadsOnlyFromAccountFits: false,
            includeSimilarTitles:
                campaignCompany.include_similar_titles ?? true,
            jobSeniorities: campaignCompany.job_seniorities ?? [],
            regenerateEmails: true,
            existingUserAddedPersonas: [],
        });

        // --- ABM account_quantity logic ---
        if (type === campaignType.Values["ABM"]) {
            const domainsListIdToInclude =
                newCampaign.lead_info?.include?.domains?.listId;
            const domainsListIdToExclude =
                newCampaign.lead_info?.exclude?.domains?.listId;
            const pagination = { page: "0", page_size: "1000" };
            let domainsToInclude: ImportedDomainRow[] = [];
            let domainsToExclude: ImportedDomainRow[] = [];
            if (domainsListIdToInclude) {
                domainsToInclude = (
                    await getAllImportedDomains(
                        workspaceId,
                        domainsListIdToInclude,
                        pagination,
                    )
                ).importedDomains;
            }
            if (domainsListIdToExclude) {
                domainsToExclude = (
                    await getAllImportedDomains(
                        workspaceId,
                        domainsListIdToExclude,
                        pagination,
                    )
                ).importedDomains;
            }
            const hasExcludedDomains = !!domainsToExclude.length;
            const filteredOrganizationDomains = domainsToInclude.filter(
                (domain) => {
                    if (!hasExcludedDomains) {
                        return true;
                    }
                    return !domainsToExclude.some(
                        (excludedDomain) => excludedDomain.name === domain.name,
                    );
                },
            );
            await db.updateCampaign({
                id: newCampaign.id,
                workspace_id: workspaceId,
                account_quantity: filteredOrganizationDomains.length,
            });
        }

        return campaign;
    } catch (error) {
        // If it's already an ApiError, re-throw it as is
        if (error instanceof ApiError) {
            throw error;
        }

        // Log the actual error for debugging
        logger.error("Unexpected error in generateCampaign", {
            url,
            companyOverview,
            workspaceId: workspace.id,
            error,
        });

        // Throw a user-friendly error
        throw new ApiError({
            status: 500,
            message:
                "We encountered an unexpected error while creating your campaign. Please try again, and if the problem persists, contact support.",
        });
    }
}

export async function regenerateCampaign(
    campaignId: string,
    { url, options, companyOverview }: GenerateCampaignBody,
    workspaceId: string,
): Promise<GenerateCampaignResponse> {
    try {
        if (!campaignId) {
            throw new ApiError({
                status: 400,
                message: "Campaign ID must be provided",
            });
        }

        // Require either URL, companyOverview, or freeform data
        if (!url && !companyOverview && !options?.freeformData) {
            throw new ApiError({
                status: 400,
                message:
                    "Either URL, company overview, or freeform campaign data is required",
            });
        }

        const existingCampaign = await db.getCampaign(workspaceId, campaignId);

        if (!existingCampaign) {
            throw new ApiError({
                status: 404,
                message: "Campaign not found",
            });
        }

        const companyDetail = await getCompanyDetail(workspaceId);
        if (!companyDetail) {
            throw new ApiError({
                status: 400,
                message:
                    "Company details not populated. Please first update your company information before generating a campaign",
            });
        }

        if (typeof url === "string" && url !== "") {
            url = getCompanyUrl(url);
        }

        let companyFromLLM;
        try {
            // For campaigns with existing lead info, extract job titles from the data source to pass to LLM
            let jobTitles: string[] | undefined;
            if (options?.existingLeadInfo) {
                try {
                    jobTitles = await getJobTitlesFromList(
                        workspaceId,
                        options.existingLeadInfo.sourceType,
                        options.existingLeadInfo.listId,
                    );
                    logger.info(
                        `Extracted ${jobTitles.length} unique job titles from ${options.existingLeadInfo.sourceType} for LLM categorization during regeneration`,
                        {
                            campaignId,
                            jobTitles: jobTitles.slice(0, 5), // Log first 5 for debugging
                        },
                    );
                } catch (error) {
                    logger.warn(
                        `Failed to extract job titles from ${options.existingLeadInfo.sourceType} for LLM during regeneration, proceeding without them`,
                        {
                            campaignId,
                            error,
                        },
                    );
                }
            }

            companyFromLLM = await getCompanyWithCampaignOffer({
                url,
                companyDetail,
                retryIfEmptyCampaignOffer: true,
                campaignType: existingCampaign.type,
                companyOverview,
                options,
                jobTitles,
            });
        } catch (error) {
            logger.error(
                "Error getting company information from LLM during regeneration",
                {
                    url,
                    companyOverview,
                    campaignId,
                    error,
                },
            );
            if (error instanceof ApiError) {
                throw error;
            }
            throw new ApiError({
                status: 500,
                message:
                    "Unable to analyze the provided company information. Please check the URL or company details and try again.",
            });
        }

        if (companyFromLLM.campaign_offer.offer === "") {
            logger.error(`Got empty campaign offer for ${url}`, {
                url,
                options,
                companyFromLLM,
            });
            throw new ApiError({
                status: 500,
                message:
                    "Unable to generate a campaign offer based on the provided information. Please check the URL or company details and try again.",
            });
        }

        const sellerPersonas =
            await db.getSellerPersonasWithMailboxes(workspaceId);

        const urlChanged = existingCampaign.url_submitted !== url;
        const newCampaignName = urlChanged
            ? await db.getNewCampaignName({
                  name: `Campaign for ${companyFromLLM.company_name}`,
                  workspace_id: workspaceId,
              })
            : existingCampaign.name;
        let leadCount = 1000;
        if (typeof options?.existingLeadInfo !== "undefined") {
            leadCount = await getContactListCount(
                workspaceId,
                options?.existingLeadInfo.sourceType,
                options?.existingLeadInfo.listId,
            );
        }
        const campaignOffer = {
            ...companyFromLLM.campaign_offer,
            // Add CTA and media data from freeform or regular form if available
            ...(options?.freeformData?.ctaText && {
                cta_text: options.freeformData.ctaText,
            }),
            ...(options?.freeformData?.ctaUrl && {
                cta_url: options.freeformData.ctaUrl,
            }),
            ...(options?.freeformData?.embedImageUrl && {
                embed_image_url: options.freeformData.embedImageUrl,
            }),
            ...(options?.freeformData?.attachFileUrl && {
                attach_file_url: options.freeformData.attachFileUrl,
            }),
        };
        logger.info("Campaign offer", { campaignOffer });
        const responseHandlingRules = getFilteredDefaultRules(
            existingCampaign.type,
            url ?? companyFromLLM.company_url,
        );
        const newCampaign = await db.updateCampaign({
            id: campaignId,
            name: newCampaignName,
            url_submitted: url,
            workspace_id: workspaceId,
            offer: new Array(4).fill(0).map<CampaignOffer>((_, index) => ({
                details: campaignOffer.offer,
                benefits: campaignOffer.benefits,
                social_proof: campaignOffer.social_proof,
                description: campaignOffer.description,
                buyer_personas:
                    campaignOffer.buyer_personas?.map((persona) => ({
                        ...persona,
                    })) || [],
                social_proof_points: campaignOffer.social_proof_points || [],
                ...(existingCampaign.type !== campaignType.Values.Event &&
                index === 0
                    ? {}
                    : {
                          cta_text: campaignOffer.cta_text,
                          cta_url: campaignOffer.cta_url,
                      }),
            })) as Tuple<CampaignOffer, 4>,
            lead_count: leadCount,
            freeform_target_audience:
                options?.freeformData?.targetAudience || null,
            freeform_sample_subject:
                options?.freeformData?.sampleSubject || null,
            freeform_sample_body: options?.freeformData?.sampleBody || null,
            freeform_context_description:
                options?.freeformData?.campaignContext || null,
            is_freeform_campaign:
                !!options?.freeformData?.isFreeformSelected ||
                !!options?.freeformData?.campaignContext,
            metadata: {
                ...existingCampaign.metadata,
                wizard: {
                    visitedSteps: requiredCampaignWizardSteps,
                    lastVisitedStep: "campaign-offer",
                    steps: {
                        buyerPersonas: {
                            status: genericStatus.Values.Loading,
                        },
                        leadFitAnalysis: {
                            status: genericStatus.Values.Ready,
                            leads: [],
                            signals: [],
                            leadsCount: "5", // Changed from "50" to "5"
                        },
                        emails: {
                            status: genericStatus.Values.Ready,
                            emailSequences: [],
                        },
                        video: {
                            preview: {
                                status: genericStatus.Values.Ready,
                            },
                        },
                        accountFitAnalysis: {
                            status: genericStatus.Values.Ready,
                            companies: [],
                        },
                        abTesting: {
                            preview: {},
                        },
                        responseHandling: {
                            rules: responseHandlingRules,
                            enableResponseHandling: false,
                        },
                        linkedinsequence: {
                            workflowId:
                                existingCampaign.type ===
                                campaignType.Values["LinkedIn Sales Navigator"]
                                    ? config.linkedIn.workflowIds
                                          .salesNavigatorAccount
                                    : config.linkedIn.workflowIds.basicAccount,
                        },
                    },
                },
            },
            lead_info: options?.existingLeadInfo
                ? {
                      type: "Existing",
                      include: {
                          emailList: {
                              listId: options.existingLeadInfo.listId,
                              type: options.existingLeadInfo.sourceType,
                          },
                      },
                  }
                : options?.leadInfo
                  ? {
                        type: "Existing",
                        include: options.leadInfo.include,
                        exclude: options.leadInfo.exclude,
                    }
                  : {
                        type: "New",
                    },
            add_video_to_emails: [true, false, false, false],
            sending_schedule: [
                weekday.Values.Mon,
                weekday.Values.Tue,
                weekday.Values.Wed,
                weekday.Values.Thu,
                weekday.Values.Fri,
            ],
            auto_purchase_bundle_credit: false,
            performance_tracking_enabled: true,
            unsubscribe_type: UnsubscribeType.NoDice,
            custom_signature: null,
        });

        // --- ABM account_quantity logic for regenerateCampaign ---
        if (existingCampaign.type === campaignType.Values["ABM"]) {
            // Type guard for lead_info
            type LeadInfoType = {
                include?: { domains?: { listId?: string } };
                exclude?: { domains?: { listId?: string } };
            };
            const leadInfo =
                typeof newCampaign.lead_info === "object" &&
                newCampaign.lead_info !== null
                    ? (newCampaign.lead_info as LeadInfoType)
                    : undefined;
            const domainsListIdToInclude = leadInfo?.include?.domains?.listId;
            const domainsListIdToExclude = leadInfo?.exclude?.domains?.listId;
            const pagination = { page: "0", page_size: "1000" };
            let domainsToInclude: ImportedDomainRow[] = [];
            let domainsToExclude: ImportedDomainRow[] = [];
            if (domainsListIdToInclude) {
                domainsToInclude = (
                    await getAllImportedDomains(
                        workspaceId,
                        domainsListIdToInclude,
                        pagination,
                    )
                ).importedDomains;
            }
            if (domainsListIdToExclude) {
                domainsToExclude = (
                    await getAllImportedDomains(
                        workspaceId,
                        domainsListIdToExclude,
                        pagination,
                    )
                ).importedDomains;
            }
            const hasExcludedDomains = !!domainsToExclude.length;
            const filteredOrganizationDomains = domainsToInclude.filter(
                (domain) => {
                    if (!hasExcludedDomains) {
                        return true;
                    }
                    return !domainsToExclude.some(
                        (excludedDomain) => excludedDomain.name === domain.name,
                    );
                },
            );
            await db.updateCampaign({
                id: newCampaign.id,
                workspace_id: workspaceId,
                account_quantity: filteredOrganizationDomains.length,
            });
        }

        const chosenSellerPersonaId = selectSellerPersonaForCampaign(
            sellerPersonas,
            existingCampaign.type,
        );

        await updateCampaignSellerPersonas(workspaceId, newCampaign.id, [
            { seller_persona_id: chosenSellerPersonaId },
        ]);

        const existingCampaignCompany = await db.getCampaignCompany(campaignId);

        let campaignCompany: CampaignCompanyRow | null = null;
        if (existingCampaignCompany) {
            campaignCompany = await db.updateCampaignCompany({
                ...existingCampaignCompany,
                ...companyFromLLM,
                workspace_id: workspaceId,
                campaign_id: campaignId,
                buyer_personas: [], // Remove reference to companyFromLLM.buyer_personas
                locations: ["United States"],
                keywords: [],
                company_overview: companyOverview,
                fit_scoring_filters: null,
                include_similar_titles: true,
                job_seniorities: [],
            });
        } else {
            campaignCompany = await db.insertCampaignCompany({
                ...companyFromLLM,
                workspace_id: workspaceId,
                campaign_id: campaignId,
                buyer_personas: [], // Remove reference to companyFromLLM.buyer_personas
                locations: ["United States"],
                keywords: [],
                company_overview: companyOverview,
                fit_scoring_filters: null,
                include_similar_titles: true,
                job_seniorities: [],
            });
        }

        const selectedPersona = sellerPersonas.find(
            (persona) => persona.id === chosenSellerPersonaId,
        );

        if (!selectedPersona) {
            logger.error("Could not find seller persona during regeneration", {
                chosenSellerPersonaId,
                workspaceId,
                campaignId,
            });
            throw new ApiError({
                status: 500,
                message:
                    "Unable to configure seller persona for this campaign. Please ensure you have valid seller personas set up.",
            });
        }

        const campaign = {
            ...newCampaign,
            campaign_company: campaignCompany,
            seller_personas: [
                sellerPersonas.find(
                    (persona) => persona.id === chosenSellerPersonaId,
                ),
            ],
        };

        await regenerateBuyerPersonasForCampaign({
            campaignId: newCampaign.id,
            workspaceId,
            jobTitles:
                (
                    newCampaign.offer[0] as CampaignOffer
                )?.buyer_personas?.flatMap((persona) => persona.job_titles) ??
                [],
            companySizes: campaignCompany.company_sizes ?? [],
            personLocations: campaignCompany.locations ?? [],
            includeLeadsOnlyFromAccountFits: false,
            includeSimilarTitles:
                campaignCompany.include_similar_titles ?? true,
            jobSeniorities: campaignCompany.job_seniorities ?? [],
            regenerateEmails: true,
            existingUserAddedPersonas: [],
        });

        return campaign as CampaignRowWithRelationships;
    } catch (error) {
        // If it's already an ApiError, re-throw it as is
        if (error instanceof ApiError) {
            throw error;
        }

        // Log the actual error for debugging
        logger.error("Unexpected error in regenerateCampaign", {
            url,
            companyOverview,
            workspaceId,
            campaignId,
            error,
        });

        // Throw a user-friendly error
        throw new ApiError({
            status: 500,
            message:
                "We encountered an unexpected error while regenerating your campaign. Please try again, and if the problem persists, contact support.",
        });
    }
}

/**
 * Creates a new campaign, collates and inserts the necessary information into the
 * database for launching the campaign, then publishes to a queue for launching.
 */
export async function launchCampaign(
    campaignId: string,
    workspaceId: string,
    auto_purchase_bundle_credit: boolean,
    credit_limit: number,
): Promise<CampaignRowWithRelationships> {
    const campaign = await db.getCampaign(workspaceId, campaignId);

    if (!campaign) {
        throw new ApiError({
            status: 404,
            message: "Campaign not found",
        });
    }

    const {
        campaign_company: campaignCompany,
        seller_personas: sellerPersonas,
    } = campaign;

    const existingCampaign = await db.getCampaign(workspaceId, campaign.id);
    if (!existingCampaign) {
        throw new ApiError({
            status: 404,
            message: "Campaign not found",
        });
    }

    if (existingCampaign.status !== campaignStatus.Values.Draft) {
        logger.error(
            `Campaign ${existingCampaign.id} is not a draft campaign`,
            {
                existingCampaign,
            },
        );
        throw new ApiError({
            status: 400,
            message: "Campaign must be a draft campaign to launch it",
        });
    }

    let leadCount = campaign.lead_count;
    if (
        campaign.lead_info.type !== "New" &&
        campaign.type !== campaignType.Values.ABM
    ) {
        leadCount = await getContactListCount(
            campaign.lead_info.include!.emailList!.type,
            campaign.lead_info.include!.emailList!.listId!,
            workspaceId,
        );
    }
    const newCampaign = await db.updateCampaign({
        ...campaign,
        lead_count: leadCount,
        workspace_id: workspaceId,
        status: campaignStatus.Values.Planning,
        auto_purchase_bundle_credit: auto_purchase_bundle_credit,
        credit_limit: credit_limit,
    });

    const updatedSellerPersonas = await Promise.all(
        sellerPersonas.map((p) => {
            return db.updateSellerPersona(p);
        }),
    );

    await updateCampaignSellerPersonas(
        workspaceId,
        campaign.id,
        sellerPersonas.map((persona) => {
            return {
                seller_persona_id: persona.id,
            };
        }),
    );

    const updatedCampaignCompany = await updateCampaignCompany(
        workspaceId,
        campaign.id,
        campaignCompany,
    );

    try {
        await enqueueCampaignLaunch(campaign.id);
    } catch (error) {
        logger.error(
            `Error adding campaign ${campaign.id} to LAUNCH_CAMPAIGNS queue`,
            {
                error,
                campaign_id: campaign.id,
            },
        );
    }

    return {
        ...(newCampaign as CampaignRowWithRelationships),
        campaign_company: updatedCampaignCompany,
        seller_personas: updatedSellerPersonas,
    };
}

async function enqueueCampaignLaunch(campaignId: string) {
    if (config.aws.sqs.LAUNCH_CAMPAIGNS_QUEUE) {
        await sqs.sendMessage({
            MessageBody: { campaign_id: campaignId },
        });
        return;
    }

    await pg.raw(
        `SELECT graphile_worker.add_job('launchCampaign', json_build_object('campaign_id', ?::text), job_key => 'launchCampaign-' || ?::text, job_key_mode => 'unsafe_dedupe')`,
        [campaignId, campaignId],
    );
}

export async function launchTriggeredCampaign(
    campaignId: string,
    workspaceId: string,
    auto_purchase_bundle_credit: boolean,
    credit_limit: number,
): Promise<CampaignRowWithRelationships> {
    const campaign = await db.getCampaign(workspaceId, campaignId);

    if (!campaign) {
        throw new ApiError({
            status: 404,
            message: "Campaign not found",
        });
    }

    const {
        campaign_company: campaignCompany,
        seller_personas: sellerPersonas,
    } = campaign;

    const existingCampaign = await db.getCampaign(workspaceId, campaign.id);
    if (!existingCampaign) {
        throw new ApiError({
            status: 404,
            message: "Campaign not found",
        });
    }

    if (existingCampaign.status !== campaignStatus.Values.Draft) {
        logger.error(
            `Campaign ${existingCampaign.id} is not a draft campaign`,
            {
                existingCampaign,
            },
        );
        throw new ApiError({
            status: 400,
            message: "Campaign must be a draft campaign to launch it",
        });
    }

    const leadCount = 0;
    const newCampaign = await db.updateCampaign({
        ...campaign,
        type: campaignType.Values["Trigger-Based"],
        lead_count: leadCount,
        workspace_id: workspaceId,
        status: "Planning",
        auto_purchase_bundle_credit: auto_purchase_bundle_credit,
        credit_limit: credit_limit,
        enabled_prompt_ids:
            campaign.enabled_prompt_ids as EnabledEmailPromptIds,
    });

    const updatedSellerPersonas = await Promise.all(
        sellerPersonas.map((p) => {
            return db.updateSellerPersona(p);
        }),
    );

    await updateCampaignSellerPersonas(
        workspaceId,
        campaign.id,
        sellerPersonas.map((persona) => {
            return {
                seller_persona_id: persona.id,
            };
        }),
    );

    const updatedCampaignCompany = await updateCampaignCompany(
        workspaceId,
        campaign.id,
        campaignCompany,
    );

    try {
        await enqueueCampaignLaunch(campaign.id);
    } catch (error) {
        logger.error(
            `Error adding campaign ${campaign.id} to LAUNCH_CAMPAIGNS queue`,
            {
                error,
                campaign_id: campaign.id,
            },
        );
    }

    return {
        ...(newCampaign as CampaignRowWithRelationships),
        campaign_company: updatedCampaignCompany,
        seller_personas: updatedSellerPersonas,
    };
}

export async function updateCampaignCompany(
    workspaceId: string,
    campaignId: string,
    campaignCompany: CampaignCompanyUpdate,
) {
    const dbCampaignCompany = await db.getCampaignCompany(campaignId);

    if (!dbCampaignCompany || dbCampaignCompany.workspace_id !== workspaceId) {
        throw new ApiError({
            status: HTTP_CODES.HTTP_NOT_FOUND,
            message: "Campaign company not found for user",
        });
    }

    const updatedCampaignCompany = await db.updateCampaignCompany({
        ...campaignCompany,
        id: dbCampaignCompany.id,
        campaign_id: campaignId,
        workspace_id: dbCampaignCompany.workspace_id,
    });

    return updatedCampaignCompany;
}

export async function updateCampaignSellerPersonas(
    workspaceId: string,
    campaignId: string,
    campaignSellerPersonas: UpdateCampaignSellerPersonas,
) {
    const campaign = await db.getCampaign(workspaceId, campaignId);

    if (!campaign) {
        throw new ApiError({
            status: 404,
            message: "Campaign not found",
        });
    }

    const sellerPersonaIds = campaignSellerPersonas.map(
        (persona) => persona.seller_persona_id,
    );
    const dbSellerPersonas = await db.getSellerPersonasList(sellerPersonaIds);

    const inValidPersonas = dbSellerPersonas.some((p) => {
        return p.workspace_id !== workspaceId;
    });

    if (inValidPersonas) {
        throw new ApiError({
            status: HTTP_CODES.HTTP_CLIENT_ERROR,
            message: "Sender persona mismatch for current user",
        });
    }

    await db.deleteCampaignSellerPersonas(campaignId);
    const updatedCampaignSellerPersonas = await db.upsertCampaignSellerPersonas(
        campaignSellerPersonas.map((persona) => {
            return {
                campaign_id: campaignId!,
                seller_persona_id: persona.seller_persona_id,
            };
        }),
    );

    return updatedCampaignSellerPersonas;
}

export async function handleVideoUpload(
    workspaceId: string,
    campaignId: string,
    videoFormData: VideoFormData,
): Promise<VideoUploadResponse> {
    const campaign = await db.getCampaign(workspaceId, campaignId);

    if (!campaign) {
        throw new ApiError({
            status: 404,
            message: "Campaign not found",
        });
    }
    const file = videoFormData.file;
    const fileKey = `${workspaceId}_${campaign.id}/${file.name}`;

    const uploadFormData = new FormData();
    uploadFormData.append("file", file);
    uploadFormData.append("file_key", fileKey);

    try {
        const command = new PutObjectCommand({
            Bucket: config.aws.s3.VIDEOS_BUCKET_NAME,
            Key: fileKey,
            Body: Buffer.from(await file.arrayBuffer()),
        });

        await s3.send(command);

        await db.updateCampaign({
            id: campaignId,
            workspace_id: workspaceId,
            [videoFormData.videoType]: fileKey,
        });

        return {
            success: true,
            videoType: videoFormData.videoType,
            videoUrl: fileKey,
        };
    } catch (error) {
        throw error;
    }
}

export async function handleImageUpload(
    workspaceId: string,
    imageFile: File,
): Promise<string> {
    const filePath = workspaceId;
    const fileName = imageFile.name;

    try {
        const { url } = await uploadToS3(filePath, imageFile, fileName);
        return url;
    } catch (error) {
        logger.error(`Failed to upload file to S3. Workspace: ${filePath}`, {
            error,
        });
        throw new ApiError({
            status: HTTP_CODES.HTTP_SERVER_ERROR,
            message: "Failed to upload file",
        });
    }
}

export async function getCampaignContactsCsv(
    campaignId: string,
    workspaceId: string,
    filter: string = "All",
) {
    const campaignContacts = await db.getCampaignContactsByFilter(
        campaignId,
        workspaceId,
        filter,
    );

    const contactData = campaignContacts.contacts.map((contact) => ({
        City: contact.city,
        "Company name": contact.company_name,
        "Company URL": contact.company_url,
        Country: contact.country,
        Email:
            contact.email === "email_not_unlocked@domain.com"
                ? null
                : contact.email,
        "Facebook URL": contact.facebook_url,
        "First name": contact.first_name,
        "Github URL": contact.github_url,
        Headline: contact.headline,
        "Last name": contact.last_name,
        "LinkedIn URL": contact.linkedin_url,
        Name: contact.name,
        Phone: contact.phone_number,
        "Photo URL": contact.photo_url,
        State: contact.state,
        Title: contact.title,
        "X URL": contact.twitter_url,
        "Website URL": contact.website_url,
    }));

    const csv = json2csv(contactData, {
        emptyFieldValue: "",
    });

    return csv;
}

export async function cloneCampaign(
    campaignId: string,
    workspaceId: string,
): Promise<CloneCampaignResponse> {
    const campaign = await db.getCampaign(workspaceId, campaignId);

    if (!campaign) {
        throw new ApiError({
            status: 404,
            message: "Campaign not found",
        });
    }

    const {
        campaign_company: campaignCompany,
        seller_personas: sellerPersonas,
    } = campaign;

    const campaignName = await db.getNewCampaignName(campaign);
    const responseHandlingRules = getFilteredDefaultRules(
        campaign.type,
        campaign.url_submitted ?? campaignCompany.company_url,
    );

    const clonedCampaign = await db.insertCampaign({
        name: campaignName,
        workspace_id: workspaceId,
        offer: campaign.offer,
        campaign_owners: campaign.campaign_owners,
        intro_video_url: campaign.intro_video_url,
        pitch_video_url: campaign.pitch_video_url,
        lead_count: campaign.lead_count,
        exclude_leads_from_campaign_ids:
            campaign.exclude_leads_from_campaign_ids,
        recipient_timezone: campaign.recipient_timezone,
        status: campaignStatus.Values.Draft,
        type: campaign.type,
        url_submitted: campaign.url_submitted,
        video_landing_page_id: campaign.video_landing_page_id,
        metadata: {
            ...campaign.metadata,
            wizard: {
                visitedSteps: campaign.metadata.wizard.visitedSteps,
                lastVisitedStep: campaign.metadata.wizard.lastVisitedStep,
                steps: {
                    buyerPersonas: {
                        status: genericStatus.Values.Loading,
                    },
                    leadFitAnalysis: {
                        status: genericStatus.Values.Ready,
                        leads: [],
                        signals: [],
                        leadsCount: "5", // Changed from "50" to "5"
                    },
                    emails: {
                        status: genericStatus.Values.Ready,
                        emailSequences: [],
                    },
                    video: {
                        preview: {
                            status: genericStatus.Values.Ready,
                        },
                    },
                    accountFitAnalysis: {
                        status: genericStatus.Values.Ready,
                        companies: [],
                    },
                    abTesting: {
                        preview: {},
                    },
                    responseHandling: {
                        rules: responseHandlingRules,
                        enableResponseHandling: false,
                    },
                },
            },
        },
        sending_schedule: campaign.sending_schedule,
        lead_info: campaign.lead_info,
        enabled_prompt_ids:
            campaign.enabled_prompt_ids as EnabledEmailPromptIds,
        add_video_to_emails: campaign.add_video_to_emails,
        account_fit_analysis: campaign.account_fit_analysis,
        account_quantity: null,
        performance_tracking_enabled: true,
        unsubscribe_type: campaign.unsubscribe_type,
        custom_signature: null,
    });

    const clonedCampaignCompany = await db.insertCampaignCompany({
        campaign_id: clonedCampaign.id,
        company_name: campaignCompany.company_name,
        company_url: campaignCompany.company_url,
        products: campaignCompany.products,
        buyer_personas: campaignCompany.buyer_personas,
        job_titles: campaignCompany.job_titles,
        industries: campaignCompany.industries,
        company_sizes: campaignCompany.company_sizes,
        locations: campaignCompany.locations,
        keywords: campaignCompany.keywords,
        product_description: campaignCompany.product_description,
        company_overview: campaignCompany.company_overview,
        fit_scoring_filters: campaignCompany.fit_scoring_filters,
        workspace_id: workspaceId,
        include_similar_titles: campaignCompany.include_similar_titles,
        job_seniorities: campaignCompany.job_seniorities,
    });

    await db.upsertCampaignSellerPersonas(
        sellerPersonas.map((persona) => {
            return {
                campaign_id: clonedCampaign.id,
                seller_persona_id: persona.id,
            };
        }),
    );

    return {
        ...clonedCampaign,
        campaign_company: clonedCampaignCompany,
        seller_personas: sellerPersonas,
    };
}

export function getEmployeeCountRange(
    companySizes: string[] | null | undefined,
) {
    if (!companySizes || companySizes.length === 0) {
        return undefined;
    }

    return companySizes.map((size) => {
        if (size === "5000+") {
            return "5000,1000000000";
        }

        return size.replaceAll("-", ",");
    });
}

export async function generateTestEmail({
    campaignId,
    workspaceId,
    testPromptId,
    job_title,
    emailType,
    enhanceWithPerplexity = false,
}: GenerateTestEmailBody & {
    campaignId: string;
    workspaceId: string;
    enhanceWithPerplexity?: boolean;
}): Promise<CampaignRow> {
    const campaign = await db.getCampaign(workspaceId, campaignId);
    logger.debug("Got the campaign to generate test email", {
        campaignId,
        workspaceId,
        testPromptId,
        job_title,
        emailType,
    });
    if (!campaign) {
        throw new ApiError({
            status: 404,
            message: "Campaign not found",
        });
    }
    const isFreeFormCampaign = !!campaign.freeform_context_description;
    const isLinkedInCampaign = isLinkedInCampaignType(campaign.type);

    // Update the campaign's deep_research_enabled field based on enhanceWithPerplexity parameter
    if (campaign.deep_research_enabled !== enhanceWithPerplexity) {
        await db.updateCampaign({
            id: campaignId,
            workspace_id: workspaceId,
            deep_research_enabled: enhanceWithPerplexity,
        });
    }

    const testPrompt = await db.getEmailTestPrompt(testPromptId);
    if (!testPrompt) {
        throw new ApiError({
            status: 404,
            message: "Test prompt not found",
        });
    }

    // Verify that the prompt type matches the requested email type
    // If they don't match, log a warning but proceed (to allow for testing different configurations)
    if (testPrompt.email_prompt_type !== emailType) {
        logger.warn("Email prompt type does not match requested email type", {
            promptType: testPrompt.email_prompt_type,
            requestedType: emailType,
            promptId: testPrompt.id,
            campaignId,
        });
    }

    const metadataPath = `wizard.steps.abTesting.preview.${testPromptId}`;

    const promptPreview =
        campaign.metadata.wizard.steps.abTesting.preview[testPromptId];

    const updatedCampaign = await db.updateCampaignMetadataPath(
        campaign.id,
        metadataPath,
        {
            ...promptPreview, // Keep the existing preview data
            status: genericStatus.Values.Loading,
        },
    );

    // Process the email generation in background to not block the response
    (async () => {
        try {
            const firstOffer =
                campaign.offer[
                    emailType === "send_email_1"
                        ? 0
                        : emailType === "send_email_2"
                          ? 1
                          : emailType === "send_email_3"
                            ? 2
                            : emailType === "send_email_4"
                              ? 3
                              : 0
                ];

            const campaignCompany = await db.getCampaignCompany(campaignId);
            if (!campaignCompany?.buyer_personas?.length) {
                throw new Error("No buyer personas found for campaign");
            }

            const offerBuyerPersona =
                campaign.offer[0].buyer_personas?.find(
                    (bp) => bp.persona_name === job_title,
                ) || campaign.offer[0].buyer_personas?.[0];
            const buyerPersona =
                campaignCompany?.buyer_personas?.find((bp) =>
                    offerBuyerPersona?.job_titles?.includes(bp.title),
                ) ?? campaignCompany?.buyer_personas?.[0];

            const lead = buyerPersona.leads.people[0];

            let databaseContact = await getContactByApolloId(lead.id!);
            if (!databaseContact) {
                logger.warn("Contact not found", {
                    contactId: lead.id,
                    campaignId: campaign.id,
                });

                const [upsertedContact] = await upsertContacts([
                    transformApolloContactToContact(lead as EnrichedPerson),
                ]);
                databaseContact = upsertedContact;
            }

            const companyDetail = await getCompanyDetail(workspaceId);

            const addCta = !!firstOffer.cta_url;

            // Validate seller personas exist
            if (
                !campaign.seller_personas ||
                campaign.seller_personas.length === 0
            ) {
                throw new Error("No seller personas found for campaign");
            }

            const sellerPersona = campaign.seller_personas[0];

            const mailbox = sellerPersona.mailboxes[0];
            const customDomain = mailbox
                ? await getCustomDomainByDomain(
                      extractDomainFromEmail(mailbox?.email),
                  )
                : null;

            const subjectPrompt = getCustomSubjectPrompt(
                testPrompt.subject_prompt || "",
                emailType,
                campaign,
                firstOffer,
                testPrompt.prompt_type,
                testPrompt.freeform_subject_prompt,
            );
            const bodyPrompt = getCustomBodyPrompt(
                testPrompt.body_prompt || "",
                emailType,
                campaign,
                firstOffer,
                testPrompt.prompt_type,
                testPrompt.freeform_body_prompt,
            );
            const has_personalized_video = Boolean(
                isVideoCampaign(ensureFreeformFields(campaign)) &&
                    campaign.add_video_to_emails[
                        emailType === "send_email_1"
                            ? 0
                            : emailType === "send_email_2"
                              ? 1
                              : emailType === "send_email_3"
                                ? 2
                                : emailType === "send_email_4"
                                  ? 3
                                  : 0
                    ],
            );
            const generateEmailOptions = {
                company: {
                    company_name:
                        campaign.campaign_company?.company_name ?? null,
                    company_url: campaign.campaign_company?.company_url ?? null,
                    campaign_offer: {
                        offer: firstOffer.details,
                        description: firstOffer.description,
                        cta_text: firstOffer.cta_text,
                        cta_url: firstOffer.cta_url,
                        benefits: firstOffer.benefits,
                        social_proof: firstOffer.social_proof,
                        social_proof_points: firstOffer.social_proof_points,
                    },
                },
                lead: databaseContact,
                buyer_persona: offerBuyerPersona,
                seller_persona: sellerPersona,
                companyDetail: companyDetail,
                subject_prompt: subjectPrompt,
                body_prompt: bodyPrompt,
                add_cta: addCta,
                recipient_traits: {
                    challenges: isFreeFormCampaign
                        ? []
                        : offerBuyerPersona.challenges || [],
                    solutions: isFreeFormCampaign
                        ? []
                        : offerBuyerPersona.solutions || [],
                    tantalizing_offers: isFreeFormCampaign
                        ? []
                        : offerBuyerPersona.tantalizing_offers || [],
                },
                email_number:
                    emailType === "send_email_1"
                        ? 1
                        : emailType === "send_email_2"
                          ? 2
                          : emailType === "send_email_3"
                            ? 3
                            : emailType === "send_email_4"
                              ? 4
                              : 1,
                campaign_type: campaign.type,
                channel_type: isLinkedInCampaign
                    ? ChannelType.LINKEDIN
                    : ChannelType.EMAIL,
                has_personalized_video,
                use_literal_template: testPrompt.use_literal_template ?? false,
            };

            // Call generateEmail
            const email = await generateEmail(
                generateEmailOptions as GenerateEmailOptions,
                0.3, // Default temperature
                enhanceWithPerplexity && testPrompt.index % 2 != 0,
            );

            // Deduct credits for generateEmail LLM call
            await deductCredits({
                creditType: CreditType.AiResearchCredits,
                amount: 2 / 3, // generateEmail makes 2 calls to LLM
                description: "Email generation",
            });

            // Calculate emailIndex from emailType
            const emailIndex =
                emailType === "send_email_1"
                    ? 0
                    : emailType === "send_email_2"
                      ? 1
                      : emailType === "send_email_3"
                        ? 2
                        : emailType === "send_email_4"
                          ? 3
                          : 0;

            const modifyEmailOptions = {
                ctaText: campaign.offer[emailIndex].cta_text || undefined,
                ctaUrl: campaign.offer[emailIndex].cta_url || undefined,
                signatureHtml: campaign.type.toLowerCase().includes("linkedin")
                    ? ""
                    : sellerPersona.signature_html,
                signatureText: campaign.type.toLowerCase().includes("linkedin")
                    ? ""
                    : sellerPersona.signature_text,
                companyAddress: campaign.type.toLowerCase().includes("linkedin")
                    ? ""
                    : (companyDetail?.company_address ?? ""),
                campaignId: campaign.id,
                unsubscribeType: campaign.type
                    .toLowerCase()
                    .includes("linkedin")
                    ? undefined
                    : campaign.unsubscribe_type,
                customDomain,
                customSignature: campaign.custom_signature,
            } satisfies ModifyEmailInput;

            const { body_html, body_text, subject } = await modifyEmail(
                modifyEmailOptions,
                email,
            );

            await db.updateCampaignMetadataPath(campaign.id, metadataPath, {
                status: genericStatus.Values.Success,
                email: {
                    body_html,
                    body_text,
                    subject,
                    email_test_prompt_name: testPrompt.name,
                    job_title,
                    psychology: Object.values(emailPsychology.Values)[
                        Math.floor(
                            Math.random() *
                                Object.values(emailPsychology.Values).length,
                        )
                    ],
                    recipient: {
                        name: toName(databaseContact),
                        title:
                            databaseContact.title ||
                            offerBuyerPersona.job_titles[0] ||
                            "",
                        company: databaseContact.company_name || "",
                        headline: databaseContact.headline || "",
                    },
                    research_insights: email.research_insights,
                },
            });
        } catch (error) {
            logger.error("Error generating test email", {
                error,
                campaignId,
                testPromptId,
                job_title,
            });

            await db.updateCampaignMetadataPath(campaign.id, metadataPath, {
                status: genericStatus.Values.Error,
            });
        }
    })();

    return {
        ...updatedCampaign,
        campaign_company: campaign.campaign_company,
        seller_personas: campaign.seller_personas,
    } as CampaignRowWithRelationships;
}

export async function generateAccountFitAnalysis(
    campaignId: string,
    workspaceId: string,
    body: GenerateAccountFitAnalysisBody,
) {
    const campaign = await db.getCampaign(workspaceId, campaignId);

    if (!campaign) {
        throw new ApiError({
            status: 404,
            message: "Campaign not found",
        });
    }

    const {
        company_profile,
        lookAlikeCompanies,
        companiesToAnalyze = 50,
    } = body;

    // Explicitly set signals to an empty array to ensure we always take the simple path
    const updatedCampaign = await db.updateCampaign({
        id: campaign.id,
        workspace_id: campaign.workspace_id,
        account_fit_analysis: {
            company_profile,
            lookAlikeCompanies: lookAlikeCompanies || [],
            companiesToAnalyze: companiesToAnalyze || 50,
            signals: [], // Always use empty signals array
        },
        metadata: {
            ...campaign.metadata,
            wizard: {
                ...campaign.metadata.wizard,
                steps: {
                    ...campaign.metadata.wizard.steps,
                    accountFitAnalysis: {
                        status: genericStatus.Values.Loading,
                        companies: [],
                    },
                },
            },
        },
    });

    await initiateAccountFitAnalysis(updatedCampaign as CampaignRow);

    return updatedCampaign;
}

async function initiateAccountFitAnalysis(campaign: CampaignRow) {
    if (!campaign.account_fit_analysis) {
        return;
    }

    const clonedCampaign = _.cloneDeep(campaign);

    try {
        const {
            lookAlikeCompanies,
            companiesToAnalyze = 50,
            company_profile,
        } = campaign.account_fit_analysis;

        // Extract excluded domains from technologies array
        const excludedDomains =
            company_profile?.technologies
                ?.filter((tech) => tech.startsWith("exclude:"))
                .map((tech) =>
                    tech.replace("exclude:", "").toLowerCase().trim(),
                ) || [];

        // Create a simplified search query focused on the example companies
        let searchQuery = `${lookAlikeCompanies}. ${company_profile ? `Company profile: ${company_profile}` : ""}`;

        // Add excluded domains to the search query
        if (excludedDomains.length > 0) {
            searchQuery += `\n\nDO NOT include companies with these domains: ${excludedDomains.join(", ")}`;
        }

        // Prepare filters from company_profile for Perplexity API
        const filters = {
            industries: company_profile?.industries,
            sizes: company_profile?.sizes,
            locations: company_profile?.locations,
            technologies: company_profile?.technologies?.filter(
                (tech) => !tech.startsWith("exclude:"),
            ), // Exclude the "exclude:" prefixed items
        };

        // Try with perplexity first, then fall back to GPT if needed
        let similarCompanies: Record<string, unknown>[] = [];

        try {
            // First try with perplexity
            const companies = await withRetry<Record<string, unknown>[]>(
                async () => {
                    return await findSimilarCompanies(
                        "perplexity",
                        searchQuery,
                        companiesToAnalyze,
                        filters,
                    );
                },
                {
                    maxRetries: 3,
                    backoffMs: 1000,
                    operationName: "perplexity company search",
                    validateResult: (results) =>
                        Array.isArray(results) && results.length > 0,
                    logger: logger,
                },
            );

            // Validate search results with better error handling
            if (
                !companies ||
                !Array.isArray(companies) ||
                companies.length === 0
            ) {
                logger.error("No search results returned from Perplexity");
                throw new Error("No search results returned from AI service");
            }

            if (companies.length < companiesToAnalyze) {
                similarCompanies = companies;
                logger.warn(
                    "Not enough search results returned from Perplexity",
                    {
                        companiesToAnalyze,
                        companiesCount: companies.length,
                    },
                );
                throw new Error(
                    "Not enough search results returned from Perplexity",
                );
            }

            similarCompanies = companies;
        } catch (perplexityError) {
            // If perplexity fails after retries, try GPT
            logger.warn(
                "Perplexity search failed after retries, switching to GPT",
                {
                    error:
                        perplexityError instanceof Error
                            ? perplexityError.message
                            : String(perplexityError),
                },
            );

            try {
                if (similarCompanies.length > 0) {
                    searchQuery += `\n\nDO NOT include companies with these domains: ${similarCompanies.map((company) => company.website_url).join(", ")}`;
                }
                similarCompanies = await findSimilarCompanies(
                    "gpt",
                    searchQuery,
                    // If we didn't get enough companies from perplexity, we need to get more from GPT
                    companiesToAnalyze - similarCompanies.length,
                    filters,
                );
            } catch (error) {
                logger.error(
                    "Both perplexity and GPT search failed after retries",
                    {
                        perplexityError:
                            perplexityError instanceof Error
                                ? perplexityError.message
                                : String(perplexityError),
                        gptError:
                            error instanceof Error
                                ? error.message
                                : String(error),
                    },
                );
                throw new Error("Could not find similar companies");
            }
        }

        // Process the search results to a standard format
        const processedCompanies = similarCompanies.map(
            (company, index: number) => {
                // Type assertion with unknown first to avoid the error
                const typedCompany = company as unknown as SearchResultCompany;

                // Ensure matching_criteria is an array and not empty
                const matchingCriteria =
                    Array.isArray(typedCompany.matching_criteria) &&
                    typedCompany.matching_criteria.length > 0
                        ? typedCompany.matching_criteria
                        : ["Similar to search criteria"];

                // Get match percentage directly from Perplexity response
                const matchPercentage =
                    typedCompany.match_percentage &&
                    typeof typedCompany.match_percentage === "number"
                        ? typedCompany.match_percentage
                        : Math.max(70, 100 - index * 5);

                // Create a detailed description that combines the company description and matching criteria
                const descriptionWithMatching =
                    typedCompany.description ||
                    `${typedCompany.name} is similar to your ideal customer profile.`;

                return {
                    id: `perplexity-company-${Date.now()}-${index}`,
                    name: typedCompany.name,
                    website_url: typedCompany.website_url,
                    linkedin_url: typedCompany.linkedin_url,
                    primary_domain: typedCompany.website_url
                        ? new URL(typedCompany.website_url).hostname
                        : undefined,
                    account_fit_analysis: {
                        status: genericStatus.Values.Success,
                        score: matchPercentage, // Use the match percentage from Perplexity
                        description: descriptionWithMatching,
                        signals_matched: matchingCriteria,
                        reason: `Primary industry: ${company.primary_industry || "Technology"}`,
                    },
                };
            },
        );

        // Update the campaign metadata with the search results
        const accountFitAnalysis = clonedCampaign.metadata.wizard.steps
            .accountFitAnalysis as AccountFitAnalysisExtendedMetadata;
        accountFitAnalysis.companies = processedCompanies;
        accountFitAnalysis.status = genericStatus.Values.Success;

        // Update campaign metadata with the search results
        await db.updateCampaign({
            id: campaign.id,
            workspace_id: campaign.workspace_id,
            metadata: clonedCampaign.metadata,
        });

        // Store the search results in campaign_organizations table for lead generation
        try {
            logger.info(
                "Storing account search results in campaign_organizations table for lead generation",
                {
                    campaignId: campaign.id,
                    companyCount: processedCompanies.length,
                    excludedDomainsCount: excludedDomains.length,
                },
            );

            // Clear existing organizations for this campaign first
            await clearCampaignOrganizations(campaign.id);

            // Transform the search results to CampaignOrganizationInsert format
            const organizationsToInsert = processedCompanies.map(
                (company: {
                    name: string;
                    website_url?: string;
                    linkedin_url?: string;
                    account_fit_analysis?: {
                        description?: string;
                        signals_matched?: string[];
                        reason?: string;
                        score?: number;
                    };
                }) => ({
                    campaign_id: campaign.id,
                    name: company.name,
                    website_url: company.website_url || null,
                    linkedin_url: company.linkedin_url || null,
                    description:
                        company.account_fit_analysis?.description || null,
                    matching_criteria:
                        company.account_fit_analysis?.signals_matched || null,
                    primary_industry:
                        company.account_fit_analysis?.reason?.replace(
                            "Primary industry: ",
                            "",
                        ) || null,
                    match_percentage:
                        company.account_fit_analysis?.score || null,
                }),
            );

            // Insert the organizations into the database
            const insertedOrganizations = await insertCampaignOrganizations(
                organizationsToInsert,
            );

            // Update campaign with account_quantity so queue service knows to use these organizations
            await db.updateCampaign({
                id: campaign.id,
                workspace_id: campaign.workspace_id,
                account_quantity: insertedOrganizations.length,
            });

            logger.info(
                "Successfully stored account search results for lead generation",
                {
                    campaignId: campaign.id,
                    insertedCount: insertedOrganizations.length,
                    accountQuantity: insertedOrganizations.length,
                },
            );
        } catch (orgError) {
            // Log the error but don't fail the entire process since metadata was already saved
            logger.error(
                "Failed to store account search results in campaign_organizations table",
                {
                    error: orgError,
                    errorMessage:
                        orgError instanceof Error
                            ? orgError.message
                            : String(orgError),
                    campaignId: campaign.id,
                },
            );
        }
    } catch (error) {
        logger.error("Error in account fit analysis process", {
            errorMessage:
                error instanceof Error ? error.message : String(error),
            campaignId: campaign.id,
        });

        clonedCampaign.metadata.wizard.steps.accountFitAnalysis = {
            status: genericStatus.Values.Error,
            companies: [],
        };

        // Add researchAgentError to metadata
        (
            clonedCampaign.metadata.wizard.steps
                .accountFitAnalysis as AccountFitAnalysisExtendedMetadata
        ).researchAgentError =
            `Account Research Agent error: ${error instanceof Error ? error.message : String(error)}`;

        // Save error state
        await db.updateCampaign({
            id: campaign.id,
            workspace_id: campaign.workspace_id,
            metadata: clonedCampaign.metadata,
        });
    }
}

const getSimilarCompaniesUsingPerplexity = async (
    messages: { role: string; content: string }[],
) => {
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
            deductCredits({
                creditType: CreditType.AiResearchCredits,
                amount: 1 / 3,
                description: "Company search",
            });
            break; // Success, exit the retry loop
        } catch (apiError: unknown) {
            retries--;
            const axiosError = apiError as AxiosError;
            const statusCode = axiosError?.response?.status;

            logger.warn(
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
    logger.info("Successfully received response from Perplexity API", {
        status: response.status,
    });

    // Parse the JSON response - should be direct JSON since we used json_schema
    const responseText = response.data.choices[0].message.content.trim();

    // With json_schema, the response should be clean JSON
    let companies;
    try {
        companies = JSON.parse(responseText);
        logger.info("Successfully parsed response as JSON");
    } catch (parseError) {
        logger.warn("Failed initial JSON parse, trying cleanup methods", {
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
                    logger.info(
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
            logger.error(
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
        logger.error("Invalid response format from Perplexity - not an array", {
            parsedResult: companies,
            responseTextSample: responseText.substring(0, 200),
        });
        throw new Error("Response is not a valid array");
    }

    return companies;
};

const getSimilarCompaniesUsingGPT = async (messages: CoreMessage[]) => {
    const openAI = createOpenAI({ apiKey: config.openai.API_KEY });
    const model = openAI("gpt-4o-mini");

    const { object } = await generateObject({
        model,
        schema: similarCompanySchema,
        messages,
        output: "array",
    });

    deductCredits({
        creditType: CreditType.AiResearchCredits,
        amount: 1 / 3,
        description: "Company research",
    });

    return object;
};

const validateAndFixCompanies = (
    companies: SimilarCompany[],
    searchQuery: string,
) => {
    return companies.map((company, index) => {
        // Debug log for individual company data
        if (index === 0) {
            logger.info("First company data sample", {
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
};

// Function to find similar companies
async function findSimilarCompanies(
    provider: "perplexity" | "gpt",
    searchQuery: string,
    count: number,
    filters?: {
        industries?: string[];
        sizes?: string[];
        locations?: string[];
        technologies?: string[];
    },
): Promise<Record<string, unknown>[]> {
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

        // Create a template for the chat
        const systemMessage = {
            role: "system",
            content:
                "You are a business researcher who finds exact number of similar companies based on given criteria. Return a valid JSON array that matches the schema. Be precise and accurate. IMPORTANT: Only include companies that are currently active and operational.",
        };

        const userPrompt = `Find ${count} companies similar to: ${searchQuery}${filterText}

IMPORTANT FILTERING REQUIREMENTS:
- Only include companies that are currently active and operational (not defunct, shut down, or out of business)
- Verify that company websites are accessible and not dead links or placeholder pages
- Exclude companies that have been acquired and shut down, or have ceased operations
- Prioritize companies with recent business activity, news, or web presence
- Ensure all website URLs are valid, working domains (not parked domains or "for sale" pages)
- Do not include startups that have failed or companies that exist only on paper

Return a JSON array of companies with these fields:
- name: The company name (currently active companies only)
- website_url: The company website URL (must be a working, accessible website)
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

        let companies = [];

        logger.info(`Calling ${provider} for similar companies search`, {
            searchQuery,
            filters,
        });

        if (provider === "perplexity") {
            companies = await getSimilarCompaniesUsingPerplexity(messages);
        }

        if (provider === "gpt") {
            companies = await getSimilarCompaniesUsingGPT(
                messages as CoreMessage[],
            );
        }

        // Validate and fix company data
        const processedCompanies = validateAndFixCompanies(
            companies,
            searchQuery,
        );

        // Sort by match_percentage (highest first)
        processedCompanies.sort(
            (a, b) => b.match_percentage - a.match_percentage,
        );

        logger.info("Successfully parsed and sorted JSON data", {
            companiesCount: processedCompanies.length,
        });

        return processedCompanies;
    } catch (error) {
        logger.error("Error finding similar companies", {
            error: error instanceof Error ? error.message : String(error),
            searchQuery,
            filters,
        });

        // Return fallback data for resilience
        return [];
    }
}

export async function generateVideoPreview(
    campaignId: string,
    workspaceId: string,
    body: GenerateVideoPreviewBody,
) {
    const campaign = await db.getCampaign(workspaceId, campaignId);

    if (!campaign) {
        throw new ApiError({
            status: 404,
            message: "Campaign not found",
        });
    }

    try {
        let updatedCampaign = await db.updateCampaign({
            id: campaign.id,
            workspace_id: campaign.workspace_id,
            intro_video_url: body.intro_video_url,
            pitch_video_url: body.pitch_video_url,
            video_landing_page_id: body.video_landing_page_id,
            add_video_to_emails: body.add_video_to_emails,
        });

        const campaignCompany = await db.getCampaignCompany(campaign.id);
        if (!campaignCompany) {
            throw new ApiError({
                status: 404,
                message: "Campaign company not found",
            });
        }

        const validBuyerPersonas = campaignCompany.buyer_personas.filter(
            (buyerPersona) =>
                buyerPersona.leads?.people?.length > 0 &&
                buyerPersona.leads.people.some(
                    (person) => person && person.organization?.website_url,
                ),
        );

        if (!validBuyerPersonas.length) {
            throw new ApiError({
                status: 404,
                message: "No buyer personas found with valid contacts",
            });
        }

        const randomIndex = Math.floor(
            Math.random() * validBuyerPersonas.length,
        );
        const buyerPersona = validBuyerPersonas[randomIndex];

        const validLeads = buyerPersona.leads.people.filter(
            (person) => person && person.organization?.website_url,
        );

        const randomLeadIndex = Math.floor(Math.random() * validLeads.length);
        const contact = validLeads[randomLeadIndex];

        let databaseContact = campaign.lead_info.include?.emailList?.listId
            ? await getContactById(contact.id!)
            : await getContactByApolloId(contact.id!);

        if (!databaseContact) {
            logger.warn("Contact not found", {
                contactId: contact.id,
                campaignId: campaign.id,
            });

            const [upsertedContact] = await upsertContacts([
                transformApolloContactToContact(contact as EnrichedPerson),
            ]);

            databaseContact = upsertedContact;
        }
        const videoLandingPage = await getVideoLandingSettingPage(
            workspaceId,
            body.video_landing_page_id,
        );

        if (!videoLandingPage) {
            throw new ApiError({
                status: 404,
                message: "Video landing page not found",
            });
        }

        // Find the matching buyer persona from the campaign offer
        const matchingBuyerPersona = campaign.offer[0].buyer_personas?.find(
            (persona) =>
                persona.persona_name?.toLowerCase() === "executive" ||
                (persona.job_titles &&
                    persona.job_titles.some((title) =>
                        buyerPersona.title
                            .toLowerCase()
                            .includes(title.toLowerCase()),
                    )),
        );

        const buyerPersonaTraits = {
            challenges: matchingBuyerPersona?.challenges || [],
        };

        const bannerText = await generateVideoBannerMessage({
            companyName: contact.organization?.name ?? "",
            productDescription: campaignCompany.product_description ?? "",
            lead: {
                name: toName(contact),
                title: contact.title!,
                headline: contact.headline,
                company_name:
                    contact.organization?.name ??
                    contact.employment_history?.[0]?.organization_name ??
                    "",
                departments: contact.departments,
                challenges: buyerPersonaTraits.challenges,
            },
            uniqueValueProposition: "",
            keyBenefit: campaign.offer[0].benefits ?? "",
            tone: "professional",
            maxLength: 40,
        });

        const campaignVideo = await upsertCampaignVideo({
            banner_text: bannerText.message,
            campaign_id: updatedCampaign.id,
            workspace_id: updatedCampaign.workspace_id,
            video_url: null,
            video_status: videoJobStatus.Values.PROCESSING,
            contact_id: databaseContact.id,
            title:
                bannerText.landingPageTitle ||
                `Video for ${contact.first_name || contact.name?.split(" ")[0] || "you"}`,
            calendly_url: videoLandingPage.embed_url,
            gif_url: null,
            meeting_url: videoLandingPage.call_to_action_url,
            message_html: null,
            message_text: null,
        });

        updatedCampaign = (await db.updateCampaignMetadataPath(
            updatedCampaign.id,
            "wizard.steps.video.preview",
            {
                status: genericStatus.Values.Loading,
                campaignVideoId: campaignVideo.id,
            },
        )) as typeof updatedCampaign;

        return updatedCampaign;
    } catch (error) {
        await db.updateCampaignMetadataPath(
            campaign.id,
            "wizard.steps.video.preview",
            {
                status: genericStatus.Values.Error,
            },
        );
        throw error;
    }
}

export async function generateLeadFitAnalysis(
    campaignId: string,
    workspaceId: string,
    body: GenerateLeadFitAnalysisBody,
) {
    const campaign = await db.getCampaign(workspaceId, campaignId);

    if (!campaign) {
        throw new ApiError({
            status: 404,
            message: "Campaign not found",
        });
    }

    const updatedCampaign = await db.updateCampaignMetadataPath(
        campaign.id,
        "wizard.steps.leadFitAnalysis",
        {
            status: genericStatus.Values.Loading,
            leads: [],
            signals: body.signals,
            leadsCount: body.leadsCount || "5", // Changed from "50" to "5"
        },
    );

    initiateLeadFitAnalysis(updatedCampaign as CampaignRowWithRelationships);

    return updatedCampaign as CampaignRowWithRelationships;
}

async function initiateLeadFitAnalysis(campaign: CampaignRow) {
    if (!campaign.metadata?.wizard?.steps?.leadFitAnalysis) {
        throw new Error("Campaign lead fit analysis not found");
    }

    try {
        // Get all buyer personas from the campaign
        const buyerPersonasResult = await db.getBuyerPersonasForCampaign(
            campaign.id,
        );

        if (!buyerPersonasResult || buyerPersonasResult.length === 0) {
            await db.updateCampaignMetadataPath(
                campaign.id,
                "wizard.steps.leadFitAnalysis.status",
                genericStatus.Values.Success,
            );
            return;
        }

        const allLeads = buyerPersonasResult.flatMap((persona) =>
            (persona.leads?.people || []).map((person) => ({
                id:
                    person.id ||
                    `lead-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
                name: person.name || "Unknown Name",
                email: person.email,
                country: person.country,
                company_size: person.organization?.market_cap,
                title: person.title,
                company_name: persona.company_name,
                photo_url: person.photo_url,
            })),
        );

        const { signals, leadsCount } =
            campaign.metadata.wizard.steps.leadFitAnalysis;
        const maxLeads = parseInt(leadsCount || "5", 10); // Changed from "50" to "5"
        const limitedLeads = allLeads.slice(0, maxLeads); // Limit leads based on selection

        if (signals.length === 0) {
            await db.updateCampaignMetadataPath(
                campaign.id,
                "wizard.steps.leadFitAnalysis.status",
                genericStatus.Values.Success,
            );
            await db.updateCampaignMetadataPath(
                campaign.id,
                "wizard.steps.leadFitAnalysis.leads",
                limitedLeads,
            );
            return;
        }
        // Define a type that can hold all variants of lead_fit_analysis
        type LeadWithAnalysis = (typeof allLeads)[0] & {
            lead_fit_analysis: {
                status: (typeof genericStatus.Values)[keyof typeof genericStatus.Values];
                signals_matched?: string[];
                description?: string;
                score?: number;
            };
        };

        // Prepare leads with initial loading status
        const leadsWithStatus: LeadWithAnalysis[] = limitedLeads.map(
            (lead) => ({
                ...lead,
                lead_fit_analysis: {
                    status: genericStatus.Values.Loading,
                },
            }),
        );

        // Update database with initial state
        await db.updateCampaignMetadataPath(
            campaign.id,
            "wizard.steps.leadFitAnalysis.leads",
            leadsWithStatus,
        );

        // Process each lead sequentially
        for (let index = 0; index < limitedLeads.length; index++) {
            const lead = limitedLeads[index];

            try {
                // Analyze the lead
                const result = await getLeadFitAnalysisForLead({
                    intentSignals: signals,
                    lead: {
                        name: lead.name,
                        email: lead.email,
                        country: lead.country,
                        company_size: lead.company_size,
                        title: lead.title,
                        company: lead.company_name,
                    },
                });

                // Update with success status
                leadsWithStatus[index] = {
                    ...lead,
                    email: lead.email ?? undefined,
                    title: lead.title ?? undefined,
                    lead_fit_analysis: {
                        status: genericStatus.Values.Success,
                        signals_matched: result.data.signalsMatched,
                        description: result.data.reason,
                        score: result.data.score,
                    },
                };

                // Update DB after each success
                await db.updateCampaignMetadataPath(
                    campaign.id,
                    "wizard.steps.leadFitAnalysis.leads",
                    leadsWithStatus,
                );

                // Small delay between requests
                await wait(800);
            } catch (error) {
                logger.error("Error generating lead fit analysis", {
                    campaignId: campaign.id,
                    leadId: lead.id,
                    error,
                });

                // Determine error message based on error type
                let errorMessage = "Failed to analyze lead fit";

                if (error instanceof Error) {
                    if (error instanceof AxiosError) {
                        if (error.response?.status === 401) {
                            errorMessage =
                                "Authentication error with analysis service";
                        } else if (error.response?.status === 429) {
                            errorMessage =
                                "Rate limit exceeded for analysis service";
                        } else if (
                            error.response &&
                            error.response.status >= 500
                        ) {
                            errorMessage = "Analysis service unavailable";
                        }
                    }
                }
                // Update with error status
                leadsWithStatus[index] = {
                    ...lead,
                    email: lead.email ?? undefined,
                    title: lead.title ?? undefined,
                    lead_fit_analysis: {
                        status: genericStatus.Values.Error,
                        description: errorMessage,
                    },
                };

                // Update DB after each error
                await db.updateCampaignMetadataPath(
                    campaign.id,
                    "wizard.steps.leadFitAnalysis.leads",
                    leadsWithStatus,
                );

                // Longer delay after errors
                await wait(1500);
            }
        }

        // Mark overall process complete
        await db.updateCampaignMetadataPath(
            campaign.id,
            "wizard.steps.leadFitAnalysis.status",
            genericStatus.Values.Success,
        );
    } catch (error) {
        logger.error("Error in initiateLeadFitAnalysis", {
            campaignId: campaign.id,
            error,
        });

        await db.updateCampaignMetadataPath(
            campaign.id,
            "wizard.steps.leadFitAnalysis.status",
            genericStatus.Values.Error,
        );
    }
}

/**
 * Selects leads from buyer personas based on personas from campaign offer
 * @param buyerPersonas Array of buyer personas containing leads
 * @param campaignOffer Campaign offer containing persona categories
 * @param maxLeads Maximum number of leads to select (default: 3)
 * @returns Array of selected leads with their corresponding buyer personas
 */
function selectLeadsForEmailGeneration(
    buyerPersonas: BuyerPersona[],
    campaignOffer: CampaignOffer,
    maxLeads = 3,
): { lead: Person; buyerPersona: BuyerPersona }[] {
    const selectedLeads: {
        lead: Person;
        buyerPersona: BuyerPersona;
    }[] = [];

    // Track which leads we've used from each persona (by persona ID and lead index)
    const usedLeadsByPersona = new Map<string, Set<number>>();

    // Function to get the next unused lead from a persona
    const getNextUnusedLead = (persona: BuyerPersona): Person | null => {
        const personaId = persona.id || persona.title; // Use ID or title as identifier
        if (!usedLeadsByPersona.has(personaId)) {
            usedLeadsByPersona.set(personaId, new Set<number>());
        }

        const usedLeadIndices = usedLeadsByPersona.get(personaId)!;

        // Find first unused lead
        for (let i = 0; i < persona.leads.people.length; i++) {
            if (!usedLeadIndices.has(i)) {
                usedLeadIndices.add(i);
                return persona.leads.people[i];
            }
        }

        return null; // No unused leads left
    };

    // If we don't have campaign offer data, fall back to simple selection
    if (campaignOffer.buyer_personas.length === 0) {
        // Just take the first unused lead from each persona until we have enough
        for (const persona of buyerPersonas) {
            if (persona.leads.people.length > 0) {
                const lead = getNextUnusedLead(persona);
                if (lead) {
                    selectedLeads.push({
                        lead,
                        buyerPersona: persona,
                    });

                    if (selectedLeads.length >= maxLeads) {
                        break;
                    }
                }
            }
        }

        return selectedLeads;
    }

    // Track personas we've already processed to avoid duplicates
    const processedPersonaNames = new Set<string>();

    // Step 1: Try to get one lead from each persona category in the campaign offer
    for (const personaCategory of campaignOffer.buyer_personas) {
        if (
            !personaCategory.persona_name ||
            !personaCategory.job_titles ||
            personaCategory.job_titles.length === 0 ||
            processedPersonaNames.has(personaCategory.persona_name)
        ) {
            continue;
        }

        processedPersonaNames.add(personaCategory.persona_name);

        for (const jobTitle of personaCategory.job_titles) {
            // Find a buyer persona with this job title
            const matchingPersona = buyerPersonas.find(
                (persona) =>
                    persona.title.toLowerCase() === jobTitle.toLowerCase(),
            );

            if (matchingPersona && matchingPersona.leads.people.length > 0) {
                // Get the next unused lead from this persona
                const lead = getNextUnusedLead(matchingPersona);

                if (lead) {
                    selectedLeads.push({
                        lead,
                        buyerPersona: matchingPersona,
                    });

                    break; // We found a lead for this persona category, move to next category
                }
            }
        }

        // If we've found enough leads, stop looking
        if (selectedLeads.length >= maxLeads) {
            break;
        }
    }

    // Step 2: If we still don't have enough leads, add any unused leads from any persona
    if (selectedLeads.length < maxLeads) {
        // Track leads we've already added to avoid duplicates by lead ID
        const addedLeadIds = new Set(
            selectedLeads.map((item) => item.lead.id).filter(Boolean),
        );

        // Try to find unused leads from any persona
        for (const persona of buyerPersonas) {
            // Try each lead in this persona
            for (let i = 0; i < persona.leads.people.length; i++) {
                const lead = persona.leads.people[i];

                // Skip if we've already added this lead by ID
                if (lead.id && addedLeadIds.has(lead.id)) {
                    continue;
                }

                // Check if this specific lead index has been used for this persona
                const personaId = persona.id || persona.title;
                const usedLeadIndices =
                    usedLeadsByPersona.get(personaId) || new Set<number>();

                if (!usedLeadIndices.has(i)) {
                    selectedLeads.push({
                        lead,
                        buyerPersona: persona,
                    });

                    // Track this lead as used
                    if (lead.id) {
                        addedLeadIds.add(lead.id);
                    }
                    usedLeadIndices.add(i);
                    usedLeadsByPersona.set(personaId, usedLeadIndices);

                    // Stop if we've found enough leads
                    if (selectedLeads.length >= maxLeads) {
                        break;
                    }
                }
            }

            // Stop if we've found enough leads
            if (selectedLeads.length >= maxLeads) {
                break;
            }
        }
    }

    // Step 3: If we still don't have enough leads, look for ANY lead we haven't used yet
    if (selectedLeads.length < maxLeads) {
        // Track leads we've already added to avoid duplicates by lead ID
        const addedLeadIds = new Set(
            selectedLeads.map((item) => item.lead.id).filter(Boolean),
        );

        // Go through all personas and find any lead we haven't used yet
        for (const persona of buyerPersonas) {
            for (const lead of persona.leads.people) {
                // Skip if lead has an ID and we've already used it
                if (lead.id && addedLeadIds.has(lead.id)) {
                    continue;
                }

                // Check if this lead is different enough from selected leads
                const differentEnough = !selectedLeads.some(
                    (selected) =>
                        selected.lead.name === lead.name &&
                        selected.lead.title === lead.title,
                );

                if (differentEnough) {
                    selectedLeads.push({
                        lead,
                        buyerPersona: persona,
                    });

                    if (lead.id) {
                        addedLeadIds.add(lead.id);
                    }

                    if (selectedLeads.length >= maxLeads) {
                        break;
                    }
                }
            }

            if (selectedLeads.length >= maxLeads) {
                break;
            }
        }
    }

    // Step 4: As a last resort, duplicate some leads if needed
    if (selectedLeads.length > 0 && selectedLeads.length < maxLeads) {
        // Choose least duplicated lead
        const firstItem = selectedLeads[0];
        while (selectedLeads.length < maxLeads) {
            selectedLeads.push({ ...firstItem });
        }
    }

    return selectedLeads;
}

/**
 * Enriches a buyer persona with lead-specific data
 * @param buyerPersona The original buyer persona
 * @param lead The lead to extract data from
 * @returns An enriched buyer persona with lead data
 */
function enrichPersonaWithLeadData(
    buyerPersona: BuyerPersona,
    lead: Person,
): BuyerPersona {
    return {
        ...buyerPersona,
        title: lead.title || buyerPersona.title || "",
        name: lead.name || buyerPersona.name || "",
        company_name:
            lead.organization?.name ||
            lead.employment_history?.[0]?.organization_name ||
            buyerPersona.company_name ||
            "",
        leads: {
            people: [lead],
            pagination: {
                page: 1,
                per_page: 1,
                total_entries: 1,
                total_pages: 1,
            },
        },
    };
}

export async function stopSequenceForLead(
    campaignId: string,
    workspaceId: string,
    body: StopSequenceForLeadBody,
) {
    try {
        await stopSequenceForLeadBody.parseAsync(body);
    } catch (error) {
        throw new ApiError({
            status: 400,
            message: "Invalid email format in one or more leads",
            error: error instanceof Error ? error : undefined,
        });
    }

    const campaign = await db.getCampaign(workspaceId, campaignId);

    if (!campaign) {
        throw new ApiError({
            status: 404,
            message: "Campaign not found",
        });
    }

    try {
        const existingEmails = await db.checkExistingLeadsInSequence(
            campaignId,
            body.leadEmails,
        );
        if (existingEmails.length > 0) {
            throw new ApiError({
                status: 400,
                message: `The following leads are already in the sequence: ${existingEmails.join(", ")}`,
            });
        }

        await db.stopSequenceForLead(campaignId, body);
    } catch (error) {
        if (error instanceof ApiError) {
            throw error;
        }
        throw new ApiError({
            status: 500,
            message: "Failed to stop sequence for leads",
        });
    }
    return {
        success: true,
        message: "Sequence stopped for leads",
    };
}

export async function unsubscribeEmailFromCampaign(
    campaignId: string,
    email: string,
) {
    const campaign = await db.getCampaignById(campaignId);

    if (!campaign) {
        logger.warn("Campaign not found", {
            campaignId,
            email,
        });
        return {
            success: true,
            message: "Successfully unsubscribed",
        };
    }

    const campaignContact = await getCampaignContactByEmail(campaignId, email);

    if (!campaignContact) {
        logger.warn("Campaign contact not found", {
            campaignId,
            email,
        });
        return {
            success: true,
            message: "Successfully unsubscribed",
        };
    }

    const lastSentEmail = await getLastSentEmailToContactInCampaign(
        campaignContact.contact_id,
        campaignId,
    );

    if (!lastSentEmail) {
        logger.warn("Last sent email not found", {
            campaignId,
            email,
        });
        return {
            success: true,
            message: "Successfully unsubscribed",
        };
    }

    await db.cancelFutureEmails({
        campaign_id: campaignContact.campaign_id,
        contact_id: campaignContact.contact_id,
    });

    await updateCampaignContact({
        contact_id: campaignContact.contact_id,
        campaign_id: campaignContact.campaign_id,
        next_action_status: contactNextAction.Values.completed,
        error: "Contact unsubscribed via link",
    });

    await insertEmailActivityEvent({
        email_id: lastSentEmail.id,
        payload: { method: "Link" },
        type: "Unsubscribe",
        timestamp: dayjs().toISOString(),
    });

    await updateEmailSentiment(lastSentEmail.id, [
        emailSentiment.Values.Unsubscribed,
        emailSentiment.Values.Replied,
    ]);
    sqs.sendMessage({
        MessageBody: {
            emailId: lastSentEmail.id,
        },
        QueueUrl: config.aws.sqs.INTEGRATION_SYNCER_QUEUE,
    }).catch((error) => {
        logger.error("Error sending message to integration-syncer queue", {
            error,
        });
    });

    return {
        success: true,
        message: "Unsubscribe successfully",
    };
}

async function verifyApiKey(req: NextRequest, campaignId: string) {
    const apiKey = req.headers.get("x-api-key");
    if (!apiKey) {
        throw new ApiError({
            status: 401,
            message: "Missing x-api-key header",
        });
    }

    // Create Supabase client
    const supabase = createSupabaseServiceClient();
    const workspace = await db.getWorkspaceByCampaignId(campaignId);

    // Verify API key in database
    const { data: rowToken } = await supabase
        .from("api_tokens")
        .select("*")
        .eq("token", apiKey)
        .eq("workspace_id", workspace.workspace_id)
        .maybeSingle();

    if (!rowToken) {
        throw new ApiError({
            status: 403,
            message: "Invalid API key",
        });
    }
}

export async function triggerCampaign(
    body: TriggerCampaignBody,
    req?: NextRequest,
) {
    // Verify API key if request is provided
    if (req) {
        await verifyApiKey(req, body.campaignId);
    }

    const { campaignId, contacts, relativeDelay, absoluteDelay } = body;

    if (!campaignId) {
        throw new ApiError({
            status: 400,
            message: "Campaign ID is required",
        });
    }
    if (!contacts || !Array.isArray(contacts) || contacts.length === 0) {
        throw new ApiError({
            status: 400,
            message: "At least one contact is required",
        });
    }

    logger.info("Getting trigger campaign", { campaignId, contacts });
    let campaign;
    try {
        campaign = await db.getCampaignById(campaignId);
    } catch (error) {
        logger.error("Error getting campaign by id", { error, id: campaignId });
        throw new ApiError({
            status: 404,
            message: "Invalid campaign ID",
        });
    }

    if (!campaign) {
        throw new ApiError({
            status: 404,
            message: "Campaign not found",
        });
    }
    if (campaign.type !== campaignType.Values["Trigger-Based"]) {
        throw new ApiError({
            status: 400,
            message: "Campaign is not trigger-based!",
        });
    }
    if (campaign.status !== campaignStatus.Values.Running) {
        throw new ApiError({
            status: 400,
            message: "Campaign is not running!",
        });
    }

    // Create Supabase client
    const supabase = createSupabaseServiceClient();

    // Process contacts and track their status in a single array
    type ProcessedContact = (typeof contacts)[0];

    // Single Set to track all processed emails (both skipped and to be processed)
    const processedEmailsSet = new Set<string>();
    const processedContacts: ProcessedContact[] = [];

    // Process each contact sequentially
    for (const contact of contacts) {
        if (!contact.email) {
            continue;
        }

        // Skip if we've already processed this email
        if (processedEmailsSet.has(contact.email)) {
            continue;
        }

        try {
            const { data: campaignContact, error } = await supabase
                .from("campaign_contacts")
                .select("contacts!inner(*)")
                .eq("campaign_id", campaignId)
                .eq("contacts.email", contact.email)
                .limit(1)
                .maybeSingle();

            if (error) {
                logger.error("Error checking campaign contacts", {
                    error,
                    campaignId,
                    email: contact.email,
                });
                throw new ApiError({
                    status: 500,
                    message: "Error checking existing contacts",
                });
            }

            // Add email to processed set regardless of whether it exists or not
            processedEmailsSet.add(contact.email);

            if (!campaignContact?.contacts) {
                processedContacts.push(contact);
            }
        } catch (error) {
            logger.error("Error processing contact", {
                error,
                campaignId,
                email: contact.email,
            });
            throw new ApiError({
                status: 500,
                message: "Error processing contacts",
            });
        }
    }

    // Get skipped emails by checking which emails are in processedEmailsSet but not in processedContacts
    const skippedEmails = Array.from(processedEmailsSet).filter(
        (email) =>
            !processedContacts.some((contact) => contact.email === email),
    );

    if (processedContacts.length === 0) {
        const message =
            skippedEmails.length === 1
                ? `Contact was already present in the campaign`
                : "All contacts were already present in the campaign";

        return {
            success: true,
            message,
            skipped_emails: skippedEmails,
            added_emails: [],
        };
    }

    const contactsWithSufficientDetails: ContactRow[] = [];
    const contactsNeedingEnrichment: typeof contacts = [];

    for (const contact of processedContacts) {
        // Check if contact has all necessary details
        // linkedin_url is optional
        const hasRequiredDetails =
            contact.first_name &&
            contact.last_name &&
            contact.email &&
            contact.company_name &&
            contact.job_title;

        if (hasRequiredDetails) {
            // Create contact record directly without enrichment
            const contactRecord: ContactRow = {
                id: v4(),
                apollo_id: null,
                apollo_organization_id: null,
                apollo_account_id: null,
                company_id: null,
                email: contact.email,
                first_name: contact.first_name ?? null,
                last_name: contact.last_name ?? null,
                name: `${contact.first_name ?? ""} ${contact.last_name ?? ""}`,
                title: contact.job_title ?? null,
                email_status: null,
                company_name: contact.company_name ?? null,
                linkedin_url: contact.linkedin_url ?? null,
                twitter_url: null,
                github_url: null,
                facebook_url: null,
                photo_url: null,
                website_url: null,
                phone_number: null,
                extrapolated_email_confidence: null,
                headline: null,
                employment_history: null,
                organization: null,
                account: null,
                departments: null,
                subdepartments: null,
                functions: null,
                seniority: null,
                state: null,
                city: null,
                country: null,
                timezone: null,
                source: "trigger",
                created_at: dayjs().toISOString(),
                updated_at: dayjs().toISOString(),
                unsubscribed_at: null,
                do_not_send_reason: null,
                source_id: null,
                enriched_at: dayjs().toISOString(),
                email_validated_at: null,
                email_validation_status: null,
            };

            // Insert the contact into the database
            const [insertedContact] = await upsertContacts([contactRecord]);
            contactsWithSufficientDetails.push(insertedContact);

            logger.info("Contact handled directly without enrichment", {
                contactName: contactRecord.name,
                email: contactRecord.email,
            });
        } else {
            // Add to list for enrichment
            contactsNeedingEnrichment.push(contact);
            logger.info("Contact needs enrichment", {
                contactName: `${contact.first_name} ${contact.last_name}`,
                missingFields: {
                    first_name: !contact.first_name,
                    last_name: !contact.last_name,
                    email: !contact.email,
                    linkedin_url: !contact.linkedin_url,
                    company_name: !contact.company_name,
                },
            });
        }
    }

    // Enrich contacts that need enrichment (if any)
    let enrichedContacts: ContactRow[] = [];
    if (contactsNeedingEnrichment.length > 0) {
        enrichedContacts = await getContactsWithDetails(
            contactsNeedingEnrichment,
            campaignId,
        );
    }

    // Combine both sets of contacts
    const allContacts = [...contactsWithSufficientDetails, ...enrichedContacts];
    logger.info("Processed contacts", {
        totalContacts: allContacts.length,
        directlyHandled: contactsWithSufficientDetails.length,
        enriched: enrichedContacts.length,
    });
    if (allContacts.length === 0) {
        throw new ApiError({
            status: 400,
            message: "Failed to process contacts. Please try again",
        });
    }

    // Calculate next_action_at based on delay type
    let next_action_at: string;
    if (relativeDelay !== undefined) {
        // Relative delay: add hours to current time
        next_action_at = dayjs().add(relativeDelay, "hour").toISOString();
    } else if (absoluteDelay !== undefined) {
        // Absolute delay: use the provided UTC string directly
        next_action_at = absoluteDelay;
    } else {
        // No delay: use current time
        next_action_at = dayjs().toISOString();
    }

    const contactsToInsert = allContacts.map((contact) => {
        return {
            campaign_id: campaign.id,
            contact_id: contact.id,
            workspace_id: campaign.workspace_id,
            company_fit_score: null,
            buyer_persona: {
                name: contact.name ?? "",
                title: contact.title ?? "",
                company_name: contact.company_name ?? "",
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
                job_titles: [],
                persona_name: "",
                challenges: [],
                solutions: [],
                tantalizing_offers: [],
            },
            next_action_at: next_action_at,
            next_action_status: contactNextAction.Values.send_email_1,
        };
    });

    logger.info(`Inserting ${contactsToInsert.length} campaign contacts`);
    await db.insertCampaignContacts(contactsToInsert);
    logger.info(
        `Successfully inserted ${contactsToInsert.length} campaign contacts`,
    );

    // Update lead_count by adding the length of contactsToInsert
    await db.updateCampaign({
        id: campaign.id,
        workspace_id: campaign.workspace_id,
        lead_count: campaign.lead_count + contactsToInsert.length,
    });

    const addedEmails = [
        ...new Set([
            ...contactsWithSufficientDetails.map((contact) => contact.email),
            ...enrichedContacts.map((contact) => contact.email),
        ]),
    ]
        .filter(
            (email): email is string => email !== null && email !== undefined,
        )
        .filter((email) => !skippedEmails.includes(email));

    let message = "";
    if (addedEmails.length > 0 && skippedEmails.length > 0) {
        message = `Added ${addedEmails.length} contact(s). Skipped ${skippedEmails.length} that were already added.`;
    } else if (addedEmails.length > 0) {
        message = `All contacts have been successfully added to trigger campaign.`;
    } else if (skippedEmails.length > 0) {
        message = `All contacts already exist in trigger campaign. No new contacts were added.`;
    } else {
        message = `No contacts were added to trigger campaign.`;
    }

    return {
        success: true,
        message,
        skipped_emails: skippedEmails,
        added_emails: addedEmails,
    };
}

export async function getEmailsStatus(
    campaignId: string,
    emails: string[],
    req?: NextRequest,
) {
    // Verify API key if request is provided
    if (req) {
        await verifyApiKey(req, campaignId);
    }

    // Get the campaign to verify it exists and is trigger-based
    let campaign;
    try {
        campaign = await db.getCampaignById(campaignId);
    } catch (error) {
        logger.error("Error getting campaign by id", { error, id: campaignId });
        throw new ApiError({
            status: 404,
            message: "Invalid campaign ID",
        });
    }

    if (!campaign) {
        throw new ApiError({
            status: 404,
            message: "Campaign not found",
        });
    }

    if (campaign.type !== campaignType.Values["Trigger-Based"]) {
        throw new ApiError({
            status: 400,
            message: "Campaign is not trigger-based",
        });
    }

    // Query the emails table for the specified emails and campaign
    const supabase = createSupabaseServiceClient();

    // Filter string to find emails in the to_email array
    const filterString = emails
        .map((email) => `to_email.cs.{${email}}`)
        .join(",");

    const { data, error } = await supabase
        .from("emails")
        .select("*")
        .eq("campaign_id", campaignId)
        .or(filterString);

    if (error) {
        logger.error("Error fetching emails", { error, campaignId, emails });
        throw new ApiError({
            status: 500,
            message: "Failed to fetch email status",
        });
    }

    // Transform the response into a more user-friendly format
    const emailStatusMap = emails.reduce(
        (acc, email) => {
            acc[email] = {
                status: null,
                sentAt: null,
                receivedAt: null,
                sentiments: [],
            };
            return acc;
        },
        {} as Record<
            string,
            {
                status: string | null;
                sentAt: string | null;
                receivedAt: string | null;
                sentiments: string[];
            }
        >,
    );

    // Update the map with data from the database
    data.forEach((email) => {
        if (email.to_email && Array.isArray(email.to_email)) {
            // Check each email address in the query against this email's to_email array
            emails.forEach((queryEmail) => {
                if (email.to_email?.includes(queryEmail)) {
                    emailStatusMap[queryEmail] = {
                        status: email.status,
                        sentAt: email.sent_at,
                        receivedAt: email.received_at,
                        sentiments: email.sentiments || [],
                    };
                }
            });
        }
    });

    return {
        campaignId,
        emailStatuses: emailStatusMap,
    };
}

// Helper function to select appropriate seller persona for campaign type
function selectSellerPersonaForCampaign(
    sellerPersonas: SellerPersonaRowWithMailboxes[],
    type: string,
): string {
    if (!sellerPersonas || sellerPersonas.length === 0) {
        throw new ApiError({
            status: 400,
            message:
                "No seller personas found. Please create a seller persona first.",
        });
    }

    // LinkedIn (any type): any persona with at least one LinkedIn account
    if (type?.toLowerCase()?.includes("linkedin")) {
        const personaWithLinkedIn = sellerPersonas.find(
            (persona) =>
                persona?.linkedin_accounts &&
                Array.isArray(persona.linkedin_accounts) &&
                persona.linkedin_accounts.length > 0,
        );
        if (!personaWithLinkedIn) {
            throw new ApiError({
                status: 400,
                message:
                    "LinkedIn campaigns require a seller persona with an associated LinkedIn account. Please connect a LinkedIn account to one of your seller personas.",
            });
        }
        return personaWithLinkedIn.id;
    }
    // LinkedIn Sales Navigator: require at least one account of type 'sales_navigator'
    if (type === campaignType.Values["LinkedIn Sales Navigator"]) {
        const personaWithSalesNav = sellerPersonas.find(
            (persona) =>
                persona?.linkedin_accounts &&
                Array.isArray(persona.linkedin_accounts) &&
                persona.linkedin_accounts.some(
                    (account) =>
                        account.linkedin_account_type === "sales_navigator",
                ),
        );
        if (!personaWithSalesNav) {
            throw new ApiError({
                status: 400,
                message:
                    "LinkedIn Sales Navigator campaigns require a seller persona with a LinkedIn account of type 'sales navigator'. Please connect a Sales Navigator LinkedIn account to one of your seller personas.",
            });
        }
        return personaWithSalesNav.id;
    }

    // For non-LinkedIn campaigns, find first persona with mailboxes
    const personaWithMailbox = sellerPersonas.find(
        (persona) =>
            persona.mailboxes &&
            Array.isArray(persona.mailboxes) &&
            persona.mailboxes.length > 0,
    );

    if (!personaWithMailbox) {
        throw new ApiError({
            status: 400,
            message:
                "Email campaigns require a seller persona with connected mailboxes. Please connect a mailbox to one of your seller personas.",
        });
    }

    return personaWithMailbox.id;
}

export async function createLinkedInMessage({
    campaignId,
    message,
}: {
    campaignId: string;
    message: LinkedInMessageBody;
}) {
    if (!message.prospectLinkedInUrl) {
        throw new ApiError({
            status: 400,
            message: "LinkedIn URL is required",
        });
    }

    const campaign = await getCampaign(message.workspace_id, campaignId);
    if (!campaign) {
        throw new ApiError({
            status: 404,
            message: "Campaign not found",
        });
    }

    if (!isLinkedInCampaignType(campaign.type)) {
        throw new ApiError({
            status: 400,
            message: "Campaign is not a LinkedIn campaign",
        });
    }

    // Use the campaign's assigned seller personas instead of fetching all and picking first
    if (!campaign.seller_personas || campaign.seller_personas.length === 0) {
        throw new ApiError({
            status: 404,
            message: "No seller personas assigned to this campaign",
        });
    }

    const sellerPersona = campaign.seller_personas[0];

    // Validate the seller persona has LinkedIn accounts for LinkedIn campaigns
    if (
        !sellerPersona.linkedin_accounts ||
        sellerPersona.linkedin_accounts.length === 0
    ) {
        throw new ApiError({
            status: 400,
            message:
                "Selected seller persona does not have a LinkedIn account connected",
        });
    }

    // Normalize the LinkedIn URL from the payload
    const normalizedLinkedInUrl = normalizeLinkedInUrl(
        message.prospectLinkedInUrl,
    );

    let lead = null;
    let contactBuyerPersona: CampaignOffer["buyer_personas"][number] | null =
        null;

    // Try to get existing contact first
    const existingCampaignContact = await getCampaignContactByLinkedInUrl(
        campaignId,
        normalizedLinkedInUrl,
    );

    if (existingCampaignContact) {
        lead = existingCampaignContact.contact;
        contactBuyerPersona = existingCampaignContact.buyer_persona;
    } else {
        // Extract username from LinkedIn URL
        const username = normalizedLinkedInUrl.split("/").pop() || "Unknown";

        // Create lead object from LinkedIn URL or provided lead data
        const leadToInsert = {
            name: message.lead?.name || username,
            title: message.lead?.title || "Unknown",
            company_name: message.lead?.company_name || "Unknown",
            headline: message.lead?.headline,
            first_name: (message.lead?.name || username).split(" ")[0],
            last_name: (message.lead?.name || username)
                .split(" ")
                .slice(1)
                .join(" "),
            linkedin_url: normalizedLinkedInUrl,
            source: "linkedin",
        };

        // Insert the contact into the contacts table
        const insertedContacts = await insertContacts([leadToInsert]);

        if (!insertedContacts || insertedContacts.length === 0) {
            throw new ApiError({
                status: 500,
                message: "Failed to create contact",
            });
        }

        lead = insertedContacts[0];

        contactBuyerPersona = {
            persona_name: lead.name || "Unknown",
            job_titles: [lead.title || "Unknown"],
            challenges: campaign.offer[0].buyer_personas[0].challenges,
            solutions: campaign.offer[0].buyer_personas[0].solutions,
            tantalizing_offers: campaign.offer[0].buyer_personas[0].solutions,
        };

        // Insert the campaign contact relationship
        const campaignContactToInsert = {
            contact_id: lead.id,
            campaign_id: campaignId,
            workspace_id: message.workspace_id,
            buyer_persona: contactBuyerPersona,
        };

        await insertCampaignContacts([campaignContactToInsert]);
    }

    // If lead is still null, throw an error
    if (!lead) {
        throw new ApiError({
            status: 404,
            message: "Failed to create or find lead",
        });
    }

    // Use the specific buyer persona assigned to this contact, or fall back to first one
    if (!contactBuyerPersona) {
        contactBuyerPersona = campaign.offer[0].buyer_personas[0];
    }

    const emailIndex = linkedinNextActionToEmailIndex(message.nextAction);
    const offer = campaign.offer[emailIndex - 1] || campaign.offer[0];

    const emailTestPrompts = await db.getEmailTestPrompts(
        campaign.enabled_prompt_ids,
    );
    const promptType =
        emailIndex === 1
            ? "send_email_1"
            : emailIndex === 2
              ? "send_email_2"
              : emailIndex === 3
                ? "send_email_3"
                : emailIndex === 4
                  ? "send_email_4"
                  : "send_email_1";
    const matchingPrompts = emailTestPrompts.filter(
        (p) => p.email_prompt_type === promptType,
    );
    const randomPrompt = matchingPrompts.length
        ? matchingPrompts[Math.floor(Math.random() * matchingPrompts.length)]
        : emailTestPrompts[0];
    const campaignOffer = campaign.offer[emailIndex];
    const bodyPrompt = getCustomBodyPrompt(
        randomPrompt?.body_prompt || "",
        promptType,
        ensureFreeformFields(campaign),
        campaignOffer,
        randomPrompt?.prompt_type,
        randomPrompt?.freeform_body_prompt,
    );

    const subjectPrompt = getCustomSubjectPrompt(
        randomPrompt?.subject_prompt || "",
        promptType,
        ensureFreeformFields(campaign),
        campaignOffer,
        randomPrompt?.prompt_type,
        randomPrompt?.freeform_subject_prompt,
    );

    // Construct GenerateEmailOptions
    const generateEmailOptions = {
        company: {
            company_name: campaign.campaign_company?.company_name ?? null,
            company_url: campaign.campaign_company?.company_url ?? null,
            campaign_offer: {
                offer: offer.details,
                description: offer.description,
                cta_text: offer.cta_text,
                cta_url: offer.cta_url,
                benefits: offer.benefits,
                social_proof: offer.social_proof,
                social_proof_points: offer.social_proof_points,
            },
        },
        lead,
        buyer_persona: contactBuyerPersona,
        seller_persona: sellerPersona,
        companyDetail: undefined,
        subject_prompt: subjectPrompt,
        body_prompt: bodyPrompt,
        add_cta: false,
        recipient_traits: undefined,
        email_number: emailIndex,
        campaign_type: campaign.type,
        channel_type: ChannelType.LINKEDIN,
        has_personalized_video: false,
        use_literal_template: randomPrompt?.use_literal_template ?? false,
    };
    // Call generateEmail
    const email = await generateEmail(
        generateEmailOptions as GenerateEmailOptions,
        0.3, // Default temperature
        Boolean(
            campaign.deep_research_enabled &&
                randomPrompt &&
                randomPrompt?.index % 2 != 0,
        ), // Use campaign's deep research setting
    );

    // Deduct credits for generateEmail LLM call
    await deductCredits({
        creditType: CreditType.AiResearchCredits,
        amount: 2 / 3, // generateEmail makes 2 calls to LLM
        description: "LinkedIn message generation",
    });

    const modifyEmailOptions = {
        ctaText: campaign.offer[emailIndex - 1].cta_text || undefined,
        ctaUrl: campaign.offer[emailIndex - 1].cta_url || undefined,
        signatureHtml: "",
        signatureText: "",
        companyAddress: "",
        unsubscribeType: undefined,
        campaignId: campaign.id,
        customSignature: null,
    } satisfies ModifyEmailInput;

    const { body_text, subject } = await modifyEmail(modifyEmailOptions, email);

    // For LinkedIn messages, return the message_text instead of body_text
    return {
        subject: subject,
        body_text: body_text,
        promptUsed: {
            promptId: randomPrompt?.id,
            promptName: randomPrompt?.name,
        },
    };
}

interface HandleLinkedInResponseParams {
    campaignId: string;
    workspaceId: string;
    prospectLinkedInUrl: string;
    prospectLatestMessage: string;
    allMessages: {
        from: string;
        to: string;
        type: "message_to_prospect" | "response_from_prospect";
        message: string;
        time: string;
        sentiment?: "positive" | "neutral" | "negative" | "unknown";
    }[];
}

interface LinkedInResponse {
    message_type: "response_to_prospect" | "none";
    prospect_linkedin_url: string;
    message_text: string;
    nextAction: "send_message" | "done";
}

export const handleLinkedInResponse = async (
    params: HandleLinkedInResponseParams,
): Promise<LinkedInResponse> => {
    const campaign = await getCampaign(params.workspaceId, params.campaignId);
    if (!campaign) {
        throw new ApiError({
            status: 404,
            message: "Campaign not found",
        });
    }

    // Create company context from campaign company
    const products = campaign.campaign_company.products || [];
    // Get seller persona info
    const sellerPersona = campaign.seller_personas?.[0];
    const companyContext: CompanyContext = {
        name: campaign.campaign_company.company_name,
        website: campaign.campaign_company.company_url || "",
        industry: campaign.campaign_company.industries?.[0] || "Technology",
        valueProps: products.map((p) => p.description),
        tone: "professional",
        campaign_offer: campaign.offer as CampaignOffer[],
        buyer_persona: campaign.offer[0].buyer_personas[0],
        seller_persona: sellerPersona,
        campaign_type: campaign.type,
    };

    const mailbox = sellerPersona?.mailboxes?.[0];
    const senderInfo = {
        name: sellerPersona?.name || "",
        title: sellerPersona?.title || undefined,
        signature: sellerPersona?.signature_text || undefined,
    };

    const normalizedLinkedInUrl = normalizeLinkedInUrl(
        params.prospectLinkedInUrl,
    );
    // Find the contact from campaign_contacts table by LinkedIn URL
    const result = await getCampaignContactByLinkedInUrl(
        params.campaignId,
        normalizedLinkedInUrl,
    );
    if (!result?.contact) {
        throw new ApiError({
            status: 404,
            message: "No lead found for LinkedIn URL in this campaign",
        });
    }
    const contact = result.contact;

    // Calculate message number
    const messageNumber =
        params.allMessages.filter((msg) => msg.type === "message_to_prospect")
            .length + 1;

    const responseHandlingRules =
        campaign.metadata?.wizard?.steps?.responseHandling?.rules?.filter(
            (rule) => rule.is_enabled,
        );
    const isAiResearchAndResponseEnabled = responseHandlingRules?.some(
        (rule) => rule.response_mode === responseMode.Values.ai_research,
    );

    // Build CTA URL with fallback logic (shared by both FAQ and AI responses)
    const getCtaUrl = (): string => {
        // Find AI research rule to get research website and Calendly URL
        const aiResearchRule = responseHandlingRules?.find(
            (rule) => rule.response_mode === responseMode.Values.ai_research,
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

    const calendlyUrl = getCtaUrl();

    if (responseHandlingRules?.length) {
        // Transform all_messages into thread_context format
        const threadContext = params.allMessages.map((msg, index) => ({
            role:
                index === 0
                    ? ("initial_message" as const)
                    : ("follow_up" as const),
            sender:
                msg.type === "message_to_prospect"
                    ? ("company" as const)
                    : ("prospect" as const),
            content: msg.message,
            timestamp: new Date(msg.time),
            is_current_email:
                msg.type === "response_from_prospect" &&
                msg.message === params.prospectLatestMessage,
        }));

        const sentiment = await getEmailSentiment({
            email: {
                body_text: params.prospectLatestMessage,
            },
            patterns_to_match: responseHandlingRules
                .map((rule: ResponseHandlingRule) => rule.question_pattern)
                .filter((pattern) => pattern !== undefined) as string[],
            thread_context:
                threadContext.length > 1 ? threadContext : undefined,
        });
        const rule = responseHandlingRules
            .sort(
                (a: ResponseHandlingRule, b: ResponseHandlingRule) =>
                    a.priority - b.priority,
            )
            .find(
                (r: ResponseHandlingRule) =>
                    r.question_pattern === sentiment.matched_pattern ||
                    r.response_type === sentiment.email_sentiment,
            );

        if (rule) {
            if (rule.actions.unsubscribe || rule.actions.stop_campaign) {
                return {
                    message_type: "none",
                    prospect_linkedin_url: params.prospectLinkedInUrl,
                    message_text: "",
                    nextAction: "done",
                };
            }

            if (rule.actions.cc_owner) {
                const { subject, bodyText, bodyHtml } = getEmailDetails(
                    sentiment,
                    contact,
                    {
                        body_text: params.prospectLatestMessage,
                        body_html: params.prospectLatestMessage,
                    },
                );

                await createNotifyEmailForWorkspaceOwner(
                    params.workspaceId,
                    params.campaignId,
                    mailbox?.id,
                    contact,
                    subject,
                    bodyText,
                    bodyHtml,
                );
            }

            // Enhanced FAQ-based response logic (similar to email handler)
            const hasPatternMatchRules = responseHandlingRules?.some(
                (rule) =>
                    rule.response_mode === responseMode.Values.pattern_match &&
                    rule.custom_message,
            );

            if (hasPatternMatchRules) {
                const faqRules = responseHandlingRules.filter(
                    (rule) =>
                        rule.response_mode ===
                            responseMode.Values.pattern_match &&
                        rule.custom_message,
                );

                if (faqRules.length > 0) {
                    const selectedFAQ = await selectBestFAQForQuestion({
                        prospectQuestion: params.prospectLatestMessage,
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
                                prospectQuestion: params.prospectLatestMessage,
                                selectedFAQContent: matchingRule.custom_message,
                                sellerName: senderInfo.name,
                                sellerTitle: senderInfo.title || "",
                                companyContext: companyContext.name,
                                ctaUrl: calendlyUrl,
                                channel: "linkedin",
                            });

                            return {
                                message_type: "response_to_prospect",
                                prospect_linkedin_url:
                                    params.prospectLinkedInUrl,
                                message_text: faqResponse.body_text,
                                nextAction: "done",
                            };
                        }
                    }
                }
            }

            // If rule exists but no custom message or no FAQ match, do not send a response
            return {
                message_type: "none",
                prospect_linkedin_url: params.prospectLinkedInUrl,
                message_text: "",
                nextAction: "done",
            };
        }
    }
    if (!isAiResearchAndResponseEnabled) {
        return {
            message_type: "none",
            prospect_linkedin_url: params.prospectLinkedInUrl,
            message_text: "",
            nextAction: "done",
        };
    }

    // Find AI research rule to get research website and Calendly URL
    const aiResearchRule = responseHandlingRules?.find(
        (rule) => rule.response_mode === responseMode.Values.ai_research,
    );

    // Create message context with campaign info
    const messageContext: MessageContext = {
        channel: "linkedin" as Channel,
        lead: result.contact,
        previousMessages: params.allMessages.map((msg) => ({
            sender: msg.type === "message_to_prospect" ? "company" : "prospect",
            content: msg.message,
            timestamp: new Date(msg.time),
            channel: "linkedin",
        })),
        customData: {
            campaignName: campaign.name,
            campaignType: campaign.type,
            sellerPersonaId: sellerPersona?.id,
            recentActivity: undefined,
            messageCount: params.allMessages.length,
            conversationStage: messageNumber === 1 ? "initial" : "follow_up",
        },
    };

    // Initialize AI response service with campaign context
    const aiService = new AIResponseService(
        companyContext,
        "linkedin",
        senderInfo,
        perplexityPrompt,
    );

    // Generate response using Perplexity with enhanced context including research website and Calendly
    const messageResponse = await aiService.generateResponse(
        params.prospectLatestMessage,
        messageContext,
        {
            aiConfig: {
                usePerplexity: true,
                perplexityContext: {
                    companyFeatures: companyContext.valueProps,
                },
            },
            researchWebsite:
                aiResearchRule?.research_website || companyContext.website,
            calendlyUrl,
        },
    );

    deductCredits({
        creditType: CreditType.AiResearchCredits,
        amount: 1 / 3,
        description: "LinkedIn response generation",
    });

    // Construct response
    return {
        message_type: "response_to_prospect",
        prospect_linkedin_url: params.prospectLinkedInUrl,
        message_text: messageResponse.message.text,
        nextAction: messageResponse.nextAction,
    };
};

export async function getEnhancedCampaignStatsForCampaign(
    workspaceId: string,
    campaignId: string,
) {
    return db.getEnhancedCampaignStatsForCampaign(workspaceId, campaignId);
}

// Helper to normalize LinkedIn URLs for consistent matching
export function normalizeLinkedInUrl(url: string): string {
    if (!url) {
        return url;
    }
    try {
        let normalized = url.trim();
        // Remove trailing slash
        if (normalized.endsWith("/")) {
            normalized = normalized.slice(0, -1);
        }
        // Force http
        normalized = normalized.replace(/^https:/, "http:");
        // Lowercase domain part
        const match = normalized.match(/^(http:\/\/)([^\/]+)(.*)$/i);
        if (match) {
            normalized = match[1] + match[2].toLowerCase() + match[3];
        }
        return normalized;
    } catch {
        return url;
    }
}

export function getEmailDetails(
    emailSentiment: EmailSentimentFromLLM,
    contact: ContactRow,
    email: Pick<EmailRow, "body_text" | "body_html">,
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

    return {
        contactDetails,
        subject,
        bodyText,
        bodyHtml,
    };
}

async function createNotifyEmailForWorkspaceOwner(
    workspaceId: string,
    campaignId: string,
    mailboxId: string,
    contact: ContactRow,
    subject: string,
    bodyText: string,
    bodyHtml: string,
) {
    logger.debug("Creating notify email for workspace owner", {
        contactId: contact.id,
    });
    const workspace = await getWorkspace(workspaceId);

    if (!workspace) {
        logger.error("Workspace not found", {
            contactId: contact.id,
            campaignId: campaignId,
            workspaceId: workspaceId,
        });

        return;
    }

    const campaign = await db.getCampaignOnly(workspaceId, campaignId);
    if (!campaign) {
        logger.error(`Campaign not found for email ${campaignId}`, {
            contactId: contact.id,
            campaignId: campaignId,
            workspaceId: workspaceId,
        });

        return;
    }
    logger.info(
        `Found ${campaign.campaign_owners?.length ?? 0} campaign owners for campaign ${campaignId}`,
        {
            contactId: contact.id,
            campaignId: campaignId,
            workspaceId: workspaceId,
            campaignOwners: campaign.campaign_owners,
        },
    );

    if (!campaign.campaign_owners || campaign.campaign_owners.length === 0) {
        return;
    }

    await Promise.all(
        campaign.campaign_owners.map((campaignOwnerEmail) => {
            return insertEmails([
                {
                    workspace_id: workspaceId,
                    mailbox_id: mailboxId,
                    contact_id: contact.id,
                    campaign_id: campaignId,
                    from_email: config.mailgun.CONTACT_EMAIL,
                    to_email: [campaignOwnerEmail],
                    subject,
                    body_text: bodyText,
                    body_html: bodyHtml,
                    send_at: dayjs().toISOString(),
                    has_attachments: false,
                    status: emailStatus.Values.Scheduled,
                },
            ]);
        }),
    );
}

/**
 * Waits for an email generation to complete by polling the status.
 * Polls every 3 seconds until status is Success or Error, with a maximum of 30 attempts (1 minute).
 *
 * @param workspaceId - The workspace ID
 * @param campaignId - The campaign ID
 * @param promptId - The prompt ID to check
 */
async function waitForEmailGenerationCompletion(
    workspaceId: string,
    campaignId: string,
    promptId: string,
): Promise<void> {
    const maxAttempts = 30; // 1 minute 30 seconds max (30 * 3 seconds)
    const pollInterval = 3000; // 3 seconds
    let attempts = 0;

    while (attempts < maxAttempts) {
        try {
            const campaign = await db.getCampaign(workspaceId, campaignId);
            if (!campaign) {
                throw new Error("Campaign not found during polling");
            }

            const promptPreview =
                campaign.metadata.wizard.steps.abTesting.preview[promptId];
            const status = promptPreview?.status;

            logger.debug(`Polling email generation status: ${status}`, {
                campaignId,
                promptId,
                attempt: attempts + 1,
                maxAttempts,
            });

            // Check if generation is complete (Success or Error)
            if (
                status === genericStatus.Values.Success ||
                status === genericStatus.Values.Error
            ) {
                logger.info(
                    `Email generation completed with status: ${status}`,
                    {
                        campaignId,
                        promptId,
                        attempts: attempts + 1,
                    },
                );
                return;
            }

            // Wait before next poll
            await new Promise((resolve) => setTimeout(resolve, pollInterval));
            attempts++;
        } catch (error) {
            logger.error("Error while polling email generation status", {
                error,
                campaignId,
                promptId,
                attempt: attempts + 1,
            });

            // Wait before retrying
            await new Promise((resolve) => setTimeout(resolve, pollInterval));
            attempts++;
        }
    }

    // If we reach here, we've exceeded max attempts
    logger.warn("Email generation polling timed out", {
        campaignId,
        promptId,
        maxAttempts,
        totalWaitTime: `${(maxAttempts * pollInterval) / 1000} seconds`,
    });
}

/**
 * Generates bulk test email previews for the first 9 emails in AB testing.
 * This function returns immediately while processing emails sequentially in the background.
 * Uses polling to ensure each email completes before starting the next one.
 */
export async function generateBulkTestEmailPreviews({
    campaignId,
    workspaceId,
    job_title,
    emailType = "send_email_1",
    modelName = "gpt-4o-mini",
    enhanceWithPerplexity = false,
}: {
    campaignId: string;
    workspaceId: string;
    job_title: string;
    emailType?: string;
    modelName?: string;
    enhanceWithPerplexity?: boolean;
}): Promise<CampaignRow> {
    const campaign = await db.getCampaign(workspaceId, campaignId);
    if (!campaign) {
        throw new ApiError({
            status: 404,
            message: "Campaign not found",
        });
    }

    // Get all email test prompts for this campaign
    const testEmails = await db.getCampaignEmailPrompts(
        workspaceId,
        campaignId,
    );

    // Filter to get preview emails (send_email_1 by default)
    const previewEmails = testEmails?.filter(
        (email) => email.email_prompt_type === emailType,
    );

    if (!previewEmails || previewEmails.length === 0) {
        throw new ApiError({
            status: 404,
            message: "No preview emails found for this campaign",
        });
    }

    // Sort emails using the same logic as frontend
    const sortedPreviewEmails = previewEmails.sort((a, b) => {
        // First sort by email type (sequence number)
        const emailTypeA = a.email_prompt_type || "";
        const emailTypeB = b.email_prompt_type || "";

        // Check for test number in the name (e.g., "Test 1: Something")
        const testNumberA = a.name.match(/^Test (\d+):/i);
        const testNumberB = b.name.match(/^Test (\d+):/i);

        // If both have test numbers in their names, sort by those numbers
        if (testNumberA && testNumberB) {
            return parseInt(testNumberA[1]) - parseInt(testNumberB[1]);
        }

        // If only one has a test number, prioritize it
        if (testNumberA) {
            return -1;
        }

        if (testNumberB) {
            return 1;
        }

        // Fall back to email type if no test number in names
        if (emailTypeA !== emailTypeB) {
            // Extract sequence number from email type (e.g., "send_email_1" -> 1)
            const seqNumA = parseInt(emailTypeA.split("_").pop() || "0");
            const seqNumB = parseInt(emailTypeB.split("_").pop() || "0");
            return seqNumA - seqNumB;
        }

        // If email types are the same, sort by name
        return a.name.localeCompare(b.name);
    });

    // Get first 9 emails
    const firstNineEmails = sortedPreviewEmails.slice(0, 9);

    // Get the initial campaign state to return immediately (non-blocking)
    const initialCampaign = await db.getCampaign(workspaceId, campaignId);
    if (!initialCampaign) {
        throw new ApiError({
            status: 404,
            message: "Campaign not found",
        });
    }

    // Process email generation in background sequentially (non-blocking)
    (async () => {
        try {
            // First, mark all emails as Loading
            const loadingStatusUpdates = firstNineEmails.map(async (email) => {
                const metadataPath = `wizard.steps.abTesting.preview.${email.id}`;
                const promptPreview =
                    campaign.metadata.wizard.steps.abTesting.preview[email.id];

                return db.updateCampaignMetadataPath(
                    campaign.id,
                    metadataPath,
                    {
                        ...promptPreview,
                        status: genericStatus.Values.Loading,
                    },
                );
            });

            // Wait for all loading status updates to be set
            await Promise.all(loadingStatusUpdates);

            logger.info("Starting sequential bulk test email generation", {
                campaignId,
                emailCount: firstNineEmails.length,
                job_title,
            });

            // Process emails sequentially (one after another)
            for (let i = 0; i < firstNineEmails.length; i++) {
                const email = firstNineEmails[i];

                try {
                    logger.info(
                        `Generating test email ${i + 1}/${firstNineEmails.length}`,
                        {
                            campaignId,
                            testPromptId: email.id,
                            emailName: email.name,
                            job_title,
                        },
                    );

                    // Call the existing generateTestEmail function (non-blocking)
                    await generateTestEmail({
                        campaignId,
                        workspaceId,
                        testPromptId: email.id,
                        job_title,
                        emailType,
                        modelName,
                        enhanceWithPerplexity,
                    });

                    // Wait for the email generation to complete by polling the status
                    await waitForEmailGenerationCompletion(
                        workspaceId,
                        campaignId,
                        email.id,
                    );

                    logger.info(
                        `Completed test email ${i + 1}/${firstNineEmails.length}`,
                        {
                            campaignId,
                            testPromptId: email.id,
                            emailName: email.name,
                        },
                    );
                } catch (error) {
                    logger.error(
                        `Error generating test email ${i + 1}/${firstNineEmails.length}`,
                        {
                            error,
                            campaignId,
                            testPromptId: email.id,
                            emailName: email.name,
                            job_title,
                        },
                    );
                    // Continue with next email even if this one fails
                }
            }

            logger.info("Bulk test email generation completed", {
                campaignId,
                emailCount: firstNineEmails.length,
                job_title,
            });
        } catch (error) {
            logger.error("Error in bulk test email generation", {
                error,
                campaignId,
                job_title,
            });
        }
    })();

    return {
        ...initialCampaign,
        campaign_company: campaign.campaign_company,
        seller_personas: campaign.seller_personas,
    } as CampaignRowWithRelationships;
}

/**
 * Clear the research cache for debugging/testing purposes
 */
export function clearCampaignResearchCache(): {
    success: boolean;
    message: string;
} {
    try {
        clearResearchCache();
        return {
            success: true,
            message: "Research cache cleared successfully",
        };
    } catch (error) {
        logger.error("Error clearing research cache:", error);
        return {
            success: false,
            message: "Failed to clear research cache",
        };
    }
}

/**
 * Get research cache statistics for debugging
 */
export function getCampaignResearchCacheStats(): {
    success: boolean;
    stats: { size: number; keys: string[] };
} {
    try {
        const stats = getCacheStats();
        return {
            success: true,
            stats,
        };
    } catch (error) {
        logger.error("Error getting research cache stats:", error);
        return {
            success: false,
            stats: { size: 0, keys: [] },
        };
    }
}

export async function addLeadsToExistingCampaign(
    campaignId: string,
    workspaceId: string,
    body: AddLeadsToCampaignBody,
): Promise<AddLeadsToCampaignResponse> {
    const campaign = await db.getCampaign(workspaceId, campaignId);

    if (!campaign) {
        throw new ApiError({
            status: 404,
            message: "Campaign not found",
        });
    }
    if (
        campaign.type !== campaignType.Values["Existing leads"] &&
        campaign.type !== campaignType.Values["ABM"] &&
        campaign.type !== campaignType.Values["LinkedIn CSV Upload"]
    ) {
        throw new ApiError({
            status: 400,
            message: "This campaign type does not support adding new leads",
        });
    }

    try {
        if (body.leadSource === "CSV") {
            const previousListId =
                campaign.lead_info.include?.emailList?.listId;
            if (!previousListId) {
                throw new ApiError({
                    status: 400,
                    message: "Invalid campaign",
                });
            }

            const prevList = await getList(workspaceId, previousListId);
            if (!prevList || !prevList.type) {
                throw new ApiError({
                    status: 404,
                    message: "Invalid campaign",
                });
            }

            const listName = await getNewListName({
                workspace_id: workspaceId,
                name: body.listName,
            });

            const newList = await createList({
                name: listName,
                type: prevList.type,
                workspace_id: workspaceId,
                mapped_columns: prevList.mapped_columns ?? null,
                custom_fields: prevList.custom_fields ?? null,
            });

            const oldToNewIdMap = await db.copyImportedContactsToNewList(
                previousListId,
                newList.id,
            );

            await db.remapCampaignContactsToNewList(campaignId, oldToNewIdMap);

            await startImportOfContacts(
                body.data,
                body.headers,
                newList.id,
                workspaceId,
                {},
            );

            campaign.lead_info.include!.emailList!.listId = newList.id;

            const updatedLeadCount = await db.getImportedContactsCountByList(
                newList.id,
            );
            await db.updateCampaign({
                ...campaign,
                workspace_id: workspaceId,
                id: campaign.id,
                lead_info: campaign.lead_info,
                lead_count: updatedLeadCount,
            });
        }

        if (body.leadSource === "ABM") {
            const previousIncludeListId =
                campaign.lead_info.include?.domains?.listId;
            if (!previousIncludeListId) {
                throw new ApiError({
                    status: 400,
                    message: "Invalid campaign",
                });
            }

            const prevList = await getList(workspaceId, previousIncludeListId);
            if (!prevList) {
                logger.error("Previous list not found", {
                    campaignId,
                    workspaceId,
                    previousIncludeListId,
                });
                throw new ApiError({
                    status: 404,
                    message: "Invalid campaign",
                });
            }

            const newList = await createList({
                name: body.listName,
                type: prevList.type ?? "DOMAIN",
                workspace_id: workspaceId,
                mapped_columns: prevList.mapped_columns ?? null,
                custom_fields: prevList.custom_fields ?? null,
            });

            await db.copyImportedDomainsToNewList(
                previousIncludeListId,
                newList.id,
            );

            await processDomainImport(
                { data: body.includeData, headers: body.includeHeaders },
                workspaceId,
                newList.id,
            );

            const previousExcludeListId =
                campaign.lead_info.exclude?.domains?.listId;
            let newExcludeListId: string | null = null;
            if (body.excludeData && body.excludeHeaders) {
                let prevList: ListRow | null = null;
                if (previousExcludeListId) {
                    prevList = await getList(
                        workspaceId,
                        previousExcludeListId,
                    );
                }

                const listName = await getNewListName({
                    workspace_id: workspaceId,
                    name: prevList?.name ?? `${campaign.name} Exclusion list`,
                });

                const newExcludeList = await createList({
                    name: listName,
                    type: prevList?.type ?? "DOMAIN",
                    workspace_id: workspaceId,
                    mapped_columns: prevList?.mapped_columns ?? null,
                    custom_fields: prevList?.custom_fields ?? null,
                });

                if (prevList) {
                    await db.copyImportedDomainsToNewList(
                        prevList.id,
                        newExcludeList.id,
                    );
                }

                await processDomainImport(
                    { data: body.excludeData, headers: body.excludeHeaders },
                    workspaceId,
                    newExcludeList.id,
                );
                newExcludeListId = newExcludeList.id;
            }

            campaign.lead_info.include!.domains!.listId = newList.id;
            if (newExcludeListId) {
                campaign.lead_info.exclude = {
                    domains: {
                        listId: newExcludeListId,
                        type: "CSV",
                    },
                };
            }

            await db.updateCampaign({
                ...campaign,
                workspace_id: workspaceId,
                id: campaign.id,
                lead_info: campaign.lead_info,
            });

            const newAccountQuantity = await db.getCampaignAccountQuantity(
                newList.id,
                newExcludeListId ?? undefined,
            );

            if (newAccountQuantity) {
                await db.updateCampaign({
                    id: campaignId,
                    workspace_id: workspaceId,
                    account_quantity: newAccountQuantity,
                });

                logger.info(
                    "Updated account_quantity after adding domains to ABM campaign",
                    {
                        campaignId,
                        newAccountQuantity,
                        includedDomainListId: newList.id,
                        excludedDomainListId: newExcludeListId ?? undefined,
                    },
                );
            }
        }

        if (
            campaign.status === campaignStatus.Values.Completed &&
            body.shouldResumeCampaign
        ) {
            logger.info("Resuming completed campaign with new leads", {
                campaignId,
            });

            await db.updateCampaign({
                id: campaignId,
                workspace_id: workspaceId,
                status: campaignStatus.Values.Running,
            });
        }

        const message =
            campaign.status === campaignStatus.Values.Completed &&
            body.shouldResumeCampaign
                ? "Campaign resumed and new leads are being added"
                : "New leads are being added to the campaign";

        return {
            message: message,
            newLeadsCount: 0,
        };
    } catch (error) {
        logger.error("Error adding leads to campaign", {
            error,
            campaignId,
            workspaceId,
            // body,
        });

        throw new ApiError({
            status: 500,
            message: "Failed to add leads to campaign",
        });
    }
}

const ALL_WEEKDAYS = [
    weekday.Values.Mon,
    weekday.Values.Tue,
    weekday.Values.Wed,
    weekday.Values.Thu,
    weekday.Values.Fri,
    weekday.Values.Sat,
    weekday.Values.Sun,
] as const;

const REST_DAY_TO_WEEKDAY: Record<string, (typeof ALL_WEEKDAYS)[number]> = {
    MON: weekday.Values.Mon,
    TUE: weekday.Values.Tue,
    WED: weekday.Values.Wed,
    THU: weekday.Values.Thu,
    FRI: weekday.Values.Fri,
    SAT: weekday.Values.Sat,
    SUN: weekday.Values.Sun,
};

export async function createIntentCampaign(
    body: CreateIntentCampaignBody,
    workspace: WorkspaceRow,
    user: User,
): Promise<CampaignRow> {
    const workspaceId = workspace.id;
    const { intent_config, seller_persona_id, status } = body;

    const restWeekdaySet = new Set(
        intent_config.rest_days
            .map((day) => REST_DAY_TO_WEEKDAY[day])
            .filter(Boolean),
    );
    const sendingSchedule = ALL_WEEKDAYS.filter((d) => !restWeekdaySet.has(d));

    const defaultBaseName = `LinkedIn Intent Search - ${intent_config.keywords[0]}`;
    const campaignName = await db.getNewCampaignName({
        name: body.name || defaultBaseName,
        workspace_id: workspaceId,
    });

    const sellerPersonas = await db.getSellerPersonasWithMailboxes(workspaceId);
    const selectedPersona = seller_persona_id
        ? sellerPersonas.find((p) => p.id === seller_persona_id)
        : sellerPersonas.find(
              (p) => (p.linkedin_accounts?.length ?? 0) > 0,
          ) || sellerPersonas[0];

    if (seller_persona_id && !selectedPersona) {
        throw new ApiError({
            status: 400,
            message: "Selected seller persona does not belong to this workspace",
        });
    }

    const emptyOffer: CampaignOffer = {
        details: "",
        cta_text: null,
        cta_url: null,
        benefits: null,
        social_proof: null,
        speaker_information: null,
        event_location_and_timing: null,
        event_information: null,
        embed_image_url: null,
        attach_file_url: null,
        buyer_personas: [],
        social_proof_points: [],
        description: null,
    };

    const newCampaign = await db.insertCampaign({
        name: campaignName,
        status,
        workspace_id: workspaceId,
        type: campaignType.Values.LINKEDIN_INTENT_SEARCH,
        intent_config,
        safety_paused_until: null,
        offer: [emptyOffer, emptyOffer, emptyOffer, emptyOffer],
        lead_count: 0,
        account_quantity: null,
        recipient_timezone: campaignRecipientTimezoneSetting.Values.Automatic,
        lead_info: { type: "New" },
        sending_schedule: sendingSchedule,
        add_video_to_emails: [false, false, false, false],
        custom_signature: null,
        auto_purchase_bundle_credit: false,
        performance_tracking_enabled: true,
        unsubscribe_type: UnsubscribeType.Signature,
        campaign_owners: user.email ? [user.email] : [],
        started_at:
            status === campaignStatus.Values.Running
                ? dayjs().toISOString()
                : null,
        metadata: {
            wizard: {
                visitedSteps: requiredCampaignWizardSteps,
                lastVisitedStep: "launch-campaign",
                steps: {
                    buyerPersonas: { status: genericStatus.Values.Success },
                    leadFitAnalysis: {
                        status: genericStatus.Values.Ready,
                        leads: [],
                        signals: [],
                        leadsCount: "0",
                    },
                    emails: {
                        status: genericStatus.Values.Ready,
                        emailSequences: [],
                    },
                    video: {
                        preview: { status: genericStatus.Values.Ready },
                    },
                    accountFitAnalysis: {
                        status: genericStatus.Values.Ready,
                        companies: [],
                    },
                    abTesting: { preview: {} },
                    responseHandling: {
                        rules: DEFAULT_RESPONSE_HANDLING_RULES,
                        enableResponseHandling: false,
                    },
                },
            },
        },
    });

    if (selectedPersona) {
        await db.upsertCampaignSellerPersonas([
            {
                campaign_id: newCampaign.id,
                seller_persona_id: selectedPersona.id,
            },
        ]);
    }

    const companyDetail = await getCompanyDetail(workspaceId);
    if (companyDetail) {
        await db.insertCampaignCompany({
            company_name: companyDetail.company_name,
            company_url: companyDetail.company_website,
            company_overview: companyDetail.company_overview ?? null,
            workspace_id: workspaceId,
            campaign_id: newCampaign.id,
            buyer_personas: [],
            locations: intent_config.target_countries,
            keywords: intent_config.keywords,
            fit_scoring_filters: null,
            include_similar_titles: true,
            job_seniorities: [],
        });
    }

    return newCampaign;
}
