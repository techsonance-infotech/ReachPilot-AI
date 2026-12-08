import log from "@/server/utils/log";
import { Client } from "@hubspot/api-client";
import { createSupabaseServerClient } from "../supabase";
import { getErrorMessage } from "@/server/utils/error";
import { HubspotContactProperties } from "@/types";
import config from "@/server/config";
import { HubspotAuthInsert } from "@reachpilot-ai/db";

export async function getHubspotAuthDetails(workspaceId: string) {
    const supabase = await createSupabaseServerClient();

    const { data, error } = await supabase
        .from("hubspot_auth")
        .select("*")
        .eq("workspace_id", workspaceId)
        .maybeSingle();

    if (error) {
        log.error("Error fetching hubspot auth", {
            workspaceId,
            error,
        });

        return null;
    }

    return data;
}

export async function upsertHubspotAuth(
    supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
    userData: HubspotAuthInsert,
): Promise<{ opType: string; isSuccess: boolean }> {
    const { error } = await supabase.from("hubspot_auth").upsert(userData, {
        onConflict: "workspace_id",
    });

    if (error) {
        log.error("Error saving hubspot auth", {
            error,
        });
        return { opType: "un-known", isSuccess: false };
    }

    return {
        opType: "upsert",
        isSuccess: true,
    };
}

export async function saveHSError(error: string) {
    try {
        const supabase = await createSupabaseServerClient();
        const { data } = await supabase.auth.getUser();
        if (!(data && data.user)) {
            throw new Error("User not found");
        }

        await supabase.from("error_messages").insert({
            workspace_id: data?.user?.app_metadata.current_workspace_id,
            feature: "hubspot",
            error_message: error,
        });
        return true;
    } catch (e) {
        const message = getErrorMessage(e);
        log.error(message, {
            error: e,
        });
        return false;
    }
}

export async function fetchHSContactProperties(
    workspaceId: string,
): Promise<Array<string> | boolean> {
    try {
        const fieldNames: Array<string> = [];
        const hsAuthDetails = await getHubspotAuthDetails(workspaceId);
        if (hsAuthDetails == null) {
            return false;
        }
        const hubspotClient = new Client({
            accessToken: hsAuthDetails?.access_token,
        });
        const results = await hubspotClient.oauth.tokensApi.create(
            "refresh_token",
            undefined,
            undefined,
            config.hubspot.CLIENT_ID,
            config.hubspot.CLIENT_SECRET,
            hsAuthDetails?.refresh_token,
        );

        hubspotClient.setAccessToken(results.accessToken);

        const response = await hubspotClient.apiRequest({
            method: "GET",
            path: "/properties/v1/contacts/properties",
        });
        const contactProperties =
            (await response.json()) as HubspotContactProperties[];

        if (contactProperties.length > 0) {
            contactProperties.forEach(
                (contactProperty: HubspotContactProperties) => {
                    fieldNames.push(contactProperty.name);
                },
            );
        }

        return fieldNames;
    } catch (e) {
        const message = getErrorMessage(e);
        log.error(message, {
            error: e,
        });
        return false;
    }
}

export async function syncContactProperties(
    workspaceId: string,
    supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
): Promise<boolean> {
    try {
        const contactProperties = await fetchHSContactProperties(workspaceId);

        await supabase
            .from("hubspot_auth")
            .update({ contact_fields: contactProperties })
            .eq("workspace_id", workspaceId)
            .single();

        return true;
    } catch (e) {
        const message = getErrorMessage(e);
        log.error(message, {
            error: e,
        });
        return false;
    }
}
