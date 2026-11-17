import { NextRequest, NextResponse } from "next/server";
import logger from "@/server/utils/log";
import { createSupabaseServiceClient } from "@/server/services/supabase";
import config from "@/server/config";
import log from "@/client/utils/log";

// Simple secret key for temporary access
const ADMIN_SECRET =
    process.env.ADMIN_ENRICHMENT_SECRET || "temp-enrichment-key-2025";

/**
 * Query CRM accounts that are missing ALL critical company information
 * Only enriches accounts where industry, company_size, AND description are all missing
 */
async function getAccountsNeedingEnrichment(limit: number, offset: number) {
    const supabase = createSupabaseServiceClient();
    const { data: accountsNeedingEnrichment, error: queryError } =
        await supabase
            .from("crm_accounts")
            .select("id, name, domain, industry, company_size, description")
            .is("industry", null)
            .is("company_size", null)
            .is("description", null)
            .range(offset, offset + limit - 1);

    if (queryError) {
        log.error("Failed to query CRM accounts needing enrichment", {
            error: queryError,
            limit,
            offset,
        });
        return null;
    }

    return accountsNeedingEnrichment;
}

/**
 * Get total count of CRM accounts that need enrichment
 */
async function getTotalAccountsNeedingEnrichmentCount(): Promise<number> {
    const supabase = createSupabaseServiceClient();
    const { count, error } = await supabase
        .from("crm_accounts")
        .select("*", { count: "exact", head: true })
        .is("industry", null)
        .is("company_size", null)
        .is("description", null);

    if (error) {
        log.error("Failed to get total accounts needing enrichment count", {
            error,
        });
        return 0;
    }

    return count || 0;
}

/**
 * Get company details using Perplexity LLM
 */
async function getCompanyDetailsWithPerplexity(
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
            companyDetails = JSON.parse(rawContent) as typeof companyDetails;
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
 * Prepare update data object with only non-null values
 */
function prepareAccountUpdateData(companyDetails: {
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
async function updateSingleCrmAccount(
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
        log.error("Failed to update CRM account with AI-generated details", {
            error: updateError,
            account_id: accountId,
            company_name: companyName,
            updateData,
        });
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
async function processSingleCompanyEnrichment(account: {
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
        const companyDetails = await getCompanyDetailsWithPerplexity(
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
        const updateData = prepareAccountUpdateData(companyDetails);

        // Update the account
        return await updateSingleCrmAccount(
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
async function enrichCrmAccountsWithCompanyDetails(
    limit: number,
    offset: number,
): Promise<{
    batchAccounts: number;
    successfulUpdates: number;
    failedUpdates: number;
}> {
    try {
        log.info(
            "Querying CRM accounts needing enrichment (missing all: industry, company_size, description)",
            { limit, offset },
        );

        // Get accounts needing enrichment for this batch
        const accountsNeedingEnrichment = await getAccountsNeedingEnrichment(
            limit,
            offset,
        );

        if (!accountsNeedingEnrichment) {
            return { batchAccounts: 0, successfulUpdates: 0, failedUpdates: 1 };
        }

        if (accountsNeedingEnrichment.length === 0) {
            log.info("No CRM accounts needing enrichment found in this batch", {
                limit,
                offset,
            });
            return { batchAccounts: 0, successfulUpdates: 0, failedUpdates: 0 };
        }

        log.info(
            `Found ${accountsNeedingEnrichment.length} CRM accounts needing enrichment in batch`,
            {
                limit,
                offset,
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
            const success = await processSingleCompanyEnrichment(account);
            if (success) {
                successfulUpdates++;
            } else {
                failedUpdates++;
            }
        }

        log.info(
            "Completed company details updates using Perplexity LLM for batch",
            {
                batch_accounts: accountsNeedingEnrichment.length,
                successful_updates: successfulUpdates,
                failed_updates: failedUpdates,
                limit,
                offset,
            },
        );

        return {
            batchAccounts: accountsNeedingEnrichment.length,
            successfulUpdates,
            failedUpdates,
        };
    } catch (error) {
        log.error(
            "Failed to process company details enrichment for CRM accounts batch",
            {
                error,
                limit,
                offset,
            },
        );
        return { batchAccounts: 0, successfulUpdates: 0, failedUpdates: 1 };
    }
}

export async function POST(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const secretKey = searchParams.get("key");
    const batchSize = parseInt(searchParams.get("batchSize") || "50"); // Default batch size for processing accounts
    const concurrentBatches = parseInt(
        searchParams.get("concurrentBatches") || "3",
    ); // Number of batches to run in parallel

    // Basic authentication
    if (secretKey !== ADMIN_SECRET) {
        logger.warn("Unauthorized access attempt to CRM enrichment endpoint", {
            userAgent: request.headers.get("user-agent"),
            providedKey: secretKey?.substring(0, 5) + "...",
        });
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    logger.info("CRM account enrichment started", {
        batchSize,
        concurrentBatches,
        timestamp: new Date().toISOString(),
    });

    try {
        // Get total count of accounts needing enrichment
        const totalAccountsCount =
            await getTotalAccountsNeedingEnrichmentCount();

        if (totalAccountsCount === 0) {
            logger.info("No accounts need enrichment");
            return NextResponse.json({
                success: true,
                totalAccounts: 0,
                successfulUpdates: 0,
                failedUpdates: 0,
                message: "No accounts need enrichment",
            });
        }

        logger.info("Starting batched enrichment", {
            totalAccountsCount,
            batchSize,
            concurrentBatches,
            totalBatches: Math.ceil(totalAccountsCount / batchSize),
        });

        let totalSuccessful = 0;
        let totalFailed = 0;
        let totalProcessed = 0;

        // Process accounts in batches
        for (
            let offset = 0;
            offset < totalAccountsCount;
            offset += batchSize * concurrentBatches
        ) {
            const batchPromises = [];

            // Create concurrent batch promises
            for (let i = 0; i < concurrentBatches; i++) {
                const currentOffset = offset + i * batchSize;

                if (currentOffset >= totalAccountsCount) {
                    break; // No more accounts to process
                }

                const currentBatchSize = Math.min(
                    batchSize,
                    totalAccountsCount - currentOffset,
                );

                logger.info(
                    `Starting batch ${Math.floor(currentOffset / batchSize) + 1}`,
                    {
                        offset: currentOffset,
                        batchSize: currentBatchSize,
                        progress: `${currentOffset + currentBatchSize}/${totalAccountsCount}`,
                    },
                );

                batchPromises.push(
                    enrichCrmAccountsWithCompanyDetails(
                        currentBatchSize,
                        currentOffset,
                    ),
                );
            }

            // Wait for all concurrent batches to complete
            const batchResults = await Promise.all(batchPromises);

            // Aggregate results
            for (const result of batchResults) {
                totalSuccessful += result.successfulUpdates;
                totalFailed += result.failedUpdates;
                totalProcessed += result.batchAccounts;
            }

            logger.info(`Completed batch group`, {
                batchGroupStart: offset,
                batchesInGroup: batchPromises.length,
                totalProcessedSoFar: totalProcessed,
                totalSuccessfulSoFar: totalSuccessful,
                totalFailedSoFar: totalFailed,
                remainingAccounts: totalAccountsCount - totalProcessed,
            });

            // Small delay between batch groups to avoid overwhelming external APIs
            if (offset + batchSize * concurrentBatches < totalAccountsCount) {
                await new Promise((resolve) => setTimeout(resolve, 3000));
            }
        }

        logger.info("CRM account enrichment completed", {
            totalAccounts: totalAccountsCount,
            totalProcessed,
            totalSuccessful,
            totalFailed,
        });

        return NextResponse.json({
            success: true,
            totalAccounts: totalAccountsCount,
            totalProcessed,
            successfulUpdates: totalSuccessful,
            failedUpdates: totalFailed,
            message: `Enrichment completed: ${totalSuccessful} accounts enriched out of ${totalProcessed} processed`,
        });
    } catch (error) {
        logger.error("CRM account enrichment failed", {
            error,
            batchSize,
            concurrentBatches,
        });

        return NextResponse.json(
            {
                success: false,
                error: "Enrichment failed",
                details:
                    error instanceof Error ? error.message : "Unknown error",
                message:
                    "Enrichment process failed - check server logs for details",
            },
            { status: 500 },
        );
    }
}

export async function GET(_request: NextRequest) {
    // Redirect GET requests to use POST for safety
    return NextResponse.json(
        {
            error: "Method not allowed",
            message: "Use POST method for CRM enrichment",
        },
        { status: 405 },
    );
}
