import { createSupabaseServiceClient } from "@/server/services/supabase";
import { PostgresErrorCode } from "@/server/services/supabase/errors";
import { z } from "zod";
import log from "@/server/utils/log";
import { ApiError, HTTP_CODES } from "@/common/models/api/ApiError";
import { splitIntoChunks } from "@/server/utils/array";
import { executeAllSettled } from "@/common/utils/promise";
import { getPagination } from "@/server/utils/pagination";
import { getAllWorkspacesBySubscription } from "@/server/components/workspaces/database";
import { sendCampaignsBatchResumeNotification } from "@/server/services/notifications/campaign-notifications";
import {
    BuyerPersona,
    CampaignAccountFitAnalysis,
    CampaignCompanyInsert,
    CampaignCompanyRow,
    CampaignCompanyUpdate,
    CampaignInsert,
    CampaignLeadInfo,
    CampaignOffer,
    CampaignRow,
    CampaignRowWithSellerPersonas,
    CampaignRowLightweight,
    CampaignSellerPersonaInsert,
    campaignSellerPersonaInsert,
    CampaignSellerPersonaRow,
    campaignSellerPersonaRow,
    campaignStatus,
    CampaignType,
    CampaignUpdate,
    contactNextAction,
    CTAPreferenceType,
    EmailPromptInsert,
    EmailPromptRow,
    emailPromptsType,
    EmailPromptUpdate,
    emailStatus,
    EnabledEmailPromptIds,
    IntentConfig,
    SellerPersonaInsert,
    sellerPersonaInsert,
    SellerPersonaRow,
    sellerPersonaRow,
    SellerPersonaUpdate,
    sellerPersonaUpdate,
    WithId,
    CampaignOrganizationInsert,
    CampaignOrganizationRow,
    CampaignContactInsert,
    Json,
} from "@reachpilot-ai/db";
import { CampaignRowWithRelationships } from "@/common/models/api/campaigns/relationships";
import {
    sellerPersonaRowWithMailboxes,
    SellerPersonaRowWithMailboxes,
} from "@/common/models/api/sellerPersonas/relationships";
import { PaginationSearchParam } from "@/common/models/common";
import pg from "@/server/services/db";
import { Tuple } from "@/common/utils/types";
import db from "@/server/services/db";
import {
    DeletePersonaFromOfferBody,
    StopSequenceForLeadBody,
} from "@/common/models/api/campaigns/generate";
import dayjs from "@/common/utils/dayjs";
import config from "@/server/config";
import axios, { AxiosInstance } from "axios";
import { EmailSentiment } from "@reachpilot-ai/db/src/types/knex";

interface Record {
    name: string;
    workspace_id: string;
    list_id: string;
}

interface ContactOrganization {
    name?: string;
    website_url?: string;
}

interface ContactData {
    city?: string;
    company_name?: string;
    organization?: ContactOrganization;
    country?: string;
    email?: string;
    facebook_url?: string;
    first_name?: string;
    github_url?: string;
    headline?: string;
    last_name?: string;
    linkedin_url?: string;
    name?: string;
    phone_number?: string;
    photo_url?: string;
    state?: string;
    title?: string;
    twitter_url?: string;
    website_url?: string;
}

interface ContactWithData {
    contacts: ContactData;
}

const apiAxios: AxiosInstance = axios.create({
    baseURL: config.linkedIn.apiUrl || undefined,
});

apiAxios.interceptors.request.use((requestConfig) => {
    requestConfig.headers = requestConfig.headers || {};
    requestConfig.headers["x-api-key"] = config.linkedIn.xApiKey || "";
    requestConfig.headers["Content-Type"] = "application/json";
    return requestConfig;
});

apiAxios.interceptors.response.use(
    (response) => response,
    (error) => {
        log.error("API request failed", {
            error: error.message,
            status: error.response?.status,
            data: error.response?.data,
            url: error.config?.url,
        });
        return Promise.reject(error);
    },
);

async function callCampaignResumeAPI(campaignId: string): Promise<void> {
    try {
        const response = await apiAxios.post(
            `v1/campaigns/${campaignId}/resume`,
            {
                campaignId,
                resumedAt: new Date().toISOString(),
                source: "auto-resume-process",
            },
        );

        log.info("Successfully called campaign resume API", {
            campaignId,
            responseStatus: response.status,
            responseData: response.data,
        });
    } catch (error) {
        log.error("Failed to call campaign resume API", {
            campaignId,
            error: error instanceof Error ? error.message : String(error),
        });
        throw error;
    }
}

export async function insertCampaign(
    campaign: CampaignInsert,
): Promise<CampaignRow> {
    const supabase = createSupabaseServiceClient();
    const result = await supabase
        .from("campaigns")
        // Type mismatch between app types and Supabase types for campaign status enum
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        .insert(campaign as any)
        .select()
        .single();

    if (result.error) {
        log.error("Error inserting campaign", {
            error: result.error,
            campaign,
        });
        throw result.error;
    }

    // @ts-expect-error json
    return result.data;
}

/*
 * Returns either the same campaign name if not taken, or a new campaign name
 * Which is the original one incremented up to the campaign count
 */
export async function getNewCampaignName(
    campaign: Pick<CampaignInsert, "workspace_id" | "name">,
) {
    let newName = campaign.name;

    const supabase = createSupabaseServiceClient();

    const { data: campaigns, error } = await supabase
        .from("campaigns")
        .select("name")
        .eq("workspace_id", campaign.workspace_id)
        .ilike("name", `${campaign.name}%`);

    if (error) {
        log.error("Error getting campaigns for new campaign name", {
            error,
            campaign,
        });
        throw error;
    }

    if (campaigns.length === 0) {
        return newName;
    }

    let lastCampaignNumber: number | null = null;

    campaigns.forEach((campaign) => {
        const match = campaign.name.match(/\(([0-9]*)\)/);
        if (match) {
            if (!lastCampaignNumber || Number(match[1]) > lastCampaignNumber) {
                lastCampaignNumber = Number(match[1]);
            }
        }
    });

    if (lastCampaignNumber) {
        newName = campaign.name.replace(/\(([0-9]*)\)/, "");
        // Remove the extra space between the original name and the number
        if (newName.endsWith(" ")) {
            newName = newName.slice(0, -1);
        }
        newName = `${newName} (${lastCampaignNumber + 1})`;
    } else {
        newName = `${campaign.name} (1)`;
    }

    return newName;
}

export async function updateCampaign(
    campaign: Partial<CampaignRow> & { id: string; workspace_id: string },
) {
    const supabase = createSupabaseServiceClient();
    const MAX_RETRIES = 3;
    let retryCount = 0;
    let lastError: Error | unknown = null;

    while (retryCount < MAX_RETRIES) {
        try {
            const { data, error } = await supabase
                .from("campaigns")
                .update({
                    intro_video_url: campaign.intro_video_url,
                    lead_count: campaign.lead_count,
                    metadata: campaign.metadata,
                    name: campaign.name,
                    offer: campaign.offer,
                    pitch_video_url: campaign.pitch_video_url,
                    video_landing_page_id: campaign.video_landing_page_id,
                    add_video_to_emails: campaign.add_video_to_emails,
                    recipient_timezone: campaign.recipient_timezone,
                    // Type mismatch between app types and Supabase types for campaign status enum
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    status: campaign.status as any,
                    updated_at: campaign.updated_at ?? new Date().toISOString(),
                    url_submitted: campaign.url_submitted,
                    created_at: campaign.created_at,
                    type: campaign.type as unknown as CampaignType,
                    exclude_leads_from_campaign_ids:
                        campaign.exclude_leads_from_campaign_ids,
                    campaign_owners: campaign.campaign_owners,
                    sending_schedule: campaign.sending_schedule,
                    enabled_prompt_ids: campaign.enabled_prompt_ids,
                    lead_info:
                        campaign.lead_info as unknown as CampaignLeadInfo,
                    account_fit_analysis: campaign.account_fit_analysis,
                    auto_purchase_bundle_credit:
                        campaign.auto_purchase_bundle_credit,
                    credit_limit: campaign.credit_limit,
                    account_quantity: campaign.account_quantity,
                    performance_tracking_enabled:
                        campaign.performance_tracking_enabled,
                    unsubscribe_type: campaign.unsubscribe_type,
                    pause_reason: campaign.pause_reason,
                    custom_signature: campaign.custom_signature,
                    email_count_per_lead: campaign.email_count_per_lead,
                    day_count_between_emails: campaign.day_count_between_emails,
                    enable_email_ramp_up: campaign.enable_email_ramp_up,
                    ...(campaign.intent_config !== undefined && {
                        intent_config: campaign.intent_config as Json,
                    }),
                    ...(campaign.safety_paused_until !== undefined && {
                        safety_paused_until: campaign.safety_paused_until,
                    }),
                })
                .eq("id", campaign.id)
                .eq("workspace_id", campaign.workspace_id)
                .select()
                .single();

            if (error) {
                const nameTaken =
                    error.code === PostgresErrorCode.UNIQUE_CONSTRAINT;
                if (nameTaken) {
                    throw new ApiError({
                        status: HTTP_CODES.HTTP_CLIENT_ERROR,
                        validationErrors: [
                            {
                                path: ["name"],
                                message:
                                    "A campaign with that name already exists",
                                code: "custom",
                            },
                        ],
                    });
                }
                throw error;
            }

            return data;
        } catch (err: unknown) {
            lastError = err;

            // Check if it's a network error (fetch failed)
            const isNetworkError =
                err instanceof Error && err.message.includes("fetch failed");

            if (isNetworkError && retryCount < MAX_RETRIES - 1) {
                // Exponential backoff
                const delay = Math.pow(2, retryCount) * 1000;
                log.warn(
                    `Network error, retrying in ${delay}ms (attempt ${retryCount + 1}/${MAX_RETRIES})`,
                    {
                        error: err,
                        campaign: campaign.id,
                        retryCount: retryCount + 1,
                    },
                );

                await new Promise((resolve) => setTimeout(resolve, delay));
                retryCount++;
            } else {
                // Either not a network error or last retry attempt
                log.error("Error updating campaign", {
                    error: err,
                    campaign: campaign.id,
                    retryAttempts: retryCount,
                });
                throw err;
            }
        }
    }

    // This should only be reached if all retries failed
    log.error("Failed to update campaign after maximum retry attempts", {
        error: lastError,
        campaign: campaign.id,
        maxRetries: MAX_RETRIES,
    });
    throw lastError;
}

export async function updateCampaignMetadataPath(
    id: string,
    jsonPath: string,
    value: unknown,
) {
    try {
        const pathArray = jsonPath.split(".").map((segment) => segment.trim());

        const updatedCampaign = await db("campaigns")
            .update({
                metadata: db.raw(
                    `jsonb_set(metadata, ?::text[], ?::jsonb, true)`,
                    [pathArray, JSON.stringify(value)],
                ),
            })
            .where("id", "=", id)
            .returning("*");

        return updatedCampaign[0] as WithId<CampaignRow>;
    } catch (error) {
        log.error("Error updating campaign metadata path", {
            error,
            id,
            jsonPath,
        });
        throw error;
    }
}

export async function getCampaignContacts(
    id: string,
    workspaceId: string,
    pagination?: PaginationSearchParam,
    sentiments?: string,
) {
    const supabase = createSupabaseServiceClient();

    let query = supabase
        .from("campaign_contacts")
        .select("*, contacts!inner(*)", { count: "exact" })
        .eq("workspace_id", workspaceId)
        .eq("campaign_id", id);

    if (pagination) {
        const { from, to } = getPagination(
            parseInt(pagination.page),
            parseInt(pagination.page_size),
        );

        query = query.range(from, to - 1);
    }

    const { data, error } = await query;

    if (error) {
        log.error("Error getting campaign contacts", {
            error,
            campaign_id: id,
            workspace_id: workspaceId,
        });
        throw error;
    }

    const contactIds = data.map((c) => c.contact_id);

    if (contactIds.length === 0) {
        return { contacts: [], count: 0 };
    }

    let emailQuery = supabase
        .from("emails")
        .select("contact_id, sentiments")
        .in("contact_id", contactIds);

    if (sentiments && sentiments !== "All") {
        emailQuery = emailQuery.contains("sentiments", [sentiments]);
    }

    const { data: emailData, error: emailError } = await emailQuery;

    if (emailError) {
        log.error("Error fetching email sentiments", {
            error: emailError,
            campaign_id: id,
            workspace_id: workspaceId,
        });
        throw emailError;
    }

    const filteredContacts = data
        .filter((contact) =>
            emailData.some((email) => email.contact_id === contact.contact_id),
        )
        .map((contact) => {
            const email = emailData.find(
                (email) => email.contact_id === contact.contact_id,
            );
            const sentiments = email ? email.sentiments : null;

            return {
                city: contact.contacts.city,
                company_name: (contact.contacts.company_name ||
                    // @ts-expect-error json
                    contact.contacts.organization?.name ||
                    null) as string | null,
                // @ts-expect-error json
                company_url: (contact.contacts.organization?.website_url ||
                    null) as string | null,
                country: contact.contacts.country,
                email:
                    contact.contacts.email === "email_not_unlocked@domain.com"
                        ? null
                        : contact.contacts.email,
                facebook_url: contact.contacts.facebook_url,
                first_name: contact.contacts.first_name,
                github_url: contact.contacts.github_url,
                headline: contact.contacts.headline,
                last_name: contact.contacts.last_name,
                linkedin_url: contact.contacts.linkedin_url,
                name: contact.contacts.name,
                phone_number: contact.contacts.phone_number,
                photo_url: contact.contacts.photo_url,
                state: contact.contacts.state,
                title: contact.contacts.title,
                twitter_url: contact.contacts.twitter_url,
                website_url: contact.contacts.website_url,
                sentiments,
            };
        });

    return {
        contacts: filteredContacts,
        count: filteredContacts.length ?? 0,
    };
}

export async function upsertCampaignSellerPersonas(
    personas: CampaignSellerPersonaInsert[],
): Promise<CampaignSellerPersonaRow[]> {
    const supabase = createSupabaseServiceClient();

    const parsed = z.array(campaignSellerPersonaInsert).safeParse(personas);

    if (parsed.error) {
        throw parsed.error;
    }

    const result = await supabase
        .from("campaign_seller_personas")
        .upsert(parsed.data, { ignoreDuplicates: true })
        .select();

    if (result.error) {
        log.error("Error upserting campaign_seller_personas", {
            error: result.error,
            personas: parsed.data,
        });
        throw result.error;
    }

    return result.data;
}

export async function getCampaignCompany(
    campaignId: string,
): Promise<CampaignCompanyRow | null> {
    const supabase = createSupabaseServiceClient();

    const result = await supabase
        .from("campaign_companies")
        .select()
        .eq("campaign_id", campaignId)
        .maybeSingle();

    if (result.error) {
        log.error("Error getting campaign_company", {
            error: result.error,
            campaign_id: campaignId,
        });
        throw result.error;
    }

    return result.data as CampaignCompanyRow | null;
}

export async function insertCampaignCompany(
    campaignCompany: CampaignCompanyInsert,
): Promise<CampaignCompanyRow> {
    const supabase = createSupabaseServiceClient();

    const result = await supabase
        .from("campaign_companies")
        .insert({
            workspace_id: campaignCompany.workspace_id,
            campaign_id: campaignCompany.campaign_id,
            company_name: campaignCompany.company_name,
            company_url: campaignCompany.company_url,
            company_overview: campaignCompany.company_overview,
            products: campaignCompany.products,
            buyer_personas: campaignCompany.buyer_personas,
            job_titles: campaignCompany.job_titles,
            industries: campaignCompany.industries,
            company_sizes: campaignCompany.company_sizes,
            locations: campaignCompany.locations,
            organization_locations: campaignCompany.organization_locations,
            keywords: campaignCompany.keywords,
            product_description: campaignCompany.product_description,
            include_similar_titles: campaignCompany.include_similar_titles,
            job_seniorities: campaignCompany.job_seniorities,
        })
        .select()
        .single();

    if (result.error) {
        log.error("Error inserting campaign_company", {
            error: result.error,
        });
        throw result.error;
    }

    return result.data as CampaignCompanyRow;
}

export async function updateCampaignCompany(
    campaignCompany: CampaignCompanyUpdate & {
        id: string;
        workspace_id: string;
    },
): Promise<CampaignCompanyRow> {
    const supabase = createSupabaseServiceClient();

    const result = await supabase
        .from("campaign_companies")
        .update({
            company_name: campaignCompany.company_name,
            company_url: campaignCompany.company_url,
            products: campaignCompany.products,
            buyer_personas: campaignCompany.buyer_personas,
            job_titles: campaignCompany.job_titles,
            industries: campaignCompany.industries,
            company_sizes: campaignCompany.company_sizes,
            locations: campaignCompany.locations,
            organization_locations: campaignCompany.organization_locations,
            keywords: campaignCompany.keywords,
            product_description: campaignCompany.product_description,
            campaign_id: campaignCompany.campaign_id,
            created_at: campaignCompany.created_at,
            updated_at: campaignCompany.updated_at,
            id: campaignCompany.id,
            workspace_id: campaignCompany.workspace_id,
            company_overview: campaignCompany.company_overview,
            fit_scoring_filters: campaignCompany.fit_scoring_filters,
            include_similar_titles: campaignCompany.include_similar_titles,
            job_seniorities: campaignCompany.job_seniorities,
        })
        .eq("id", campaignCompany.id)
        .eq("workspace_id", campaignCompany.workspace_id)
        .select()
        .single();

    if (result.error) {
        log.error("Error updating campaign_company", {
            error: result.error,
            campaignCompany,
        });
        throw result.error;
    }

    return result.data as CampaignCompanyRow;
}

export async function insertSellerPersonas(
    personas: SellerPersonaInsert[],
): Promise<SellerPersonaRow[]> {
    const supabase = createSupabaseServiceClient();

    const { data: personaData, error: parseError } = z
        .array(sellerPersonaInsert)
        .safeParse(personas);

    if (parseError) {
        log.error("Error parsing seller_personas", {
            error: parseError,
            personas: personas,
        });
        throw parseError;
    }

    const result = await supabase
        .from("seller_personas")
        .upsert(personaData)
        .select();

    if (result.error) {
        log.error("Error inserting seller_personas", {
            error: result.error,
            personas: personaData,
        });
        throw result.error;
    }

    const parsed = z.array(sellerPersonaRow).safeParse(result.data);

    if (parsed.error) {
        throw parsed.error;
    }

    return parsed.data;
}

export async function updateSellerPersona(
    persona: SellerPersonaUpdate & { id: string; workspace_id: string },
): Promise<SellerPersonaRowWithMailboxes> {
    const supabase = createSupabaseServiceClient();

    const personaData = sellerPersonaUpdate.safeParse(persona);

    if (personaData.error) {
        throw personaData.error;
    }
    const updateData = personaData.data;

    const result = await supabase
        .from("seller_personas")
        .update(updateData)
        .eq("id", persona.id)
        .eq("workspace_id", persona.workspace_id)
        .select("*, mailboxes(*), linkedin_accounts(*)")
        .single();

    if (result.error) {
        log.error("Error updating seller_persona", {
            error: result.error,
            persona: personaData.data,
        });
        throw result.error;
    }

    const parsed = sellerPersonaRowWithMailboxes.safeParse(result.data);

    if (parsed.error) {
        throw parsed.error;
    }

    return parsed.data;
}

export async function getSellerPersona(
    id: string,
): Promise<SellerPersonaRow | null> {
    const supabase = createSupabaseServiceClient();
    const result = await supabase
        .from("seller_personas")
        .select()
        .eq("id", id)
        .maybeSingle();

    if (result.error) {
        log.error("Error getting seller_persona", {
            error: result.error,
            seller_persona_id: id,
        });
        throw result.error;
    }

    if (!result.data) {
        return null;
    }

    const parsed = sellerPersonaRow.safeParse(result.data);

    if (parsed.error) {
        throw parsed.error;
    }

    return parsed.data;
}

export async function getSellerPersonasWithMailboxes(
    workspaceId: string,
): Promise<SellerPersonaRowWithMailboxes[]> {
    const supabase = createSupabaseServiceClient();
    // Using left join (*) instead of inner join (!inner(*)) for mailboxes
    // This allows us to get seller personas even if they don't have mailboxes
    // which is important for LinkedIn campaigns that only need LinkedIn accounts
    const result = await supabase
        .from("seller_personas")
        .select("*, mailboxes(*), linkedin_accounts(*)")
        .eq("workspace_id", workspaceId);

    if (result.error) {
        log.error("Error getting seller_personas", {
            error: result.error,
            workspace_id: workspaceId,
        });
        throw result.error;
    }

    return result.data;
}

export async function getSellerPersonasList(
    ids: string[],
): Promise<SellerPersonaRowWithMailboxes[]> {
    const supabase = createSupabaseServiceClient();

    const result = await supabase
        .from("seller_personas")
        .select("*, mailboxes(*), linkedin_accounts(*)")
        .in("id", ids);

    if (result.error) {
        log.error("Error getting seller_personas", {
            error: result.error,
            seller_persona_ids: ids,
        });
        throw result.error;
    }

    return result.data;
}

export async function haveSellerPersonas(workspaceId: string) {
    const supabase = createSupabaseServiceClient();

    const result = await supabase
        .from("seller_personas")
        .select("*", { count: "exact", head: true })
        .eq("workspace_id", workspaceId);

    if (result.error) {
        log.error("Error getting seller_personas", {
            error: result.error,
            workspace_id: workspaceId,
        });
        throw result.error;
    }

    return (result.count ?? result?.data?.length) > 0;
}

export async function deleteCampaign(workspaceId: string, campaignId: string) {
    const supabase = createSupabaseServiceClient();
    if (!campaignId) {
        throw new ApiError({
            message: "Campaign not found",
            status: 404,
        });
    }

    const { data, error } = await supabase
        .from("campaigns")
        .delete()
        .eq("workspace_id", workspaceId)
        .eq("id", campaignId);

    if (error) {
        log.error("Error deleting campaign", {
            error: error,
            workspace_id: workspaceId,
            campaign_id: campaignId,
        });
        throw error;
    }

    return data;
}

export async function getCampaignSellerPersonas(
    workspaceId: string,
    campaignId: string,
) {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("campaign_seller_personas")
        .select("*")
        .eq("campaign_id", campaignId);

    if (error) {
        log.error("Error getting campaign_seller_personas", {
            error: error,
            workspace_id: workspaceId,
            campaign_id: campaignId,
        });
        throw error;
    }

    const parsed = z.array(campaignSellerPersonaRow).safeParse(data);

    if (parsed.error) {
        throw parsed.error;
    }

    return parsed.data;
}

export async function deleteCampaignSellerPersonas(campaignId: string) {
    const supabase = createSupabaseServiceClient();

    const { error } = await supabase
        .from("campaign_seller_personas")
        .delete()
        .eq("campaign_id", campaignId);

    if (error) {
        log.error("Error deleting campaign_seller_personas", {
            error: error,
            campaign_id: campaignId,
        });
        throw error;
    }
}

export async function getImportedContactsCountByList(
    listId: string,
): Promise<number> {
    const supabase = createSupabaseServiceClient();

    const { count, error } = await supabase
        .from("imported_contacts")
        .select("id", { count: "exact", head: true })
        .eq("list_id", listId);

    if (error) {
        log.error("Error getting imported contacts count by list", {
            error,
            listId,
        });
        throw error;
    }

    return count || 0;
}

async function runGetAllCampaignsQuery(
    workspaceId: string,
    excludeDrafts: boolean,
    selectFields: (string | ReturnType<typeof pg.raw>)[],
) {
    let query = pg("campaigns").where("campaigns.workspace_id", workspaceId);

    if (excludeDrafts) {
        query = query.where(
            "campaigns.status",
            "!=",
            campaignStatus.Values.Draft,
        );
    }

    return query
        .select(selectFields)
        .leftJoin(
            "campaign_seller_personas",
            "campaigns.id",
            "campaign_seller_personas.campaign_id",
        )
        .leftJoin(
            "seller_personas",
            "campaign_seller_personas.seller_persona_id",
            "seller_personas.id",
        )
        .groupBy("campaigns.id").orderByRaw(`CASE
            WHEN campaigns.status = 'Running' THEN 0
            WHEN campaigns.status = 'Draft' THEN 1
            ELSE 2
        END, campaigns.updated_at DESC`);
}

export async function getAllCampaigns(
    workspaceId: string,
    options?: { excludeDrafts?: boolean; lightweight?: boolean },
): Promise<CampaignRowWithSellerPersonas[] | CampaignRowLightweight[]> {
    const isLightweight = options?.lightweight ?? false;
    const excludeDrafts = options?.excludeDrafts ?? false;
    const primaryFields = isLightweight
        ? buildLightweightSelectFields
        : buildFullSelectFields;

    let results: unknown;
    try {
        results = await runGetAllCampaignsQuery(
            workspaceId,
            excludeDrafts,
            primaryFields,
        );
    } catch (error) {
        const pgCode = (error as { code?: string })?.code;
        if (pgCode === "42703") {
            // Fallback when intent_config/safety_paused_until migration has not been applied yet
            log.warn(
                "Missing intent columns on campaigns table; falling back to legacy select fields",
                { workspaceId },
            );
            const legacyFields = primaryFields.filter(
                (field) =>
                    field !== "campaigns.intent_config" &&
                    field !== "campaigns.safety_paused_until",
            );
            results = await runGetAllCampaignsQuery(
                workspaceId,
                excludeDrafts,
                legacyFields,
            );
        } else {
            throw error;
        }
    }

    const fullResults = results as unknown as (CampaignRow & {
        seller_personas: SellerPersonaRow[];
    })[];

    return fullResults.map(normalizeSellerPersonas);
}

const buildLightweightSelectFields: (string | ReturnType<typeof pg.raw>)[] = [
    "campaigns.id",
    "campaigns.workspace_id",
    "campaigns.created_at",
    "campaigns.lead_count",
    "campaigns.name",
    "campaigns.status",
    "campaigns.pause_reason",
    "campaigns.updated_at",
    "campaigns.recipient_timezone",
    "campaigns.type",
    "campaigns.started_at",
    "campaigns.ended_at",
    "campaigns.sending_schedule",
    "campaigns.performance_tracking_enabled",
    "campaigns.intent_config",
    "campaigns.safety_paused_until",
    pg.raw(`
            json_build_object(
                'wizard',
                json_build_object(
                    'visitedSteps', campaigns.metadata->'wizard'->'visitedSteps',
                    'lastVisitedStep', campaigns.metadata->'wizard'->'lastVisitedStep',
                    'reviewNoteShown', campaigns.metadata->'wizard'->'reviewNoteShown'
                )
            ) as metadata
        `),
    pg.raw(
        `json_agg(json_build_object('id', seller_personas.id)) as seller_personas`,
    ),
];

const buildFullSelectFields: (string | ReturnType<typeof pg.raw>)[] = [
    "campaigns.id",
    "campaigns.workspace_id",
    "campaigns.created_at",
    "campaigns.lead_count",
    "campaigns.name",
    "campaigns.offer",
    "campaigns.pitch_video_url",
    "campaigns.intro_video_url",
    "campaigns.video_landing_page_id",
    "campaigns.status",
    "campaigns.pause_reason",
    "campaigns.updated_at",
    "campaigns.url_submitted",
    "campaigns.recipient_timezone",
    "campaigns.type",
    "campaigns.exclude_leads_from_campaign_ids",
    "campaigns.campaign_owners",
    "campaigns.started_at",
    "campaigns.ended_at",
    "campaigns.sending_schedule",
    "campaigns.enabled_prompt_ids",
    "campaigns.lead_info",
    "campaigns.performance_tracking_enabled",
    "campaigns.unsubscribe_type",
    "campaigns.intent_config",
    "campaigns.safety_paused_until",
    pg.raw(
        "json_build_object('wizard', campaigns.metadata->'wizard') as metadata",
    ),
    pg.raw(
        `json_agg(json_build_object('id', seller_personas.id)) as seller_personas`,
    ),
];

function normalizeSellerPersonas<
    T extends { seller_personas: SellerPersonaRow[] },
>(row: T): T {
    return {
        ...row,
        seller_personas:
            row.seller_personas[0] === null ? [] : row.seller_personas,
    };
}

export async function getAllCampaignsFromTransactions(
    subscriptionId: string,
    startDate: string,
    endDate: string,
) {
    try {
        const result = await pg("credit_usage_transactions")
            .count("id")
            .where("subscription_id", subscriptionId)
            .where("created_at", ">=", startDate)
            .where("created_at", "<=", endDate)
            .where("credit_type", "campaign_credits");

        return Number(result[0].count ?? 0);
    } catch (error) {
        log.error("Error fetching campaigns used in timeframe", {
            error,
            subscriptionId,
            startDate,
            endDate,
        });

        throw error;
    }
}

export async function getCampaignsInWorkspaces(workspaceIds: string[]) {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("campaigns")
        .select("id")
        .in("workspace_id", workspaceIds);

    if (error) {
        log.error("Error getting campaigns in workspaces", {
            error: error,
            workspace_ids: workspaceIds,
        });
        throw error;
    }

    return data;
}

export async function getCampaign(workspaceId: string, campaignId: string) {
    const supabase = createSupabaseServiceClient();
    const { data, error } = await supabase
        .from("campaigns")
        .select(
            "*, seller_personas(*, mailboxes(*),linkedin_accounts(*)), campaign_companies(*)",
        )
        .eq("workspace_id", workspaceId)
        .eq("id", campaignId)
        .maybeSingle();
    if (error) {
        log.error("Error getting campaign", {
            error: error,
            workspace_id: workspaceId,
            campaign_id: campaignId,
        });
        throw error;
    }

    if (!data) {
        return null;
    }

    const transformedData = {
        campaign_company: data.campaign_companies[0] as CampaignCompanyRow,
        created_at: data.created_at,
        lead_count: data.lead_count,
        recipient_timezone: data.recipient_timezone,
        id: data.id,
        metadata: data.metadata as CampaignRow["metadata"],
        name: data.name,
        offer: data.offer as [
            CampaignOffer,
            CampaignOffer,
            CampaignOffer,
            CampaignOffer,
        ],
        seller_personas: data.seller_personas,
        // Type conversion from Supabase types to app types for campaign status enum
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        status: data.status as any,
        updated_at: data.updated_at,
        url_submitted: data.url_submitted,
        workspace_id: data.workspace_id,
        intro_video_url: data.intro_video_url,
        pitch_video_url: data.pitch_video_url,
        video_landing_page_id: data.video_landing_page_id,
        add_video_to_emails: data.add_video_to_emails as Tuple<boolean, 4>,
        type: data.type,
        exclude_leads_from_campaign_ids: data.exclude_leads_from_campaign_ids,
        campaign_owners: data.campaign_owners,
        started_at: data.started_at,
        ended_at: data.ended_at,
        sending_schedule: data.sending_schedule,
        enabled_prompt_ids: data.enabled_prompt_ids as EnabledEmailPromptIds,
        lead_info: data.lead_info as CampaignLeadInfo,
        account_fit_analysis:
            data.account_fit_analysis as CampaignAccountFitAnalysis,
        auto_purchase_bundle_credit: Boolean(data.auto_purchase_bundle_credit),
        credit_limit: Number(data.credit_limit),
        auto_purchased_credits: data.auto_purchased_credits,
        performance_tracking_enabled: data.performance_tracking_enabled,
        account_quantity: data.account_quantity,
        unsubscribe_type: data.unsubscribe_type,
        custom_signature: data.custom_signature,
        deep_research_enabled: data.deep_research_enabled ?? true,
        freeform_target_audience: data.freeform_target_audience || null,
        freeform_sample_subject: data.freeform_sample_subject || null,
        freeform_sample_body: data.freeform_sample_body || null,
        freeform_context_description: data.freeform_context_description || null,
        is_freeform_campaign: data.is_freeform_campaign ?? false,
        pause_reason: data.pause_reason || null,
        email_count_per_lead: data.email_count_per_lead,
        day_count_between_emails: data.day_count_between_emails,
        enable_email_ramp_up: data.enable_email_ramp_up,
        intent_config: (data.intent_config as IntentConfig | null) ?? null,
        safety_paused_until: data.safety_paused_until ?? null,
    } satisfies CampaignRowWithRelationships;

    return transformedData;
}

export async function getCampaignById(id: string) {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("campaigns")
        .select("*")
        .eq("id", id)
        .maybeSingle();

    if (error) {
        log.error("Error getting campaign by id", {
            error: error,
            id: id,
        });
        throw error;
    }

    return data;
}

export async function getCampaignsWithStatus(workspaceId: string) {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase.rpc("get_campaign_list_with_stats", {
        workspaceid: workspaceId,
    });

    if (error) {
        log.error("Error getting campaign_list_with_stats", {
            error: error,
            workspace_id: workspaceId,
        });
        throw error;
    }

    return data;
}

export async function getEnhancedCampaignsWithStatus(workspaceId: string) {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase.rpc("get_enhanced_campaign_stats", {
        workspaceid: workspaceId,
    });

    if (error) {
        log.error("Error getting enhanced_campaign_stats", {
            error: error,
            workspace_id: workspaceId,
        });
        throw error;
    }

    return data;
}

export async function getEnhancedCampaignStatsForCampaign(
    workspaceId: string,
    campaignId: string,
) {
    const supabase = createSupabaseServiceClient();
    const { data, error } = await supabase.rpc(
        "get_single_enhanced_campaign_stats",
        {
            workspaceid: workspaceId,
            campaignid: campaignId,
        },
    );
    if (error) {
        log.error("Error getting enhanced_campaign_stats for campaign", {
            error: error,
            workspace_id: workspaceId,
            campaign_id: campaignId,
        });
        throw error;
    }
    if (!data || data.length === 0) {
        return null;
    }
    return data[0];
}

export async function importDomains(dataArray: Record[]): Promise<{
    success: boolean;
    totalProcessed: number;
    successfullyUpserted: number;
    duplicates: number;
    totalChunks: number;
    failedChunks: number;
}> {
    const supabase = createSupabaseServiceClient();
    log.info(`Starting domain import with ${dataArray.length} records`);

    const chunks = splitIntoChunks(dataArray, 1000);
    log.info(`Split into ${chunks.length} chunks of max size 1000`);

    try {
        let totalSuccessfullyUpserted = 0;
        const totalDuplicates = 0;

        interface ImportError {
            chunk: number;
            code?: string;
            // Message is not required anymore
        }

        const importErrors: ImportError[] = [];

        const results = await executeAllSettled(chunks, async (chunk) => {
            const chunkIndex = chunks.indexOf(chunk);
            log.info(
                `Processing chunk ${chunkIndex + 1}/${chunks.length} with ${chunk.length} domains`,
            );

            try {
                const result = await supabase
                    .from("imported_domains")
                    .upsert(chunk, {
                        onConflict: "list_id,name,workspace_id",
                        ignoreDuplicates: true,
                    });

                if (result.error) {
                    const errorInfo = {
                        chunk: chunkIndex + 1,
                        code: result.error.code,
                    };
                    importErrors.push(errorInfo);

                    log.error({
                        message: `Failed to import domains chunk ${chunkIndex + 1}`,
                        chunkSize: chunk.length,
                        chunkIndex: chunkIndex + 1,
                        errorCode: result.error.code || "unknown",
                    });
                    throw result.error;
                }

                // For Supabase upsert with ignoreDuplicates, we can't reliably
                // count inserted vs duplicates, so we'll just log the chunk size
                log.info(
                    `Successfully processed chunk ${chunkIndex + 1}/${chunks.length} with ${chunk.length} domains`,
                );

                // For now, assume all were processed successfully
                totalSuccessfullyUpserted += chunk.length;

                return result;
            } catch (err) {
                // Capture minimal error information, no details
                const errorInfo = {
                    chunk: chunkIndex + 1,
                    code: "internal_error",
                };
                importErrors.push(errorInfo);

                log.error({
                    message: `Failed to process chunk ${chunkIndex + 1}`,
                    chunkIndex: chunkIndex + 1,
                });

                throw err;
            }
        });

        const failedChunks = results.filter(
            (result) => result.status === "rejected",
        ).length;

        // Log a clear error summary
        if (importErrors.length > 0) {
            log.error({
                message: `IMPORT ERRORS: ${importErrors.length} errors occurred during import`,
                errorCount: importErrors.length,
                // Don't include detailed error info that might contain sensitive data
            });
        }

        if (failedChunks > 0) {
            results.forEach((result, index) => {
                if (result.status === "rejected") {
                    log.error({
                        message: `Failed import in chunk ${index + 1}`,
                        chunkIndex: index + 1,
                    });
                }
            });

            log.warn({
                message: `Completed domain import with some failures`,
                totalChunks: chunks.length,
                failedChunks,
                totalRecords: dataArray.length,
                successfullyUpserted: totalSuccessfullyUpserted,
            });
        } else {
            log.info({
                message: `Successfully completed domain import`,
                totalChunks: chunks.length,
                totalRecords: dataArray.length,
                successfullyUpserted: totalSuccessfullyUpserted,
            });
        }

        return {
            success: failedChunks === 0,
            totalProcessed: dataArray.length,
            successfullyUpserted: totalSuccessfullyUpserted,
            duplicates: totalDuplicates,
            totalChunks: chunks.length,
            failedChunks,
        };
    } catch (error) {
        log.error({
            message: "Failed to import domains - critical error",
            error,
            recordCount: dataArray.length,
        });

        return {
            success: false,
            totalProcessed: 0,
            successfullyUpserted: 0,
            duplicates: 0,
            totalChunks: chunks.length,
            failedChunks: chunks.length,
        };
    }
}

export async function updateBuyerPersonaTraits(
    workspaceId: string,
    campaignCompanyId: string,
    updatedBuyerPersonas: BuyerPersona[],
) {
    const supabase = createSupabaseServiceClient();

    try {
        const { data, error } = await supabase
            .from("campaign_companies")
            .update({ buyer_personas: updatedBuyerPersonas })
            .eq("workspace_id", workspaceId)
            .eq("id", campaignCompanyId);

        if (error) {
            log.error("Error updating buyer personas", {
                error: error,
                workspace_id: workspaceId,
                campaignCompanyId: campaignCompanyId,
            });
            throw error;
        }

        log.info("Buyer personas updated successfully", {
            workspace_id: workspaceId,
            campaignCompanyId: campaignCompanyId,
        });

        return data;
    } catch (error) {
        log.error("Error in updateBuyerPersonaTraits", { error });
        throw error;
    }
}

export async function getCampaignOnly(workspaceId: string, campaignId: string) {
    const supabase = createSupabaseServiceClient();
    const { data, error } = await supabase
        .from("campaigns")
        .select("*")
        .eq("workspace_id", workspaceId)
        .eq("id", campaignId)
        .maybeSingle();

    if (error) {
        log.error("Error getting campaign", {
            error: error,
            workspace_id: workspaceId,
            campaign_id: campaignId,
        });
        throw error;
    }

    return data as CampaignRow | null;
}

export async function getCampaignEmailPrompts(
    workspaceId: string,
    campaignId: string,
) {
    const supabase = createSupabaseServiceClient();

    const { data: defaultData, error: defaultError } = await supabase
        .from("email_test_prompts")
        .select(
            `
            id,
            name,
            description,
            email_prompt_type,
            example_subject,
            example_body,
            example_subject_video,
            example_body_video,
            example_sender,
            example_recipient,
            is_video_email,
            cta_preference,
            prompt_type,
            created_at,
            campaign_id,
            workspace_id,
            index
        `,
        )
        .eq("prompt_type", "default")
        .order("index", { ascending: true });

    if (defaultError) {
        log.error("Error fetching default prompts", { error: defaultError });
        throw defaultError;
    }

    const transformedDefaultData = defaultData || [];

    const { data: customData, error: customError } = await supabase
        .from("email_test_prompts")
        .select("*")
        .eq("workspace_id", workspaceId)
        .eq("campaign_id", campaignId)
        .order("created_at", { ascending: false });

    if (customError) {
        log.error("Error fetching custom prompts", {
            error: customError,
            workspace_id: workspaceId,
            campaign_id: campaignId,
        });
        throw customError;
    }

    const combinedData = [
        ...(customData || []),
        ...(transformedDefaultData || []),
    ];
    // const combinedData = [...(customData || []), ...(defaultData || [])];

    return combinedData;
}

export async function deleteCampaignEmailTest(
    workspaceId: string,
    campaignId: string,
    testEmailId: string,
) {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("email_test_prompts")
        .delete()
        .eq("workspace_id", workspaceId)
        .eq("campaign_id", campaignId)
        .eq("id", testEmailId);

    if (error) {
        log.error("Error deleting test email prompt", {
            error: error,
            workspace_id: workspaceId,
            campaign_id: campaignId,
            id: testEmailId,
        });
        throw error;
    }

    return data;
}

export async function updateCampaignEmailPrompts(
    workspaceId: string,
    campaignId: string,
    body: CampaignUpdate,
) {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("campaigns")
        .update({
            enabled_prompt_ids: body.enabled_prompt_ids || {},
        })
        .eq("id", campaignId)
        .eq("workspace_id", workspaceId)
        .select()
        .single();

    if (error) {
        log.error("Error updating campaign enable prompt ids", {
            error: error,
            workspace_id: workspaceId,
            campaign_id: campaignId,
            body,
        });
        throw error;
    }

    return data;
}

export async function getCampaignPrompts(
    workspaceId: string,
    campaignId: string,
) {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("campaigns")
        .select("id,enabled_prompt_ids")
        .eq("workspace_id", workspaceId)
        .eq("id", campaignId)
        .single();

    if (error) {
        log.error("Error fetching custom prompts", {
            error: error,
            workspace_id: workspaceId,
            campaign_id: campaignId,
        });
        throw error;
    }

    return data;
}

export async function addCampaignEmailPrompts(
    workspaceId: string,
    body: EmailPromptInsert,
) {
    const supabase = createSupabaseServiceClient();
    const validCtaPreference: CTAPreferenceType | null | undefined =
        body?.cta_preference as CTAPreferenceType | null | undefined;

    const { data, error } = await supabase
        .from("email_test_prompts")
        .insert({
            ...body,
            description: body?.description || "",
            workspace_id: workspaceId,
            prompt_type: emailPromptsType.Enum.custom,
            cta_preference: validCtaPreference,
            is_video_email: body?.is_video_email ?? false,
        })
        .select()
        .single();

    if (error) {
        log.error("Error fetching custom prompts", {
            error: error,
            workspace_id: workspaceId,
            body: body,
        });
        throw error;
    }

    return data;
}

export async function getEmailTestPrompt(emailTestPromptId: string) {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("email_test_prompts")
        .select("*")
        .eq("id", emailTestPromptId)
        .maybeSingle();

    if (error) {
        log.error("Error fetching email test prompt", {
            error: error,
            emailTestPromptId: emailTestPromptId,
        });
        throw error;
    }

    return data;
}

export async function updateEmailPrompts(
    body: EmailPromptUpdate & { id: string; workspace_id: string },
) {
    const supabase = createSupabaseServiceClient();

    const validCtaPreference: CTAPreferenceType | null | undefined =
        body?.cta_preference as CTAPreferenceType | null | undefined;

    const { data, error } = await supabase
        .from("email_test_prompts")
        .update({
            name: body?.name || "",
            description: body?.description || "",
            body_prompt: body?.body_prompt || "",
            subject_prompt: body?.subject_prompt || "",
            email_prompt_type: body?.email_prompt_type,
            cta_preference: validCtaPreference,
            is_video_email: body?.is_video_email,
            video_subject_prompt: body?.video_subject_prompt,
            video_body_prompt: body?.video_body_prompt,
            example_subject: body?.example_subject,
            example_body: body?.example_body,
            example_subject_video: body?.example_subject_video,
            example_body_video: body?.example_body_video,
            example_sender: body?.example_sender,
            example_recipient: body?.example_recipient,
        })
        .eq("id", body.id || "")
        .eq("workspace_id", body.workspace_id)
        .eq("campaign_id", body?.campaign_id || "")
        .select()
        .single();

    if (error) {
        log.error("Error updating email prompt", {
            error: error,
            workspace_id: body.workspace_id,
            body,
        });
        throw error;
    }

    return data;
}

export async function getEmailTestPrompts(
    enabledPromptIds?: EnabledEmailPromptIds,
): Promise<EmailPromptRow[]> {
    const supabase = createSupabaseServiceClient();

    // Get default prompts regardless of whether enabledPromptIds is provided
    const { data: defaultPrompts, error: defaultPromptsError } = await supabase
        .from("email_test_prompts")
        .select("*")
        .eq("prompt_type", "default");

    if (defaultPromptsError) {
        log.error("Error fetching default prompts", {
            error: defaultPromptsError,
        });
        throw defaultPromptsError;
    }

    // If no prompt IDs are provided, return default prompts
    if (!enabledPromptIds) {
        return defaultPrompts || [];
    }

    // Collect all prompt IDs from all email types
    const allPromptIds: string[] = [
        ...(enabledPromptIds.initial_email || []),
        ...(enabledPromptIds.first_follow_up || []),
        ...(enabledPromptIds.second_follow_up || []),
        ...(enabledPromptIds.good_bye_email || []),
    ];

    if (allPromptIds.length === 0) {
        return defaultPrompts || [];
    }

    const { data: promptsData, error: promptsError } = await supabase
        .from("email_test_prompts")
        .select("*")
        .in("id", allPromptIds);

    if (promptsError) {
        log.error("Error fetching email test prompts", {
            error: promptsError,
            enabledPromptIds,
        });
        throw promptsError;
    }

    // If we didn't find any prompts with the IDs, return default prompts
    if (!promptsData || promptsData.length === 0) {
        return defaultPrompts || [];
    }

    // Make sure we have at least one prompt for each email type
    // by adding default prompts for missing types
    const emailTypes = [
        contactNextAction.Values.send_email_1,
        contactNextAction.Values.send_email_2,
        contactNextAction.Values.send_email_3,
        contactNextAction.Values.send_email_4,
    ];

    const result = [...promptsData];

    for (const emailType of emailTypes) {
        // Check if we have any prompts of this type
        if (!result.some((p) => p.email_prompt_type === emailType)) {
            // Add default prompts of this type
            const defaultsOfType =
                defaultPrompts?.filter(
                    (p) => p.email_prompt_type === emailType,
                ) || [];
            result.push(...defaultsOfType);
        }
    }

    return result;
}

export async function getCampaignCountByWorkspace(
    workspaceId: string,
): Promise<number> {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("campaigns")
        .select("id")
        .eq("workspace_id", workspaceId);

    if (error) {
        log.error("Error getting campaign count by workspace", {
            error,
            workspace_id: workspaceId,
        });
        throw error;
    }
    return data.length;
}

export async function getTotalCampaignsCreatedByOwner({
    userId,
}: {
    userId: string;
}): Promise<number> {
    const supabase = createSupabaseServiceClient();

    const { data: workspaces, error: workspaceError } = await supabase
        .from("workspaces")
        .select("id")
        .eq("owner_id", userId);

    if (workspaceError) {
        log.error("Error getting workspaces by owner", {
            workspaceError,
            userId,
        });
        throw workspaceError;
    }

    let count = 0;
    for await (const workspace of workspaces) {
        count += await getCampaignCountByWorkspace(workspace.id);
    }
    return count;
}

export async function getBuyerPersonasForCampaign(
    campaignId: string,
): Promise<BuyerPersona[]> {
    const supabase = createSupabaseServiceClient();

    try {
        const { data, error } = await supabase
            .from("campaign_companies")
            .select("buyer_personas")
            .eq("campaign_id", campaignId)
            .maybeSingle();

        if (error) {
            log.error("Error getting buyer personas for campaign", {
                error: error,
                campaign_id: campaignId,
            });
            throw error;
        }

        if (!data) {
            return [];
        }

        return data.buyer_personas as BuyerPersona[];
    } catch (error) {
        log.error("Error in getBuyerPersonasForCampaign", {
            error,
            campaignId,
        });
        throw error;
    }
}

export async function deleteBuyerPersonaFromOffer(
    workspaceId: string,
    campaignId: string,
    body: DeletePersonaFromOfferBody,
) {
    const supabase = createSupabaseServiceClient();

    const { data: campaign, error } = await supabase
        .from("campaigns")
        .select("offer")
        .eq("id", campaignId)
        .eq("workspace_id", workspaceId)
        .single();

    if (error || !campaign) {
        throw new Error("Campaign not found");
    }

    // Type guard for offer object
    function isOfferWithBuyerPersonas(
        obj: unknown,
    ): obj is { buyer_personas: unknown[] } {
        return (
            typeof obj === "object" &&
            obj !== null &&
            "buyer_personas" in obj &&
            Array.isArray((obj as { buyer_personas?: unknown }).buyer_personas)
        );
    }

    let offers = Array.isArray(campaign.offer) ? [...campaign.offer] : [];

    if (body.isForAllEmail) {
        offers = offers.map((offer) => {
            if (
                isOfferWithBuyerPersonas(offer) &&
                offer.buyer_personas.length > body.index
            ) {
                offer.buyer_personas.splice(body.index, 1);
            }
            return offer;
        });
    } else {
        const offer = offers[body.currentOfferIndex];
        if (
            isOfferWithBuyerPersonas(offer) &&
            offer.buyer_personas.length > body.index
        ) {
            offer.buyer_personas.splice(body.index, 1);
        }
    }

    const { error: updateError } = await supabase
        .from("campaigns")
        .update({ offer: offers })
        .eq("id", campaignId)
        .eq("workspace_id", workspaceId);

    if (updateError) {
        throw new Error("Failed to update campaign");
    }

    return offers;
}

export async function stopSequenceForLead(
    campaignId: string,
    body: StopSequenceForLeadBody,
) {
    const workspace = await getWorkspaceByCampaignId(campaignId);
    const supabase = createSupabaseServiceClient();

    const leadsToInsert = body.leadEmails.map((lead) => ({
        campaign_id: campaignId,
        email: lead,
        workspace_id: workspace.workspace_id,
    }));

    const { data, error } = await supabase
        .from("stop_sequence_for_leads")
        .upsert(leadsToInsert, {
            ignoreDuplicates: true,
            onConflict: "campaign_id,email",
        })
        .eq("id", campaignId)
        .eq("workspace_id", workspace.workspace_id);

    if (error) {
        throw new Error("Failed to insert stop sequence for leads");
    }

    return data;
}

export async function getWorkspaceByCampaignId(
    campaignId: string,
): Promise<{ workspace_id: string }> {
    const workspaces = await pg("campaigns")
        .select("workspace_id")
        .where("id", campaignId)
        .limit(1);

    if (!workspaces[0]) {
        throw new Error(
            `Couldn't fetch workspace by campaign ID: ${campaignId}`,
        );
    }

    return workspaces[0];
}

export async function cancelFutureEmails({
    contact_id,
    campaign_id,
}: {
    contact_id: string;
    campaign_id: string;
}) {
    const supabase = createSupabaseServiceClient();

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

export async function insertCampaignOrganizations(
    orgs: CampaignOrganizationInsert[],
): Promise<CampaignOrganizationRow[]> {
    const supabase = createSupabaseServiceClient();
    const { data, error } = await supabase
        .from("campaign_organizations")
        .insert(orgs)
        .select("*");

    if (error) {
        log.error("Error inserting campaign organizations", {
            error,
            orgs,
        });
        throw error;
    }

    return data as CampaignOrganizationRow[];
}

export async function getOrganizationsByCampaignId(
    campaignId: string,
): Promise<CampaignOrganizationRow[]> {
    const supabase = createSupabaseServiceClient();
    const { data, error } = await supabase
        .from("campaign_organizations")
        .select("*")
        .eq("campaign_id", campaignId)
        .order("created_at", { ascending: true });

    if (error) {
        log.error("Error fetching campaign organizations", {
            error,
            campaignId,
        });
        throw error;
    }

    return data as CampaignOrganizationRow[];
}

export async function clearCampaignOrganizations(
    campaignId: string,
): Promise<void> {
    const supabase = createSupabaseServiceClient();
    const { error } = await supabase
        .from("campaign_organizations")
        .delete()
        .eq("campaign_id", campaignId);

    if (error) {
        log.error("Error clearing campaign organizations", {
            error,
            campaignId,
        });
        throw error;
    }
}

export async function insertCampaignContacts(
    campaignContacts: CampaignContactInsert[],
) {
    const supabase = createSupabaseServiceClient();
    const chunks = splitIntoChunks(campaignContacts, 50);

    for (const chunk of chunks) {
        try {
            const { data, error } = await supabase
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

            if (chunk === chunks[chunks.length - 1]) {
                return data || [];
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

export async function checkExistingLeadsInSequence(
    campaignId: string,
    leadEmails: string[],
) {
    const supabase = createSupabaseServiceClient();
    const { data: existingLeads, error: queryError } = await supabase
        .from("stop_sequence_for_leads")
        .select("email")
        .eq("campaign_id", campaignId)
        .in("email", leadEmails);

    if (queryError) {
        throw new Error("Failed to check existing leads");
    }

    return existingLeads.map((lead: { email: string | null }) => lead.email);
}

export async function getWorkspaceOwner(workspaceId: string) {
    const supabase = createSupabaseServiceClient();

    // First, get the workspace owner's user_id from workspace_users table
    // Use limit(1) to handle cases where there might be multiple owners
    const { data: workspaceOwner, error } = await supabase
        .from("workspace_users")
        .select("user_id")
        .eq("workspace_id", workspaceId)
        .eq("role", "Owner")
        .limit(1)
        .maybeSingle();

    if (error) {
        log.error("Error getting workspace owner", {
            error,
            workspaceId,
        });
        throw error;
    }

    if (!workspaceOwner?.user_id) {
        throw new Error(`No owner found for workspace ${workspaceId}`);
    }

    // Then, get the user's email using the auth admin API
    const { data: userData, error: userError } =
        await supabase.auth.admin.getUserById(workspaceOwner.user_id);

    if (userError) {
        log.error("Error getting user by ID", {
            error: userError,
            userId: workspaceOwner.user_id,
        });
        throw userError;
    }

    if (!userData?.user?.email) {
        throw new Error(
            `No email found for workspace owner ${workspaceOwner.user_id}`,
        );
    }

    return {
        email: userData.user.email,
    };
}

/**
 * Gets all paused campaigns for a specific subscription
 *
 * @param subscriptionId - The subscription ID to check for paused campaigns
 * @returns Promise resolving to array of paused campaigns
 */
export async function getPausedCampaignsBySubscription(
    subscriptionId: string,
): Promise<CampaignRow[]> {
    const workspaces = await getAllWorkspacesBySubscription(subscriptionId);

    if (!workspaces || workspaces.length === 0) {
        log.info("No workspaces found for subscription", { subscriptionId });
        return [];
    }

    const workspaceIds = workspaces.map((workspace) => workspace.id);

    const supabase = createSupabaseServiceClient();

    // Then get all paused campaigns for these workspaces
    const { data: campaigns, error: campaignsError } = await supabase
        .from("campaigns")
        .select("*")
        .in("workspace_id", workspaceIds)
        .eq("status", campaignStatus.Values.Paused);

    if (campaignsError) {
        log.error("Error fetching paused campaigns for subscription", {
            error: campaignsError,
            subscriptionId,
            workspaceCount: workspaceIds.length,
        });
        throw campaignsError;
    }

    return campaigns as CampaignRow[];
}

/**
 * Resumes a campaign by its ID and clears the pause reason
 *
 * @param campaignId - The ID of the campaign to resume
 * @param reason - Optional reason for resuming the campaign
 * @returns Promise resolving when campaign is resumed
 */
export async function resumeCampaign(
    campaignId: string,
    reason: string = "Credits replenished",
): Promise<void> {
    // Get campaign details first
    const supabase = createSupabaseServiceClient();
    const { data: campaign, error: fetchError } = await supabase
        .from("campaigns")
        .select("*")
        .eq("id", campaignId)
        .single();

    if (fetchError || !campaign) {
        log.error("Failed to fetch campaign for resuming", {
            campaignId,
            error: fetchError,
        });
        throw new Error(`Campaign with ID ${campaignId} not found`);
    }

    // Check if campaign is actually paused
    if (campaign.status !== campaignStatus.Values.Paused) {
        log.warn("Campaign is not paused, skipping resume", {
            campaignId,
            currentStatus: campaign.status,
        });
        return;
    }

    // Update the campaign status to running and clear pause reason
    const { error: updateError } = await supabase
        .from("campaigns")
        .update({
            status: campaignStatus.Values.Running,
            pause_reason: null,
            updated_at: new Date().toISOString(),
        })
        .eq("id", campaignId);

    if (updateError) {
        log.error("Failed to update campaign status to running", {
            campaignId,
            error: updateError,
        });
        throw updateError;
    }

    log.info("Campaign resumed successfully", {
        campaignId,
        workspaceId: campaign.workspace_id,
        reason,
    });
}

/**
 * Automatically resumes campaigns that were paused when a subscription is upgraded
 *
 * @param subscriptionId - The ID of the subscription that was upgraded
 * @param reason - Reason for resuming campaigns
 * @returns Promise resolving to information about resumed campaigns
 */
export async function autoResumePausedCampaigns(
    subscriptionId: string,
    reason: string = "Plan upgraded with sufficient credits",
) {
    try {
        log.info("Starting automatic campaign resume process", {
            subscriptionId,
            reason,
        });

        if (!subscriptionId) {
            log.info("No subscription ID provided, skipping auto-resume");
            return { resumedCampaigns: [], totalChecked: 0 };
        }

        // Get all paused campaigns for the subscription
        const pausedCampaigns =
            await getPausedCampaignsBySubscription(subscriptionId);

        log.info("Found paused campaigns to check", {
            totalPausedCampaigns: pausedCampaigns.length,
            subscriptionId,
        });

        if (pausedCampaigns.length === 0) {
            log.info("No paused campaigns found to resume");
            return { resumedCampaigns: [], totalChecked: 0 };
        }

        // We'll resume all paused campaigns, not just those paused due to credit issues
        log.info("Found paused campaigns to resume", {
            totalPausedCampaigns: pausedCampaigns.length,
        });

        const resumedCampaigns = [];
        const failedResumes = [];

        // Resume each paused campaign individually
        // Processing one by one ensures that if one campaign fails to resume,
        // others can still proceed without being affected by the failure
        for (const campaign of pausedCampaigns) {
            try {
                log.info("Attempting to resume campaign", {
                    campaignId: campaign.id,
                    campaignName: campaign.name,
                    originalPauseReason: campaign.pause_reason,
                });

                await resumeCampaign(campaign.id, reason);

                try {
                    await callCampaignResumeAPI(campaign.id);
                    log.info(
                        "Successfully notified API about campaign resume",
                        {
                            campaignId: campaign.id,
                            campaignName: campaign.name,
                        },
                    );
                } catch (apiError) {
                    log.warn("Failed to notify API about campaign resume", {
                        campaignId: campaign.id,
                        campaignName: campaign.name,
                        error: apiError,
                    });
                }

                resumedCampaigns.push({
                    id: campaign.id,
                    name: campaign.name,
                    workspaceId: campaign.workspace_id,
                    originalPauseReason: campaign.pause_reason,
                });

                log.info("Successfully resumed campaign", {
                    campaignId: campaign.id,
                    campaignName: campaign.name,
                });
            } catch (error) {
                log.error("Failed to resume campaign", {
                    campaignId: campaign.id,
                    campaignName: campaign.name,
                    error,
                });
                failedResumes.push({
                    campaignId: campaign.id,
                    campaignName: campaign.name,
                    error:
                        error instanceof Error ? error.message : String(error),
                });
            }
        }

        log.info("Completed automatic campaign resume process", {
            totalChecked: pausedCampaigns.length,
            successfullyResumed: resumedCampaigns.length,
            failedResumes: failedResumes.length,
            subscriptionId,
        });

        // Send a single email notification if any campaigns were successfully resumed
        if (resumedCampaigns.length > 0) {
            try {
                // Get the workspace details for the notification
                const workspaces =
                    await getAllWorkspacesBySubscription(subscriptionId);

                if (workspaces.length > 0) {
                    // Get the workspace owner's email
                    const workspaceOwner = await getWorkspaceOwner(
                        workspaces[0].id,
                    );

                    if (workspaceOwner && workspaceOwner.email) {
                        // Send the notification
                        await sendCampaignsBatchResumeNotification({
                            campaigns: resumedCampaigns.map((campaign) => ({
                                id: campaign.id,
                                name: campaign.name,
                                workspaceId: campaign.workspaceId,
                            })),
                            subscriptionId,
                            workspaceOwnerEmail: workspaceOwner.email,
                            reason,
                        });

                        log.info("Sent batch resume notification email", {
                            campaignCount: resumedCampaigns.length,
                            subscriptionId,
                        });
                    }
                }
            } catch (notificationError) {
                log.error("Failed to send batch resume notification", {
                    error: notificationError,
                    campaignCount: resumedCampaigns.length,
                    subscriptionId,
                });
            }
        }

        return {
            resumedCampaigns,
            failedResumes,
            totalChecked: pausedCampaigns.length,
        };
    } catch (error) {
        log.error("Error in automatic campaign resume process", {
            error,
            subscriptionId,
            reason,
        });
        throw error;
    }
}

export async function getCampaignContactsByFilter(
    campaignId: string,
    workspaceId: string,
    filter: string,
    pagination?: PaginationSearchParam,
    emailSequence?: string,
) {
    let result;

    // Use the appropriate helper function based on filter
    switch (filter) {
        case "All":
            result = await getAllContactsForCampaign(
                campaignId,
                workspaceId,
                pagination,
            );
            break;

        case EmailSentiment.Sent:
            result = await getSentContactsForCampaign(
                campaignId,
                pagination,
                emailSequence,
            );
            break;

        case EmailSentiment.OutOfOffice:
            result = await getContactsBySentimentForCampaign(
                campaignId,
                EmailSentiment.OutOfOffice,
                pagination,
            );
            break;

        case EmailSentiment.Neutral:
            result = await getContactsBySentimentForCampaign(
                campaignId,
                EmailSentiment.Neutral,
                pagination,
            );
            break;

        case EmailSentiment.VideoClicked:
            result = await getContactsBySentimentForCampaign(
                campaignId,
                EmailSentiment.VideoClicked,
                pagination,
            );
            break;

        case EmailSentiment.VideoWatched:
            result = await getContactsBySentimentForCampaign(
                campaignId,
                EmailSentiment.VideoWatched,
                pagination,
            );
            break;

        case EmailSentiment.Scheduled:
            result = await getContactsBySentimentForCampaign(
                campaignId,
                EmailSentiment.Scheduled,
                pagination,
            );
            break;

        case "Opened":
            result = await getOpenedContactsForCampaign(campaignId, pagination);
            break;

        case "Clicked":
            result = await getClickedContactsForCampaign(
                campaignId,
                pagination,
            );
            break;

        case EmailSentiment.Replied:
            result = await getRepliedContactsForCampaign(
                campaignId,
                pagination,
            );
            break;

        case EmailSentiment.Positive:
            result = await getWarmResponsesContactsForCampaign(
                campaignId,
                pagination,
            );
            break;

        case "Negative":
            result = await getColdResponsesContactsForCampaign(
                campaignId,
                pagination,
            );
            break;

        case "Unsubscribed":
            result = await getUnsubscribedContactsForCampaign(
                campaignId,
                pagination,
            );
            break;

        case "Bounced":
            result = await getBouncedContactsForCampaign(
                campaignId,
                pagination,
            );
            break;

        case "1st-follow-up":
            result = await getFirstEmailContactsForCampaign(
                campaignId,
                pagination,
            );
            break;

        case "2nd-follow-up":
            result = await getSecondEmailContactsForCampaign(
                campaignId,
                pagination,
            );
            break;

        case "3rd-follow-up":
            result = await getThirdEmailContactsForCampaign(
                campaignId,
                pagination,
            );
            break;

        case "4th-follow-up":
            result = await getFourthEmailContactsForCampaign(
                campaignId,
                pagination,
            );
            break;

        case "Enriched":
            result = await getEnrichedContactsForCampaign(
                campaignId,
                pagination,
            );
            break;

        case "NotStarted":
            result = await getNotStartedContactsForCampaign(
                campaignId,
                pagination,
            );
            break;

        case "InProgress":
            result = await getInProgressContactsForCampaign(
                campaignId,
                pagination,
            );
            break;

        case "Completed":
            result = await getCompletedContactsForCampaign(
                campaignId,
                pagination,
            );
            break;

        case "Skipped":
            result = await getSkippedContactsForCampaign(
                campaignId,
                pagination,
            );
            break;

        default:
            return await getCampaignContacts(
                campaignId,
                workspaceId,
                pagination,
                filter,
            );
    }

    // Transform the contacts to the expected format
    const transformedContacts = (result.contacts as ContactWithData[]).map(
        (contact) => ({
            city: contact.contacts.city,
            company_name: (contact.contacts.company_name ||
                contact.contacts.organization?.name ||
                null) as string | null,
            company_url: (contact.contacts.organization?.website_url ||
                null) as string | null,
            country: contact.contacts.country,
            email:
                contact.contacts.email === "email_not_unlocked@domain.com"
                    ? null
                    : contact.contacts.email,
            facebook_url: contact.contacts.facebook_url,
            first_name: contact.contacts.first_name,
            github_url: contact.contacts.github_url,
            headline: contact.contacts.headline,
            last_name: contact.contacts.last_name,
            linkedin_url: contact.contacts.linkedin_url,
            name: contact.contacts.name,
            phone_number: contact.contacts.phone_number,
            photo_url: contact.contacts.photo_url,
            state: contact.contacts.state,
            title: contact.contacts.title,
            twitter_url: contact.contacts.twitter_url,
            website_url: contact.contacts.website_url,
        }),
    );

    return {
        contacts: transformedContacts,
        count: result.count,
    };
}

// Helper functions for different contact filters
async function getAllContactsForCampaign(
    campaignId: string,
    workspaceId: string,
    pagination?: PaginationSearchParam,
) {
    const supabase = createSupabaseServiceClient();

    // Get paginated contacts
    let query = supabase
        .from("campaign_contacts")
        .select("*, contacts!inner(*)", { count: "exact" })
        .eq("workspace_id", workspaceId)
        .eq("campaign_id", campaignId);

    if (pagination) {
        const { from, to } = getPagination(
            parseInt(pagination.page),
            parseInt(pagination.page_size),
        );
        query = query.range(from, to - 1);
    }

    const { data: contacts, error, count } = await query;

    if (error) {
        log.error("Error fetching all contacts", {
            error,
            campaignId,
            workspaceId,
        });
        throw error;
    }

    return { contacts: contacts || [], count: count || 0 };
}

async function getEnrichedContactsForCampaign(
    campaignId: string,
    pagination?: PaginationSearchParam,
) {
    const supabase = createSupabaseServiceClient();

    // First, get the campaign's workspace_id to ensure we're filtering correctly
    const { data: campaign, error: campaignError } = await supabase
        .from("campaigns")
        .select("workspace_id")
        .eq("id", campaignId)
        .single();

    if (campaignError) {
        log.error("Error fetching campaign workspace", {
            error: campaignError,
            campaignId,
        });
        throw campaignError;
    }

    // First, get the exact count using the same logic as enhanced stats
    // COUNT(DISTINCT CASE WHEN cc.next_action_status IN ('send_email_1', 'send_email_2', 'send_email_3', 'send_email_4', 'completed', 'error') THEN cc.contact_id END)
    const { data: allEnrichedContacts, error: countError } = await supabase
        .from("campaign_contacts")
        .select("contact_id, next_action_status")
        .eq("campaign_id", campaignId)
        .eq("workspace_id", campaign.workspace_id)
        .in("next_action_status", [
            "send_email_1",
            "send_email_2",
            "send_email_3",
            "send_email_4",
            "completed",
        ]);

    if (countError) {
        log.error("Error fetching enriched contacts count", {
            error: countError,
            campaignId,
        });
        throw countError;
    }

    // Count distinct contact_ids (same as SQL COUNT(DISTINCT ...))
    const enrichedContactIds = new Set(
        (allEnrichedContacts || []).map((c) => c.contact_id),
    );
    const enrichedCount = enrichedContactIds.size;

    log.info("Enriched calculation", {
        campaignId,
        workspaceId: campaign.workspace_id,
        totalEnriched: enrichedCount,
        rawCount: (allEnrichedContacts || []).length,
        statusBreakdown: (allEnrichedContacts || []).reduce(
            (acc: { [key: string]: number }, contact) => {
                if (contact.next_action_status) {
                    acc[contact.next_action_status] =
                        (acc[contact.next_action_status] || 0) + 1;
                }
                return acc;
            },
            {},
        ),
    });

    // Now get the actual contact details for pagination
    let query = supabase
        .from("campaign_contacts")
        .select("*, contacts!inner(*)")
        .eq("campaign_id", campaignId)
        .eq("workspace_id", campaign.workspace_id)
        .in("next_action_status", [
            "send_email_1",
            "send_email_2",
            "send_email_3",
            "send_email_4",
            "completed",
        ]);

    if (pagination) {
        const { from, to } = getPagination(
            parseInt(pagination.page),
            parseInt(pagination.page_size),
        );
        query = query.range(from, to - 1);
    }

    const { data: contacts, error } = await query;

    if (error) {
        log.error("Error fetching enriched contacts", { error, campaignId });
        throw error;
    }

    return { contacts: contacts || [], count: enrichedCount };
}

async function getContactsBySentimentForCampaign(
    campaignId: string,
    sentiment: EmailSentiment | EmailSentiment[],
    pagination?: PaginationSearchParam,
    emailSequence?: string,
) {
    const supabase = createSupabaseServiceClient();
    const sentiments = Array.isArray(sentiment) ? sentiment : [sentiment];

    // First, get the total count of unique contacts that match the sentiment
    let countQuery = supabase
        .from("emails")
        .select("contact_id", { count: "exact" })
        .eq("campaign_id", campaignId)
        .contains("sentiments", sentiments)
        .not("contact_id", "is", null);

    // Add sequence number filtering if email parameter is provided
    if (emailSequence) {
        const sequenceNumber = parseInt(emailSequence);
        if (!isNaN(sequenceNumber)) {
            countQuery = countQuery.eq("sequence_number", sequenceNumber);
        }
    }

    // Special handling for "Replied" sentiment - exclude replies from bounced emails
    if (sentiments.includes(EmailSentiment.Replied)) {
        // Only include emails that have "Replied" but NOT "Bounced"
        countQuery = countQuery
            .contains("sentiments", ["Replied"])
            .not("sentiments", "cs", "{Bounced}");
    }

    const { count: totalEmailCount, error: countError } = await countQuery;

    if (countError) {
        log.error(`Error counting emails by sentiment ${sentiment}`, {
            error: countError,
            campaignId,
        });
        throw countError;
    }

    if (!totalEmailCount || totalEmailCount === 0) {
        return { contacts: [], count: 0 };
    }

    // Now get the actual contact IDs for pagination
    let emailQuery = supabase
        .from("emails")
        .select("contact_id, sentiments")
        .eq("campaign_id", campaignId)
        .contains("sentiments", sentiments);

    // Add sequence number filtering if email parameter is provided
    if (emailSequence) {
        const sequenceNumber = parseInt(emailSequence);
        if (!isNaN(sequenceNumber)) {
            emailQuery = emailQuery.eq("sequence_number", sequenceNumber);
        }
    }

    // Special handling for "Replied" sentiment - exclude replies from bounced emails
    if (sentiments.includes(EmailSentiment.Replied)) {
        // Only include emails that have "Replied" but NOT "Bounced"
        emailQuery = emailQuery
            .contains("sentiments", ["Replied"])
            .not("sentiments", "cs", "{Bounced}");
    }

    // Apply pagination to the email query to limit the number of contact IDs
    if (pagination) {
        const { from, to } = getPagination(
            parseInt(pagination.page),
            parseInt(pagination.page_size),
        );
        emailQuery = emailQuery.range(from, to - 1);
    }

    const { data: emailsMatchingSentiment, error: emailError } =
        await emailQuery;

    if (emailError) {
        log.error(`Error fetching emails by sentiment ${sentiment}`, {
            error: emailError,
            campaignId,
        });
        throw emailError;
    }

    if (!emailsMatchingSentiment || emailsMatchingSentiment.length === 0) {
        return { contacts: [], count: 0 };
    }

    // Filter out nulls
    const contactIds = emailsMatchingSentiment
        .map((email) => email.contact_id)
        .filter((id): id is string => id !== null);

    if (contactIds.length === 0) {
        return { contacts: [], count: 0 };
    }

    // Get contacts with full details - use smaller batches to avoid URL length issues
    const BATCH_SIZE = 100; // Process in smaller batches
    const contactBatches = splitIntoChunks(contactIds, BATCH_SIZE);

    let allContacts: Array<{ contacts: object }> = [];

    for (const batch of contactBatches) {
        const query = supabase
            .from("campaign_contacts")
            .select("*, contacts!inner(*)")
            .eq("campaign_id", campaignId)
            .in("contact_id", batch);

        const { data: contacts, error } = await query;

        if (error) {
            log.error(`Error fetching contacts by sentiment ${sentiment}`, {
                error,
                campaignId,
                batchSize: batch.length,
            });
            throw error;
        }

        allContacts = allContacts.concat(contacts || []);
    }

    return { contacts: allContacts, count: totalEmailCount };
}

async function getSentContactsForCampaign(
    campaignId: string,
    pagination?: PaginationSearchParam,
    emailSequence?: string,
) {
    const supabase = createSupabaseServiceClient();

    // Get the campaign's workspace_id to ensure we're filtering correctly
    const { data: campaign, error: campaignError } = await supabase
        .from("campaigns")
        .select("workspace_id")
        .eq("id", campaignId)
        .single();

    if (campaignError) {
        log.error("Error fetching campaign", {
            error: campaignError,
            campaignId,
        });
        throw campaignError;
    }

    let emailQuery = supabase
        .from("emails")
        .select("contact_id, sequence_number")
        .eq("campaign_id", campaignId)
        .in("status", ["Sent", "Bounced"])
        .not("contact_id", "is", null);

    // Add sequence number filtering if provided
    if (emailSequence) {
        const sequenceNumber = parseInt(emailSequence);
        if (!isNaN(sequenceNumber)) {
            emailQuery = emailQuery.eq("sequence_number", sequenceNumber);
        }
    }

    const { data: emailsMatchingStatus, error: emailError } = await emailQuery;

    if (emailError) {
        log.error("Error fetching emails by status", {
            error: emailError,
            campaignId,
        });
        throw emailError;
    }

    if (!emailsMatchingStatus || emailsMatchingStatus.length === 0) {
        return { contacts: [], count: 0 };
    }

    const contactEmailMap = new Map<string, boolean>();

    for (const email of emailsMatchingStatus) {
        if (email.contact_id) {
            const emailWithSequence = email as {
                contact_id: string | null;
                sequence_number: number;
            };
            if (
                !emailSequence ||
                emailWithSequence.sequence_number === parseInt(emailSequence)
            ) {
                contactEmailMap.set(email.contact_id, true);
            }
        }
    }

    const uniqueContactIds = Array.from(contactEmailMap.keys());

    if (uniqueContactIds.length === 0) {
        return { contacts: [], count: 0 };
    }

    // Get contacts with full details - use smaller batches to avoid URL length issues
    const BATCH_SIZE = 100;
    const contactBatches = splitIntoChunks(uniqueContactIds, BATCH_SIZE);

    let allContacts: Array<{ contacts: object }> = [];

    for (const batch of contactBatches) {
        const query = supabase
            .from("campaign_contacts")
            .select("*, contacts!inner(*)")
            .eq("campaign_id", campaignId)
            .eq("workspace_id", campaign.workspace_id)
            .in("contact_id", batch);

        const { data: contacts, error } = await query;

        if (error) {
            log.error("Error fetching sent contacts", {
                error,
                campaignId,
                batchSize: batch.length,
            });
            throw error;
        }

        allContacts = allContacts.concat(contacts || []);
    }

    // Apply pagination to the final results
    let paginatedContacts = allContacts;
    if (pagination) {
        const { from, to } = getPagination(
            parseInt(pagination.page),
            parseInt(pagination.page_size),
        );
        paginatedContacts = allContacts.slice(from, to);
    }

    return { contacts: paginatedContacts, count: uniqueContactIds.length };
}

async function getRepliedContactsForCampaign(
    campaignId: string,
    pagination?: PaginationSearchParam,
) {
    const supabase = createSupabaseServiceClient();

    // First, get the campaign's workspace_id to ensure we're filtering correctly
    const { data: campaign, error: campaignError } = await supabase
        .from("campaigns")
        .select("workspace_id")
        .eq("id", campaignId)
        .single();

    if (campaignError) {
        log.error("Error fetching campaign workspace", {
            error: campaignError,
            campaignId,
        });
        throw campaignError;
    }

    // Get all emails with "Replied" sentiment to count distinct contact_ids
    const { data: allRepliedEmails, error: emailError } = await supabase
        .from("emails")
        .select("id, contact_id, sentiments, status")
        .eq("campaign_id", campaignId)
        .eq("workspace_id", campaign.workspace_id)
        .neq("from_email", "hello@reachpilot.ai")
        .not("status", "eq", "Cancelled")
        .not("status", "eq", "Preview")
        .contains("sentiments", ["Replied"])
        .not("sentiments", "cs", "{Bounced}")
        .neq("status", "Bounced");

    if (emailError) {
        log.error("Error fetching replied emails", {
            error: emailError,
            campaignId,
        });
        throw emailError;
    }

    if (!allRepliedEmails || allRepliedEmails.length === 0) {
        return { contacts: [], count: 0 };
    }

    // Count ALL email records (same as enhanced stats) - not distinct contacts
    const totalEmailCount = allRepliedEmails.length;

    // Get unique contact IDs for fetching contact details
    const distinctContactIds = new Set(
        allRepliedEmails
            .map((email) => email.contact_id)
            .filter((id): id is string => id !== null),
    );

    // Convert Set to Array for the query
    const contactIds = Array.from(distinctContactIds);

    if (contactIds.length === 0) {
        return { contacts: [], count: 0 };
    }

    // Get contacts with full details - use smaller batches to avoid URL length issues
    const BATCH_SIZE = 100; // Process in smaller batches
    const contactBatches = splitIntoChunks(contactIds, BATCH_SIZE);

    let allContacts: Array<{ contacts: object }> = [];

    for (const batch of contactBatches) {
        const query = supabase
            .from("campaign_contacts")
            .select("*, contacts!inner(*)")
            .eq("campaign_id", campaignId)
            .eq("workspace_id", campaign.workspace_id)
            .in("contact_id", batch);

        const { data: contacts, error } = await query;

        if (error) {
            log.error("Error fetching replied contacts", {
                error,
                campaignId,
                batchSize: batch.length,
            });
            throw error;
        }

        allContacts = allContacts.concat(contacts || []);
    }

    // Apply pagination to the final results
    let paginatedContacts = allContacts;
    if (pagination) {
        const { from, to } = getPagination(
            parseInt(pagination.page),
            parseInt(pagination.page_size),
        );
        paginatedContacts = allContacts.slice(from, to);
    }

    return { contacts: paginatedContacts, count: totalEmailCount };
}

async function getColdResponsesContactsForCampaign(
    campaignId: string,
    pagination?: PaginationSearchParam,
) {
    const supabase = createSupabaseServiceClient();

    const { data: campaign, error: campaignError } = await supabase
        .from("campaigns")
        .select("workspace_id")
        .eq("id", campaignId)
        .single();

    if (campaignError) {
        log.error("Error fetching campaign workspace", {
            error: campaignError,
            campaignId,
        });
        throw campaignError;
    }

    // Get all emails with cold replies (Replied but NOT Positive sentiment)
    // This matches the enhanced stats logic: 'Replied' = ANY(e.sentiments) AND 'Positive' != ANY(e.sentiments) AND e.status != 'Bounced' AND 'Bounced' != ALL(e.sentiments)
    const { data: allColdReplyEmails, error: emailError } = await supabase
        .from("emails")
        .select("contact_id, sentiments, status")
        .eq("campaign_id", campaignId)
        .eq("workspace_id", campaign.workspace_id)
        .contains("sentiments", ["Replied"])
        .not("sentiments", "cs", "{Positive}")
        .not("sentiments", "cs", "{Bounced}")
        .neq("status", "Bounced");

    if (emailError) {
        log.error("Error fetching cold reply emails", {
            error: emailError,
            campaignId,
        });
        throw emailError;
    }

    if (!allColdReplyEmails || allColdReplyEmails.length === 0) {
        return { contacts: [], count: 0 };
    }

    // Count distinct contact_ids (same as enhanced stats COUNT(DISTINCT ...))
    const distinctContactIds = new Set(
        allColdReplyEmails
            .map((email) => email.contact_id)
            .filter((id): id is string => id !== null),
    );
    const totalCount = distinctContactIds.size;

    log.info("Cold Responses calculation", {
        campaignId,
        workspaceId: campaign.workspace_id,
        totalColdResponses: totalCount,
        rawEmailCount: allColdReplyEmails.length,
        distinctContactIds: Array.from(distinctContactIds).slice(0, 5), // Sample for debugging
    });

    // Convert Set to Array for the query
    const contactIds = Array.from(distinctContactIds);

    if (contactIds.length === 0) {
        return { contacts: [], count: 0 };
    }

    // Get contacts with full details - use smaller batches to avoid URL length issues
    const BATCH_SIZE = 100; // Process in smaller batches
    const contactBatches = splitIntoChunks(contactIds, BATCH_SIZE);

    let allContacts: Array<{ contacts: object }> = [];

    for (const batch of contactBatches) {
        const query = supabase
            .from("campaign_contacts")
            .select("*, contacts!inner(*)")
            .eq("campaign_id", campaignId)
            .eq("workspace_id", campaign.workspace_id)
            .in("contact_id", batch);

        const { data: contacts, error } = await query;

        if (error) {
            log.error("Error fetching cold responses contacts", {
                error,
                campaignId,
                batchSize: batch.length,
            });
            throw error;
        }

        allContacts = allContacts.concat(contacts || []);
    }

    // Apply pagination to the final results
    let paginatedContacts = allContacts;
    if (pagination) {
        const { from, to } = getPagination(
            parseInt(pagination.page),
            parseInt(pagination.page_size),
        );
        paginatedContacts = allContacts.slice(from, to);
    }

    return { contacts: paginatedContacts, count: totalCount };
}

async function getWarmResponsesContactsForCampaign(
    campaignId: string,
    pagination?: PaginationSearchParam,
) {
    const supabase = createSupabaseServiceClient();

    // First, get the campaign's workspace_id to ensure we're filtering correctly
    const { data: campaign, error: campaignError } = await supabase
        .from("campaigns")
        .select("workspace_id")
        .eq("id", campaignId)
        .single();

    if (campaignError) {
        log.error("Error fetching campaign workspace", {
            error: campaignError,
            campaignId,
        });
        throw campaignError;
    }

    // Use the same logic as enhanced stats: count ALL email records, not distinct contact IDs
    // This matches: COUNT(DISTINCT CASE WHEN 'Positive' = ANY(e.sentiments) AND e.status != 'Bounced' AND 'Bounced' != ALL(e.sentiments) THEN e.id END)
    const { data: allWarmReplyEmails, error: emailError } = await supabase
        .from("emails")
        .select("id, contact_id, sentiments, status")
        .eq("campaign_id", campaignId)
        .eq("workspace_id", campaign.workspace_id)
        .neq("from_email", "hello@reachpilot.ai")
        .not("status", "eq", "Cancelled")
        .not("status", "eq", "Preview")
        .contains("sentiments", ["Positive"])
        .not("sentiments", "cs", "{Bounced}")
        .neq("status", "Bounced");

    if (emailError) {
        log.error("Error fetching warm reply emails", {
            error: emailError,
            campaignId,
        });
        throw emailError;
    }

    if (!allWarmReplyEmails || allWarmReplyEmails.length === 0) {
        return { contacts: [], count: 0 };
    }

    // Count ALL email records (same as enhanced stats) - not distinct contacts
    const totalEmailCount = allWarmReplyEmails.length;

    // Get unique contact IDs for fetching contact details
    const distinctContactIds = new Set(
        allWarmReplyEmails
            .map((email) => email.contact_id)
            .filter((id): id is string => id !== null),
    );

    // Convert Set to Array for the query
    const contactIds = Array.from(distinctContactIds);

    if (contactIds.length === 0) {
        return { contacts: [], count: 0 };
    }

    // Get contacts with full details - use smaller batches to avoid URL length issues
    const BATCH_SIZE = 100; // Process in smaller batches
    const contactBatches = splitIntoChunks(contactIds, BATCH_SIZE);

    let allContacts: Array<{ contacts: object }> = [];

    for (const batch of contactBatches) {
        const query = supabase
            .from("campaign_contacts")
            .select("*, contacts!inner(*)")
            .eq("campaign_id", campaignId)
            .eq("workspace_id", campaign.workspace_id)
            .in("contact_id", batch);

        const { data: contacts, error } = await query;

        if (error) {
            log.error("Error fetching warm responses contacts", {
                error,
                campaignId,
                batchSize: batch.length,
            });
            throw error;
        }

        allContacts = allContacts.concat(contacts || []);
    }

    // Apply pagination to the final results
    let paginatedContacts = allContacts;
    if (pagination) {
        const { from, to } = getPagination(
            parseInt(pagination.page),
            parseInt(pagination.page_size),
        );
        paginatedContacts = allContacts.slice(from, to);
    }

    return { contacts: paginatedContacts, count: totalEmailCount };
}

async function getOpenedContactsForCampaign(
    campaignId: string,
    pagination?: PaginationSearchParam,
) {
    const supabase = createSupabaseServiceClient();

    // Get email IDs with open events
    const { data: openedEmails } = await supabase
        .from("email_activity_events")
        .select("emails(*)")
        .eq("type", "Open")
        .eq("emails.campaign_id", campaignId);

    if (!openedEmails || openedEmails.length === 0) {
        return { contacts: [], count: 0 };
    }

    // Filter out null contact IDs
    const contactIds = openedEmails
        .map((e) => e.emails?.contact_id)
        .filter((id): id is string => !!id);

    if (contactIds.length === 0) {
        return { contacts: [], count: 0 };
    }

    // Get paginated contacts with full details
    let query = supabase
        .from("campaign_contacts")
        .select("*, contacts!inner(*)", { count: "exact" })
        .eq("campaign_id", campaignId)
        .in("contact_id", contactIds);

    if (pagination) {
        const { from, to } = getPagination(
            parseInt(pagination.page),
            parseInt(pagination.page_size),
        );
        query = query.range(from, to - 1);
    }

    const { data: contacts, error, count } = await query;

    if (error) {
        log.error("Error fetching opened contacts", { error, campaignId });
        throw error;
    }

    return { contacts: contacts || [], count: count || 0 };
}

async function getClickedContactsForCampaign(
    campaignId: string,
    pagination?: PaginationSearchParam,
) {
    const supabase = createSupabaseServiceClient();

    // Get email IDs with click events
    const { data: clickedEmails } = await supabase
        .from("email_activity_events")
        .select("emails(*)")
        .eq("type", "LinkClick")
        .eq("emails.campaign_id", campaignId);

    if (!clickedEmails || clickedEmails.length === 0) {
        return { contacts: [], count: 0 };
    }

    // Filter out null contact IDs
    const contactIds = clickedEmails
        .map((e) => e.emails?.contact_id)
        .filter((id): id is string => !!id);

    if (contactIds.length === 0) {
        return { contacts: [], count: 0 };
    }

    // Get paginated contacts with full details
    let query = supabase
        .from("campaign_contacts")
        .select("*, contacts!inner(*)", { count: "exact" })
        .eq("campaign_id", campaignId)
        .in("contact_id", contactIds);

    if (pagination) {
        const { from, to } = getPagination(
            parseInt(pagination.page),
            parseInt(pagination.page_size),
        );
        query = query.range(from, to - 1);
    }

    const { data: contacts, error, count } = await query;

    if (error) {
        log.error("Error fetching clicked contacts", { error, campaignId });
        throw error;
    }

    return { contacts: contacts || [], count: count || 0 };
}

async function getUnsubscribedContactsForCampaign(
    campaignId: string,
    pagination?: PaginationSearchParam,
) {
    const supabase = createSupabaseServiceClient();

    // First, get the campaign's workspace_id to ensure we're filtering correctly
    const { data: campaign, error: campaignError } = await supabase
        .from("campaigns")
        .select("workspace_id")
        .eq("id", campaignId)
        .single();

    if (campaignError) {
        log.error("Error fetching campaign workspace", {
            error: campaignError,
            campaignId,
        });
        throw campaignError;
    }

    // Get all unsubscribe events to count distinct contact_ids
    // This matches the enhanced stats logic: COUNT(CASE WHEN eae.type = 'Unsubscribe' THEN e.contact_id END)
    const { data: allUnsubEvents, error: unsubError } = await supabase
        .from("email_activity_events")
        .select("emails!inner(contact_id, campaign_id, workspace_id)")
        .eq("type", "Unsubscribe")
        .eq("emails.campaign_id", campaignId)
        .eq("emails.workspace_id", campaign.workspace_id);

    if (unsubError) {
        log.error("Error fetching unsubscribe events", {
            error: unsubError,
            campaignId,
        });
        throw unsubError;
    }

    if (!allUnsubEvents || allUnsubEvents.length === 0) {
        return { contacts: [], count: 0 };
    }

    // Count distinct contact_ids (same as enhanced stats COUNT(DISTINCT ...))
    const distinctContactIds = new Set(
        allUnsubEvents
            .map((event) => event.emails?.contact_id)
            .filter((id): id is string => !!id),
    );
    const totalCount = distinctContactIds.size;

    log.info("Unsubscribes calculation", {
        campaignId,
        workspaceId: campaign.workspace_id,
        totalUnsubscribes: totalCount,
        rawEventCount: allUnsubEvents.length,
        distinctContactIds: Array.from(distinctContactIds).slice(0, 5), // Sample for debugging
    });

    // Convert Set to Array for the query
    const contactIds = Array.from(distinctContactIds);

    if (contactIds.length === 0) {
        return { contacts: [], count: 0 };
    }

    // Get contacts with full details - use smaller batches to avoid URL length issues
    const BATCH_SIZE = 100; // Process in smaller batches
    const contactBatches = splitIntoChunks(contactIds, BATCH_SIZE);

    let allContacts: Array<{ contacts: object }> = [];

    for (const batch of contactBatches) {
        const query = supabase
            .from("campaign_contacts")
            .select("*, contacts!inner(*)")
            .eq("campaign_id", campaignId)
            .eq("workspace_id", campaign.workspace_id)
            .in("contact_id", batch);

        const { data: contacts, error } = await query;

        if (error) {
            log.error("Error fetching unsubscribed contacts", {
                error,
                campaignId,
                batchSize: batch.length,
            });
            throw error;
        }

        allContacts = allContacts.concat(contacts || []);
    }

    // Apply pagination to the final results
    let paginatedContacts = allContacts;
    if (pagination) {
        const { from, to } = getPagination(
            parseInt(pagination.page),
            parseInt(pagination.page_size),
        );
        paginatedContacts = allContacts.slice(from, to);
    }

    return { contacts: paginatedContacts, count: totalCount };
}

async function getBouncedContactsForCampaign(
    campaignId: string,
    pagination?: PaginationSearchParam,
) {
    const supabase = createSupabaseServiceClient();

    // First, get the campaign's workspace_id to ensure we're filtering correctly
    const { data: campaign, error: campaignError } = await supabase
        .from("campaigns")
        .select("workspace_id")
        .eq("id", campaignId)
        .single();

    if (campaignError) {
        log.error("Error fetching campaign workspace", {
            error: campaignError,
            campaignId,
        });
        throw campaignError;
    }

    // Use the same logic as enhanced stats: count ALL email records, not distinct contact IDs
    // This matches: COUNT(DISTINCT CASE WHEN e.status = 'Bounced' THEN e.id END)
    const { data: allBouncedEmails, error: bounceError } = await supabase
        .from("emails")
        .select("id, contact_id, status")
        .eq("campaign_id", campaignId)
        .eq("workspace_id", campaign.workspace_id)
        .neq("from_email", "hello@reachpilot.ai")
        .not("status", "eq", "Cancelled")
        .not("status", "eq", "Preview")
        .eq("status", "Bounced");

    if (bounceError) {
        log.error("Error fetching bounced emails", {
            error: bounceError,
            campaignId,
        });
        throw bounceError;
    }

    if (!allBouncedEmails || allBouncedEmails.length === 0) {
        return { contacts: [], count: 0 };
    }

    // Count ALL email records (same as enhanced stats) - not distinct contacts
    const totalEmailCount = allBouncedEmails.length;

    // Get unique contact IDs for fetching contact details
    const distinctContactIds = new Set(
        allBouncedEmails
            .map((email) => email.contact_id)
            .filter((id): id is string => id !== null),
    );

    // Convert Set to Array for the query
    const contactIds = Array.from(distinctContactIds);

    if (contactIds.length === 0) {
        return { contacts: [], count: 0 };
    }

    // Get contacts with full details - use smaller batches to avoid URL length issues
    const BATCH_SIZE = 100; // Process in smaller batches
    const contactBatches = splitIntoChunks(contactIds, BATCH_SIZE);

    let allContacts: Array<{ contacts: object }> = [];

    for (const batch of contactBatches) {
        const query = supabase
            .from("campaign_contacts")
            .select("*, contacts!inner(*)")
            .eq("campaign_id", campaignId)
            .eq("workspace_id", campaign.workspace_id)
            .in("contact_id", batch);

        const { data: contacts, error } = await query;

        if (error) {
            log.error("Error fetching bounced contacts", {
                error,
                campaignId,
                batchSize: batch.length,
            });
            throw error;
        }

        allContacts = allContacts.concat(contacts || []);
    }

    // Apply pagination to the final results
    let paginatedContacts = allContacts;
    if (pagination) {
        const { from, to } = getPagination(
            parseInt(pagination.page),
            parseInt(pagination.page_size),
        );
        paginatedContacts = allContacts.slice(from, to);
    }

    return { contacts: paginatedContacts, count: totalEmailCount };
}

// Get contacts to whom the first email was sent
async function getFirstEmailContactsForCampaign(
    campaignId: string,
    pagination?: PaginationSearchParam,
) {
    const supabase = createSupabaseServiceClient();

    // Get paginated contacts with full details
    let query = supabase
        .from("emails")
        .select("*, contacts!inner(*)", { count: "exact" })
        .eq("campaign_id", campaignId)
        .eq("sequence_number", 1)
        .contains("sentiments", ["Sent"]);

    if (pagination) {
        const { from, to } = getPagination(
            parseInt(pagination.page),
            parseInt(pagination.page_size),
        );
        query = query.range(from, to - 1);
    }

    const { data: contacts, error, count } = await query;

    if (error) {
        log.error("Error fetching first email contacts", { error, campaignId });
        throw error;
    }

    return { contacts: contacts || [], count: count || 0 };
}

// Get contacts to whom the second email was sent
async function getSecondEmailContactsForCampaign(
    campaignId: string,
    pagination?: PaginationSearchParam,
) {
    const supabase = createSupabaseServiceClient();

    // Get paginated contacts with full details
    let query = supabase
        .from("emails")
        .select("*, contacts!inner(*)", { count: "exact" })
        .eq("campaign_id", campaignId)
        .eq("sequence_number", 2)
        .contains("sentiments", ["Sent"]);

    if (pagination) {
        const { from, to } = getPagination(
            parseInt(pagination.page),
            parseInt(pagination.page_size),
        );
        query = query.range(from, to - 1);
    }

    const { data: contacts, error, count } = await query;

    if (error) {
        log.error("Error fetching second email contacts", {
            error,
            campaignId,
        });
        throw error;
    }

    return { contacts: contacts || [], count: count || 0 };
}

// Get contacts to whom the third email was sent
async function getThirdEmailContactsForCampaign(
    campaignId: string,
    pagination?: PaginationSearchParam,
) {
    const supabase = createSupabaseServiceClient();

    // Get paginated contacts with full details
    let query = supabase
        .from("emails")
        .select("*, contacts!inner(*)", { count: "exact" })
        .eq("campaign_id", campaignId)
        .eq("sequence_number", 3)
        .contains("sentiments", ["Sent"]);

    if (pagination) {
        const { from, to } = getPagination(
            parseInt(pagination.page),
            parseInt(pagination.page_size),
        );
        query = query.range(from, to - 1);
    }

    const { data: contacts, error, count } = await query;

    if (error) {
        log.error("Error fetching third email contacts", { error, campaignId });
        throw error;
    }

    return { contacts: contacts || [], count: count || 0 };
}

// Get contacts to whom the fourth email was sent
async function getFourthEmailContactsForCampaign(
    campaignId: string,
    pagination?: PaginationSearchParam,
) {
    const supabase = createSupabaseServiceClient();

    // Get paginated contacts with full details
    let query = supabase
        .from("emails")
        .select("*, contacts!inner(*)", { count: "exact" })
        .eq("campaign_id", campaignId)
        .eq("sequence_number", 4)
        .contains("sentiments", ["Sent"]);

    if (pagination) {
        const { from, to } = getPagination(
            parseInt(pagination.page),
            parseInt(pagination.page_size),
        );
        query = query.range(from, to - 1);
    }

    const { data: contacts, error, count } = await query;

    if (error) {
        log.error("Error fetching fourth email contacts", {
            error,
            campaignId,
        });
        throw error;
    }

    return { contacts: contacts || [], count: count || 0 };
}
async function getNotStartedContactsForCampaign(
    campaignId: string,
    pagination?: PaginationSearchParam,
) {
    const supabase = createSupabaseServiceClient();

    // Get total leads count from campaign (same as enhanced stats)
    const { data: campaign, error: campaignError } = await supabase
        .from("campaigns")
        .select("lead_count")
        .eq("id", campaignId)
        .single();

    if (campaignError) {
        log.error("Error fetching campaign", {
            error: campaignError,
            campaignId,
        });
        throw campaignError;
    }

    // Get leads already enriched (same logic as enhanced campaign stats)
    const { data: enrichedData, error: enrichedError } = await supabase
        .from("campaign_contacts")
        .select("contact_id")
        .eq("campaign_id", campaignId)
        .in("next_action_status", [
            "send_email_1",
            "send_email_2",
            "send_email_3",
            "send_email_4",
            "completed",
        ]);

    if (enrichedError) {
        log.error("Error fetching enriched contacts", {
            error: enrichedError,
            campaignId,
        });
        throw enrichedError;
    }

    const leadsAlreadyEnriched = enrichedData?.length || 0;
    const totalLeads = campaign?.lead_count || 0;

    const notStartedCount = Math.max(totalLeads - leadsAlreadyEnriched, 0);

    log.info("Not Started calculation", {
        campaignId,
        totalLeads,
        leadsAlreadyEnriched,
        notStartedCount,
    });

    // Use hardcoded string like other working functions
    let query = supabase
        .from("campaign_contacts")
        .select("*, contacts!inner(*)", { count: "exact" })
        .eq("campaign_id", campaignId)
        .eq("next_action_status", "enrich_contact");

    if (pagination) {
        const { from, to } = getPagination(
            parseInt(pagination.page),
            parseInt(pagination.page_size),
        );
        query = query.range(from, to - 1);
    }

    const { data: contacts, error } = await query;

    if (error) {
        log.error("Error fetching not started contacts", { error, campaignId });
        throw error;
    }

    log.info("Not Started contacts query result", {
        campaignId,
        contactsFound: contacts?.length || 0,
        notStartedCount,
    });

    // Return the calculated count (same as leads_yet_to_enrich) and the actual contacts
    return { contacts: contacts || [], count: notStartedCount };
}

async function getInProgressContactsForCampaign(
    campaignId: string,
    pagination?: PaginationSearchParam,
) {
    const supabase = createSupabaseServiceClient();

    // First, get the campaign's workspace_id to ensure we're filtering correctly
    const { data: campaign, error: campaignError } = await supabase
        .from("campaigns")
        .select("workspace_id")
        .eq("id", campaignId)
        .single();

    if (campaignError) {
        log.error("Error fetching campaign workspace", {
            error: campaignError,
            campaignId,
        });
        throw campaignError;
    }

    // Get all enriched contacts (leads_already_enriched)
    const { count, error: countError } = await supabase
        .from("campaign_contacts")
        .select("contact_id", { count: "exact", head: true })
        .eq("campaign_id", campaignId)
        .eq("workspace_id", campaign.workspace_id)
        .in("next_action_status", [
            "send_email_1",
            "send_email_2",
            "send_email_3",
            "send_email_4",
        ]);

    if (countError) {
        log.error("Error fetching enriched contacts", {
            error: countError,
            campaignId,
        });
        throw countError;
    }

    if (!count || count === 0) {
        return { contacts: [], count: 0 };
    }

    const totalCount = count;

    // Use distinct to avoid duplicates
    const { data: contacts, error: contactsError } = await supabase
        .from("campaign_contacts")
        .select(
            `
            contact_id,
            next_action_status,
            error,
            created_at,
            updated_at,
            contacts!inner(*)
        `,
        )
        .eq("campaign_id", campaignId)
        .eq("workspace_id", campaign.workspace_id)
        .in("next_action_status", [
            "send_email_1",
            "send_email_2",
            "send_email_3",
            "send_email_4",
        ])
        .order("contact_id");

    if (contactsError) {
        log.error("Error fetching in progress contacts", {
            error: contactsError,
            campaignId,
        });
        throw contactsError;
    }

    // Remove duplicates based on contact_id to ensure unique contacts
    const uniqueContacts = (contacts || []).reduce(
        (acc: typeof contacts, contact: (typeof contacts)[0]) => {
            const existingContact = acc.find(
                (c) => c.contact_id === contact.contact_id,
            );
            if (!existingContact) {
                acc.push(contact);
            }
            return acc;
        },
        [] as typeof contacts,
    );

    // Apply pagination to the final results
    let paginatedContacts = uniqueContacts;
    if (pagination) {
        const { from, to } = getPagination(
            parseInt(pagination.page),
            parseInt(pagination.page_size),
        );
        paginatedContacts = uniqueContacts.slice(from, to);
    }

    return { contacts: paginatedContacts, count: totalCount };
}

async function getCompletedContactsForCampaign(
    campaignId: string,
    pagination?: PaginationSearchParam,
) {
    const supabase = createSupabaseServiceClient();

    // Get paginated contacts - use the same logic as enhanced stats
    // COUNT(DISTINCT CASE WHEN cc.next_action_status = 'completed' THEN cc.contact_id END)
    let query = supabase
        .from("campaign_contacts")
        .select("*, contacts!inner(*)", { count: "exact" })
        .eq("campaign_id", campaignId)
        .eq("next_action_status", "completed");

    if (pagination) {
        const { from, to } = getPagination(
            parseInt(pagination.page),
            parseInt(pagination.page_size),
        );
        query = query.range(from, to - 1);
    }

    const { data: contacts, error, count } = await query;

    if (error) {
        log.error("Error fetching completed contacts", { error, campaignId });
        throw error;
    }

    return { contacts: contacts || [], count: count || 0 };
}

async function getSkippedContactsForCampaign(
    campaignId: string,
    pagination?: PaginationSearchParam,
) {
    const supabase = createSupabaseServiceClient();

    // Get paginated contacts with full details
    let query = supabase
        .from("campaign_contacts")
        .select("*, contacts!inner(*)", { count: "exact" })
        .eq("campaign_id", campaignId)
        .in("next_action_status", ["error", "not_fit", "unable_to_enrich"]);

    if (pagination) {
        const { from, to } = getPagination(
            parseInt(pagination.page),
            parseInt(pagination.page_size),
        );
        query = query.range(from, to - 1);
    }

    const { data: contacts, error, count } = await query;

    if (error) {
        log.error("Error fetching skipped contacts", { error, campaignId });
        throw error;
    }

    return { contacts: contacts || [], count: count || 0 };
}

export async function getSkippedContactsWithDetails(
    campaignId: string,
    pagination?: PaginationSearchParam,
) {
    const supabase = createSupabaseServiceClient();

    let query = supabase
        .from("campaign_contacts")
        .select(
            `
            contact_id,
            campaign_id,
            next_action_status,
            error,
            next_action_at,
            created_at,
            updated_at,
            contacts (
                id,
                first_name,
                last_name,
                email,
                company_name,
                title,
                city,
                country,
                phone_number,
                linkedin_url,
                website_url
            )
        `,
            { count: "exact" },
        )
        .eq("campaign_id", campaignId)
        .in("next_action_status", ["error", "not_fit", "unable_to_enrich"])
        .order("created_at", { ascending: false });

    if (pagination) {
        const { from, to } = getPagination(
            parseInt(pagination.page),
            parseInt(pagination.page_size),
        );
        query = query.range(from, to - 1);
    }

    const { data: skippedContacts, error, count } = await query;

    if (error) {
        log.error("Error fetching skipped contacts for campaign", {
            error,
            campaignId,
        });
        throw error;
    }

    return { contacts: skippedContacts || [], count: count || 0 };
}

export async function copyImportedContactsToNewList(
    sourceListId: string,
    targetListId: string,
): Promise<Map<string, string>> {
    log.info("Copying imported contacts to new list", {
        sourceListId,
        targetListId,
    });

    const result = await pg.raw<{
        rows: Array<{ old_id: string; new_id: string }>;
    }>(
        `
WITH source_contacts AS (
    SELECT id AS old_id,
           workspace_id, email, first_name, last_name, name, company_name,
           phone_number, linkedin_url, job_title, country, website_url, custom_data
    FROM imported_contacts
    WHERE list_id = ?
),
inserted AS (
    INSERT INTO imported_contacts (
        workspace_id, list_id, email, first_name, last_name, name, company_name,
        phone_number, linkedin_url, job_title, country, website_url, custom_data,
        created_at, updated_at
    )
    SELECT 
        workspace_id, ?, email, first_name, last_name, name, company_name,
        phone_number, linkedin_url, job_title, country, website_url, custom_data,
        NOW(), NOW()
    FROM source_contacts
    RETURNING id
)
SELECT sc.old_id, i.id AS new_id
FROM (
    SELECT id, ROW_NUMBER() OVER () AS rn FROM inserted
) i
JOIN (
    SELECT old_id, ROW_NUMBER() OVER () AS rn FROM source_contacts
) sc USING (rn);
`,
        [sourceListId, targetListId],
    );

    if (!result.rows || result.rows.length === 0) {
        log.info("No imported contacts found in source list", {
            sourceListId,
        });
        return new Map();
    }

    const oldToNewIdMap = new Map<string, string>();
    for (const row of result.rows) {
        oldToNewIdMap.set(row.old_id, row.new_id);
    }

    log.info("Successfully copied imported contacts to new list", {
        count: result.rows.length,
        sourceListId,
        targetListId,
    });

    return oldToNewIdMap;
}

export async function remapCampaignContactsToNewList(
    campaignId: string,
    oldToNewImportedContactMap: Map<string, string>,
): Promise<number> {
    const mapEntries = Array.from(oldToNewImportedContactMap.entries());

    if (mapEntries.length === 0) {
        log.info("No imported contact mappings to process", { campaignId });
        return 0;
    }

    return await pg.transaction(async (trx) => {
        await trx.raw(
            `
            CREATE TEMP TABLE temp_id_mapping AS
            SELECT 
                unnest(?::text[]) as old_imported_id,
                unnest(?::text[]) as new_imported_id
            `,
            [
                mapEntries.map(([oldId]) => oldId),
                mapEntries.map(([, newId]) => newId),
            ],
        );

        await trx.raw(
            `CREATE INDEX idx_temp_mapping ON temp_id_mapping(old_imported_id)`,
        );

        const result = await trx.raw<{
            rows: Array<{ count: number }>;
        }>(
            `
            WITH old_contact_data AS (
                SELECT 
                    old_c.id as old_contact_id,
                    old_c.enriched_at,
                    old_c.unsubscribed_at,
                    old_c.do_not_send_reason,
                    old_c.email_validated_at,
                    old_c.email_validation_status,
                    m.new_imported_id
                FROM campaign_contacts cc
                JOIN contacts old_c ON cc.contact_id = old_c.id
                JOIN temp_id_mapping m ON old_c.source_id = m.old_imported_id
                WHERE cc.campaign_id = ?
            ),
            new_contacts AS (
                INSERT INTO contacts (
                    email, first_name, last_name, name, company_name, 
                    phone_number, linkedin_url, title, country, website_url,
                    source, source_id, enriched_at, unsubscribed_at, 
                    do_not_send_reason, email_validated_at, email_validation_status,
                    created_at, updated_at
                )
                SELECT 
                    new_ic.email, new_ic.first_name, new_ic.last_name,
                    COALESCE(
                        NULLIF(TRIM(CONCAT(new_ic.first_name, ' ', new_ic.last_name)), ''),
                        new_ic.name,
                        new_ic.email
                    ),
                    new_ic.company_name, new_ic.phone_number, new_ic.linkedin_url,
                    new_ic.job_title, new_ic.country, new_ic.website_url,
                    'csv', new_ic.id::text,
                    ocd.enriched_at, ocd.unsubscribed_at, 
                    ocd.do_not_send_reason, ocd.email_validated_at, ocd.email_validation_status,
                    NOW(), NOW()
                FROM old_contact_data ocd
                JOIN imported_contacts new_ic ON new_ic.id::text = ocd.new_imported_id
                RETURNING id, source_id
            ),
            contact_mapping AS (
                SELECT 
                    ocd.old_contact_id,
                    nc.id as new_contact_id
                FROM old_contact_data ocd
                JOIN new_contacts nc ON nc.source_id = ocd.new_imported_id
            ),
            updated AS (
                UPDATE campaign_contacts cc
                SET contact_id = cm.new_contact_id, updated_at = NOW()
                FROM contact_mapping cm
                WHERE cc.campaign_id = ? 
                    AND cc.contact_id = cm.old_contact_id
                RETURNING 1
            )
            SELECT COUNT(*)::int as count FROM updated
            `,
            [campaignId, campaignId],
        );

        await trx.raw(`DROP TABLE IF EXISTS temp_id_mapping`);

        const updatedCount = result.rows?.[0]?.count || 0;

        log.info("Successfully re-mapped campaign contacts to new list", {
            remappedCount: updatedCount,
            campaignId,
        });

        return updatedCount;
    });
}

export async function copyImportedDomainsToNewList(
    sourceListId: string,
    targetListId: string,
): Promise<number> {
    const result = await pg.raw<{ rows: Array<{ count: number }> }>(
        `
        WITH inserted AS (
            INSERT INTO imported_domains (
                workspace_id, list_id, name, company_name, 
                company_linkedin_url, created_at, updated_at
            )
            SELECT 
                workspace_id, ? as list_id, name, company_name,
                company_linkedin_url, NOW(), NOW()
            FROM imported_domains
            WHERE list_id = ?
            RETURNING id
        )
        SELECT COUNT(*)::int as count FROM inserted
        `,
        [targetListId, sourceListId],
    );

    const count = result.rows?.[0]?.count || 0;

    log.info("Successfully copied imported domains to new list", {
        count,
        sourceListId,
        targetListId,
    });

    return count;
}

export async function getCampaignAccountQuantity(
    includedDomainListId: string,
    excludedDomainListId?: string,
): Promise<number | null> {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase.rpc("get_campaign_account_quanity", {
        included_domain_list_id: includedDomainListId,
        excluded_domain_list_id: excludedDomainListId ?? undefined,
    });

    if (error) {
        log.error("Error getting campaign account quantity", {
            error,
            includedDomainListId,
            excludedDomainListId,
        });
        throw error;
    }

    return data;
}
