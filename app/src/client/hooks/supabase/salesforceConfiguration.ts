import { createSupabaseClient } from "@/client/services/supabase";

export const getSalesforceConfiguration = async () => {
    const supabase = createSupabaseClient();
    const { data } = await supabase.auth.getUser();

    const workspaceId = data.user?.app_metadata.current_workspace_id;

    if (!workspaceId) {
        return null;
    }

    const salesforceAuth = await supabase
        .from("salesforce_auth")
        .select("*")
        .eq("workspace_id", workspaceId)
        .single();
    if (salesforceAuth.error) {
        return null;
    } else if (salesforceAuth.data) {
        return {
            id: salesforceAuth.data.id,
            workspace_id: salesforceAuth.data.workspace_id,
            linkedin_url_field: salesforceAuth.data.linkedin_url_field,
            lead_status_field: salesforceAuth.data.lead_status_field,
            standard_fields: salesforceAuth.data.standard_fields,
            custom_fields: salesforceAuth.data.custom_fields,
        };
    }
    return null;
};

export const updateSalesforceConfiguration = async (
    linkedinUrlField: string,
    leadStatusField: string,
) => {
    const supabase = createSupabaseClient();
    const { data } = await supabase.auth.getUser();

    const workspaceId = data.user?.app_metadata.current_workspace_id;

    if (workspaceId == null) {
        return null;
    }

    await supabase
        .from("salesforce_auth")
        .update({
            linkedin_url_field: linkedinUrlField,
            lead_status_field: leadStatusField,
        })
        .eq("workspace_id", workspaceId);
};

export const logoutSalesforce = async () => {
    const supabase = createSupabaseClient();
    const { data } = await supabase.auth.getUser();
    const workspaceId = data.user?.app_metadata.current_workspace_id;

    if (workspaceId == null) {
        return null;
    }

    await supabase
        .from("salesforce_campaign_members")
        .delete()
        .eq("workspace_id", workspaceId);
    await supabase
        .from("salesforce_campaigns")
        .delete()
        .eq("workspace_id", workspaceId);
    await supabase
        .from("salesforce_sync_logs")
        .delete()
        .eq("workspace_id", workspaceId);
    await supabase
        .from("salesforce_auth")
        .delete()
        .eq("workspace_id", workspaceId);
    return true;
};
