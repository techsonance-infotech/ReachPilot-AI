import log from "@/server/utils/log";
import qs from "qs";
import { createSupabaseServerClient } from "@/server/services/supabase";
import {
    CampaignMemberFields,
    ManageSfTokens,
    RefreshedSfTokens,
} from "@/types";
import { PostgrestSingleResponse } from "@supabase/supabase-js";
import jsforce, { Connection } from "jsforce";
import config from "@/server/config";
import { SalesforceAuthInsert } from "@reachpilot-ai/db";

const getErrorMessage = (e: unknown): string => {
    const message =
        typeof e === "object" &&
        e !== null &&
        "message" in e &&
        typeof e.message === "string"
            ? e.message
            : "An error occurred";

    return message;
};
const refreshAccessToken = async (
    refreshToken: string,
): Promise<RefreshedSfTokens | null> => {
    try {
        const data = qs.stringify({
            client_id: config.salesforce.CLIENT_ID,
            client_secret: config.salesforce.CLIENT_SECRET,
            grant_type: "refresh_token",
            refresh_token: refreshToken,
        });

        const resp = await fetch(
            `${config.salesforce.LOGIN_URL}/services/oauth2/token`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                },
                body: data,
            },
        );
        const tokenResponse = await resp.json();

        const { access_token, refresh_token, instance_url } = tokenResponse;
        return {
            accessToken: access_token,
            refreshToken: refresh_token ?? refreshToken,
            instanceUrl: instance_url,
        };
    } catch (e) {
        log.error({
            message: getErrorMessage(e),
            error: e,
        });
        return null;
    }
};
const fetchSFTokens = async (
    workspaceId: string,
): Promise<ManageSfTokens | null> => {
    try {
        const dbResp = await getSalesforceAuthDetails(workspaceId);
        if (dbResp === null) {
            log.error("Unable to fetch SF Tokens");
            return null;
        }

        return {
            refreshToken: dbResp.refresh_token,
            accessToken: dbResp.access_token as string,
            instanceUrl: dbResp.instance_url as string,
        };
    } catch (e) {
        const message = getErrorMessage(e);
        log.error(message, {
            error: e,
        });
        return null;
    }
};
const updateSFTokens = async (
    newTokens: RefreshedSfTokens,
    workspaceId: string,
): Promise<boolean> => {
    try {
        const supabase = await createSupabaseServerClient();

        const updateQuery = await supabase
            .from("salesforce_auth")
            .update({
                refresh_token: newTokens.refreshToken,
                access_token: newTokens.accessToken,
            })
            .eq("workspace_id", workspaceId);

        if (updateQuery.error) {
            log.error("Update sf auth to db failed", {
                error: updateQuery.error,
            });

            return false;
        }

        return true;
    } catch (e) {
        const message = getErrorMessage(e);
        log.error(message, {
            error: e,
        });
        return false;
    }
};
const rotateSfTokens = async (
    workspaceId: string,
): Promise<RefreshedSfTokens | null> => {
    try {
        const data = await fetchSFTokens(workspaceId);

        if (data === null) {
            log.error("Unable to rotate SF Token");

            return null;
        }

        const newTokens = await refreshAccessToken(data.refreshToken);

        if (newTokens === null) {
            log.error("Unable to rotate SF Token");

            return null;
        }

        await updateSFTokens(newTokens, workspaceId);

        return newTokens;
    } catch (e) {
        const message = getErrorMessage(e);
        log.error(message, {
            error: e,
        });
        return null;
    }
};
const fetchCampaignMemberMetadata = async (
    workspaceId: string,
): Promise<CampaignMemberFields | null> => {
    const data = await rotateSfTokens(workspaceId);
    if (data === null || !data.refreshToken) {
        log.error("Unable to fetch SF Campaign Members Metadata");
        return null;
    }
    const newTokens = await refreshAccessToken(data.refreshToken);
    if (newTokens === null) {
        log.error("Unable to fetch SF Campaign Members Metadata");
        return null;
    }
    await updateSFTokens(newTokens, workspaceId);
    const conn = await getSFDCConnection(newTokens);

    const metaData: { fields: { name: string; custom: boolean }[] } = await (
        conn as Connection
    )
        .sobject("CampaignMember")
        .describe();
    const standardFields: string[] = [];
    const customFields: string[] = [];

    if (metaData?.fields?.length > 0) {
        metaData?.fields.forEach((field) => {
            if (field.custom) {
                customFields.push(field.name);
            } else {
                standardFields.push(field.name);
            }
        });

        return {
            standardFields,
            customFields,
        };
    } else {
        log.error("Unable to fetch SF Campaign Members Metadata");
        return null;
    }
};
export const getSalesforceAuthDetails = async (workspaceId: string) => {
    try {
        const supabase = await createSupabaseServerClient();
        const salesforceAuth = await supabase
            .from("salesforce_auth")
            .select("*")
            .eq("workspace_id", workspaceId)
            .maybeSingle();
        if (salesforceAuth.error) {
            log.error({
                message: "Unable to fetch sf auth details from db",
                error: salesforceAuth.error,
            });

            return null;
        } else if (salesforceAuth.data) {
            return {
                id: salesforceAuth.data.id,
                workspace_id: salesforceAuth.data.workspace_id,
                refresh_token: salesforceAuth.data.refresh_token,
                access_token: salesforceAuth.data.access_token,
                instance_url: salesforceAuth.data.instance_url,
                linkedin_url_field: salesforceAuth.data
                    .linkedin_url_field as string,
                lead_status_field: salesforceAuth.data.lead_status_field,
                standard_fields: salesforceAuth.data
                    .standard_fields as string[],
                custom_fields: salesforceAuth.data.custom_fields as string[],
            };
        } else {
            log.error({
                message: "Unable to fetch salesforce data",
            });
            return null;
        }
    } catch (e) {
        const message = getErrorMessage(e);
        log.error(message, {
            error: e,
        });
        return null;
    }
};
export async function upsertSalesforceAuth(
    supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
    userData: SalesforceAuthInsert,
): Promise<{ opType: string; isSuccess: boolean }> {
    const { error } = await supabase.from("salesforce_auth").upsert(userData, {
        onConflict: "workspace_id",
    });

    if (error) {
        log.error("Error upserting salesforce auth", {
            error,
        });
        return { opType: "un-known", isSuccess: false };
    }

    return {
        opType: "upsert",
        isSuccess: true,
    };
}

export const syncCampaignMemberFields = async (workspaceId: string) => {
    const supabase = await createSupabaseServerClient();
    const metaData = await fetchCampaignMemberMetadata(workspaceId);

    await supabase
        .from("salesforce_auth")
        .update({
            standard_fields: metaData?.standardFields,
            custom_fields: metaData?.customFields,
            fields_synced: true,
        })
        .eq("workspace_id", workspaceId);
};
export const checkDbQueryErrors = (
    dbQuery: PostgrestSingleResponse<unknown>,
    errorArr: Array<string>,
) => {
    try {
        if (dbQuery.error) {
            errorArr.push(dbQuery.error.message);
            return false;
        }
        return true;
    } catch (e) {
        errorArr.push(getErrorMessage(e));
        return false;
    }
};

export const getSFDCConnection = async (newTokens: RefreshedSfTokens) => {
    try {
        return await new jsforce.Connection({
            instanceUrl: newTokens.instanceUrl,
            accessToken: newTokens.accessToken,
        });
    } catch (_error) {
        return { error: "SFDCConnectionError" };
    }
};
