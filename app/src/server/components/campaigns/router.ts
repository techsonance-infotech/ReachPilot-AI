import { route } from "@/server/utils/routes";
import * as controller from "./controller";
import {
    generateCampaignBody,
    generateBuyerPersonasBody,
    generateCampaignResponse,
    generateDemoCampaignBody,
    videoFormData,
    regenerateDemoCampaignBody,
    uploadImageBody,
    generateAccountFitAnalysisBody,
    generateVideoPreviewBody,
    generateLeadFitAnalysisBody,
    generateTestEmailBody,
    deletePersonaFromOfferBody,
    stopSequenceForLeadBody,
} from "@/common/models/api/campaigns/generate";
import * as db from "@/server/components/campaigns/database";
import {
    campaignStatus,
    campaignUpdate,
    emailPromptInsert,
    emailPromptInsertUpdate,
    ImportedDomainInsert,
    campaignCompanyUpdate,
    WorkspaceRow,
    Json,
} from "@reachpilot-ai/db";
import {
    createIntentCampaignBody,
    triggerCampaignBody,
    unsubscribeEmailFromCampaignBody,
    updateCampaignMetadataFieldBody,
    updateCampaignSellerPersonas,
    linkedInStatusUpdateBody,
} from "@/common/models/api/campaigns/crud";
import { ApiError } from "@/common/models/api/ApiError";
import { importDomainsBody } from "@/common/models/api/lists/crud";
import { paginationSearchParam } from "@/common/models/common";
import { NextResponse } from "next/server";
import { getDomainFromUrl } from "@/common/utils/string";
import { z } from "zod";
import { linkedinMessageBody } from "@/common/models/llm";
import log from "@/server/utils/log";
import { emailsStatusBody } from "@/common/models/api/campaigns/trigger";
import { linkedinCrmLeadsBody } from "@/common/models/api/campaigns/crm";

import { handleLinkedInAIResponseBody } from "@/common/models/api/campaigns/relationships";
import {
    sendCampaignPausedNotification,
    sendCampaignResumeNotification,
} from "../../services/notifications/campaign-notifications";
import { createSupabaseServiceClient } from "@/server/services/supabase";
import axios from "axios";
import config from "@/server/config";

// Define proper types for CRM data
type CrmAccountInsert = {
    workspace_id: string;
    domain: string;
    name: string;
    account_type: string;
    lead_source: string;
    source_tables: string[];
    custom_fields: Json;
};

// Function to get company domain from Perplexity API
async function getCompanyDomain(companyName: string): Promise<string | null> {
    try {
        const systemMessage = {
            role: "system",
            content:
                "You are a business researcher who finds company domains. Return only the domain name without http:// or https:// prefix.",
        };

        const userPrompt = `Find the official website domain for the company: ${companyName}

IMPORTANT: Return ONLY the domain name (e.g., "example.com") without any protocol, slashes, or additional text. If you can't find a reliable domain, return null.`;

        const messages = [systemMessage, { role: "user", content: userPrompt }];

        const requestData = {
            model: "sonar",
            messages,
            max_tokens: 100,
            temperature: 0.1,
            return_citations: false,
            web_search_options: {
                search_context_size: "medium",
            },
            response_format: {
                type: "json_schema",
                json_schema: {
                    schema: {
                        type: "object",
                        properties: {
                            domain: { type: "string" },
                        },
                        required: ["domain"],
                    },
                },
            },
        };

        const response = await axios.post(
            "https://api.perplexity.ai/chat/completions",
            requestData,
            {
                timeout: 30000,
                headers: {
                    Authorization: `Bearer ${config.perplexity?.API_KEY}`,
                    "Content-Type": "application/json",
                },
            },
        );

        const responseText = response.data.choices[0].message.content.trim();
        const result = JSON.parse(responseText);

        return result.domain || null;
    } catch (error) {
        log.error("Error getting company domain:", error);
        return null;
    }
}

export async function processDomainImport(
    body: z.infer<typeof importDomainsBody>,
    workspaceId: string,
    listId: string,
) {
    const totalRowsReceived = body.data.length;
    log.info(`CSV domain import started`, {
        listId,
        workspaceId,
        totalRowsReceived,
        headerCount: body.headers.length,
    });

    const errors = {
        nonStringDomains: 0,
        notMappedToDomain: 0,
        invalidDomains: 0,
        errorCount: 0,
    };

    const records = body.data.reduce((arr, row, _rowIndex) => {
        let _processedRow = false;
        body.headers.forEach((col) => {
            const domain = row[col.headerName];

            if (typeof domain !== "string") {
                errors.nonStringDomains++;
                return;
            }

            if (col.fieldName !== "domain") {
                errors.notMappedToDomain++;
                return;
            }

            const extractedDomain = getDomainFromUrl(domain);

            if (!extractedDomain) {
                errors.invalidDomains++;
                return;
            }

            _processedRow = true;
            arr.push({
                name: extractedDomain,
                company_name: (row.company_name as string | null) ?? null,
                company_linkedin_url:
                    (row.company_linkedin_url as string | null) ?? null,
                workspace_id: workspaceId,
                list_id: listId,
            });
        });

        return arr;
    }, [] as ImportedDomainInsert[]);

    log.info(`CSV domain processing completed`, {
        listId,
        totalRowsReceived,
        validDomainsExtracted: records.length,
        skippedRows: totalRowsReceived - records.length,
        errors,
    });

    const importResult = await db.importDomains(records);

    log.info(`CSV domain import completed`, {
        listId,
        workspaceId,
        ...importResult,
    });

    log.info(
        `IMPORT SUMMARY: Received ${totalRowsReceived} rows → Extracted ${records.length} valid domains → Imported ${importResult.successfullyUpserted} (with ${importResult.duplicates} potential duplicates)`,
    );

    if (
        errors.nonStringDomains > 0 ||
        errors.notMappedToDomain > 0 ||
        errors.invalidDomains > 0 ||
        importResult.failedChunks > 0
    ) {
        log.warn(
            `IMPORT ERROR SUMMARY: Non-string:${errors.nonStringDomains}, Not mapped:${errors.notMappedToDomain}, Invalid:${errors.invalidDomains}, Failed chunks:${importResult.failedChunks}`,
        );
    }

    return {
        totalRowsReceived,
        validDomainsExtracted: records.length,
        skippedRows: totalRowsReceived - records.length,
        importStats: {
            success: importResult.success,
            totalProcessed: importResult.totalProcessed,
            totalChunks: importResult.totalChunks,
            failedChunks: importResult.failedChunks,
        },
    };
}

export const domains = {
    import: {
        POST: route<typeof importDomainsBody, "id">(
            {
                body: importDomainsBody,
                auth: "required",
                roles: ["Owner", "Manager"],
            },
            async ({ body, params, workspace }) => {
                return processDomainImport(body, workspace.id, params.id);
            },
        ),
    },
};

export const videos = {
    preview: {
        POST: route<typeof generateVideoPreviewBody, "id">(
            {
                auth: "required",
                roles: ["Owner", "Manager"],
                body: generateVideoPreviewBody,
            },
            async ({ body, workspace, params }) => {
                const { id: campaignId } = params;

                const campaign = await controller.generateVideoPreview(
                    campaignId,
                    workspace.id,
                    body,
                );

                return campaign;
            },
        ),
    },
};

export const buyerPersonas = {
    generate: {
        POST: route<typeof generateBuyerPersonasBody, "id">(
            {
                auth: "required",
                body: generateBuyerPersonasBody,
            },
            async ({ body, workspace, params }) => {
                const { id: campaignId } = params;

                return controller.regenerateBuyerPersonasForCampaign({
                    campaignId,
                    workspaceId: workspace.id,
                    jobTitles: body.jobTitles,
                    companySizes: body.companySizes,
                    personLocations: body.personLocations,
                    includeLeadsOnlyFromAccountFits:
                        body.includeLeadsOnlyFromAccountFits,
                    includeSimilarTitles: body.includeSimilarTitles,
                    leadLimit: 100,
                    existingUserAddedPersonas: body.existingUserAddedPersonas,
                    regenerateEmails: true,
                });
            },
        ),
    },
};

export const accountFitAnalysis = {
    POST: route<typeof generateAccountFitAnalysisBody, "id">(
        {
            auth: "required",
            body: generateAccountFitAnalysisBody,
        },
        async ({ body, workspace, params }) => {
            const { id: campaignId } = params;

            return controller.generateAccountFitAnalysis(
                campaignId,
                workspace.id,
                body,
            );
        },
    ),
};

export const generate = {
    POST: route(
        {
            auth: "required",
            roles: ["Owner", "Manager"],
            body: generateCampaignBody,
            response: generateCampaignResponse,
        },
        async ({ body, user, workspace }) => {
            return controller.generateCampaign(
                {
                    url: body.url,
                    companyOverview: body.companyOverview,
                    options: body.options,
                    type: body.type,
                },
                workspace,
                user,
            );
        },
    ),
    demo: {
        POST: route(
            {
                auth: "required",
                roles: ["Owner", "Manager"],
                body: generateDemoCampaignBody,
            },
            async ({}) => {},
        ),
    },
};

export const campaign = {
    GET: route<never, "id">(
        { auth: "required" },
        async function ({ params, workspace }) {
            const { id: campaignId } = params;

            const campaign = await db.getCampaign(workspace.id, campaignId);

            if (!campaign) {
                throw new ApiError({
                    status: 404,
                    message: "Campaign not found",
                });
            }

            return campaign;
        },
    ),

    PUT: route<typeof campaignUpdate, "id">(
        {
            auth: "required",
            roles: ["Owner", "Manager"],
            body: campaignUpdate,
        },
        async ({ body, params, workspace }) => {
            const campaign = await db.getCampaign(workspace.id, params.id);

            if (!campaign) {
                throw new ApiError({
                    status: 404,
                    message: "Campaign not found",
                });
            }

            const currentStatus = campaign.status;
            const newStatus = body.status;

            let campaignUpdateBody = body;
            if (currentStatus === campaignStatus.Values.Draft) {
                if (
                    newStatus &&
                    newStatus !== campaignStatus.Values.Draft &&
                    newStatus !== campaignStatus.Values.Planning
                ) {
                    throw new ApiError({
                        status: 400,
                        message: "Invalid status transition",
                    });
                }
            } else if (currentStatus === campaignStatus.Values.Paused) {
                if (
                    newStatus &&
                    newStatus !== campaignStatus.Values.Paused &&
                    newStatus !== campaignStatus.Values.Running
                ) {
                    throw new ApiError({
                        status: 400,
                        message: "Invalid status transition",
                    });
                }

                // If transitioning to running
                if (newStatus === campaignStatus.Values.Running) {
                    campaignUpdateBody = {
                        id: campaign.id,
                        workspace_id: campaign.workspace_id,
                        status: campaignStatus.Values.Running,
                        pause_reason: null,
                        safety_paused_until: null,
                    };
                } else {
                    // Allow field updates while preserving paused status
                    campaignUpdateBody = {
                        ...body,
                        status: currentStatus,
                    };
                }
            } else if (currentStatus === campaignStatus.Values.Running) {
                if (
                    newStatus &&
                    newStatus !== campaignStatus.Values.Running &&
                    newStatus !== campaignStatus.Values.Paused
                ) {
                    throw new ApiError({
                        status: 400,
                        message: "Invalid status transition",
                    });
                }

                // If transitioning to paused
                if (newStatus === campaignStatus.Values.Paused) {
                    campaignUpdateBody = {
                        id: campaign.id,
                        workspace_id: campaign.workspace_id,
                        status: campaignStatus.Values.Paused,
                        // Preserve pause_reason if provided in the request body
                        ...(body.pause_reason && {
                            pause_reason: body.pause_reason,
                        }),
                    };
                } else {
                    // Allow field updates while preserving current status
                    campaignUpdateBody = {
                        ...body,
                        status: currentStatus,
                    };
                }
            } else {
                // For other statuses (Planning, Completed, etc.), allow field updates while preserving status
                if (newStatus && newStatus !== currentStatus) {
                    throw new ApiError({
                        status: 400,
                        message: "Invalid status transition",
                    });
                }

                campaignUpdateBody = {
                    ...body,
                    status: currentStatus,
                };
            }

            const updatedCampaign = await db.updateCampaign({
                ...campaignUpdateBody,
                id: params.id,
                workspace_id: workspace.id,
            });

            return updatedCampaign;
        },
    ),

    DELETE: route<never, "id">(
        { auth: "required", roles: ["Owner", "Manager"] },
        async function ({ params, workspace }) {
            const { id: campaignId } = params;
            const campaign = await db.getCampaign(workspace.id, campaignId);

            if (!campaign) {
                throw new ApiError({
                    status: 404,
                    message: "Campaign not found",
                });
            }

            return db.deleteCampaign(workspace.id, campaignId);
        },
    ),

    clone: {
        POST: route<never, "id">(
            {
                auth: "required",
                roles: ["Owner", "Manager"],
            },
            async function ({ params, workspace }) {
                const campaignId = params.id;

                return controller.cloneCampaign(campaignId, workspace.id);
            },
        ),
    },

    emails: {
        POST: route<never, "id">(
            {
                auth: "required",
                roles: ["Owner", "Manager"],
            },
            async ({ workspace, params }) => {
                const campaignId = params.id;

                const campaign = await controller.regenerateEmailsForCampaign({
                    campaignId,
                    workspaceId: workspace.id,
                });

                return campaign;
            },
        ),
    },

    companies: {
        PUT: route<typeof campaignCompanyUpdate, "id">(
            {
                auth: "required",
                roles: ["Owner", "Manager"],
                body: campaignCompanyUpdate,
            },
            async function ({ body, params, workspace }) {
                const updatedCampaignCompany =
                    await controller.updateCampaignCompany(
                        workspace.id,
                        params.id,
                        body,
                    );

                return updatedCampaignCompany;
            },
        ),
    },

    contacts: {
        GET: route<never, "id", "page" | "page_size" | "sentiments">(
            {
                auth: "required",
                searchParams: paginationSearchParam.extend({
                    sentiments: z.string().optional(),
                }),
            },
            async function ({ workspace, params, searchParams }) {
                const { id: campaignId } = params;

                const campaign = await db.getCampaign(workspace.id, campaignId);

                if (!campaign) {
                    throw new ApiError({
                        status: 404,
                        message: "Campaign not found",
                    });
                }

                const { sentiments } = searchParams;

                const contacts = await db.getCampaignContacts(
                    campaignId,
                    workspace.id,
                    searchParams,
                    sentiments,
                );

                return contacts;
            },
        ),
    },

    filteredContacts: {
        GET: route<never, "id", "page" | "page_size" | "filter" | "sequence">(
            {
                auth: "required",
                searchParams: paginationSearchParam.extend({
                    filter: z.string().optional(),
                    sequence: z.string().optional(),
                }),
            },
            async function ({ workspace, params, searchParams }) {
                const { id: campaignId } = params;

                const campaign = await db.getCampaign(workspace.id, campaignId);

                if (!campaign) {
                    throw new ApiError({
                        status: 404,
                        message: "Campaign not found",
                    });
                }

                const filter = searchParams.filter || "All";
                const emailSequence = searchParams.sequence;

                const contacts = await db.getCampaignContactsByFilter(
                    campaignId,
                    workspace.id,
                    filter,
                    searchParams,
                    emailSequence,
                );

                return contacts;
            },
        ),
    },

    organizations: {
        GET: route<never, "id">(
            {
                auth: "required",
            },
            async function ({ workspace, params }) {
                const { id: campaignId } = params;

                const campaign = await db.getCampaign(workspace.id, campaignId);

                if (!campaign) {
                    throw new ApiError({
                        status: 404,
                        message: "Campaign not found",
                    });
                }

                const organizations =
                    await db.getOrganizationsByCampaignId(campaignId);

                // Transform the database records to match the frontend interface
                const transformedOrganizations = organizations.map((org) => ({
                    id: org.id,
                    name: org.name,
                    website_url: org.website_url,
                    linkedin_url: org.linkedin_url,
                    primary_domain: org.website_url
                        ? new URL(org.website_url).hostname
                        : undefined,
                    account_fit_analysis: {
                        status: "Success" as const,
                        score: org.match_percentage || 0,
                        description:
                            org.description ||
                            `${org.name} is similar to your ideal customer profile.`,
                        signals_matched: org.matching_criteria || [
                            `Similar to search criteria`,
                        ],
                        reason: org.primary_industry
                            ? `Primary industry: ${org.primary_industry}`
                            : undefined,
                    },
                }));

                return transformedOrganizations;
            },
        ),
    },

    sellerPersonas: {
        GET: route<never, "id">(
            { auth: "required" },
            async function ({ params, workspace }) {
                const { id: campaignId } = params;

                const campaign = await db.getCampaign(workspace.id, campaignId);

                if (!campaign) {
                    throw new ApiError({
                        status: 404,
                        message: "Campaign not found",
                    });
                }

                const sellerPersonas = await db.getCampaignSellerPersonas(
                    workspace.id,
                    campaignId,
                );

                return sellerPersonas;
            },
        ),
        PUT: route<typeof updateCampaignSellerPersonas, "id">(
            {
                auth: "required",
                body: updateCampaignSellerPersonas,
            },
            async function ({ body, params, workspace }) {
                const campaignSellerPersonas =
                    await controller.updateCampaignSellerPersonas(
                        workspace.id,
                        params.id,
                        body,
                    );

                const sellerPersonaList = await db.getSellerPersonasList(
                    campaignSellerPersonas.map(
                        (persona) => persona.seller_persona_id,
                    ),
                );

                return sellerPersonaList;
            },
        ),
    },

    downloadCSV: {
        GET: route<never, "id", "filter">(
            {
                auth: "required",
                roles: ["Owner", "Manager"],
                searchParams: z.object({
                    filter: z.string().optional().default("All"),
                }),
            },
            async function ({ workspace, params, searchParams }) {
                const { id: campaignId } = params;
                const { filter } = searchParams;

                const campaign = await db.getCampaign(workspace.id, campaignId);

                if (!campaign) {
                    throw new ApiError({
                        status: 404,
                        message: "Campaign not found",
                    });
                }

                const campaignContacts =
                    await controller.getCampaignContactsCsv(
                        campaignId,
                        workspace.id,
                        filter,
                    );

                return new NextResponse(campaignContacts, {
                    headers: {
                        "Content-Type": "text/csv",
                        "Content-Disposition":
                            'attachment; filename="data.csv"',
                    },
                });
            },
        ),
    },

    regenerate: {
        POST: route<typeof generateCampaignBody, "id">(
            {
                auth: "required",
                roles: ["Owner", "Manager"],
                body: generateCampaignBody,
            },
            async ({ body, params, workspace }) => {
                return controller.regenerateCampaign(
                    params.id,
                    body,
                    workspace.id,
                );
            },
        ),

        demo: {
            POST: route<typeof regenerateDemoCampaignBody, "id">(
                {
                    auth: "required",
                    body: regenerateDemoCampaignBody,
                    roles: ["Owner", "Manager"],
                },
                async () => {},
            ),
        },
    },

    metadata: {
        PATCH: route<typeof updateCampaignMetadataFieldBody, "id">(
            {
                auth: "required",
                roles: ["Owner", "Manager"],
                body: updateCampaignMetadataFieldBody,
            },
            async ({ body, params, workspace }) => {
                const { id: campaignId } = params;
                const { field, value } = body;

                const campaign = await db.getCampaign(workspace.id, campaignId);
                if (!campaign) {
                    throw new ApiError({
                        status: 404,
                        message: "Campaign not found",
                    });
                }

                const updatedCampaign = await db.updateCampaignMetadataPath(
                    campaignId,
                    field,
                    value,
                );

                return updatedCampaign;
            },
        ),
    },

    campaignOffer: {
        buyerPersona: {
            DELETE: route<typeof deletePersonaFromOfferBody, "id">(
                {
                    auth: "required",
                    roles: ["Owner", "Manager"],
                    body: deletePersonaFromOfferBody,
                },
                async function ({ body, params, workspace }) {
                    const { id: campaignId } = params;

                    const campaign = await db.getCampaign(
                        workspace.id,
                        campaignId,
                    );

                    if (!campaign) {
                        throw new ApiError({
                            status: 404,
                            message: "Campaign not found",
                        });
                    }

                    return db.deleteBuyerPersonaFromOffer(
                        workspace.id,
                        campaignId,
                        body,
                    );
                },
            ),
        },
    },

    unsubscribe: {
        POST: route<typeof unsubscribeEmailFromCampaignBody, "id">(
            { body: unsubscribeEmailFromCampaignBody },
            async function ({ params, body }) {
                return controller.unsubscribeEmailFromCampaign(
                    params.id,
                    body.email,
                );
            },
        ),
    },

    linkedInMessages: {
        POST: route<typeof linkedinMessageBody, "id">(
            {
                body: linkedinMessageBody,
                apiKey: true,
            },
            async ({ params, body }) => {
                return controller.createLinkedInMessage({
                    campaignId: params.id,
                    message: body,
                });
            },
        ),
    },

    linkedInStatusUpdate: {
        POST: route<typeof linkedInStatusUpdateBody, "id">(
            {
                body: linkedInStatusUpdateBody,
                apiKey: true,
            },
            async ({ params, body }) => {
                const supabase = createSupabaseServiceClient();
                const campaignId = params.id;
                const { status } = body;

                const campaignData = await db.getCampaignById(campaignId);

                if (!campaignData) {
                    throw new ApiError({
                        status: 404,
                        message: `Campaign not found: ${campaignId}`,
                    });
                }

                // Get workspace
                const { data: workspaceData, error: workspaceError } =
                    await supabase
                        .from("workspaces")
                        .select("*")
                        .eq("id", campaignData.workspace_id)
                        .single();

                if (workspaceError || !workspaceData) {
                    throw new ApiError({
                        status: 404,
                        message: `Workspace not found for campaign: ${campaignId}`,
                    });
                }

                const workspace = workspaceData as WorkspaceRow;

                // Update campaign status based on the provided status
                const newStatus =
                    status === "Paused"
                        ? campaignStatus.Values.Paused
                        : campaignStatus.Values.Running;

                await db.updateCampaign({
                    id: campaignId,
                    workspace_id: campaignData.workspace_id,
                    status: newStatus,
                });

                // Get workspace owner email
                const workspaceOwner = await db.getWorkspaceOwner(
                    campaignData.workspace_id,
                );
                if (!workspaceOwner.email) {
                    throw new ApiError({
                        status: 400,
                        message: `Workspace owner email not found for campaign: ${campaignId}`,
                    });
                }

                // Get seller personas for the campaign
                const sellerPersonas =
                    await db.getSellerPersonasWithMailboxes(campaignId);
                const sellerPersonaEmails =
                    sellerPersonas
                        ?.map((persona) => persona.owner_email)
                        .filter((email): email is string => email !== null) ||
                    [];

                // Send appropriate notification based on status
                if (status === "Paused") {
                    await sendCampaignPausedNotification({
                        campaign: {
                            id: campaignId,
                            name: campaignData.name,
                        },
                        workspace: {
                            id: workspace.id,
                            name: workspace.name,
                        },
                        sellerPersonas: sellerPersonaEmails,
                        workspaceOwnerEmail: workspaceOwner.email,
                        reason: "Your LinkedIn account needs to be relogged in. Please log in to your LinkedIn account to resume the campaign.",
                    });

                    return {
                        message:
                            "Campaign paused and notification sent successfully",
                        campaign_id: campaignId,
                        status: "paused",
                    };
                } else {
                    await sendCampaignResumeNotification({
                        campaign: {
                            id: campaignId,
                            name: campaignData.name,
                        },
                        workspace: {
                            id: workspace.id,
                            name: workspace.name,
                        },
                        sellerPersonas: sellerPersonaEmails,
                        workspaceOwnerEmail: workspaceOwner.email,
                    });

                    return {
                        message: "Campaign resumed successfully",
                        campaign_id: campaignId,
                        status: "resumed",
                    };
                }
            },
        ),
    },

    crmLeads: {
        POST: route<typeof linkedinCrmLeadsBody, "id">(
            {
                body: linkedinCrmLeadsBody,
                apiKey: true,
            },
            async ({ params, body }) => {
                const supabase = createSupabaseServiceClient();
                const campaignId = params.id;
                const { leads } = body;

                // Get campaign to verify it exists and get workspace_id
                const campaignData = await db.getCampaignById(campaignId);
                if (!campaignData) {
                    throw new ApiError({
                        status: 404,
                        message: `Campaign not found: ${campaignId}`,
                    });
                }

                const workspaceId = campaignData.workspace_id;

                // First, create CRM accounts from company names
                const uniqueCompanies = new Map<string, string>(); // company_name -> domain

                // Extract unique company names and get their domains
                for (const lead of leads) {
                    // Check if lead has company field (from LinkedIn data)
                    if (lead.company && !uniqueCompanies.has(lead.company)) {
                        log.info(`Getting domain for company: ${lead.company}`);
                        const domain = await getCompanyDomain(lead.company);
                        if (domain) {
                            uniqueCompanies.set(lead.company, domain);
                            log.info(
                                `Found domain for ${lead.company}: ${domain}`,
                            );
                        }
                    }
                }

                // Create CRM accounts for unique companies
                const crmAccountsToInsert: CrmAccountInsert[] = Array.from(
                    uniqueCompanies.entries(),
                ).map(([companyName, domain]) => ({
                    workspace_id: workspaceId,
                    domain: domain,
                    name: companyName,
                    account_type: "prospect",
                    lead_source: "LinkedIn Campaign",
                    source_tables: ["linkedin_campaign", campaignId],
                    custom_fields: {
                        linkedin_campaign_id: campaignId,
                        company_name: companyName,
                        source: "linkedin_campaign",
                    },
                }));

                // Insert CRM accounts if we have any
                let accountResult: Array<{
                    id: string;
                    domain: string;
                    name: string;
                }> = [];
                if (crmAccountsToInsert.length > 0) {
                    log.info(
                        `Inserting CRM accounts: ${crmAccountsToInsert.length}`,
                    );

                    const { data: accounts, error: accountError } =
                        await supabase
                            .from("crm_accounts")
                            .upsert(crmAccountsToInsert, {
                                onConflict: "workspace_id,domain",
                                ignoreDuplicates: false,
                            })
                            .select("id, domain, name");

                    if (accountError) {
                        log.error(
                            `Failed to insert CRM accounts: ${accountError.message}`,
                        );
                    } else {
                        accountResult = accounts || [];
                        log.info(
                            `Successfully inserted CRM accounts: ${accountResult.length}`,
                        );
                    }
                }

                // Process and insert leads into CRM
                const leadsToInsert = leads.map((lead) => {
                    // Find the corresponding CRM account if we have company info
                    let crmAccountId: string | null = null;
                    if (lead.company && uniqueCompanies.has(lead.company)) {
                        const domain = uniqueCompanies.get(lead.company);
                        const account = accountResult?.find(
                            (acc) => acc.domain === domain,
                        );
                        if (account) {
                            crmAccountId = account.id;
                        }
                    }

                    return {
                        workspace_id: workspaceId,
                        first_name: lead.first_name ?? null,
                        last_name: lead.last_name ?? null,
                        email: lead.email || null,
                        crm_account_id: crmAccountId,
                        job_title: lead.job_title ?? null,
                        department: lead.department ?? null,
                        phone_number: lead.phone_number ?? null,
                        mobile_number: lead.mobile_number ?? null,
                        linkedin_url: lead.linkedin_url ?? null,
                        twitter_handle: lead.twitter_handle ?? null,
                        lead_status: lead.lead_status ?? "new",
                        lead_score: lead.lead_score ?? 0,
                        lead_source: lead.lead_source ?? "LinkedIn Campaign",
                        city: lead.city ?? null,
                        state: lead.state ?? null,
                        country: lead.country ?? null,
                        timezone: lead.timezone ?? null,
                        tags: lead.tags ?? [`Campaign:${campaignData.name}`],
                        custom_fields: {
                            ...((lead.custom_fields as Record<
                                string,
                                unknown
                            >) || {}),
                            company: lead.company,
                        } as Json,
                        source_tables: ["linkedin_campaign", campaignId],
                        created_at: new Date().toISOString(),
                        updated_at: new Date().toISOString(),
                    };
                }) as Array<{
                    workspace_id: string;
                    first_name: string | null;
                    last_name: string | null;
                    email: string; // Now guaranteed to be string
                    crm_account_id: string | null;
                    job_title: string | null;
                    department: string | null;
                    phone_number: string | null;
                    mobile_number: string | null;
                    linkedin_url: string | null;
                    twitter_handle: string | null;
                    lead_status: string | null;
                    lead_score: number | null;
                    lead_source: string | null;
                    city: string | null;
                    state: string | null;
                    country: string | null;
                    timezone: string | null;
                    tags: string[] | null;
                    custom_fields: Json;
                    source_tables: string[];
                    created_at: string;
                    updated_at: string;
                }>;

                // Smart deduplication: Check existing leads and update/insert accordingly
                log.info("Processing leads with smart deduplication...");

                let insertedLeads: Array<Record<string, unknown>> = [];

                try {
                    // Get existing leads by LinkedIn URL to avoid duplicates
                    const linkedinUrls = leadsToInsert
                        .map((lead) => lead.linkedin_url)
                        .filter(Boolean) as string[];

                    if (linkedinUrls.length > 0) {
                        const { data: existingLeads, error: fetchError } =
                            await supabase
                                .from("crm_leads")
                                .select(
                                    "id, linkedin_url, first_name, last_name, job_title",
                                )
                                .eq("workspace_id", workspaceId)
                                .in("linkedin_url", linkedinUrls);

                        if (fetchError) {
                            log.error(
                                `Error fetching existing leads: ${fetchError.message}`,
                            );
                            // Continue processing without throwing error
                        }

                        const existingLeadsMap = new Map(
                            (existingLeads || []).map((lead) => [
                                lead.linkedin_url,
                                lead,
                            ]),
                        );

                        // Separate leads into new vs existing
                        const newLeadsToInsert: typeof leadsToInsert = [];
                        const leadsToUpdate: typeof leadsToInsert = [];

                        for (const lead of leadsToInsert) {
                            if (
                                lead.linkedin_url &&
                                existingLeadsMap.has(lead.linkedin_url)
                            ) {
                                // Update existing lead
                                const existingLead = existingLeadsMap.get(
                                    lead.linkedin_url,
                                );
                                if (existingLead) {
                                    leadsToUpdate.push({
                                        ...lead,
                                        updated_at: new Date().toISOString(),
                                    } as (typeof leadsToInsert)[0] & {
                                        id: string;
                                    });
                                }
                            } else {
                                // Insert new lead
                                newLeadsToInsert.push(lead);
                            }
                        }

                        // Update existing leads
                        if (leadsToUpdate.length > 0) {
                            log.info(
                                `Updating ${leadsToUpdate.length} existing leads`,
                            );
                            const { data: updatedData, error: updateError } =
                                await supabase
                                    .from("crm_leads")
                                    .upsert(leadsToUpdate, {
                                        onConflict: "id",
                                        ignoreDuplicates: false,
                                    })
                                    .select("*");

                            if (updateError) {
                                log.error(
                                    `Error updating leads: ${updateError.message}`,
                                );
                                // Continue processing without throwing error
                            }
                            insertedLeads = updatedData || [];
                        }

                        // Insert new leads
                        if (newLeadsToInsert.length > 0) {
                            log.info(
                                `Inserting ${newLeadsToInsert.length} new leads`,
                            );
                            const { data: insertData, error: insertError } =
                                await supabase
                                    .from("crm_leads")
                                    .insert(newLeadsToInsert)
                                    .select("*");

                            if (insertError) {
                                log.error(
                                    `Error inserting leads: ${insertError.message}`,
                                );
                                // Continue processing without throwing error
                            }
                            insertedLeads = [
                                ...insertedLeads,
                                ...(insertData || []),
                            ];
                        }
                    } else {
                        // No LinkedIn URLs, just insert all leads
                        log.info("No LinkedIn URLs found, inserting all leads");
                        const { data: insertData, error: insertError } =
                            await supabase
                                .from("crm_leads")
                                .insert(leadsToInsert)
                                .select("*");

                        if (insertError) {
                            log.error(
                                `Error inserting leads: ${insertError.message}`,
                            );
                            // Continue processing without throwing error
                        }
                        insertedLeads = insertData || [];
                    }
                } catch (err) {
                    const caughtError =
                        err instanceof Error ? err : new Error(String(err));
                    log.error(
                        `Error in lead processing: ${caughtError.message}`,
                    );
                    // Log error but don't throw - continue processing
                }

                if (!insertedLeads || insertedLeads.length === 0) {
                    log.warn("No leads were processed, but no error occurred");
                } else {
                    // Calculate how many were new vs updated by comparing with original count
                    const newLeadsCount = insertedLeads.length;

                    log.info(
                        `Lead processing completed: ${newLeadsCount} leads inserted successfully`,
                    );
                }

                const totalProcessed = leads.length;
                const newLeadsCount = insertedLeads?.length || 0;

                return {
                    message: "Leads inserted successfully in CRM",
                    campaign_id: campaignId,
                    leads_processed: totalProcessed,
                    leads_added: newLeadsCount,
                    leads: insertedLeads,
                };
            },
        ),
    },

    linkedInAIResponse: {
        POST: route<typeof handleLinkedInAIResponseBody, "id">(
            {
                body: handleLinkedInAIResponseBody,
                apiKey: true,
            },
            async ({ params, body }) => {
                return controller.handleLinkedInResponse({
                    campaignId: params.id,
                    workspaceId: body.workspace_id,
                    prospectLinkedInUrl: body.prospect_linkedin_url,
                    prospectLatestMessage: body.prospect_latest_message,
                    allMessages: body.all_messages,
                });
            },
        ),
    },
    trigger: {
        POST: route<typeof triggerCampaignBody>(
            {
                body: triggerCampaignBody,
            },
            async (options, req) => {
                return controller.triggerCampaign(options.body, req);
            },
        ),
        jobs: {
            status: {},
            details: {},
            emails: {
                POST: route<typeof emailsStatusBody>(
                    {
                        body: emailsStatusBody,
                    },
                    async (options, req) => {
                        return controller.getEmailsStatus(
                            options.body.campaignId,
                            options.body.emails,
                            req,
                        );
                    },
                ),
            },
            retry: {},
            cancel: {},
        },
    },
};

export const campaignsWithStats = {
    GET: route(
        {
            auth: "required",
        },
        async function ({ workspace }) {
            const campaignsWithStats = await db.getCampaignsWithStatus(
                workspace.id,
            );

            return campaignsWithStats;
        },
    ),
};

export const enhancedCampaignStatsWithStats = {
    GET: route(
        {
            auth: "required",
        },
        async function ({ workspace }) {
            const enhancedCampaignStats =
                await db.getEnhancedCampaignsWithStatus(workspace.id);

            return enhancedCampaignStats;
        },
    ),
};

export const enhancedCampaignStatsSingle = {
    GET: route<never, "id">(
        {
            auth: "required",
        },
        async function ({ workspace, params }) {
            const stats = await controller.getEnhancedCampaignStatsForCampaign(
                workspace.id,
                params.id,
            );
            if (!stats) {
                throw new ApiError({ status: 404, message: "Not found" });
            }
            return stats;
        },
    ),
};
const booleanMap = {
    true: true,
    false: false,
} as const;

export const GET = route<never, never, "excludeDrafts" | "lightweight">(
    {
        auth: "required",
        searchParams: z.object({
            excludeDrafts: z
                .union([z.literal("true"), z.literal("false")])
                .optional(),
            lightweight: z
                .union([z.literal("true"), z.literal("false")])
                .optional(),
        }),
    },
    async function ({ workspace, searchParams }) {
        const campaigns = await db.getAllCampaigns(workspace.id, {
            excludeDrafts:
                booleanMap[
                    (searchParams.excludeDrafts ??
                        "false") as keyof typeof booleanMap
                ],
            lightweight:
                booleanMap[
                    (searchParams.lightweight ??
                        "false") as keyof typeof booleanMap
                ],
        });

        return campaigns;
    },
);

export const createCampaignPost = route<typeof createIntentCampaignBody>(
    {
        auth: "required",
        roles: ["Owner", "Manager"],
        body: createIntentCampaignBody,
    },
    async function ({ body, workspace, user }) {
        return controller.createIntentCampaign(body, workspace, user);
    },
);

export const POST = route<
    never,
    "id",
    "auto_purchase_bundle_credit" | "credit_limit"
>(
    {
        auth: "required",
        roles: ["Owner", "Manager"],
        searchParams: z.object({
            auto_purchase_bundle_credit: z.string().optional(),
            credit_limit: z.string().optional(),
        }),
    },
    async ({ params, searchParams, workspace }) => {
        const { id: campaignId } = params;

        const auto_purchase_bundle_credit = Boolean(
            searchParams.auto_purchase_bundle_credit,
        );
        const credit_limit = searchParams.credit_limit
            ? Number(searchParams.credit_limit)
            : 40;

        return controller.launchCampaign(
            campaignId,
            workspace.id,
            auto_purchase_bundle_credit,
            credit_limit,
        );
    },
);

export const uploadVideo = {
    POST: route<never, "id">(
        { auth: "required" },
        async function ({ workspace, params }, { formData }) {
            const { id: campaignId } = params;

            const data = await formData();

            const formDataToObject: Record<string, string | File> = {};

            data.forEach((value, key) => {
                formDataToObject[key] =
                    value instanceof File ? value : String(value);
            });

            const parsedFormData = videoFormData.safeParse(formDataToObject);

            if (parsedFormData.error) {
                throw parsedFormData.error;
            }

            return await controller.handleVideoUpload(
                workspace.id,
                campaignId,
                parsedFormData.data,
            );
        },
    ),
};

export const uploadImage = {
    POST: route(
        { auth: "required" },
        async function ({ workspace }, { formData }) {
            const form = await formData();

            const parsedBody = uploadImageBody.safeParse({
                file: form.get("file"),
            });

            if (!parsedBody.success) {
                throw new ApiError({
                    status: 400,
                    message: "Invalid values provided",
                });
            }

            const { file } = parsedBody.data;

            const fileUrl = await controller.handleImageUpload(
                workspace.id,
                file,
            );

            return { url: fileUrl };
        },
    ),
};

export const emailPrompts = {
    GET: route<never, "id">(
        { auth: "required" },
        async function ({ params, workspace }) {
            const { id: campaignId } = params;

            const campaign = await db.getCampaignEmailPrompts(
                workspace.id,
                campaignId,
            );

            if (!campaign) {
                throw new ApiError({
                    status: 404,
                    message: "Campaign not found",
                });
            }

            return campaign;
        },
    ),
    POST: route<typeof emailPromptInsert, "id">(
        {
            auth: "required",
            roles: ["Owner", "Manager"],
            body: emailPromptInsert,
        },
        async function ({ body, params, workspace }) {
            const { id: campaignId } = params;
            const campaign = await db.getCampaign(workspace.id, campaignId);

            if (!campaign) {
                throw new ApiError({
                    status: 404,
                    message: "Campaign not found",
                });
            }

            return db.addCampaignEmailPrompts(workspace.id, body);
        },
    ),

    GET_BY_ID: route<never, "id" | "emailPromptsId">(
        { auth: "required" },
        async function ({ params, workspace }) {
            const { id: campaignId, emailPromptsId } = params;

            const campaign = await db.getCampaign(workspace.id, campaignId);

            if (!campaign) {
                throw new ApiError({
                    status: 404,
                    message: "Campaign not found",
                });
            }

            const prompt = await db.getEmailTestPrompt(emailPromptsId);
            if (!prompt) {
                throw new ApiError({
                    status: 404,
                    message: "Email prompt not found",
                });
            }

            return prompt;
        },
    ),

    DELETE: route<never, "id" | "emailPromptsId">(
        { auth: "required", roles: ["Owner", "Manager"] },
        async function ({ params, workspace }) {
            const { id: campaignId, emailPromptsId } = params;

            const campaign = await db.getCampaign(workspace.id, campaignId);

            if (!campaign) {
                throw new ApiError({
                    status: 404,
                    message: "Campaign not found",
                });
            }

            // Get the prompt to check if it's a default prompt
            const prompt = await db.getEmailTestPrompt(emailPromptsId);
            if (!prompt) {
                throw new ApiError({
                    status: 404,
                    message: "Email prompt not found",
                });
            }

            // Prevent deletion of default prompts (USP protection)
            if (prompt.prompt_type === "default") {
                throw new ApiError({
                    status: 403,
                    message:
                        "Default prompts cannot be deleted. Please create a custom prompt instead.",
                });
            }

            // Delete the email test prompt
            await db.deleteCampaignEmailTest(
                workspace.id,
                campaignId,
                emailPromptsId,
            );

            const previewData =
                campaign.metadata?.wizard?.steps?.abTesting?.preview || {};

            if (previewData[emailPromptsId]) {
                const newPreviewData = { ...previewData };
                delete newPreviewData[emailPromptsId];

                await db.updateCampaignMetadataPath(
                    campaignId,
                    "wizard.steps.abTesting.preview",
                    newPreviewData,
                );
            }

            const enabledPromptIds = campaign.enabled_prompt_ids || {
                initial_email: [],
                first_follow_up: [],
                second_follow_up: [],
                good_bye_email: [],
            };

            const updatedEnabledPromptIds = {
                initial_email:
                    enabledPromptIds.initial_email?.filter(
                        (id) => id !== emailPromptsId,
                    ) || [],
                first_follow_up:
                    enabledPromptIds.first_follow_up?.filter(
                        (id) => id !== emailPromptsId,
                    ) || [],
                second_follow_up:
                    enabledPromptIds.second_follow_up?.filter(
                        (id) => id !== emailPromptsId,
                    ) || [],
                good_bye_email:
                    enabledPromptIds.good_bye_email?.filter(
                        (id) => id !== emailPromptsId,
                    ) || [],
            };

            await db.updateCampaign({
                id: campaignId,
                workspace_id: workspace.id,
                enabled_prompt_ids: updatedEnabledPromptIds,
            });

            return { success: true };
        },
    ),
    PUT: route<typeof emailPromptInsertUpdate, "id" | "emailPromptsId">(
        {
            auth: "required",
            roles: ["Owner", "Manager"],
            body: emailPromptInsertUpdate,
        },
        async function ({ body, params, workspace }) {
            const { id: campaignId, emailPromptsId } = params;
            const campaign = await db.getCampaign(workspace.id, campaignId);

            if (!campaign) {
                throw new ApiError({
                    status: 404,
                    message: "Campaign not found",
                });
            }

            // Get the prompt to check if it's a default prompt
            const prompt = await db.getEmailTestPrompt(emailPromptsId);
            if (!prompt) {
                throw new ApiError({
                    status: 404,
                    message: "Email prompt not found",
                });
            }

            // Prevent updating of default prompts (USP protection)
            if (prompt.prompt_type === "default") {
                throw new ApiError({
                    status: 403,
                    message:
                        "Default prompts cannot be edited. Please create a custom prompt instead.",
                });
            }

            return db.updateEmailPrompts({
                ...body,
                id: emailPromptsId,
                workspace_id: workspace.id,
            });
        },
    ),
    campaign: {
        PUT: route<typeof campaignUpdate, "id">(
            {
                auth: "required",
                roles: ["Owner", "Manager"],
                body: campaignUpdate,
            },
            async function ({ body, params, workspace }) {
                const { id: campaignId } = params;
                const campaign = await db.getCampaign(workspace.id, campaignId);

                if (!campaign) {
                    throw new ApiError({
                        status: 404,
                        message: "Campaign not found",
                    });
                }

                return db.updateCampaignEmailPrompts(
                    workspace.id,
                    campaignId,
                    body,
                );
            },
        ),
        prompts: {
            GET: route<never, "id">(
                { auth: "required" },
                async function ({ params, workspace }) {
                    const { id: campaignId } = params;

                    const campaign = await db.getCampaignPrompts(
                        workspace.id,
                        campaignId,
                    );

                    if (!campaign) {
                        throw new ApiError({
                            status: 404,
                            message: "Campaign not found",
                        });
                    }

                    return campaign;
                },
            ),
        },
    },
    testEmail: {
        POST: route<typeof generateTestEmailBody, "id">(
            {
                auth: "required",
                roles: ["Owner", "Manager"],
                body: generateTestEmailBody,
            },
            async ({ body, params, workspace }) => {
                const { id: campaignId } = params;

                const testEmail = await controller.generateTestEmail({
                    ...body,
                    campaignId,
                    workspaceId: workspace.id,
                });

                return testEmail;
            },
        ),
    },
    bulkTestEmails: {
        POST: route<
            z.ZodType<{
                job_title: string;
                emailType?: string;
                modelName?: string;
                enhanceWithPerplexity?: boolean;
            }>,
            "id"
        >(
            {
                auth: "required",
                roles: ["Owner", "Manager"],
                body: z.object({
                    job_title: z.string(),
                    emailType: z.string().optional().default("send_email_1"),
                    modelName: z.string().optional().default("gpt-4o-mini"),
                    enhanceWithPerplexity: z
                        .boolean()
                        .optional()
                        .default(false),
                }),
            },
            async ({ body, params, workspace }) => {
                const { id: campaignId } = params;

                const result = await controller.generateBulkTestEmailPreviews({
                    ...body,
                    campaignId,
                    workspaceId: workspace.id,
                });

                return result;
            },
        ),
    },
};

export const leadFitAnalysis = {
    POST: route<typeof generateLeadFitAnalysisBody, "id">(
        {
            auth: "required",
            body: generateLeadFitAnalysisBody,
        },
        async ({ body, workspace, params }) => {
            const { id: campaignId } = params;

            return controller.generateLeadFitAnalysis(
                campaignId,
                workspace.id,
                body,
            );
        },
    ),
};

export const stopSequenceForLead = {
    POST: route<typeof stopSequenceForLeadBody, "id">(
        {
            auth: "required",
            body: stopSequenceForLeadBody,
            roles: ["Owner", "Manager"],
        },
        async ({ body, params, workspace }) => {
            const { id: campaignId } = params;

            return controller.stopSequenceForLead(
                campaignId,
                workspace.id,
                body,
            );
        },
    ),
};
