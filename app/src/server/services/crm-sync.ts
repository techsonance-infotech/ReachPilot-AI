import { createSupabaseServiceClient } from "@/server/services/supabase";
import log from "@/server/utils/log";
import config from "@/server/config";

export interface CrmSyncResult {
    source: string;
    accounts_synced: number;
    leads_synced: number;
}

export class CrmSyncService {
    /**
     * Sync CSV imports (imported_contacts) to CRM tables
     */
    async syncCsvImportsToCrm(
        workspaceId?: string,
        listId?: string,
    ): Promise<{ accounts_synced: number; leads_synced: number }> {
        try {
            log.info("Starting CSV imports sync to CRM", {
                workspaceId,
                listId,
            });

            const supabase = createSupabaseServiceClient();

            const { data, error } = await supabase.rpc(
                "sync_imported_contacts_to_crm",
                {
                    p_workspace_id: workspaceId || undefined,
                    p_list_id: listId || undefined,
                },
            );

            if (error) {
                log.error("Database error during CSV sync", { error });
                throw error;
            }

            const result =
                data && data.length > 0
                    ? data[0]
                    : { accounts_synced: 0, leads_synced: 0 };
            log.info("CSV imports sync completed", {
                workspaceId,
                listId,
                result,
            });

            return result;
        } catch (error) {
            log.error("Failed to sync CSV imports to CRM", {
                error,
                workspaceId,
                listId,
            });
            throw error;
        }
    }

    /**
     * Sync HubSpot contacts to CRM tables
     */
    async syncHubspotContactsToCrm(
        workspaceId?: string,
        listId?: number,
    ): Promise<{ accounts_synced: number; leads_synced: number }> {
        try {
            log.info("Starting HubSpot contacts sync to CRM", {
                workspaceId,
                listId,
            });

            const supabase = createSupabaseServiceClient();

            const { data, error } = await supabase.rpc(
                "sync_hubspot_contacts_to_crm",
                {
                    p_workspace_id: workspaceId || undefined,
                    p_list_id: listId || undefined,
                },
            );

            if (error) {
                log.error("Database error during HubSpot sync", { error });
                throw error;
            }

            const result =
                data && data.length > 0
                    ? data[0]
                    : { accounts_synced: 0, leads_synced: 0 };
            log.info("HubSpot contacts sync completed", {
                workspaceId,
                listId,
                result,
            });

            return result;
        } catch (error) {
            log.error("Failed to sync HubSpot contacts to CRM", {
                error,
                workspaceId,
                listId,
            });
            throw error;
        }
    }

    /**
     * Sync Salesforce campaign members to CRM tables
     */
    async syncSalesforceContactsToCrm(
        workspaceId?: string,
        campaignId?: string,
    ): Promise<{ accounts_synced: number; leads_synced: number }> {
        try {
            log.info("Starting Salesforce contacts sync to CRM", {
                workspaceId,
                campaignId,
            });

            const supabase = createSupabaseServiceClient();

            const { data, error } = await supabase.rpc(
                "sync_salesforce_contacts_to_crm",
                {
                    p_workspace_id: workspaceId || undefined,
                    p_campaign_id: campaignId || undefined,
                },
            );

            if (error) {
                log.error("Database error during Salesforce sync", { error });
                throw error;
            }

            const result =
                data && data.length > 0
                    ? data[0]
                    : { accounts_synced: 0, leads_synced: 0 };
            log.info("Salesforce contacts sync completed", {
                workspaceId,
                campaignId,
                result,
            });

            return result;
        } catch (error) {
            log.error("Failed to sync Salesforce contacts to CRM", {
                error,
                workspaceId,
                campaignId,
            });
            throw error;
        }
    }

    /**
     * Sync campaign contacts to CRM tables (pre-launch and ongoing enrichment)
     */
    async syncCampaignContactsToCrm(
        workspaceId?: string,
        campaignId?: string,
    ): Promise<{ accounts_synced: number; leads_synced: number }> {
        try {
            log.info("Starting campaign contacts sync to CRM", {
                workspaceId,
                campaignId,
            });

            const supabase = createSupabaseServiceClient();

            const { data, error } = await supabase.rpc(
                "sync_campaign_contacts_to_crm",
                {
                    p_workspace_id: workspaceId || undefined,
                    p_campaign_id: campaignId || undefined,
                },
            );

            if (error) {
                log.error("Database error during campaign sync", { error });
                throw error;
            }

            const result =
                data && data.length > 0
                    ? data[0]
                    : { accounts_synced: 0, leads_synced: 0 };
            log.info("Campaign contacts sync completed", {
                workspaceId,
                campaignId,
                result,
            });

            return result;
        } catch (error) {
            log.error("Failed to sync campaign contacts to CRM", {
                error,
                workspaceId,
                campaignId,
            });
            throw error;
        }
    }

    /**
     * Sync enriched contacts (from campaigns) to CRM tables
     */
    async syncEnrichedContactsToCrm(): Promise<{
        accounts_synced: number;
        leads_synced: number;
    }> {
        try {
            log.info("Starting enriched contacts sync to CRM");

            const supabase = createSupabaseServiceClient();

            const { data, error } = await supabase.rpc("sync_contacts_to_crm");

            if (error) {
                log.error("Database error during enriched contacts sync", {
                    error,
                });
                throw error;
            }

            const result = data || { accounts_synced: 0, leads_synced: 0 };
            log.info("Enriched contacts sync completed", { result });

            return result;
        } catch (error) {
            log.error("Failed to sync enriched contacts to CRM", { error });
            throw error;
        }
    }

    /**
     * Sync all import sources to CRM for a specific workspace
     */
    async syncAllImportsToCrm(workspaceId: string): Promise<CrmSyncResult[]> {
        try {
            log.info("Starting comprehensive CRM sync", { workspaceId });

            const supabase = createSupabaseServiceClient();

            const { data, error } = await supabase.rpc(
                "sync_all_imports_to_crm",
                {
                    p_workspace_id: workspaceId,
                },
            );

            if (error) {
                log.error("Database error during comprehensive sync", {
                    error,
                });
                throw error;
            }

            const results = data || [];
            log.info("Comprehensive CRM sync completed", {
                workspaceId,
                results,
                totalAccounts: results.reduce(
                    (sum: number, r: CrmSyncResult) => sum + r.accounts_synced,
                    0,
                ),
                totalLeads: results.reduce(
                    (sum: number, r: CrmSyncResult) => sum + r.leads_synced,
                    0,
                ),
            });

            // Enrich CRM accounts with company details after comprehensive sync
            await this.enrichCrmAccountsWithCompanyDetails(workspaceId);

            return results;
        } catch (error) {
            log.error("Failed comprehensive CRM sync", { error, workspaceId });
            throw error;
        }
    }

    /**
     * Get company details using Perplexity LLM
     */
    private async getCompanyDetailsWithPerplexity(
        companyName: string,
        domain?: string,
    ): Promise<{
        industry?: string | null;
        annual_revenue?: number | null;
        website_url?: string | null;
        description?: string | null;
        company_size?: string | null;
        address_line1?: string | null;
        address_line2?: string | null;
        city?: string | null;
        state?: string | null;
        country?: string | null;
        postal_code?: string | null;
    } | null> {
        try {
            const perplexityApiKey = config.perplexity.API_KEY;

            // Construct the prompt for company details
            const domainInfo = domain ? ` with domain ${domain}` : "";
            const prompt = `Please provide confirmed information about the company "${companyName}"${domainInfo}.
    
    IMPORTANT RULES:
    1. Only provide information you are CONFIDENT about - do NOT guess or estimate values
    2. For location information, use the company's headquarters address
    3. For annual_revenue, only provide if you have confirmed financial data (as a number, not string)
    4. For company_size, use ranges like "1-10 employees", "11-50 employees", "51-200 employees", "201-500 employees", "500-1000 employees", "1000+ employees" - NEVER exact numbers
    5. If you don't have confirmed information for a field, use null
    6. Respond ONLY with a JSON object in this exact format:
    
    {
      "industry": "string or null",
      "annual_revenue": number or null,
      "website_url": "string or null", 
      "description": "string or null",
      "company_size": "string or null",
      "address_line1": "string or null",
      "address_line2": "string or null",
      "city": "string or null",
      "state": "string or null",
      "country": "string or null",
      "postal_code": "string or null"
    }
    
    Example response:
    {
      "industry": "Technology",
      "annual_revenue": 50000000,
      "website_url": "https://example.com",
      "description": "Cloud-based software solutions provider",
      "company_size": "500-1000 employees",
      "address_line1": "123 Main Street",
      "address_line2": "Suite 100",
      "city": "San Francisco",
      "state": "California", 
      "country": "United States",
      "postal_code": "94105"
    }
    
    Do not include any other text, explanations, or formatting. Just the JSON object.`;

            const response = await fetch(
                "https://api.perplexity.ai/chat/completions",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${perplexityApiKey}`,
                    },
                    body: JSON.stringify({
                        model: config.perplexity.CHAT_MODEL,
                        messages: [
                            {
                                role: "user",
                                content: prompt,
                            },
                        ],
                        max_tokens: 500,
                        temperature: 0.1,
                    }),
                },
            );

            if (!response.ok) {
                log.error("Perplexity API request failed", {
                    status: response.status,
                    statusText: response.statusText,
                    companyName,
                    domain,
                });
                return null;
            }

            const data = (await response.json()) as {
                choices?: Array<{
                    message?: {
                        content?: string;
                    };
                }>;
            };
            const rawContent = data.choices?.[0]?.message?.content?.trim();

            if (!rawContent) {
                log.warn("Perplexity returned empty response", {
                    companyName,
                    domain,
                });
                return null;
            }

            // Parse the JSON response to extract company details
            let companyDetails: {
                industry?: string | null;
                annual_revenue?: number | null;
                website_url?: string | null;
                description?: string | null;
                company_size?: string | null;
                address_line1?: string | null;
                address_line2?: string | null;
                city?: string | null;
                state?: string | null;
                country?: string | null;
                postal_code?: string | null;
            };

            try {
                companyDetails = JSON.parse(
                    rawContent,
                ) as typeof companyDetails;
            } catch (parseError) {
                log.warn("Failed to parse Perplexity JSON response", {
                    companyName,
                    domain,
                    rawContent,
                    parseError,
                });
                return null;
            }

            // Validate that we have at least some useful information
            const hasUsefulData =
                companyDetails.industry ||
                companyDetails.annual_revenue ||
                companyDetails.website_url ||
                companyDetails.description ||
                companyDetails.company_size;

            if (!hasUsefulData) {
                log.warn("Perplexity returned no useful company details", {
                    companyName,
                    domain,
                    response: companyDetails,
                });
                return null;
            }

            log.info("Successfully retrieved company details with Perplexity", {
                companyName,
                domain,
                companyDetails,
            });

            return companyDetails;
        } catch (error) {
            log.error("Error calling Perplexity API", {
                error,
                companyName,
                domain,
            });
            return null;
        }
    }

    /**
     * Query CRM accounts that are missing ALL critical company information
     * Only enriches accounts where industry, company_size, AND description are all missing
     */
    private async getAccountsNeedingEnrichment(workspaceId: string) {
        const supabase = createSupabaseServiceClient();

        const { data: accountsNeedingEnrichment, error: queryError } =
            await supabase
                .from("crm_accounts")
                .select("id, name, domain, industry, company_size, description")
                .eq("workspace_id", workspaceId)
                .is("industry", null)
                .is("company_size", null)
                .is("description", null);

        if (queryError) {
            log.error("Failed to query CRM accounts needing enrichment", {
                error: queryError,
                workspace_id: workspaceId,
            });
            return null;
        }

        return accountsNeedingEnrichment;
    }

    /**
     * Prepare update data object with only non-null values
     */
    private prepareAccountUpdateData(companyDetails: {
        industry?: string | null;
        annual_revenue?: number | null;
        website_url?: string | null;
        description?: string | null;
        company_size?: string | null;
        address_line1?: string | null;
        address_line2?: string | null;
        city?: string | null;
        state?: string | null;
        country?: string | null;
        postal_code?: string | null;
    }): Record<string, string | number> {
        const updateData: Record<string, string | number> = {};

        if (companyDetails.industry) {
            updateData.industry = companyDetails.industry;
        }
        if (
            companyDetails.annual_revenue !== null &&
            companyDetails.annual_revenue !== undefined
        ) {
            updateData.annual_revenue = companyDetails.annual_revenue;
        }
        if (companyDetails.website_url) {
            updateData.website_url = companyDetails.website_url;
        }
        if (companyDetails.description) {
            updateData.description = companyDetails.description;
        }
        if (companyDetails.company_size) {
            updateData.company_size = companyDetails.company_size;
        }
        if (companyDetails.address_line1) {
            updateData.address_line1 = companyDetails.address_line1;
        }
        if (companyDetails.address_line2) {
            updateData.address_line2 = companyDetails.address_line2;
        }
        if (companyDetails.city) {
            updateData.city = companyDetails.city;
        }
        if (companyDetails.state) {
            updateData.state = companyDetails.state;
        }
        if (companyDetails.country) {
            updateData.country = companyDetails.country;
        }
        if (companyDetails.postal_code) {
            updateData.postal_code = companyDetails.postal_code;
        }

        return updateData;
    }

    /**
     * Update a single CRM account with enriched company details
     */
    private async updateSingleCrmAccount(
        accountId: string,
        updateData: Record<string, string | number>,
        companyName: string,
        domain?: string,
    ): Promise<boolean> {
        const supabase = createSupabaseServiceClient();

        const { error: updateError } = await supabase
            .from("crm_accounts")
            .update(updateData)
            .eq("id", accountId);

        if (updateError) {
            log.error(
                "Failed to update CRM account with AI-generated details",
                {
                    error: updateError,
                    account_id: accountId,
                    company_name: companyName,
                    updateData,
                },
            );
            return false;
        }

        log.info("Successfully updated CRM account with AI-generated details", {
            account_id: accountId,
            company_name: companyName,
            domain,
            updateData,
        });
        return true;
    }

    /**
     * Process a single company for enrichment
     */
    private async processSingleCompanyEnrichment(account: {
        id: string;
        name: string;
        domain?: string;
    }): Promise<boolean> {
        try {
            log.info("Getting company details using Perplexity LLM", {
                account_id: account.id,
                company_name: account.name,
                domain: account.domain,
            });

            // Call Perplexity LLM to get company details
            const companyDetails = await this.getCompanyDetailsWithPerplexity(
                account.name,
                account.domain,
            );

            if (!companyDetails) {
                log.warn("Perplexity LLM returned no useful company details", {
                    account_id: account.id,
                    company_name: account.name,
                    domain: account.domain,
                });
                return false;
            }

            // Prepare update data
            const updateData = this.prepareAccountUpdateData(companyDetails);

            // Update the account
            return await this.updateSingleCrmAccount(
                account.id,
                updateData,
                account.name,
                account.domain,
            );
        } catch (error) {
            log.error("Failed to get company details with Perplexity LLM", {
                error,
                account_id: account.id,
                company_name: account.name,
                domain: account.domain,
            });
            return false;
        }
    }

    /**
     * Enrich CRM accounts with company details using Perplexity LLM
     */
    private async enrichCrmAccountsWithCompanyDetails(
        workspaceId: string,
    ): Promise<{
        totalAccounts: number;
        successfulUpdates: number;
        failedUpdates: number;
    }> {
        try {
            log.info(
                "Querying CRM accounts needing enrichment (missing all: industry, company_size, description)",
                {
                    workspace_id: workspaceId,
                },
            );

            // Get accounts needing enrichment
            const accountsNeedingEnrichment =
                await this.getAccountsNeedingEnrichment(workspaceId);

            if (!accountsNeedingEnrichment) {
                return {
                    totalAccounts: 0,
                    successfulUpdates: 0,
                    failedUpdates: 1,
                };
            }

            if (accountsNeedingEnrichment.length === 0) {
                log.info("No CRM accounts needing enrichment found", {
                    workspace_id: workspaceId,
                });
                return {
                    totalAccounts: 0,
                    successfulUpdates: 0,
                    failedUpdates: 0,
                };
            }

            log.info(
                `Found ${accountsNeedingEnrichment.length} CRM accounts needing enrichment`,
                {
                    workspace_id: workspaceId,
                    accounts: accountsNeedingEnrichment.map((acc) => ({
                        id: acc.id,
                        name: acc.name,
                        domain: acc.domain,
                    })),
                },
            );

            // Process each account
            let successfulUpdates = 0;
            let failedUpdates = 0;

            for (const account of accountsNeedingEnrichment) {
                const success =
                    await this.processSingleCompanyEnrichment(account);
                if (success) {
                    successfulUpdates++;
                } else {
                    failedUpdates++;
                }
            }

            log.info("Completed company details updates using Perplexity LLM", {
                workspace_id: workspaceId,
                total_accounts: accountsNeedingEnrichment.length,
                successful_updates: successfulUpdates,
                failed_updates: failedUpdates,
            });

            return {
                totalAccounts: accountsNeedingEnrichment.length,
                successfulUpdates,
                failedUpdates,
            };
        } catch (error) {
            log.error(
                "Failed to process company details enrichment for CRM accounts",
                {
                    error,
                    workspace_id: workspaceId,
                },
            );
            return { totalAccounts: 0, successfulUpdates: 0, failedUpdates: 1 };
        }
    }

    /**
     * Auto-sync method to be called after imports
     */
    async autoSyncAfterImport(params: {
        workspaceId: string;
        source: "csv" | "hubspot" | "salesforce" | "contacts" | "campaign";
        listId?: string;
        campaignId?: string;
    }): Promise<{ accounts_synced: number; leads_synced: number }> {
        const { workspaceId, source, listId, campaignId } = params;

        try {
            log.info("Auto-syncing to CRM after import", params);

            let result: { accounts_synced: number; leads_synced: number };

            switch (source) {
                case "csv":
                    result = await this.syncCsvImportsToCrm(
                        workspaceId,
                        listId,
                    );
                    break;
                case "hubspot":
                    result = await this.syncHubspotContactsToCrm(
                        workspaceId,
                        listId ? parseInt(listId) : undefined,
                    );
                    break;
                case "salesforce":
                    result = await this.syncSalesforceContactsToCrm(
                        workspaceId,
                        campaignId,
                    );
                    break;
                case "campaign":
                    result = await this.syncCampaignContactsToCrm(
                        workspaceId,
                        campaignId,
                    );
                    break;
                case "contacts":
                    result = await this.syncEnrichedContactsToCrm();
                    break;
                default:
                    throw new Error(`Unknown source: ${source}`);
            }

            // Enrich CRM accounts with company details after successful sync
            await this.enrichCrmAccountsWithCompanyDetails(workspaceId);

            log.info("Auto-sync completed", { ...params, result });
            return result;
        } catch (error) {
            log.error("Auto-sync failed", { error, ...params });
            // Don't throw error to avoid breaking the import flow
            return { accounts_synced: 0, leads_synced: 0 };
        }
    }
}

// Singleton instance
export const crmSyncService = new CrmSyncService();
