import {
    insertHubspotSyncLog,
    upsertHubspotContactLists,
    convertContactsToDatabaseContacts,
    updateHubspotSyncLog,
    upsertHubspotContacts,
} from "@/tasks/syncHubspot/database";
import * as hubspot from "@/services/hubspot";
import { updateHubspotAuth } from "@/tasks/syncHubspot/database";
import { Member } from "@/types/config";
import { getErrorMessage } from "@/utils/error";
import logger from "@/utils/log";
import { genericStatus, HubspotAuthRow } from "@reachpilot-ai/db";
import dayjs from "@/utils/dayjs";

export async function syncHubspot(hubspotAuth: HubspotAuthRow, log = logger) {
    const hubspotSyncLog = await insertHubspotSyncLog(
        hubspotAuth.workspace_id,
        log,
    );

    try {
        const hubspotClient = await hubspot.getClient(hubspotAuth, log);

        await updateHubspotAuth(
            {
                id: hubspotAuth.id,
                sync_status: genericStatus.Values.Loading,
            },
            log,
        );

        const lists = await hubspot.getAllLists(
            hubspotClient,
            hubspotAuth.id,
            log,
        );

        await upsertHubspotContactLists(
            lists.map((list) => ({
                workspace_id: hubspotAuth.workspace_id,
                list_id: list.listId,
                name: list.name,
            })),
        );

        const contactProperties = [
            "firstname",
            "lastname",
            "phone",
            "email",
            "company",
            "jobtitle",
            "address",
            "city",
            "state",
            "zip",
        ].concat(
            hubspotAuth.linkedin_url_field
                ? [hubspotAuth.linkedin_url_field]
                : [],
        );

        const listMemberResults = await Promise.allSettled(
            lists.map((contactList) =>
                hubspot.getListMembers(
                    contactList,
                    hubspotClient,
                    hubspotAuth.id,
                    contactProperties,
                    log,
                ),
            ),
        );
        const listMembers = listMemberResults
            .filter(
                (result): result is PromiseFulfilledResult<Member[]> =>
                    result.status === "fulfilled",
            )
            .flatMap((result) => result.value);

        const hubspotContacts = convertContactsToDatabaseContacts(
            listMembers,
            hubspotAuth.workspace_id,
            hubspotAuth.linkedin_url_field,
        );
        await upsertHubspotContacts(hubspotContacts);

        await updateHubspotSyncLog(
            {
                id: hubspotSyncLog.id,
                status: "success",
            },
            log,
        );

        await updateHubspotAuth(
            {
                id: hubspotAuth.id,
                sync_status: genericStatus.Values.Success,
                last_synced_at: dayjs().toISOString(),
            },
            log,
        );
    } catch (error) {
        const message = getErrorMessage(error);
        log.error(message, { error });

        await updateHubspotSyncLog(
            {
                id: hubspotSyncLog.id,
                status: "failed",
                exception_details: message,
            },
            log,
        );

        await updateHubspotAuth(
            {
                id: hubspotAuth.id,
                sync_status: genericStatus.Values.Error,
            },
            log,
        );

        throw error;
    }
}
