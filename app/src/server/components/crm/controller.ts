import {
    createSupabaseServiceClient,
    createSupabaseServerClient,
} from "@/server/services/supabase";
import { leadActivityService } from "@/server/services/lead-activity";
import { Json } from "@reachpilot-ai/db/src/models/common";
import logger from "@/server/utils/log";
import { getCrmAccountsByCampaignStatus } from "./database";

// Note: Using 'as any' for Supabase client when accessing tables not included in generated types
// This is necessary for tables like 'workspace_column_preferences' and 'crm_users' that exist
// in the database but aren't included in the auto-generated TypeScript schema

// Remove the top-level function to prevent build-time execution

// Type-safe wrapper for CRM user operations
interface CrmUserLookupResult {
    id: string;
}

async function getCrmUserByAuthId(
    workspaceId: string,
    userId: string,
): Promise<CrmUserLookupResult | null> {
    const supabase = createSupabaseServiceClient();

    const result = await supabase
        .from("crm_users")
        .select("id")
        .eq("workspace_id", workspaceId)
        .eq("user_id", userId)
        .single();

    // Type assertion since we know the shape of the data from crm_users table
    return result.data as CrmUserLookupResult | null;
}

// Temporary interfaces for type safety, prefixed with _ to avoid linting warnings
interface _CrmAccount {
    id: string;
    domain: string;
    name: string | null;
    industry: string | null;
}

interface _CrmLead {
    id: string;
    email: string;
    first_name: string | null;
    last_name: string | null;
    full_name: string | null;
    job_title: string | null;
    department: string | null;
    phone_number: string | null;
    mobile_number: string | null;
    linkedin_url: string | null;
    twitter_handle: string | null;
    lead_status: string;
    lead_score: number | null;
    lead_source: string | null;
    city: string | null;
    state: string | null;
    country: string | null;
    timezone: string | null;
    tags: string[] | null;
    source_tables: string[] | null;
    custom_fields: Record<string, unknown> | null;
    created_at: string;
    updated_at: string;
    crm_account_id: string | null;
    workspace_id: string;
    owner?: string | null;
    owner_data?: {
        id: string;
        display_name: string;
        email: string;
    } | null;
}

interface _CrmOpportunity {
    id: string;
    name: string;
    amount: number | null;
    currency: string;
    stage: string;
    probability: number;
    expected_close_date: string | null;
    actual_close_date: string | null;
    lead_source: string | null;
    opportunity_type: string | null;
    description: string | null;
    next_step: string | null;
    tags: string[] | null;
    created_at: string;
    updated_at: string;
    crm_accounts: _CrmAccount | null;
}

interface PaginationOptions {
    page: number;
    pageSize: number;
    search: string;
    campaignId?: string;
    status?: string;
    sequence?: number;
}

interface OpportunityOptions extends PaginationOptions {
    stage: string;
}

interface _CrmAccountFullSchema {
    id: string;
    domain: string;
    name: string;
    industry: string | null;
    company_size: string | null;
    account_status: string | null;
    account_type: string | null;
    lead_source: string | null;
    city: string | null;
    state: string | null;
    country: string | null;
    source_tables: string[] | null;
    created_at: string;
    updated_at: string | null;
    owner: string | null;
    owner_data?: {
        id: string;
        display_name: string;
        email: string;
    } | null;
}

interface _CrmLeadUnused {
    id: string;
    email: string;
    first_name: string | null;
    last_name: string | null;
    full_name: string | null;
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
    source_tables: string[] | null;
    custom_fields: Record<string, unknown> | null;
    created_at: string;
    updated_at: string;
    crm_account_id: string | null;
}

interface CreateOpportunityBody {
    name: string;
    amount?: number;
    currency?: string;
    stage: string;
    probability?: number;
    expected_close_date?: string;
    lead_source?: string;
    opportunity_type?: string;
    description?: string;
    next_step?: string;
    crm_account_id?: string;
    account_name?: string;
}

interface UpdateOpportunityBody {
    name?: string;
    amount?: number;
    currency?: string;
    stage?: string;
    probability?: number;
    expected_close_date?: string;
    actual_close_date?: string;
    lead_source?: string;
    opportunity_type?: string;
    description?: string;
    next_step?: string;
    crm_account_id?: string;
}

interface CreateOpportunityStageBody {
    name: string;
    probability: number;
    position: number;
    is_closed_won?: boolean;
    is_closed_lost?: boolean;
    stage_color?: string;
}

interface UpdateOpportunityStageBody {
    name?: string;
    probability?: number;
    position?: number;
    is_closed_won?: boolean;
    is_closed_lost?: boolean;
    stage_color?: string;
}

// Column preferences type
interface ColumnPreferencesData {
    column_settings: Record<string, boolean>;
}

interface _CrmUser {
    id: string;
    workspace_id: string;
    user_id: string;
    display_name: string | null;
    job_title: string | null;
    phone_number: string | null;
    mobile_number: string | null;
    department: string | null;
    bio: string | null;
    is_active: boolean;
    created_at: string;
    updated_at: string;
    email?: string; // From auth.users join
}

// Type for the specific query result from workspace_users with profiles join (legacy)
// Note: This type is no longer used since we switched to manual joins
type _WorkspaceUserQueryResult = {
    user_id: string;
    profiles: {
        first_name: string | null;
        last_name: string | null;
        email: string | null;
    } | null;
};

// Notes interfaces
interface _CrmNote {
    id: string;
    lead_id: string;
    workspace_id: string;
    user_id: string;
    content: string;
    created_at: string;
    updated_at: string;
    created_by?: {
        display_name: string;
        email: string;
    };
}

interface CreateNoteData {
    content: string;
}

interface UpdateNoteData {
    content: string;
}

export async function getAccounts(
    workspaceId: string,
    options: PaginationOptions,
) {
    const {
        page,
        pageSize,
        search,
        campaignId,
        status: _status,
        sequence: _sequence,
    } = options;
    const offset = (page - 1) * pageSize;
    const supabase = await createSupabaseServerClient();

    // Query the actual CRM accounts table with owner information
    let query = supabase
        .from("crm_accounts")
        .select(
            `
            id,
            domain,
            name,
            industry,
            company_size,
            account_status,
            account_type,
            lead_source,
            city,
            state,
            phone_number,
            annual_revenue,
            website_url,
            country,
            source_tables,
            created_at,
            updated_at
        `,
            { count: "exact" },
        )
        .eq("workspace_id", workspaceId);

    if (search) {
        query = query.or(
            `name.ilike.%${search}%,domain.ilike.%${search}%,industry.ilike.%${search}%`,
        );
    }

    if (campaignId) {
        logger.info(
            `🔍 CRM Controller Debug - Campaign ID: ${campaignId}, Status: ${_status}`,
        );

        // Get CRM accounts filtered by campaign status
        const matchingAccounts = await getCrmAccountsByCampaignStatus(
            campaignId,
            _status || "",
            workspaceId,
            _sequence,
        );

        if (matchingAccounts.length > 0) {
            const matchingDomains = matchingAccounts.map((acc) => acc.domain);

            query = query.in("domain", matchingDomains);
        }
    }

    const {
        data: accounts,
        error,
        count,
    } = await query
        .range(offset, offset + pageSize - 1)
        .order("created_at", { ascending: false });

    if (error) {
        throw error;
    }

    // Get lead counts for each account separately
    const accountIds = accounts?.map((account) => account.id) || [];
    const leadCounts: { [key: string]: number } = {};

    if (accountIds.length > 0) {
        const { data: leadCountData } = await supabase
            .from("crm_leads")
            .select("crm_account_id")
            .in("crm_account_id", accountIds);

        // Count leads per account
        (leadCountData as { crm_account_id: string | null }[])?.forEach(
            (lead) => {
                const accountId = lead.crm_account_id;
                if (accountId) {
                    leadCounts[accountId] = (leadCounts[accountId] || 0) + 1;
                }
            },
        );
    }

    // Process the data to include lead counts
    const processedAccounts =
        (accounts as unknown[] | null)?.map((account: unknown) => {
            const acc = account as Record<string, unknown>;
            return {
                id: acc.id as string,
                domain: acc.domain as string,
                company_name: acc.name as string,
                industry: acc.industry as string | null,
                company_size: acc.company_size as string | null,
                account_status: acc.account_status as string | null,
                account_type: acc.account_type as string | null,
                annual_revenue: acc.annual_revenue as number | null,
                website_url: acc.website_url as string | null,
                phone_number: acc.phone_number as string | null,
                lead_source: acc.lead_source as string | null,
                location:
                    [acc.city, acc.state, acc.country]
                        .filter(Boolean)
                        .join(", ") || null,
                contact_count: leadCounts[acc.id as string] || 0,
                sources: (acc.source_tables as string[]) || [],
                owner_name: null, // TODO: Add owner lookup if needed
                created_at: acc.created_at as string,
                updated_at: acc.updated_at as string,
            };
        }) || [];

    return {
        accounts: processedAccounts,
        total: count || 0,
        page,
        pageSize,
    };
}

export async function getAccountWithLeads(
    workspaceId: string,
    accountId: string,
    options: PaginationOptions,
) {
    const { page, pageSize, search } = options;
    const offset = (page - 1) * pageSize;
    const supabase = await createSupabaseServerClient();

    // First get the account details
    const { data: account, error: accountError } = await supabase
        .from("crm_accounts")
        .select(
            `
            id,
            domain,
            name,
            industry,
            company_size,
            account_status,
            account_type,
            lead_source,
            address_line1,
            address_line2,
            city,
            state,
            country,
            postal_code,
            phone_number,
            website_url,
            description,
            annual_revenue,
            source_tables,
            created_at,
            updated_at
        `,
        )
        .eq("workspace_id", workspaceId)
        .eq("id", accountId)
        .single();

    if (accountError) {
        throw accountError;
    }

    if (!account) {
        throw new Error("Account not found");
    }

    // Get leads for this account with pagination and search
    let leadsQuery = supabase
        .from("crm_leads")
        .select("*", { count: "exact" })
        .eq("workspace_id", workspaceId)
        .eq("crm_account_id", accountId);

    if (search) {
        leadsQuery = leadsQuery.or(
            `email.ilike.%${search}%,first_name.ilike.%${search}%,last_name.ilike.%${search}%,job_title.ilike.%${search}%`,
        );
    }

    const {
        data: leads,
        error: leadsError,
        count: leadsCount,
    } = await leadsQuery
        .range(offset, offset + pageSize - 1)
        .order("created_at", { ascending: false });

    if (leadsError) {
        throw leadsError;
    }

    // Process the leads data
    const processedLeads =
        (leads as unknown[] | null)?.map((lead: unknown) => {
            const ld = lead as Record<string, unknown>;
            const sources = (ld.source_tables as string[]) || [];
            const tags = (ld.tags as string[]) || [];
            const customFields =
                (ld.custom_fields as Record<string, unknown>) || {};
            const isFromCampaign = sources.includes("campaign_contacts");

            // Extract campaign names if available
            const campaignNames = tags
                .filter((tag: string) => tag.startsWith("Campaign:"))
                .map((tag: string) => tag.replace("Campaign:", ""));

            return {
                id: ld.id,
                email: ld.email,
                first_name: ld.first_name,
                last_name: ld.last_name,
                full_name: ld.full_name,
                job_title: ld.job_title,
                department: ld.department,
                phone_number: ld.phone_number,
                mobile_number: ld.mobile_number,
                linkedin_url: ld.linkedin_url,
                twitter_handle: ld.twitter_handle,
                lead_status: ld.lead_status,
                lead_score: ld.lead_score,
                lead_source: ld.lead_source,
                location:
                    [ld.city, ld.state, ld.country]
                        .filter(Boolean)
                        .join(", ") || null,
                timezone: ld.timezone,
                tags: tags,
                sources: sources,
                custom_fields: customFields,
                is_from_campaign: isFromCampaign,
                campaign_names: campaignNames,
                created_at: ld.created_at,
                updated_at: ld.updated_at,
            };
        }) || [];

    // Process the account data
    const processedAccount = {
        id: account.id,
        domain: account.domain,
        company_name: account.name,
        industry: account.industry,
        company_size: account.company_size,
        account_status: account.account_status,
        account_type: account.account_type,
        lead_source: account.lead_source,
        address_line1: account.address_line1,
        address_line2: account.address_line2,
        city: account.city,
        state: account.state,
        country: account.country,
        postal_code: account.postal_code,
        phone_number: account.phone_number,
        website_url: account.website_url,
        description: account.description,
        annual_revenue: account.annual_revenue,
        location:
            [account.city, account.state, account.country]
                .filter(Boolean)
                .join(", ") || null,
        full_address:
            [
                account.address_line1,
                account.address_line2,
                account.city,
                account.state,
                account.country,
                account.postal_code,
            ]
                .filter(Boolean)
                .join(", ") || null,
        contact_count: leadsCount || 0,
        sources: account.source_tables || [],
        created_at: account.created_at,
        updated_at: account.updated_at,
    };

    return {
        account: processedAccount,
        leads: processedLeads,
        total: leadsCount || 0,
        page,
        pageSize,
    };
}

export async function getAccount(workspaceId: string, accountId: string) {
    const supabase = await createSupabaseServerClient();

    // Get the account details
    const { data: account, error: accountError } = await supabase
        .from("crm_accounts")
        .select("*")
        .eq("workspace_id", workspaceId)
        .eq("id", accountId)
        .single();

    if (accountError) {
        throw accountError;
    }

    if (!account) {
        throw new Error("Account not found");
    }

    // Get count of associated leads
    const { count: leadsCount, error: leadsCountError } = await supabase
        .from("crm_leads")
        .select("*", { count: "exact", head: true })
        .eq("workspace_id", workspaceId)
        .eq("crm_account_id", accountId);

    if (leadsCountError) {
        throw leadsCountError;
    }

    return {
        ...account,
        lead_count: leadsCount || 0,
    };
}

export async function createAccount(
    workspaceId: string,
    _userId: string,
    accountData: {
        name: string;
        domain: string;
        industry?: string;
        company_size?: string;
        account_status?: string;
        account_type?: string;
        lead_source?: string;
        address_line1?: string;
        address_line2?: string;
        city?: string;
        state?: string;
        country?: string;
        postal_code?: string;
        phone_number?: string;
        website_url?: string;
        description?: string;
        annual_revenue?: number;
        owner?: string; // Single CRM user ID
    },
) {
    const supabase = await createSupabaseServerClient();

    const { data: account, error } = await supabase
        .from("crm_accounts")
        .insert({
            workspace_id: workspaceId,
            name: accountData.name,
            domain: accountData.domain,
            industry: accountData.industry,
            company_size: accountData.company_size,
            account_status: accountData.account_status || "active",
            account_type: accountData.account_type || "prospect",
            lead_source: accountData.lead_source,
            address_line1: accountData.address_line1,
            address_line2: accountData.address_line2,
            city: accountData.city,
            state: accountData.state,
            country: accountData.country,
            postal_code: accountData.postal_code,
            phone_number: accountData.phone_number,
            website_url: accountData.website_url,
            description: accountData.description,
            annual_revenue: accountData.annual_revenue,
            owner: accountData.owner,
            source_tables: ["manual"],
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        })
        .select("*")
        .single();

    if (error) {
        throw error;
    }

    return account;
}

export async function updateAccount(
    workspaceId: string,
    accountId: string,
    updateData: Partial<{
        name: string;
        domain: string;
        industry: string;
        company_size: string;
        account_status: string;
        account_type: string;
        lead_source: string;
        address_line1: string;
        address_line2: string;
        city: string;
        state: string;
        country: string;
        postal_code: string;
        phone_number: string;
        website_url: string;
        description: string;
        annual_revenue: number;
        owner: string; // Single CRM user ID
    }>,
) {
    const supabase = await createSupabaseServerClient();

    const { data: account, error } = await supabase
        .from("crm_accounts")
        .update({
            ...updateData,
            updated_at: new Date().toISOString(),
        })
        .eq("workspace_id", workspaceId)
        .eq("id", accountId)
        .select("*")
        .single();

    if (error) {
        throw error;
    }

    if (!account) {
        throw new Error("Account not found");
    }

    return account;
}

export async function deleteAccount(
    workspaceId: string,
    accountId: string,
    leadAction: "delete" | "orphan" | "move" = "orphan",
) {
    const supabase = await createSupabaseServerClient();

    // Start a transaction-like operation
    if (leadAction === "delete") {
        // Delete all associated leads first
        const { error: leadsDeleteError } = await supabase
            .from("crm_leads")
            .delete()
            .eq("workspace_id", workspaceId)
            .eq("crm_account_id", accountId);

        if (leadsDeleteError) {
            throw leadsDeleteError;
        }
    } else if (leadAction === "orphan") {
        // Orphan the leads (set crm_account_id to null)
        const { error: leadsOrphanError } = await supabase
            .from("crm_leads")
            .update({
                crm_account_id: null,
                updated_at: new Date().toISOString(),
            })
            .eq("workspace_id", workspaceId)
            .eq("crm_account_id", accountId);

        if (leadsOrphanError) {
            throw leadsOrphanError;
        }
    } else if (leadAction === "move") {
        // For move action, we'll need to implement logic to move leads to another account
        // For now, we'll orphan them (same as orphan action)
        const { error: leadsOrphanError } = await supabase
            .from("crm_leads")
            .update({
                crm_account_id: null,
                updated_at: new Date().toISOString(),
            })
            .eq("workspace_id", workspaceId)
            .eq("crm_account_id", accountId);

        if (leadsOrphanError) {
            throw leadsOrphanError;
        }
    }

    // Delete the account
    const { error: accountDeleteError } = await supabase
        .from("crm_accounts")
        .delete()
        .eq("workspace_id", workspaceId)
        .eq("id", accountId);

    if (accountDeleteError) {
        throw accountDeleteError;
    }

    return { success: true, leadAction };
}

export async function deleteMultipleAccounts(
    workspaceId: string,
    accountIds: string[],
    leadAction: "delete" | "orphan" | "move" = "orphan",
) {
    const supabase = await createSupabaseServerClient();

    if (!accountIds || accountIds.length === 0) {
        throw new Error("No account IDs provided");
    }

    // Start a transaction-like operation for multiple accounts
    if (leadAction === "delete") {
        // Delete all associated leads first
        const { error: leadsDeleteError } = await supabase
            .from("crm_leads")
            .delete()
            .eq("workspace_id", workspaceId)
            .in("crm_account_id", accountIds);

        if (leadsDeleteError) {
            throw leadsDeleteError;
        }
    } else if (leadAction === "orphan") {
        // Orphan the leads (set crm_account_id to null)
        const { error: leadsOrphanError } = await supabase
            .from("crm_leads")
            .update({
                crm_account_id: null,
                updated_at: new Date().toISOString(),
            })
            .eq("workspace_id", workspaceId)
            .in("crm_account_id", accountIds);

        if (leadsOrphanError) {
            throw leadsOrphanError;
        }
    } else if (leadAction === "move") {
        // For move action, we'll need to implement logic to move leads to another account
        // For now, we'll orphan them (same as orphan action)
        const { error: leadsOrphanError } = await supabase
            .from("crm_leads")
            .update({
                crm_account_id: null,
                updated_at: new Date().toISOString(),
            })
            .eq("workspace_id", workspaceId)
            .in("crm_account_id", accountIds);

        if (leadsOrphanError) {
            throw leadsOrphanError;
        }
    }

    // Delete the accounts
    const { error: accountDeleteError } = await supabase
        .from("crm_accounts")
        .delete()
        .eq("workspace_id", workspaceId)
        .in("id", accountIds);

    if (accountDeleteError) {
        throw accountDeleteError;
    }

    return {
        success: true,
        message: `Successfully deleted ${accountIds.length} account(s) with lead action: ${leadAction}`,
        deletedCount: accountIds.length,
        leadAction,
    };
}

export async function getLeadByEmail(workspaceId: string, email: string) {
    const supabase = await createSupabaseServerClient();

    // Get the lead by email
    const { data: lead, error } = await supabase
        .from("crm_leads")
        .select("id, email, first_name, last_name, full_name")
        .eq("workspace_id", workspaceId)
        .eq("email", email)
        .single();

    if (error) {
        // If no lead found, return null instead of throwing error
        if (error.code === "PGRST116") {
            return null;
        }
        throw error;
    }

    return lead;
}

export async function getLead(workspaceId: string, leadId: string) {
    const supabase = await createSupabaseServerClient();

    // Get the lead with account information
    const { data: lead, error } = await supabase
        .from("crm_leads")
        .select("*")
        .eq("workspace_id", workspaceId)
        .eq("id", leadId)
        .single();

    if (error) {
        throw error;
    }

    if (!lead) {
        throw new Error("Lead not found");
    }

    // Get account information if lead has account
    let account = null;
    if (lead.crm_account_id) {
        const { data: accountData } = await supabase
            .from("crm_accounts")
            .select("*")
            .eq("id", lead.crm_account_id)
            .single();
        account = accountData;
    }

    // Process the lead data
    const sources = lead.source_tables || [];
    const tags = lead.tags || [];
    const customFields = lead.custom_fields || {};
    const isFromCampaign = sources.includes("campaign_contacts");

    // Extract campaign names if available
    const campaignNames = tags
        .filter((tag: string) => tag.startsWith("Campaign:"))
        .map((tag: string) => tag.replace("Campaign:", ""));

    const campaignName =
        lead.lead_source === "LinkedIn" &&
        customFields &&
        typeof customFields === "object" &&
        "campaignName" in customFields
            ? [customFields.campaignName as string]
            : campaignNames;

    return {
        id: lead.id,
        email: lead.email,
        first_name: lead.first_name,
        last_name: lead.last_name,
        full_name: lead.full_name,
        job_title: lead.job_title,
        department: lead.department,
        phone_number: lead.phone_number,
        mobile_number: lead.mobile_number,
        linkedin_url: lead.linkedin_url,
        twitter_handle: lead.twitter_handle,
        lead_status: lead.lead_status,
        lead_score: lead.lead_score,
        lead_source: lead.lead_source,
        city: lead.city,
        state: lead.state,
        country: lead.country,
        timezone: lead.timezone,
        tags: tags,
        sources: sources,
        custom_fields: customFields,
        is_from_campaign: isFromCampaign,
        campaign_names: campaignName,
        created_at: lead.created_at,
        updated_at: lead.updated_at,
        account: account
            ? {
                  id: account.id,
                  name: account.name,
                  domain: account.domain,
                  industry: account.industry,
                  company_size: account.company_size,
                  city: account.city,
                  state: account.state,
                  country: account.country,
              }
            : null,
    };
}

export async function updateLead(
    workspaceId: string,
    leadId: string,
    updateData: {
        first_name?: string;
        last_name?: string;
        email?: string;
        job_title?: string;
        department?: string;
        phone_number?: string;
        mobile_number?: string;
        linkedin_url?: string;
        twitter_handle?: string;
        lead_status?: string;
        lead_score?: number;
        lead_source?: string;
        city?: string;
        state?: string;
        country?: string;
        timezone?: string;
        tags?: string[];
        custom_fields?: Record<string, unknown>;
        owner?: string;
    },
) {
    const supabase = await createSupabaseServerClient();

    const { data, error } = await supabase
        .from("crm_leads")
        .update({
            ...updateData,
            custom_fields: updateData.custom_fields as unknown as Json,
            updated_at: new Date().toISOString(),
        })
        .eq("workspace_id", workspaceId)
        .eq("id", leadId)
        .select()
        .single();

    if (error) {
        throw error;
    }

    return data;
}

export async function deleteLead(workspaceId: string, leadId: string) {
    const supabase = await createSupabaseServerClient();

    const { error } = await supabase
        .from("crm_leads")
        .delete()
        .eq("workspace_id", workspaceId)
        .eq("id", leadId);

    if (error) {
        throw error;
    }

    return { success: true };
}

export async function deleteMultipleLeads(
    workspaceId: string,
    leadIds: string[],
) {
    const supabase = await createSupabaseServerClient();

    if (!leadIds || leadIds.length === 0) {
        throw new Error("No lead IDs provided");
    }

    const { error } = await supabase
        .from("crm_leads")
        .delete()
        .eq("workspace_id", workspaceId)
        .in("id", leadIds);

    if (error) {
        throw error;
    }

    return {
        success: true,
        message: `Successfully deleted ${leadIds.length} lead(s)`,
        deletedCount: leadIds.length,
    };
}

export async function createLead(
    workspaceId: string,
    _userId: string,
    leadData: {
        first_name?: string;
        last_name?: string;
        full_name?: string;
        email: string;
        job_title?: string;
        department?: string;
        phone_number?: string;
        mobile_number?: string;
        linkedin_url?: string;
        twitter_handle?: string;
        lead_status?: string;
        lead_score?: number;
        lead_source?: string;
        city?: string;
        state?: string;
        country?: string;
        timezone?: string;
        crm_account_id?: string;
        tags?: string[];
        custom_fields?: Record<string, unknown>;
        owner?: string; // Single CRM user ID
    },
) {
    const supabase = await createSupabaseServerClient();

    const { data: lead, error } = await supabase
        .from("crm_leads")
        .insert({
            workspace_id: workspaceId,
            first_name: leadData.first_name,
            last_name: leadData.last_name,

            // full_name:
            //     leadData.full_name ||
            //     [leadData.first_name, leadData.last_name]
            //         .filter(Boolean)
            //         .join(" "),
            email: leadData.email,
            job_title: leadData.job_title,
            department: leadData.department,
            phone_number: leadData.phone_number,
            mobile_number: leadData.mobile_number,
            linkedin_url: leadData.linkedin_url,
            twitter_handle: leadData.twitter_handle,
            lead_status: leadData.lead_status || "new",
            lead_score: leadData.lead_score,
            lead_source: leadData.lead_source,
            city: leadData.city,
            state: leadData.state,
            country: leadData.country,
            timezone: leadData.timezone,
            crm_account_id: leadData.crm_account_id,
            owner: leadData.owner,
            tags: leadData.tags || [],
            custom_fields: (leadData.custom_fields || {}) as Json,
            source_tables: ["manual"],
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        })
        .select("*")
        .single();

    if (error) {
        throw error;
    }

    return lead;
}

export async function getLeads(
    workspaceId: string,
    options: PaginationOptions,
) {
    const { page, pageSize, search } = options;
    const offset = (page - 1) * pageSize;
    const supabase = await createSupabaseServerClient();

    // Query the actual CRM leads table with owner information
    let query = supabase
        .from("crm_leads")
        .select(
            `
            *,
            owner_data:crm_users!owner(id, display_name)
        `,
            { count: "exact" },
        )
        .eq("workspace_id", workspaceId);

    if (search) {
        query = query.or(
            `email.ilike.%${search}%,full_name.ilike.%${search}%,job_title.ilike.%${search}%`,
        );
    }

    const {
        data: leads,
        error,
        count,
    } = await query
        .range(offset, offset + pageSize - 1)
        .order("created_at", { ascending: false });

    if (error) {
        throw error;
    }

    // Get account information for leads that have accounts
    const accountIds =
        (leads as unknown[] | null)
            ?.map(
                (lead: unknown) =>
                    (lead as Record<string, unknown>).crm_account_id,
            )
            .filter((id: unknown): id is string => Boolean(id)) || [];
    const accountsMap: Record<string, _CrmAccount> = {};

    if (accountIds.length > 0) {
        const { data: accountData } = await supabase
            .from("crm_accounts")
            .select("*")
            .in("id", accountIds);

        (accountData as _CrmAccount[])?.forEach((account) => {
            accountsMap[account.id] = account;
        });
    }

    // Process the data to match the expected format
    const processedLeads =
        (leads as unknown[] | null)?.map((lead: unknown) => {
            const ld = lead as Record<string, unknown>;
            const account = accountsMap[(ld.crm_account_id as string) || ""];
            const sources = (ld.source_tables as string[]) || [];
            const tags = (ld.tags as string[]) || [];
            const customFields =
                (ld.custom_fields as Record<string, unknown>) || {};
            const isFromCampaign = sources.includes("campaign_contacts");

            // Extract campaign names if available
            const campaignNames = tags
                .filter((tag: string) => tag.startsWith("Campaign:"))
                .map((tag: string) => tag.replace("Campaign:", ""));

            return {
                id: ld.id,
                email: ld.email,
                first_name: ld.first_name,
                last_name: ld.last_name,
                full_name: ld.full_name,
                company_name: account?.name || "Unknown Company",
                company_domain: account?.domain,
                company_industry: account?.industry,
                title: ld.job_title,
                department: ld.department,
                phone_number: ld.phone_number,
                mobile_number: ld.mobile_number,
                linkedin_url: ld.linkedin_url,
                twitter_handle: ld.twitter_handle,
                lead_status: ld.lead_status,
                lead_score: ld.lead_score,
                lead_source: ld.lead_source,
                location:
                    [ld.city, ld.state, ld.country]
                        .filter(Boolean)
                        .join(", ") || null,
                timezone: ld.timezone,
                tags: tags,
                sources: sources,
                custom_fields: customFields,
                is_from_campaign: isFromCampaign,
                campaign_names: campaignNames,
                owner_name:
                    ((
                        (ld as Record<string, unknown>).owner_data as Record<
                            string,
                            unknown
                        > | null
                    )?.display_name as string) || null,
                created_at: ld.created_at,
                updated_at: ld.updated_at,
            };
        }) || [];

    return {
        leads: processedLeads,
        total: count || 0,
        page,
        pageSize,
    };
}

export async function getOpportunities(
    workspaceId: string,
    options: OpportunityOptions,
) {
    const { page, pageSize, search, stage } = options;
    const offset = (page - 1) * pageSize;
    const supabase = await createSupabaseServerClient();

    // Query the actual CRM opportunities table with account information
    let query = supabase
        .from("crm_opportunities")
        .select(
            `
            id,
            name,
            amount,
            currency,
            stage,
            probability,
            expected_close_date,
            actual_close_date,
            lead_source,
            opportunity_type,
            description,
            next_step,
            tags,
            created_at,
            updated_at,
            crm_accounts(
                id,
                name,
                domain,
                industry
            )
        `,
            { count: "exact" },
        )
        .eq("workspace_id", workspaceId);

    // Handle account name search separately due to Supabase join limitations
    let accountIds: string[] = [];
    if (search) {
        // Find accounts that match the search term
        const { data: matchingAccounts } = await supabase
            .from("crm_accounts")
            .select("id")
            .eq("workspace_id", workspaceId)
            .ilike("name", `%${search}%`);

        accountIds = matchingAccounts?.map((account) => account.id) || [];
    }

    if (search) {
        // Build OR conditions for direct opportunity fields and account matches
        const directSearchConditions = `name.ilike.%${search}%,description.ilike.%${search}%`;

        if (accountIds.length > 0) {
            // Include opportunities from matching accounts
            query = query.or(
                `${directSearchConditions},crm_account_id.in.(${accountIds.join(",")})`,
            );
        } else {
            // Only search direct opportunity fields
            query = query.or(directSearchConditions);
        }
    }

    if (stage) {
        query = query.eq("stage", stage);
    }

    const {
        data: opportunities,
        error,
        count,
    } = await query
        .range(offset, offset + pageSize - 1)
        .order("created_at", { ascending: false });

    if (error) {
        throw error;
    }

    // Get opportunity stages for this workspace
    const stagesResult = await getOpportunityStages(workspaceId);

    // Process the data to match the expected format
    const processedOpportunities =
        (opportunities as _CrmOpportunity[])?.map((opp) => ({
            id: opp.id,
            name: opp.name,
            amount: opp.amount,
            currency: opp.currency,
            stage: opp.stage,
            probability: opp.probability,
            expected_close_date: opp.expected_close_date,
            actual_close_date: opp.actual_close_date,
            lead_source: opp.lead_source,
            opportunity_type: opp.opportunity_type,
            description: opp.description,
            next_step: opp.next_step,
            account_name: opp.crm_accounts?.name || "Unknown Account",
            account_domain: opp.crm_accounts?.domain,
            account_industry: opp.crm_accounts?.industry,
            crm_account_id: opp.crm_accounts?.id,
            tags: opp.tags || [],
            created_at: opp.created_at,
            updated_at: opp.updated_at,
        })) || [];

    // Group opportunities by stage for kanban view
    const opportunitiesByStage: Record<string, typeof processedOpportunities> =
        {};
    stagesResult.forEach((stage) => {
        opportunitiesByStage[stage.name] = [];
    });

    processedOpportunities.forEach((opp) => {
        if (opportunitiesByStage[opp.stage]) {
            opportunitiesByStage[opp.stage].push(opp);
        }
    });

    return {
        opportunities: processedOpportunities,
        opportunitiesByStage,
        stages: stagesResult,
        total: count || 0,
        page,
        pageSize,
    };
}

export async function getOpportunityStages(workspaceId: string) {
    const supabase = await createSupabaseServerClient();

    const { data: stages, error } = await supabase
        .from("crm_opportunity_stages")
        .select(
            `
            id,
            name,
            probability,
            position,
            is_closed_won,
            is_closed_lost,
            stage_color
        `,
        )
        .eq("workspace_id", workspaceId)
        .order("position", { ascending: true });

    if (error) {
        throw error;
    }

    // If no stages exist, create default stages
    if (!stages || stages.length === 0) {
        await createDefaultOpportunityStages(workspaceId);

        // Fetch the newly created stages
        const { data: newStages, error: newError } = await supabase
            .from("crm_opportunity_stages")
            .select(
                `
                id,
                name,
                probability,
                position,
                is_closed_won,
                is_closed_lost,
                stage_color
            `,
            )
            .eq("workspace_id", workspaceId)
            .order("position", { ascending: true });

        if (newError) {
            throw newError;
        }

        return newStages || [];
    }

    return stages;
}

export async function createDefaultOpportunityStages(workspaceId: string) {
    const supabase = await createSupabaseServerClient();

    const defaultStages = [
        {
            name: "Prospecting",
            probability: 10,
            position: 1,
            is_closed_won: false,
            is_closed_lost: false,
            stage_color: "#6B7280",
        },
        {
            name: "Qualification",
            probability: 25,
            position: 2,
            is_closed_won: false,
            is_closed_lost: false,
            stage_color: "#3B82F6",
        },
        {
            name: "Needs Analysis",
            probability: 40,
            position: 3,
            is_closed_won: false,
            is_closed_lost: false,
            stage_color: "#8B5CF6",
        },
        {
            name: "Proposal",
            probability: 60,
            position: 4,
            is_closed_won: false,
            is_closed_lost: false,
            stage_color: "#F59E0B",
        },
        {
            name: "Negotiation",
            probability: 80,
            position: 5,
            is_closed_won: false,
            is_closed_lost: false,
            stage_color: "#EF4444",
        },
        {
            name: "Closed Won",
            probability: 100,
            position: 6,
            is_closed_won: true,
            is_closed_lost: false,
            stage_color: "#3b82f6",
        },
        {
            name: "Closed Lost",
            probability: 0,
            position: 7,
            is_closed_won: false,
            is_closed_lost: true,
            stage_color: "#6B7280",
        },
    ];

    const stagesToInsert = defaultStages.map((stage) => ({
        workspace_id: workspaceId,
        name: stage.name,
        probability: stage.probability,
        position: stage.position,
        is_closed_won: stage.is_closed_won,
        is_closed_lost: stage.is_closed_lost,
        stage_color: stage.stage_color,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    }));

    const { error } = await supabase
        .from("crm_opportunity_stages")
        .insert(stagesToInsert);

    if (error) {
        throw error;
    }

    return { success: true };
}

// Helper function to log opportunity activities
async function logOpportunityActivity(
    workspaceId: string,
    opportunityId: string,
    userId: string,
    activityType: string,
    subject: string,
    description: string,
    _payload?: Record<string, unknown>,
) {
    const extendedSupabase = createSupabaseServiceClient();

    // Find the CRM user ID based on auth user ID
    const crmUser = await getCrmUserByAuthId(workspaceId, userId);

    const { error } = await extendedSupabase.from("crm_activities").insert({
        workspace_id: workspaceId,
        crm_opportunity_id: opportunityId,
        activity_type: activityType,
        subject: subject,
        description: description,
        activity_date: new Date().toISOString(),
        owner: crmUser?.id || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    });

    if (error) {
        // Don't throw error here to avoid breaking the main operation
    }
}

// Helper function to find or create an account by name
async function findOrCreateAccountByName(
    workspaceId: string,
    accountName: string,
): Promise<string> {
    const supabase = createSupabaseServiceClient();

    // First, try to find an existing account with this name
    const { data: existingAccount } = await supabase
        .from("crm_accounts")
        .select("id")
        .eq("workspace_id", workspaceId)
        .eq("name", accountName)
        .single();

    if (existingAccount) {
        return existingAccount.id;
    }

    // If not found, create a new account
    const { data: newAccount, error } = await supabase
        .from("crm_accounts")
        .insert({
            workspace_id: workspaceId,
            name: accountName,
            domain: accountName.toLowerCase().replace(/\s+/g, "") + ".com", // Generate a simple domain
            account_status: "prospect",
            account_type: "prospect",
            source_tables: ["manual"],
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        })
        .select("id")
        .single();

    if (error) {
        throw error;
    }

    return newAccount.id;
}

export async function createOpportunity(
    workspaceId: string,
    userId: string,
    body: CreateOpportunityBody,
) {
    const supabase = createSupabaseServiceClient();

    // Find the CRM user ID based on auth user ID
    const crmUser = await getCrmUserByAuthId(workspaceId, userId);

    // Handle account_id resolution
    let accountId = body.crm_account_id;

    // If account_name is provided but crm_account_id is not, find or create the account
    if (body.account_name && !accountId) {
        accountId = await findOrCreateAccountByName(
            workspaceId,
            body.account_name,
        );
    }

    const { data: opportunity, error } = await supabase
        .from("crm_opportunities")
        .insert({
            workspace_id: workspaceId,
            name: body.name,
            amount: body.amount || null,
            currency: body.currency || "USD",
            stage: body.stage,
            probability: body.probability || 0,
            expected_close_date: body.expected_close_date || null,
            lead_source: body.lead_source || null,
            opportunity_type: body.opportunity_type || null,
            description: body.description || null,
            next_step: body.next_step || null,
            crm_account_id: accountId || null,
            owner: crmUser?.id || null,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        })
        .select()
        .single();

    if (error) {
        throw error;
    }

    // Log opportunity creation activity
    await logOpportunityActivity(
        workspaceId,
        opportunity.id,
        userId,
        "opportunity_created",
        "Opportunity Created",
        `Created opportunity "${body.name}" in ${body.stage} stage`,
        {
            amount: body.amount,
            stage: body.stage,
            account_id: accountId,
        },
    );

    return opportunity;
}

export async function getOpportunity(
    workspaceId: string,
    opportunityId: string,
) {
    const supabase = await createSupabaseServerClient();

    const { data: opportunity, error } = await supabase
        .from("crm_opportunities")
        .select(
            `
            *,
            crm_accounts(
                id,
                name,
                domain,
                industry
            )
        `,
        )
        .eq("workspace_id", workspaceId)
        .eq("id", opportunityId)
        .single();

    if (error) {
        throw error;
    }

    return opportunity;
}

export async function updateOpportunity(
    workspaceId: string,
    opportunityId: string,
    body: UpdateOpportunityBody,
    userId?: string,
) {
    const supabase = createSupabaseServiceClient();

    // Get the current opportunity to compare changes
    const { data: currentOpportunity } = await supabase
        .from("crm_opportunities")
        .select("*")
        .eq("workspace_id", workspaceId)
        .eq("id", opportunityId)
        .single();

    const { data: opportunity, error } = await supabase
        .from("crm_opportunities")
        .update({
            ...body,
            updated_at: new Date().toISOString(),
        })
        .eq("workspace_id", workspaceId)
        .eq("id", opportunityId)
        .select()
        .single();

    if (error) {
        throw error;
    }

    // Log activity for significant changes
    if (userId && currentOpportunity) {
        const changes = [];

        if (body.stage && body.stage !== currentOpportunity.stage) {
            changes.push(
                `Stage changed from ${currentOpportunity.stage} to ${body.stage}`,
            );
        }

        if (body.amount && body.amount !== currentOpportunity.amount) {
            changes.push(
                `Amount changed from ${currentOpportunity.amount || 0} to ${body.amount}`,
            );
        }

        if (
            body.probability &&
            body.probability !== currentOpportunity.probability
        ) {
            changes.push(
                `Probability changed from ${currentOpportunity.probability}% to ${body.probability}%`,
            );
        }

        if (changes.length > 0) {
            await logOpportunityActivity(
                workspaceId,
                opportunityId,
                userId,
                "opportunity_updated",
                "Opportunity Updated",
                changes.join(", "),
                body as Record<string, unknown>,
            );
        }
    }

    return opportunity;
}

export async function deleteOpportunity(
    workspaceId: string,
    opportunityId: string,
) {
    const supabase = createSupabaseServiceClient();

    const { error } = await supabase
        .from("crm_opportunities")
        .delete()
        .eq("workspace_id", workspaceId)
        .eq("id", opportunityId);

    if (error) {
        throw error;
    }

    return { success: true };
}

export async function updateOpportunityStageOnly(
    workspaceId: string,
    opportunityId: string,
    newStage: string,
    userId?: string,
) {
    const supabase = createSupabaseServiceClient();

    // Get current opportunity to track stage change
    const { data: currentOpportunity } = await supabase
        .from("crm_opportunities")
        .select("name, stage")
        .eq("workspace_id", workspaceId)
        .eq("id", opportunityId)
        .single();

    // Get the stage to update probability based on stage
    const { data: stage, error: stageError } = await supabase
        .from("crm_opportunity_stages")
        .select("probability")
        .eq("workspace_id", workspaceId)
        .eq("name", newStage)
        .single();

    if (stageError) {
        throw stageError;
    }

    const { data: opportunity, error } = await supabase
        .from("crm_opportunities")
        .update({
            stage: newStage,
            probability: stage?.probability || 0,
            updated_at: new Date().toISOString(),
        })
        .eq("workspace_id", workspaceId)
        .eq("id", opportunityId)
        .select()
        .single();

    if (error) {
        throw error;
    }

    // Log stage move activity
    if (userId && currentOpportunity && currentOpportunity.stage !== newStage) {
        await logOpportunityActivity(
            workspaceId,
            opportunityId,
            userId,
            "stage_moved",
            "Opportunity Moved",
            `Moved "${currentOpportunity.name}" from ${currentOpportunity.stage} to ${newStage}`,
            {
                old_stage: currentOpportunity.stage,
                new_stage: newStage,
                new_probability: stage?.probability || 0,
            },
        );
    }

    return opportunity;
}

export async function createOpportunityStage(
    workspaceId: string,
    body: CreateOpportunityStageBody,
) {
    const supabase = createSupabaseServiceClient();

    // First check if a stage with this name already exists
    const { data: existingStages, error: checkError } = await supabase
        .from("crm_opportunity_stages")
        .select("name")
        .eq("workspace_id", workspaceId)
        .eq("name", body.name);

    if (checkError) {
        throw checkError;
    }

    if (existingStages && existingStages.length > 0) {
        throw new Error(
            "Stage name already exists. Please try a different name.",
        );
    }

    const { data: stage, error } = await supabase
        .from("crm_opportunity_stages")
        .insert({
            workspace_id: workspaceId,
            name: body.name,
            probability: body.probability,
            position: body.position,
            is_closed_won: body.is_closed_won || false,
            is_closed_lost: body.is_closed_lost || false,
            stage_color: body.stage_color || null,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        })
        .select()
        .single();

    if (error) {
        throw error;
    }

    return stage;
}

export async function updateOpportunityStage(
    workspaceId: string,
    stageId: string,
    body: UpdateOpportunityStageBody,
) {
    const supabase = createSupabaseServiceClient();

    // If updating the name, check for duplicates
    if (body.name) {
        const { data: existingStages, error: checkError } = await supabase
            .from("crm_opportunity_stages")
            .select("name")
            .eq("workspace_id", workspaceId)
            .eq("name", body.name)
            .neq("id", stageId);

        if (checkError) {
            throw checkError;
        }

        if (existingStages && existingStages.length > 0) {
            throw new Error(
                "Stage name already exists. Please try a different name.",
            );
        }
    }

    const { data: stage, error } = await supabase
        .from("crm_opportunity_stages")
        .update({
            ...body,
            updated_at: new Date().toISOString(),
        })
        .eq("workspace_id", workspaceId)
        .eq("id", stageId)
        .select()
        .single();

    if (error) {
        throw error;
    }

    return stage;
}

export async function deleteOpportunityStage(
    workspaceId: string,
    stageId: string,
    targetStageName?: string,
    userId?: string,
) {
    // Debug: Check if parameters are valid
    if (!workspaceId || workspaceId === "undefined") {
        throw new Error(`Invalid workspaceId: ${workspaceId}`);
    }
    if (!stageId || stageId === "undefined") {
        throw new Error(`Invalid stageId: ${stageId}`);
    }

    const supabase = createSupabaseServiceClient();

    // Get the stage to be deleted (we need the name for opportunity lookup)
    const { data: stagesToDelete, error: stageError } = await supabase
        .from("crm_opportunity_stages")
        .select("name")
        .eq("workspace_id", workspaceId)
        .eq("id", stageId);

    if (stageError) {
        throw stageError;
    }

    if (!stagesToDelete || stagesToDelete.length === 0) {
        throw new Error("Stage not found");
    }

    const stageToDelete = stagesToDelete[0];

    // Check if any opportunities are using this stage
    const { data: opportunities, error: checkError } = await supabase
        .from("crm_opportunities")
        .select("id, name")
        .eq("workspace_id", workspaceId)
        .eq("stage", stageToDelete.name);

    if (checkError) {
        throw checkError;
    }

    if (opportunities && opportunities.length > 0) {
        if (!targetStageName || targetStageName.trim() === "") {
            throw new Error(
                "Cannot delete stage with existing opportunities. Please specify a target stage to move them to.",
            );
        }

        // Get the target stage probability
        const { data: targetStages, error: targetStageError } = await supabase
            .from("crm_opportunity_stages")
            .select("probability")
            .eq("workspace_id", workspaceId)
            .eq("name", targetStageName);

        if (targetStageError) {
            throw targetStageError;
        }

        if (!targetStages || targetStages.length === 0) {
            throw new Error("Target stage not found");
        }

        const targetStage = targetStages[0];

        // Move all opportunities to the target stage
        const { error: moveError } = await supabase
            .from("crm_opportunities")
            .update({
                stage: targetStageName,
                probability: targetStage.probability,
                updated_at: new Date().toISOString(),
            })
            .eq("workspace_id", workspaceId)
            .eq("stage", stageToDelete.name);

        if (moveError) {
            throw moveError;
        }

        // Log activity for each moved opportunity
        if (userId) {
            for (const opportunity of opportunities) {
                await logOpportunityActivity(
                    workspaceId,
                    opportunity.id,
                    userId,
                    "stage_moved",
                    "Stage Deleted - Opportunity Moved",
                    `Moved "${opportunity.name}" from deleted stage "${stageToDelete.name}" to "${targetStageName}"`,
                    {
                        old_stage: stageToDelete.name,
                        new_stage: targetStageName,
                        new_probability: targetStage.probability,
                        reason: "stage_deletion",
                    },
                );
            }
        }
    }

    // Now delete the stage
    const { error: deleteError } = await supabase
        .from("crm_opportunity_stages")
        .delete()
        .eq("workspace_id", workspaceId)
        .eq("id", stageId);

    if (deleteError) {
        throw new Error(`Failed to delete stage: ${deleteError.message}`);
    }

    return {
        success: true,
        message: `Stage "${stageToDelete.name}" deleted successfully`,
    };
}

/**
 * Get comprehensive activity log for a lead
 */
export async function getLeadActivity(
    workspaceId: string,
    leadIdentifier: string,
    isLinkedInUrl: boolean = false,
) {
    return leadActivityService.getLeadActivity(
        workspaceId,
        leadIdentifier,
        isLinkedInUrl,
    );
}

/**
 * Get leads for a specific account
 */
export async function getAccountLeads(workspaceId: string, accountId: string) {
    const supabase = await createSupabaseServerClient();

    const { data: leads, error } = await supabase
        .from("crm_leads")
        .select(
            "id, email, first_name, last_name, full_name, job_title, lead_status",
        )
        .eq("workspace_id", workspaceId)
        .eq("crm_account_id", accountId)
        .order("full_name");

    if (error) {
        throw error;
    }

    return leads || [];
}

/**
 * Get leads associated with an opportunity
 */
export async function getOpportunityLeads(
    _workspaceId: string,
    opportunityId: string,
) {
    const supabase = await createSupabaseServerClient();

    const { data: opportunityLeads, error } = await supabase
        .from("crm_opportunity_leads")
        .select(
            `
            id,
            role,
            is_primary_contact,
            crm_leads(
                id,
                email,
                first_name,
                last_name,
                full_name,
                job_title,
                lead_status
            )
        `,
        )
        .eq("opportunity_id", opportunityId);

    if (error) {
        throw error;
    }

    return (
        opportunityLeads?.map((ol) => ({
            id: ol.id,
            role: ol.role,
            is_primary_contact: ol.is_primary_contact,
            lead: ol.crm_leads,
        })) || []
    );
}

/**
 * Add leads to an opportunity
 */
export async function addOpportunityLeads(
    _workspaceId: string,
    opportunityId: string,
    leads: Array<{
        lead_id: string;
        role?: string;
        is_primary_contact?: boolean;
    }>,
) {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("crm_opportunity_leads")
        .insert(
            leads.map((lead) => ({
                opportunity_id: opportunityId,
                lead_id: lead.lead_id,
                role: lead.role || null,
                is_primary_contact: lead.is_primary_contact || false,
            })),
        )
        .select();

    if (error) {
        throw error;
    }

    return data;
}

/**
 * Remove leads from an opportunity
 */
export async function removeOpportunityLeads(
    _workspaceId: string,
    opportunityId: string,
    leadIds: string[],
) {
    const supabase = createSupabaseServiceClient();

    const { error } = await supabase
        .from("crm_opportunity_leads")
        .delete()
        .eq("opportunity_id", opportunityId)
        .in("lead_id", leadIds);

    if (error) {
        throw error;
    }

    return { success: true };
}

/**
 * Update opportunity lead role/primary contact
 */
export async function updateOpportunityLead(
    _workspaceId: string,
    opportunityLeadId: string,
    updates: {
        role?: string;
        is_primary_contact?: boolean;
    },
) {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("crm_opportunity_leads")
        .update(updates)
        .eq("id", opportunityLeadId)
        .select();

    if (error) {
        throw error;
    }

    return data?.[0];
}

/**
 * Get activity log for an opportunity and all its associated leads
 */
export async function getOpportunityActivity(
    workspaceId: string,
    opportunityId: string,
    page: number = 1,
    pageSize: number = 10,
) {
    const supabase = createSupabaseServiceClient();

    // Get the opportunity details
    const { data: opportunity, error: opportunityError } = await supabase
        .from("crm_opportunities")
        .select(
            `
            *,
            crm_accounts(id, name, domain)
        `,
        )
        .eq("workspace_id", workspaceId)
        .eq("id", opportunityId)
        .single();

    if (opportunityError || !opportunity) {
        throw new Error("Opportunity not found");
    }

    // Get associated leads for this opportunity
    const { data: opportunityLeads, error: opportunityLeadsError } =
        await supabase
            .from("crm_opportunity_leads")
            .select(
                `
            lead_id,
            crm_leads(id, email, full_name, job_title)
        `,
            )
            .eq("opportunity_id", opportunityId);

    if (opportunityLeadsError) {
        throw opportunityLeadsError;
    }

    const leadIds = opportunityLeads?.map((ol) => ol.lead_id) || [];

    // Get opportunity activities
    const { data: opportunityActivities, error: opportunityActivitiesError } =
        await supabase
            .from("crm_activities")
            .select("*")
            .eq("workspace_id", workspaceId)
            .eq("crm_opportunity_id", opportunityId)
            .order("activity_date", { ascending: false });

    if (opportunityActivitiesError) {
        throw opportunityActivitiesError;
    }

    // Get lead activities (single efficient query)
    interface ActivityWithLeadData {
        id: string;
        activity_type: string;
        subject: string;
        description: string | null;
        activity_date: string | null;
        created_at: string | null;
        updated_at: string | null;
        workspace_id: string;
        crm_lead_id: string | null;
        crm_opportunity_id: string | null;
        completed?: boolean | null;
        source_type: "lead";
        source_lead?: {
            id: string;
            email: string | null;
            full_name: string | null;
            job_title: string | null;
        } | null;
        crm_leads?: {
            id: string;
            email: string | null;
            full_name: string | null;
            job_title: string | null;
        } | null;
        [key: string]: unknown; // For any additional fields from the database
    }

    // Interface for notes with lead data
    interface NoteWithLeadData {
        id: string;
        content: string;
        created_at: string;
        lead_id: string;
        crm_user_id: string | null;
        source_type: "note";
        source_lead?: {
            id: string;
            email: string | null;
            full_name: string | null;
            job_title: string | null;
        } | null;
        crm_leads?: {
            id: string;
            email: string | null;
            full_name: string | null;
            job_title: string | null;
        } | null;
        crm_users: {
            display_name: string;
        };
    }

    // Union type for sorting activities and notes
    type ActivityOrNote =
        | ActivityWithLeadData
        | NoteWithLeadData
        | {
              activity_date?: string | null;
              created_at?: string | null;
              source_type: "opportunity" | "lead" | "note";
              [key: string]: unknown;
          };

    let leadActivities: ActivityWithLeadData[] = [];
    if (leadIds.length > 0) {
        const { data: activities, error: leadActivitiesError } = await supabase
            .from("crm_activities")
            .select(
                `
                *,
                crm_leads(id, email, full_name, job_title)
            `,
            )
            .eq("workspace_id", workspaceId)
            .in("crm_lead_id", leadIds)
            .order("activity_date", { ascending: false });

        if (!leadActivitiesError && activities) {
            leadActivities = activities.map((activity) => ({
                ...activity,
                source_type: "lead" as const,
                source_lead: activity.crm_leads,
            }));
        }
    }

    // Get notes for all associated leads
    let leadNotes: NoteWithLeadData[] = [];

    if (leadIds.length > 0) {
        const { data: notes, error: notesError } = await supabase
            .from("crm_notes")
            .select(
                `
                id,
                content,
                created_at,
                lead_id,
                crm_user_id,
                crm_leads!lead_id(id, email, full_name, job_title),
                crm_users!crm_user_id(display_name)
            `,
            )
            .eq("workspace_id", workspaceId)
            .in("lead_id", leadIds)
            .order("created_at", { ascending: false });

        if (!notesError && notes) {
            leadNotes = notes.map((note) => ({
                ...note,
                source_type: "note" as const,
                source_lead: note.crm_leads,
                crm_users: note.crm_users
                    ? {
                          display_name:
                              note.crm_users.display_name || "Unknown User",
                      }
                    : { display_name: "Unknown User" },
            }));
        }
    }

    // Combine and sort all activities and notes
    const opportunityActivitiesWithSource = (opportunityActivities || []).map(
        (activity) => ({
            ...activity,
            source_type: "opportunity" as const,
        }),
    );

    const allActivitiesSorted: ActivityOrNote[] = [
        ...opportunityActivitiesWithSource,
        ...leadActivities,
        ...leadNotes,
    ].sort((a, b) => {
        // Handle different date fields for activities vs notes
        const getDate = (item: ActivityOrNote): Date => {
            if ("activity_date" in item && item.activity_date) {
                return new Date(item.activity_date);
            }
            if ("created_at" in item && item.created_at) {
                return new Date(item.created_at);
            }
            return new Date(0);
        };

        const dateA = getDate(a);
        const dateB = getDate(b);
        return dateB.getTime() - dateA.getTime();
    });

    // Apply pagination
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedActivities = allActivitiesSorted.slice(startIndex, endIndex);

    // Calculate pagination metadata
    const totalActivities = allActivitiesSorted.length;
    const totalPages = Math.ceil(totalActivities / pageSize);

    return {
        opportunity_id: opportunity.id,
        opportunity_name: opportunity.name,
        opportunity_stage: opportunity.stage,
        opportunity_amount: opportunity.amount,
        opportunity_probability: opportunity.probability,
        account_name: opportunity.crm_accounts?.name || "Unknown Account",
        activities: paginatedActivities,
        pagination: {
            page,
            pageSize,
            total: totalActivities,
            totalPages,
            hasNext: page < totalPages,
            hasPrev: page > 1,
        },
        associated_leads: opportunityLeads?.map((ol) => ol.crm_leads) || [],
    };
}

/**
 * Get recent activity for multiple leads (used in leads list)
 */
export async function getLeadsRecentActivity(
    workspaceId: string,
    leadIds: string[],
    limit: number = 5,
) {
    return leadActivityService.getRecentActivityForLeads(
        workspaceId,
        leadIds,
        limit,
    );
}

export const getColumnPreferences = async (
    workspaceId: string,
    tableName: string,
): Promise<{ [key: string]: boolean }> => {
    const supabase = createSupabaseServiceClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any)
        .from("workspace_column_preferences")
        .select("column_settings")
        .eq("workspace_id", workspaceId)
        .eq("table_name", tableName)
        .single();

    if (error && error.code !== "PGRST116") {
        throw new Error(`Failed to get column preferences: ${error.message}`);
    }

    const defaultSettings = getDefaultColumnSettings(tableName);

    if (!data) {
        return defaultSettings;
    }

    // Merge stored preferences with defaults to ensure all columns are included
    return {
        ...defaultSettings,
        ...(data as ColumnPreferencesData)?.column_settings,
    };
};

export const updateColumnPreferences = async (
    workspaceId: string,
    tableName: string,
    columnSettings: { [key: string]: boolean },
): Promise<void> => {
    const supabase = createSupabaseServiceClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any)
        .from("workspace_column_preferences")
        .upsert(
            {
                workspace_id: workspaceId,
                table_name: tableName,
                column_settings: columnSettings,
                updated_at: new Date().toISOString(),
            },
            {
                onConflict: "workspace_id,table_name",
            },
        );

    if (error) {
        throw new Error(
            `Failed to update column preferences: ${error.message}`,
        );
    }
};

export const getDefaultColumnSettings = (
    tableName: string,
): { [key: string]: boolean } => {
    switch (tableName) {
        case "crm_accounts":
            return {
                // Always visible (required columns)
                select: true,
                domain: true,
                company_name: true,
                account_status: true,
                actions: true,

                // Commonly visible columns
                industry: true,
                account_type: true,
                location: true,
                phone_number: true,
                contact_count: true,
                owner_name: true,
                created_at: true,

                // Optional columns (hidden by default)
                company_size: false,
                lead_source: false,
                annual_revenue: false,
                website_url: false,
                sources: false,
                updated_at: false,
            };

        case "crm_leads":
            return {
                // Always visible (required columns)
                select: true,
                email: true,
                full_name: true,
                company_name: true,
                lead_status: true,
                actions: true,

                // Commonly visible columns
                title: true,
                phone_number: true,
                linkedin_url: true,
                lead_score: true,
                lead_source: true,
                location: true,
                owner_name: true,
                created_at: true,

                // Optional columns (hidden by default)
                first_name: false,
                last_name: false,
                company_domain: false,
                company_industry: false,
                department: false,
                mobile_number: false,
                twitter_handle: false,
                timezone: false,
                tags: false,
                sources: false,
                campaign: false,
                updated_at: false,
            };

        default:
            return {};
    }
};

// CRM Users Functions
export async function getCrmUsers(workspaceId: string) {
    const supabase = await createSupabaseServerClient();
    const supabaseService = createSupabaseServiceClient(); // Use service client for profile data

    // First get CRM users
    const { data: crmUsers, error: crmError } = await supabase
        .from("crm_users")
        .select(
            `
            id,
            workspace_id,
            user_id,
            display_name,
            job_title,
            phone_number,
            mobile_number,
            department,
            bio,
            is_active,
            created_at,
            updated_at
        `,
        )
        .eq("workspace_id", workspaceId)
        .eq("is_active", true)
        .order("display_name", { ascending: true });

    if (crmError) {
        throw crmError;
    }

    if (!crmUsers || crmUsers.length === 0) {
        return [];
    }

    // Get user IDs to fetch profile data
    const userIds = crmUsers.map((user) => user.user_id);

    // Fetch profiles data separately using service client to bypass RLS
    const { data: profiles, error: profileError } = await supabaseService
        .from("profiles")
        .select("id, email, first_name, last_name")
        .in("id", userIds);

    if (profileError) {
        // Don't throw error, just log it and continue without profile data
        // Log warning about profile fetch failure but continue without profile data
    }

    // Create a map of user_id to profile data
    const profileMap = new Map();
    (profiles || []).forEach((profile) => {
        profileMap.set(profile.id, profile);
    });

    // Combine the data
    return crmUsers.map((user) => {
        const profile = profileMap.get(user.user_id);
        return {
            id: user.id,
            workspace_id: user.workspace_id,
            user_id: user.user_id,
            display_name: user.display_name,
            job_title: user.job_title,
            phone_number: user.phone_number,
            mobile_number: user.mobile_number,
            department: user.department,
            bio: user.bio,
            is_active: user.is_active,
            created_at: user.created_at,
            updated_at: user.updated_at,
            email: profile?.email || null,
        };
    });
}

export async function getCrmUser(workspaceId: string, crmUserId: string) {
    const supabase = await createSupabaseServerClient();

    // Get CRM user
    const { data: crmUser, error: crmError } = await supabase
        .from("crm_users")
        .select(
            `
            id,
            workspace_id,
            user_id,
            display_name,
            job_title,
            phone_number,
            mobile_number,
            department,
            bio,
            is_active,
            created_at,
            updated_at
        `,
        )
        .eq("workspace_id", workspaceId)
        .eq("id", crmUserId)
        .single();

    if (crmError) {
        throw crmError;
    }

    if (!crmUser) {
        throw new Error("CRM user not found");
    }

    // Get profile data
    const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("id, email, first_name, last_name")
        .eq("id", crmUser.user_id)
        .single();

    if (profileError) {
        // Don't throw error, just log it and continue without profile data
        // Log warning about profile fetch failure but continue without profile data
    }

    return {
        id: crmUser.id,
        workspace_id: crmUser.workspace_id,
        user_id: crmUser.user_id,
        display_name: crmUser.display_name,
        job_title: crmUser.job_title,
        phone_number: crmUser.phone_number,
        mobile_number: crmUser.mobile_number,
        department: crmUser.department,
        bio: crmUser.bio,
        is_active: crmUser.is_active,
        email: profile?.email || null,
        created_at: crmUser.created_at,
        updated_at: crmUser.updated_at,
    };
}

export async function createCrmUser(
    workspaceId: string,
    userData: {
        user_id: string;
        display_name?: string;
        job_title?: string;
        phone_number?: string;
        mobile_number?: string;
        department?: string;
        bio?: string;
    },
) {
    const supabase = createSupabaseServiceClient();

    const { data: crmUser, error } = await supabase
        .from("crm_users")
        .upsert(
            {
                workspace_id: workspaceId,
                user_id: userData.user_id,
                display_name: userData.display_name,
                job_title: userData.job_title,
                phone_number: userData.phone_number,
                mobile_number: userData.mobile_number,
                department: userData.department,
                bio: userData.bio,
                is_active: true,
                updated_at: new Date().toISOString(),
            },
            {
                onConflict: "workspace_id,user_id",
                ignoreDuplicates: false,
            },
        )
        .select("*")
        .single();

    if (error) {
        throw error;
    }

    return crmUser;
}

export async function updateCrmUser(
    workspaceId: string,
    crmUserId: string,
    updateData: {
        display_name?: string;
        job_title?: string;
        phone_number?: string;
        mobile_number?: string;
        department?: string;
        bio?: string;
        is_active?: boolean;
    },
) {
    const supabase = createSupabaseServiceClient();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: crmUser, error } = await (supabase as any)
        .from("crm_users")
        .update({
            ...updateData,
            updated_at: new Date().toISOString(),
        })
        .eq("workspace_id", workspaceId)
        .eq("id", crmUserId)
        .select("*")
        .single();

    if (error) {
        throw error;
    }

    if (!crmUser) {
        throw new Error("CRM user not found");
    }

    return crmUser;
}

export async function deleteCrmUser(workspaceId: string, crmUserId: string) {
    const supabase = createSupabaseServiceClient();

    // Instead of deleting, just mark as inactive
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any)
        .from("crm_users")
        .update({
            is_active: false,
            updated_at: new Date().toISOString(),
        })
        .eq("workspace_id", workspaceId)
        .eq("id", crmUserId);

    if (error) {
        throw error;
    }

    return { success: true };
}

// Get workspace users who are not yet CRM users
export async function getAvailableWorkspaceUsers(workspaceId: string) {
    const supabase = await createSupabaseServerClient();
    const supabaseService = createSupabaseServiceClient(); // Use service client to bypass RLS

    // First get existing CRM user IDs for this workspace
    const { data: existingCrmUsers, error: crmError } = await supabase
        .from("crm_users")
        .select("user_id")
        .eq("workspace_id", workspaceId)
        .eq("is_active", true);

    if (crmError) {
        throw crmError;
    }

    // Extract the user IDs that are already CRM users
    const existingCrmUserIds = new Set(
        (existingCrmUsers || []).map((user) => user.user_id),
    );

    // Get all workspace users for this workspace using service client to bypass RLS
    // This allows us to see all team members without RLS policy restrictions
    const { data: allWorkspaceUsers, error: userError } = await supabaseService
        .from("workspace_users")
        .select("user_id")
        .eq("workspace_id", workspaceId);

    if (userError) {
        throw userError;
    }

    // Filter out users who are already CRM users
    const users = (allWorkspaceUsers || []).filter(
        (user) => !existingCrmUserIds.has(user.user_id),
    );

    if (!users || users.length === 0) {
        return [];
    }

    // Get user IDs to fetch profile data
    const userIds = users.map((user) => user.user_id);

    // Fetch user data directly from auth
    const usersWithData = await Promise.all(
        userIds.map(async (userId) => {
            try {
                const { data: userData, error: userError } =
                    await supabaseService.auth.admin.getUserById(userId);

                if (userError) {
                    // Don't throw error, just log it and continue without profile data
                    // Log warning about profile fetch failure but continue without profile data
                }

                const user = userData.user;
                const email = user?.email;

                // Try to get display name from user_metadata first, then from email
                let displayName = null;

                // Check if user has metadata with name information
                if (user?.user_metadata?.full_name) {
                    displayName = user.user_metadata.full_name;
                } else if (user?.user_metadata?.name) {
                    displayName = user.user_metadata.name;
                } else if (
                    user?.user_metadata?.first_name ||
                    user?.user_metadata?.last_name
                ) {
                    const firstName = user.user_metadata.first_name || "";
                    const lastName = user.user_metadata.last_name || "";
                    displayName = `${firstName} ${lastName}`.trim();
                }

                return {
                    user_id: userId,
                    email,
                    display_name: displayName || email || "Unknown User",
                };
            } catch (_error) {
                // Log warning about user fetch error but continue
            }
        }),
    );

    return usersWithData;
}

// Notes CRUD operations
export async function createNote(
    workspaceId: string,
    leadId: string,
    userId: string,
    noteData: CreateNoteData,
) {
    const supabase = await createSupabaseServerClient();

    // Check if CRM user exists for this userId
    let crmUserId: string | null = null;

    try {
        const { data: crmUser, error: crmUserError } = await supabase
            .from("crm_users")
            .select("id")
            .eq("workspace_id", workspaceId)
            .eq("user_id", userId)
            .single();

        if (!crmUserError && crmUser) {
            crmUserId = crmUser.id; // Use existing CRM user ID
        }
        // If error or no user found, crmUserId remains null
    } catch (_error) {
        // If any error occurs, crmUserId remains null
    }

    // Insert note with crm_user_id (null if no CRM user exists)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: note, error } = await (supabase as any)
        .from("crm_notes")
        .insert({
            lead_id: leadId,
            workspace_id: workspaceId,
            crm_user_id: crmUserId,
            content: noteData.content,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        })
        .select(
            `
            id,
            lead_id,
            workspace_id,
            crm_user_id,
            content,
            created_at,
            updated_at
        `,
        )
        .single();

    if (error) {
        throw error;
    }

    // Also add to CRM activities for timeline
    await supabase.from("crm_activities").insert({
        crm_lead_id: leadId, // ✅ FIXED: Use correct column name
        workspace_id: workspaceId,
        activity_type: "note",
        subject: "Note Added",
        description: noteData.content,
        activity_date: new Date().toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    });

    return note;
}

export async function getLeadNotes(workspaceId: string, leadId: string) {
    const supabase = await createSupabaseServerClient();

    // Get notes with creator info from crm_users
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: notes, error } = await (supabase as any)
        .from("crm_notes")
        .select(
            `
            id,
            lead_id,
            workspace_id,
            crm_user_id,
            content,
            created_at,
            updated_at,
            crm_users!crm_user_id (
                display_name,
                user_id
            )
        `,
        )
        .eq("workspace_id", workspaceId)
        .eq("lead_id", leadId)
        .order("created_at", { ascending: false });

    if (error) {
        throw error;
    }

    // Format notes with creator info
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const formattedNotes = (notes || []).map((note: any) => ({
        ...note,
        created_by: note.crm_users
            ? {
                  display_name: note.crm_users.display_name || "Unknown User",
              }
            : { display_name: "Unknown User" },
    }));

    return formattedNotes;
}

export async function updateNote(
    workspaceId: string,
    leadId: string,
    noteId: string,
    userId: string,
    noteData: UpdateNoteData,
) {
    const supabase = await createSupabaseServerClient();

    // Check if CRM user exists for this userId
    let crmUserId: string | null = null;

    try {
        const { data: crmUser, error: crmUserError } = await supabase
            .from("crm_users")
            .select("id")
            .eq("workspace_id", workspaceId)
            .eq("user_id", userId)
            .single();

        if (!crmUserError && crmUser) {
            crmUserId = crmUser.id; // Use existing CRM user ID
        }
        // If error or no user found, crmUserId remains null
    } catch (_error) {
        // If any error occurs, crmUserId remains null
    }

    let query = supabase
        .from("crm_notes")
        .update({
            content: noteData.content,
            updated_at: new Date().toISOString(),
        })
        .eq("id", noteId)
        .eq("workspace_id", workspaceId)
        .eq("lead_id", leadId);

    // If we have a CRM user ID, use it for the filter
    if (crmUserId) {
        query = query.eq("crm_user_id", crmUserId);
    }

    const { data: note, error } = await query
        .select(
            `
            id,
            lead_id,
            workspace_id,
            crm_user_id,
            content,
            created_at,
            updated_at
        `,
        )
        .single();

    if (error) {
        throw error;
    }

    // Also add to CRM activities for timeline tracking
    await supabase.from("crm_activities").insert({
        crm_lead_id: leadId,
        workspace_id: workspaceId,
        activity_type: "note_updated",
        subject: "Note Updated",
        description: noteData.content,
        activity_date: new Date().toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    });

    return note;
}

export async function deleteNote(
    workspaceId: string,
    leadId: string,
    noteId: string,
    userId: string,
) {
    const supabase = await createSupabaseServerClient();

    // Check if CRM user exists for this userId
    let crmUserId: string | null = null;

    try {
        const { data: crmUser, error: crmUserError } = await supabase
            .from("crm_users")
            .select("id")
            .eq("workspace_id", workspaceId)
            .eq("user_id", userId)
            .single();

        if (!crmUserError && crmUser) {
            crmUserId = crmUser.id; // Use existing CRM user ID
        }
        // If error or no user found, crmUserId remains null
    } catch (_error) {
        // If any error occurs, crmUserId remains null
    }

    // Delete note - if crmUserId is null, we need to handle it differently
    let query = supabase
        .from("crm_notes")
        .delete()
        .eq("id", noteId)
        .eq("workspace_id", workspaceId)
        .eq("lead_id", leadId);

    // If we have a CRM user ID, use it for the filter
    if (crmUserId) {
        query = query.eq("crm_user_id", crmUserId);
    }

    const { error } = await query;

    if (error) {
        throw error;
    }

    return { success: true };
}
