import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/server/services/supabase";
import log from "@/server/utils/log";

// Interface for suppression settings
interface SuppressionSettings {
    workspace: string;
    workspaceSettings: string[];
    campaignSettings: {
        campaignId: string;
        suppressedLists: string[];
    }[];
}

interface SuppressionSettingDB {
    id: string;
    workspace_id: string;
    campaign_id: string | null;
    is_workspace_level: boolean;
    suppressed_lists: string[];
    created_at: string | null;
    updated_at: string | null;
}

// GET handler to fetch suppression settings
export async function GET(request: NextRequest) {
    try {
        const supabase = await createSupabaseServerClient();

        // Get the workspace ID from the query params
        const workspaceId = request.nextUrl.searchParams.get("workspace");

        if (!workspaceId) {
            return NextResponse.json(
                { error: "Workspace ID is required" },
                { status: 400 },
            );
        }

        // Verify user has access to this workspace
        const {
            data: { user },
            error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 },
            );
        }

        // Fetch workspace-level suppression settings
        const { data: workspaceSettings, error: workspaceError } =
            await supabase
                .from("suppression_settings")
                .select("*")
                .eq("workspace_id", workspaceId)
                .eq("is_workspace_level", true)
                .single();

        if (workspaceError && workspaceError.code !== "PGRST116") {
            log.error("Error fetching workspace settings:", {
                error: workspaceError,
            });
        }

        // Fetch campaign-level suppression settings
        const { data: campaignSettings, error: campaignError } = await supabase
            .from("suppression_settings")
            .select("*")
            .eq("workspace_id", workspaceId)
            .eq("is_workspace_level", false);

        if (campaignError) {
            log.error("Error fetching campaign settings:", {
                error: campaignError,
            });
        }

        // Format the response
        const formattedResponse = {
            workspaceSettings: workspaceSettings?.suppressed_lists || [],
            campaignSettings:
                campaignSettings?.map((setting: SuppressionSettingDB) => ({
                    campaignId: setting.campaign_id,
                    suppressedLists: setting.suppressed_lists,
                })) || [],
        };

        return NextResponse.json(formattedResponse);
    } catch (error) {
        log.error("Error fetching suppression settings:", { error });
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 },
        );
    }
}

// POST handler to update suppression settings
export async function POST(request: NextRequest) {
    try {
        const supabase = await createSupabaseServerClient();

        // Get request body
        const body: SuppressionSettings = await request.json();
        const { workspace, workspaceSettings, campaignSettings } = body;

        if (!workspace) {
            return NextResponse.json(
                { error: "Workspace ID is required" },
                { status: 400 },
            );
        }

        // Verify user has access to this workspace
        const {
            data: { user },
            error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 },
            );
        }

        try {
            // Update workspace-level settings
            // First delete existing settings
            const { error: deleteWorkspaceError } = await supabase
                .from("suppression_settings")
                .delete()
                .eq("workspace_id", workspace)
                .eq("is_workspace_level", true);

            if (deleteWorkspaceError) {
                throw new Error(
                    `Error deleting workspace settings: ${deleteWorkspaceError.message}`,
                );
            }

            // Then insert new settings if there are any
            if (workspaceSettings.length > 0) {
                const { error: insertWorkspaceError } = await supabase
                    .from("suppression_settings")
                    .insert({
                        workspace_id: workspace,
                        is_workspace_level: true,
                        suppressed_lists: workspaceSettings,
                        campaign_id: null,
                    });

                if (insertWorkspaceError) {
                    throw new Error(
                        `Error inserting workspace settings: ${insertWorkspaceError.message}`,
                    );
                }
            }

            // Update campaign-level settings
            // First delete all existing campaign settings
            const { error: deleteCampaignError } = await supabase
                .from("suppression_settings")
                .delete()
                .eq("workspace_id", workspace)
                .eq("is_workspace_level", false);

            if (deleteCampaignError) {
                throw new Error(
                    `Error deleting campaign settings: ${deleteCampaignError.message}`,
                );
            }

            // Then insert new campaign settings if there are any
            if (campaignSettings.length > 0) {
                const campaignSettingsToInsert = campaignSettings
                    .filter((setting) => setting.suppressedLists.length > 0)
                    .map((setting) => ({
                        workspace_id: workspace,
                        is_workspace_level: false,
                        campaign_id: setting.campaignId,
                        suppressed_lists: setting.suppressedLists,
                    }));

                if (campaignSettingsToInsert.length > 0) {
                    const { error: insertCampaignError } = await supabase
                        .from("suppression_settings")
                        .insert(campaignSettingsToInsert);

                    if (insertCampaignError) {
                        throw new Error(
                            `Error inserting campaign settings: ${insertCampaignError.message}`,
                        );
                    }
                }
            }

            return NextResponse.json({ success: true });
        } catch (error) {
            // Handle transaction error
            log.error("Transaction error:", { error });
            throw error;
        }
    } catch (error) {
        log.error("Error updating suppression settings:", { error });
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 },
        );
    }
}
