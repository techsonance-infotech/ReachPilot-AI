import { route } from "@/server/utils/routes";
import * as controller from "./controller";
import { z } from "zod";

// Define body schemas for type safety
const createOpportunityBody = z.object({
    name: z.string(),
    amount: z.number().optional(),
    currency: z.string().optional(),
    stage: z.string(),
    probability: z.number().optional(),
    expected_close_date: z.string().optional(),
    lead_source: z.string().optional(),
    opportunity_type: z.string().optional(),
    description: z.string().optional(),
    next_step: z.string().optional(),
    crm_account_id: z.string().optional(),
    account_name: z.string().optional(),
});

const updateOpportunityBody = createOpportunityBody.partial();

const createOpportunityStageBody = z.object({
    name: z.string(),
    probability: z.number(),
    position: z.number(),
    is_closed_won: z.boolean().optional(),
    is_closed_lost: z.boolean().optional(),
    stage_color: z.string().optional(),
});

const updateOpportunityStageBody = createOpportunityStageBody.partial();

const deleteOpportunityStageBody = z.object({
    targetStageName: z.string().optional(),
});

const deleteMultipleLeadsBody = z.object({
    leadIds: z.array(z.string()),
});

const deleteMultipleAccountsBody = z.object({
    accountIds: z.array(z.string()),
    leadAction: z.enum(["orphan", "delete", "move"]).optional(),
});

const addOpportunityLeadsBody = z.object({
    leads: z.array(
        z.object({
            lead_id: z.string(),
            role: z.string().optional(),
            is_primary_contact: z.boolean().optional(),
        }),
    ),
});

const removeOpportunityLeadsBody = z.object({
    leadIds: z.array(z.string()),
});

const updateColumnPreferencesBody = z.object({
    column_settings: z.record(z.string(), z.boolean()),
});

const updateLeadBody = z.object({
    first_name: z.string().optional(),
    last_name: z.string().optional(),
    // full_name: z.string().optional(),
    email: z.string().email().optional(),
    job_title: z.string().optional(),
    department: z.string().optional(),
    phone_number: z.string().optional(),
    mobile_number: z.string().optional(),
    linkedin_url: z.string().url().optional(),
    twitter_handle: z.string().optional(),
    lead_status: z.string().optional(),
    lead_score: z.number().min(0).max(100).optional(),
    lead_source: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    country: z.string().optional(),
    timezone: z.string().optional(),
    tags: z.array(z.string()).optional(),
    custom_fields: z.record(z.string(), z.unknown()).optional(),
    owner: z.string().optional(),
});

const createLeadBody = z.object({
    first_name: z.string().optional(),
    last_name: z.string().optional(),
    // full_name: z.string().optional(),
    email: z.string().email(),
    job_title: z.string().optional(),
    department: z.string().optional(),
    phone_number: z.string().optional(),
    mobile_number: z.string().optional(),
    linkedin_url: z.string().url().optional(),
    twitter_handle: z.string().optional(),
    lead_status: z.string().optional(),
    lead_score: z.number().min(0).max(100).optional(),
    lead_source: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    country: z.string().optional(),
    timezone: z.string().optional(),
    crm_account_id: z.string().optional(),
    tags: z.array(z.string()).optional(),
    custom_fields: z.record(z.string(), z.unknown()).optional(),
    owner: z.string().optional(),
});

const createAccountBody = z.object({
    name: z.string(),
    domain: z.string(),
    industry: z.string().optional(),
    company_size: z.string().optional(),
    account_status: z.string().optional(),
    account_type: z.string().optional(),
    lead_source: z.string().optional(),
    address_line1: z.string().optional(),
    address_line2: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    country: z.string().optional(),
    postal_code: z.string().optional(),
    phone_number: z.string().optional(),
    website_url: z.string().url().optional(),
    description: z.string().optional(),
    annual_revenue: z.number().optional(),
    owner: z.string().optional(),
});

const updateAccountBody = createAccountBody.partial();

const createNoteBody = z.object({
    content: z.string(),
    type: z.string().optional(),
    visibility: z.string().optional(),
});

const updateNoteBody = z.object({
    content: z.string(),
    type: z.string().optional(),
    visibility: z.string().optional(),
});

const createCrmUserBody = z.object({
    user_id: z.string(),
    display_name: z.string().optional(),
    job_title: z.string().optional(),
    phone_number: z.string().optional(),
    mobile_number: z.string().optional(),
    department: z.string().optional(),
    bio: z.string().optional(),
});

const updateCrmUserBody = z.object({
    display_name: z.string().optional(),
    job_title: z.string().optional(),
    phone_number: z.string().optional(),
    mobile_number: z.string().optional(),
    department: z.string().optional(),
    bio: z.string().optional(),
    is_active: z.boolean().optional(),
});

const deleteAccountBody = z.object({
    leadAction: z.enum(["delete", "orphan"]).default("orphan"),
});

// Direct exports for accounts routes
export const accounts = {
    GET: route({ auth: "required" }, async ({ workspace }, { nextUrl }) => {
        const searchParams = nextUrl.searchParams;
        const page = parseInt(searchParams.get("page") || "1");
        const pageSize = parseInt(searchParams.get("pageSize") || "20");
        const search = searchParams.get("search") || "";
        const campaignId = searchParams.get("campaign-id") || undefined;
        const status = searchParams.get("status") || undefined;
        const sequence = searchParams.get("sequence")
            ? parseInt(searchParams.get("sequence")!)
            : undefined;

        return controller.getAccounts(workspace.id, {
            page,
            pageSize,
            search,
            campaignId,
            status,
            sequence,
        });
    }),
    POST: route<typeof createAccountBody, never>(
        {
            auth: "required",
            body: createAccountBody,
        },
        async ({ workspace, body }, { nextUrl: _nextUrl }) => {
            return controller.createAccount(workspace.id, "", body);
        },
    ),
    PUT: route<typeof updateAccountBody, "accountId">(
        {
            auth: "required",
            body: updateAccountBody,
        },
        async ({ workspace, body }, { nextUrl: _nextUrl }) => {
            return controller.updateAccount(workspace.id, "", body);
        },
    ),
    DELETE: route<never, "accountId">(
        { auth: "required" },
        async ({ workspace, params }, { nextUrl: _nextUrl }) => {
            return controller.deleteAccount(workspace.id, params.accountId);
        },
    ),
    PATCH: route<typeof deleteMultipleAccountsBody, never>(
        {
            auth: "required",
            body: deleteMultipleAccountsBody,
        },
        async ({ workspace, body }, { nextUrl: _nextUrl }) => {
            const result = await controller.deleteMultipleAccounts(
                workspace.id,
                body.accountIds,
                body.leadAction,
            );
            return result;
        },
    ),
};

// Direct exports for leads routes
export const leads = {
    GET: route({ auth: "required" }, async ({ workspace }, { nextUrl }) => {
        const searchParams = nextUrl.searchParams;
        const page = parseInt(searchParams.get("page") || "1");
        const pageSize = parseInt(searchParams.get("pageSize") || "20");
        const search = searchParams.get("search") || "";

        return controller.getLeads(workspace.id, {
            page,
            pageSize,
            search,
        });
    }),
    POST: route<typeof createLeadBody, never>(
        {
            auth: "required",
            body: createLeadBody,
        },
        async ({ workspace, body }, { nextUrl: _nextUrl }) => {
            return controller.createLead(workspace.id, "", body);
        },
    ),
    PATCH: route<typeof deleteMultipleLeadsBody, never>(
        {
            auth: "required",
            body: deleteMultipleLeadsBody,
        },
        async ({ workspace, body }, { nextUrl: _nextUrl }) => {
            const result = await controller.deleteMultipleLeads(
                workspace.id,
                body.leadIds,
            );

            return result;
        },
    ),
    PUT: route<typeof updateLeadBody, "leadId">(
        {
            auth: "required",
            body: updateLeadBody,
        },
        async ({ workspace, body }, { nextUrl: _nextUrl }) => {
            return controller.updateLead(workspace.id, "", body);
        },
    ),
    DELETE: route<never, "leadId">(
        { auth: "required" },
        async ({ workspace, params }, { nextUrl: _nextUrl }) => {
            const id = params.leadId;
            return controller.deleteLead(workspace.id, id);
        },
    ),
};

// Direct exports for opportunities routes
export const opportunities = {
    GET: route({ auth: "required" }, async ({ workspace }, { nextUrl }) => {
        const searchParams = nextUrl.searchParams;
        const page = parseInt(searchParams.get("page") || "1");
        const pageSize = parseInt(searchParams.get("pageSize") || "20");
        const search = searchParams.get("search") || "";
        const stage = searchParams.get("stage") || "";

        return controller.getOpportunities(workspace.id, {
            page,
            pageSize,
            search,
            stage,
        });
    }),
    POST: route<typeof createOpportunityBody, never>(
        {
            auth: "required",
            body: createOpportunityBody,
        },
        async ({ workspace, body }, { nextUrl: _nextUrl }) => {
            return controller.createOpportunity(workspace.id, "", body);
        },
    ),
    PUT: route<typeof updateOpportunityBody, "opportunityId">(
        {
            auth: "required",
            body: updateOpportunityBody,
        },
        async ({ workspace, body }, { nextUrl: _nextUrl }) => {
            return controller.updateOpportunity(workspace.id, "", body);
        },
    ),
    DELETE: route<never, "opportunityId">(
        { auth: "required" },
        async ({ workspace, params }, { nextUrl: _nextUrl }) => {
            return controller.deleteOpportunity(
                workspace.id,
                params.opportunityId,
            );
        },
    ),
};

// Direct exports for opportunity stages routes
export const opportunityStages = {
    GET: route({ auth: "required" }, async ({ workspace }) => {
        return controller.getOpportunityStages(workspace.id);
    }),
    POST: route<typeof createOpportunityStageBody, never>(
        {
            auth: "required",
            body: createOpportunityStageBody,
        },
        async ({ workspace, body }, { nextUrl: _nextUrl }) => {
            return controller.createOpportunityStage(workspace.id, body);
        },
    ),
    PUT: route<typeof updateOpportunityStageBody, "id">(
        {
            auth: "required",
            body: updateOpportunityStageBody,
        },
        async ({ workspace, body, params }, { nextUrl: _nextUrl }) => {
            const { id } = params;
            return controller.updateOpportunityStage(workspace.id, id, body);
        },
    ),
    DELETE: route<typeof deleteOpportunityStageBody, "id">(
        {
            auth: "required",
            body: deleteOpportunityStageBody,
        },
        async ({ workspace, body, params }, { nextUrl: _nextUrl }) => {
            const { id } = params;
            // Handle case where body might be empty or undefined
            const targetStageName = body?.targetStageName || undefined;
            if (!workspace || !workspace.id) {
                throw new Error("Workspace not found or invalid");
            }

            return controller.deleteOpportunityStage(
                workspace.id,
                id,
                targetStageName,
            );
        },
    ),
};

// Direct exports for column preferences routes
export const columnPreferences = {
    GET: route({ auth: "required" }, async ({ workspace }, { nextUrl }) => {
        const searchParams = nextUrl.searchParams;
        const tableName = searchParams.get("table") || "";

        if (!tableName) {
            throw new Error("Table name is required");
        }

        return controller.getColumnPreferences(workspace.id, tableName);
    }),
    PUT: route<typeof updateColumnPreferencesBody, never>(
        {
            auth: "required",
            body: updateColumnPreferencesBody,
        },
        async ({ workspace, body }, { nextUrl }) => {
            const searchParams = nextUrl.searchParams;
            const tableName = searchParams.get("table") || "";

            if (!tableName) {
                throw new Error("Table name is required");
            }

            return controller.updateColumnPreferences(
                workspace.id,
                tableName,
                body.column_settings,
            );
        },
    ),
};

// Direct exports for CRM users routes
export const crmUsers = {
    GET: route({ auth: "required" }, async ({ workspace }) => {
        return controller.getCrmUsers(workspace.id);
    }),
    POST: route<typeof createCrmUserBody, never>(
        {
            auth: "required",
            roles: ["Owner", "Manager"],
            body: createCrmUserBody,
        },
        async ({ workspace, body }, { nextUrl: _nextUrl }) => {
            return controller.createCrmUser(workspace.id, body);
        },
    ),
    PUT: route<typeof updateCrmUserBody, "id">(
        {
            auth: "required",
            roles: ["Owner", "Manager"],
            body: updateCrmUserBody,
        },
        async ({ workspace, params, body }) => {
            const { id } = params;
            return controller.updateCrmUser(workspace.id, id, body);
        },
    ),
    DELETE: route<never, "id">(
        { auth: "required", roles: ["Owner", "Manager"] },
        async ({ workspace, params }) => {
            const { id } = params;
            return controller.deleteCrmUser(workspace.id, id);
        },
    ),
};

// Direct exports for available workspace users routes
export const availableWorkspaceUsers = {
    GET: route({ auth: "required" }, async ({ workspace }) => {
        return controller.getAvailableWorkspaceUsers(workspace.id);
    }),
};

// Direct exports for lead notes routes
export const leadNotes = {
    GET: route<never, "leadId">(
        { auth: "required" },
        async ({ workspace, params }, { nextUrl: _nextUrl }) => {
            const { leadId } = params;
            return controller.getLeadNotes(workspace.id, leadId);
        },
    ),
    POST: route<typeof createNoteBody, "leadId">(
        {
            auth: "required",
            body: createNoteBody,
        },
        async ({ workspace, user, body, params }, { nextUrl: _nextUrl }) => {
            const { leadId } = params;
            return controller.createNote(workspace.id, leadId, user.id, body);
        },
    ),
};

// Direct exports for note routes
export const note = {
    PUT: route<typeof updateNoteBody, "noteId">(
        {
            auth: "required",
            body: updateNoteBody,
        },
        async ({ workspace, user, body, params }, { nextUrl }) => {
            const { noteId } = params;
            const searchParams = nextUrl.searchParams;
            const leadId = searchParams.get("leadId");

            if (!leadId) {
                throw new Error("Lead ID is required");
            }

            return controller.updateNote(
                workspace.id,
                leadId,
                noteId,
                user.id,
                body,
            );
        },
    ),
    DELETE: route<never, "noteId">(
        { auth: "required" },
        async ({ workspace, user, params }, { nextUrl }) => {
            const { noteId } = params;
            const searchParams = nextUrl.searchParams;
            const leadId = searchParams.get("leadId");

            if (!leadId) {
                throw new Error("Lead ID is required");
            }

            return controller.deleteNote(workspace.id, leadId, noteId, user.id);
        },
    ),
};

// Individual route exports for dynamic routes
export const account = {
    GET: route<never, "id">(
        { auth: "required" },
        async ({ workspace, params }, { nextUrl }) => {
            const { id } = params;
            const searchParams = nextUrl.searchParams;
            const page = parseInt(searchParams.get("page") || "1");
            const pageSize = Math.min(
                parseInt(searchParams.get("pageSize") || "20"),
                100,
            );
            const search = searchParams.get("search") || "";

            return controller.getAccountWithLeads(workspace.id, id, {
                page,
                pageSize,
                search,
            });
        },
    ),
    PUT: route<typeof updateAccountBody, "id">(
        {
            auth: "required",
            body: updateAccountBody,
        },
        async ({ workspace, body, params }, { nextUrl: _nextUrl }) => {
            const { id } = params;
            return controller.updateAccount(workspace.id, id, body);
        },
    ),
    DELETE: route<typeof deleteAccountBody, "id">(
        {
            auth: "required",
            body: deleteAccountBody,
        },
        async ({ workspace, body, params }, { nextUrl: _nextUrl }) => {
            const { id } = params;
            return controller.deleteAccount(workspace.id, id, body.leadAction);
        },
    ),
};

export const accountDetails = {
    GET: route<never, "id">(
        { auth: "required" },
        async ({ workspace, params }, { nextUrl: _nextUrl }) => {
            const { id } = params;
            return controller.getAccount(workspace.id, id);
        },
    ),
};

export const leadByEmail = {
    GET: route<never, "email">(
        { auth: "required" },
        async ({ workspace, params }, { nextUrl: _nextUrl }) => {
            const { email } = params;
            return controller.getLeadByEmail(workspace.id, email);
        },
    ),
};

export const lead = {
    GET: route<never, "id">(
        { auth: "required" },
        async ({ workspace, params }, { nextUrl: _nextUrl }) => {
            const { id } = params;
            return controller.getLead(workspace.id, id);
        },
    ),
    PUT: route<typeof updateLeadBody, "id">(
        {
            auth: "required",
            body: updateLeadBody,
        },
        async ({ workspace, body, params }, { nextUrl: _nextUrl }) => {
            const { id } = params;
            return controller.updateLead(workspace.id, id, body);
        },
    ),
    DELETE: route<never, "id">(
        { auth: "required" },
        async ({ workspace, params }, { nextUrl: _nextUrl }) => {
            const { id } = params;
            return controller.deleteLead(workspace.id, id);
        },
    ),
};

export const opportunity = {
    GET: route<never, "id">(
        { auth: "required" },
        async ({ workspace, params }, { nextUrl: _nextUrl }) => {
            const { id } = params;
            return controller.getOpportunity(workspace.id, id);
        },
    ),
    PUT: route<typeof updateOpportunityBody, "id">(
        {
            auth: "required",
            body: updateOpportunityBody,
        },
        async ({ workspace, body, params }, { nextUrl: _nextUrl }) => {
            const { id } = params;
            return controller.updateOpportunity(workspace.id, id, body);
        },
    ),
    DELETE: route<never, "id">(
        { auth: "required" },
        async ({ workspace, params }, { nextUrl: _nextUrl }) => {
            const { id } = params;
            return controller.deleteOpportunity(workspace.id, id);
        },
    ),
};

export const accountLeads = {
    GET: route<never, "id">(
        { auth: "required" },
        async ({ workspace, params }) => {
            const { id } = params;

            return controller.getAccountLeads(workspace.id, id);
        },
    ),
};

export const opportunityLeads = {
    GET: route<never, "id">(
        { auth: "required" },
        async ({ workspace, params }) => {
            const { id } = params;

            return controller.getOpportunityLeads(workspace.id, id);
        },
    ),
    POST: route<typeof addOpportunityLeadsBody, "id">(
        {
            auth: "required",
            body: addOpportunityLeadsBody,
        },
        async ({ workspace, body, params }, { nextUrl: _nextUrl }) => {
            const { id } = params;
            return controller.addOpportunityLeads(workspace.id, id, body.leads);
        },
    ),
    DELETE: route<typeof removeOpportunityLeadsBody, "id">(
        {
            auth: "required",
            body: removeOpportunityLeadsBody,
        },
        async ({ workspace, body, params }, { nextUrl: _nextUrl }) => {
            const { id } = params;
            return controller.removeOpportunityLeads(
                workspace.id,
                id,
                body.leadIds,
            );
        },
    ),
};

export const opportunityActivity = {
    GET: route<never, "id">(
        { auth: "required" },
        async ({ workspace, params }, { nextUrl }) => {
            const { id } = params;
            const searchParams = nextUrl.searchParams;
            const page = parseInt(searchParams.get("page") || "1");
            const pageSize = parseInt(searchParams.get("pageSize") || "20");

            return controller.getOpportunityActivity(
                workspace.id,
                id,
                page,
                pageSize,
            );
        },
    ),
};

export const leadActivity = {
    GET: route<never, "id">(
        { auth: "required" },
        async ({ workspace, params }, { nextUrl }) => {
            const { id } = params;
            const searchParams = nextUrl.searchParams;
            const isLinkedInUrl = searchParams.get("type") === "linkedin";

            return controller.getLeadActivity(workspace.id, id, isLinkedInUrl);
        },
    ),
};

export const leadsRecentActivity = {
    GET: route({ auth: "required" }, async ({ workspace }, { nextUrl }) => {
        const searchParams = nextUrl.searchParams;
        const leadIds = searchParams.get("leadIds")?.split(",") || [];

        return controller.getLeadsRecentActivity(workspace.id, leadIds);
    }),
};

// Note: syncCrmData function doesn't exist in controller yet
// export const sync = {
//     POST: route({ auth: "required" }, async ({ workspace }) => {
//         return controller.syncCrmData(workspace.id);
//     }),
// };

// Legacy export for backward compatibility (will be removed)
export const crm = {
    accounts,
    leads,
    opportunities,
    opportunityStages,
    columnPreferences,
    crmUsers,
    availableWorkspaceUsers,
    leadNotes,
    note,
    account,
    "account-details": accountDetails,
    lead,
    opportunity,
    accountLeads,
    opportunityLeads,
    opportunityActivity,
    leadActivity,
    leadsRecentActivity,
    // sync, // Commented out as function doesn't exist yet
};
