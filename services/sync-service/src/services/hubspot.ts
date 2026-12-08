import { Client } from "@hubspot/api-client";
import config from "@/config";
import { PublicObjectListSearchResult } from "@hubspot/api-client/lib/codegen/crm/lists";
import { getErrorMessage } from "@/utils/error";
import logger from "@/utils/log";
import { HubspotAuthRow } from "@reachpilot-ai/db";
import { supabase } from "@/services/supabase";
import dayjs from "@/utils/dayjs";
import { HubspotApiListMember, Member } from "@/types/config";
import { splitIntoChunks } from "@/utils/array";
import { queueLimiter } from "@/services/rate-limiter";

export async function getClient(hubspotAuth: HubspotAuthRow, log = logger) {
    const currentTime = dayjs();
    const lastRefreshedTime = dayjs(hubspotAuth.last_refreshed_at);
    const isTokenExpired = currentTime.diff(lastRefreshedTime, "minutes") > 30;

    const client = new Client({
        accessToken: hubspotAuth.access_token,
    });
    if (!isTokenExpired) {
        return client;
    }

    log.debug("Hubspot access token expired. Refreshing...", {
        expiredAt: lastRefreshedTime,
    });

    const response = await client.oauth.tokensApi.create(
        "refresh_token",
        undefined,
        undefined,
        config.hubspot.CLIENT_ID,
        config.hubspot.CLIENT_SECRET,
        hubspotAuth.refresh_token,
    );

    const hubspotAccessToken = response.accessToken;

    client.setAccessToken(hubspotAccessToken);

    const { error } = await supabase
        .from("hubspot_auth")
        .update({
            last_refreshed_at: new Date().toISOString(),
            access_token: hubspotAccessToken,
        })
        .eq("id", hubspotAuth.id);

    if (error) {
        log.error("Error updating Hubspot auth", {
            error,
        });

        throw error;
    }

    log.debug("Refreshed Hubspot access token");

    return client;
}

export const getAllLists = async (
    hubspotClient: Client,
    hubspotAuthId: string,
    log = logger,
): Promise<PublicObjectListSearchResult[]> => {
    try {
        log.debug("Fetching Hubspot contact lists");
        const ListSearchRequest = {
            offset: 0,
            count: 0,
            objectTypeId: ["0-1"],
            processingTypes: ["MANUAL", "DYNAMIC", "SNAPSHOT"],
            additionalProperties: ["hs_list_size"],
        };

        await queueLimiter.hubspot.removeTokens(1, hubspotAuthId);
        const apiResponse =
            await hubspotClient.crm.lists.listsApi.doSearch(ListSearchRequest);

        log.debug(
            `Successfully fetched ${apiResponse.lists.length} contact lists`,
        );

        return apiResponse.lists;
    } catch (error) {
        const message = getErrorMessage(error);
        log.error("Error fetching contact lists", {
            message,
        });
        throw error;
    }
};

export const getListMembers = async (
    list: PublicObjectListSearchResult,
    hubspotClient: Client,
    hubspotAuthId: string,
    contactProperties: string[],
    log = logger,
): Promise<Member[]> => {
    const childLog = log.child({
        listId: list.listId,
    });
    let after: string | undefined = undefined;
    let allListMembers: HubspotApiListMember[] = [];
    const listId = list.listId;
    const limit = 250;

    childLog.debug("Fetching members from list");

    do {
        childLog.debug("Fetching page");
        await queueLimiter.hubspot.removeTokens(1, hubspotAuthId);
        const listMembersResponse =
            await hubspotClient.crm.lists.membershipsApi.getPage(
                listId,
                after,
                undefined,
                limit,
            );
        const listMembers =
            listMembersResponse.results as unknown as HubspotApiListMember[];

        allListMembers = allListMembers.concat(listMembers);
        after = listMembersResponse.paging?.next?.after;
    } while (after);

    if (allListMembers.length === 0) {
        return [];
    }

    childLog.debug(`Got ${allListMembers.length} members from list`);

    const listMembersWithDetails = await getListMemberDetails(
        allListMembers,
        hubspotClient,
        hubspotAuthId,
        contactProperties,
        childLog,
    );

    childLog.debug(
        `Successfully fetched ${allListMembers.length} members from list`,
    );

    return listMembersWithDetails.map((member) => ({
        ...member,
        listId,
    }));
};

// Get properties/details of all members in a list
// For now does NOT support a member array with multiple different listIds
// All members need to have the same listId
export async function getListMemberDetails(
    listMembers: HubspotApiListMember[],
    hubspotClient: Client,
    hubspotAuthId: string,
    contactProperties: string[],
    log = logger,
): Promise<Omit<Member, "listId">[]> {
    const chunks = splitIntoChunks(listMembers, 100);

    const contactDetails: Omit<Member, "listId">[] = [];

    for (const chunk of chunks) {
        try {
            await queueLimiter.hubspot.removeTokens(1, hubspotAuthId);
            const apiResponse = await hubspotClient.crm.contacts.batchApi.read(
                {
                    inputs: chunk.map((listMember) => ({
                        id: listMember.recordId,
                    })),
                    properties: contactProperties,
                    propertiesWithHistory: [],
                },
                false,
            );

            const batchResults = apiResponse.results.map((result) => ({
                id: result.id,
                properties: result.properties,
            }));

            contactDetails.push(...batchResults);
        } catch (error) {
            const message = getErrorMessage(error);
            log.error("Error fetching contact details batch", {
                error: message,
            });
        }
    }

    return contactDetails;
}
