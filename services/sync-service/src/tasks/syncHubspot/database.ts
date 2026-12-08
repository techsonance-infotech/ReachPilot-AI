import { supabase } from "@/services/supabase";
import logger from "@/utils/log";
import { splitIntoChunks } from "@/utils/array";
import {
    HubspotSyncLogUpdate,
    HubspotContactInsert,
    HubspotContactListInsert,
    EmailRow,
    WithId,
    HubspotAuthRow,
    HubspotAuthUpdate,
} from "@reachpilot-ai/db";
import { Member } from "@/types/config";

export async function insertHubspotSyncLog(workspaceId: string, log = logger) {
    const { data, error } = await supabase
        .from("hubspot_sync_logs")
        .insert({
            workspace_id: workspaceId,
            sync_type: "manual",
            sync_entity: "contacts",
            status: "in_progress",
            exception_details: "",
        })
        .select("*")
        .single();

    if (error) {
        log.error("Error creating Hubspot sync log", {
            error,
            workspaceId,
        });
        throw error;
    }

    return data;
}

export async function updateHubspotSyncLog(
    hubspotSyncLog: WithId<HubspotSyncLogUpdate>,
    log = logger,
) {
    const { error } = await supabase
        .from("hubspot_sync_logs")
        .update(hubspotSyncLog)
        .eq("id", hubspotSyncLog.id);

    if (error) {
        log.error("Error updating Hubspot sync log", {
            error,
            hubspotSyncLog,
        });

        throw error;
    }
}

export async function getHubspotAuth(
    hubspotAuthId: string,
    log = logger,
): Promise<HubspotAuthRow> {
    const { data, error } = await supabase
        .from("hubspot_auth")
        .select("*")
        .eq("id", hubspotAuthId)
        .maybeSingle();

    if (error) {
        log.error("Error fetching Hubspot auth details", {
            error,
        });

        throw error;
    }

    return data as HubspotAuthRow;
}

export async function updateHubspotAuth(
    hubspotAuth: WithId<HubspotAuthUpdate>,
    log = logger,
) {
    const { error } = await supabase
        .from("hubspot_auth")
        .update(hubspotAuth)
        .eq("id", hubspotAuth.id);

    if (error) {
        log.error("Error updating Hubspot auth", { error });

        throw error;
    }
}

export function convertContactsToDatabaseContacts(
    contacts: Member[],
    workspaceId: string,
    linkedInUrlField: string | null,
): HubspotContactInsert[] {
    return contacts.map((contact) => {
        const databaseContact: HubspotContactInsert = {
            contact_id: contact.id,
            workspace_id: workspaceId,
            // TODO: this may need to be converted from string to number
            list_id: contact.listId,
            firstname: contact.properties.firstname,
            lastname: contact.properties.lastname,
            email: contact.properties.email,
            phone: contact.properties.phone,
            company: contact.properties.company,
            jobtitle: contact.properties.jobtitle,
            address: contact.properties.address,
            city: contact.properties.city,
            state: contact.properties.state,
            zip: contact.properties.zip,
        };

        if (linkedInUrlField && linkedInUrlField in contact.properties) {
            databaseContact.linkedin_url = contact.properties[linkedInUrlField];
        }

        return databaseContact;
    });
}

const processContactListUpsert = async (
    listChunk: HubspotContactListInsert[],
    log = logger,
) => {
    const { error } = await supabase
        .from("hubspot_contact_lists")
        .upsert(listChunk, {
            onConflict: "list_id,workspace_id",
            defaultToNull: true,
        });

    if (error) {
        log.error("Error upserting Hubspot contact lists", {
            error,
            listChunk,
        });
    }
};
const processContactsUpsert = async (
    contactsChunk: HubspotContactInsert[],
    log = logger,
) => {
    const { error } = await supabase
        .from("hubspot_contacts")
        .upsert(contactsChunk, {
            onConflict: "contact_id,list_id,workspace_id",
            defaultToNull: true,
        });
    if (error) {
        log.error("Error upserting Hubspot contacts", {
            error,
            contactsChunk,
        });
    }
};

export const upsertHubspotContactLists = async (
    hubspotContactLists: HubspotContactListInsert[],
    log = logger,
) => {
    const listChunks = splitIntoChunks(hubspotContactLists, 100);
    await Promise.all(
        listChunks.map((listChunk) => processContactListUpsert(listChunk, log)),
    );
};

export const upsertHubspotContacts = async (
    hubspotContacts: HubspotContactInsert[],
    log = logger,
) => {
    if (hubspotContacts.length === 0) {
        return;
    }
    const contactsChunks = splitIntoChunks(hubspotContacts, 100);

    for (const contactsChunk of contactsChunks) {
        await processContactsUpsert(contactsChunk, log);
    }
};

export async function getAllHubspotWorkspaceIds() {
    const { data, error } = await supabase
        .from("hubspot_auth")
        .select("workspace_id");

    if (error) {
        throw error;
    }
    return data.map((hubspotAuthRow) => hubspotAuthRow.workspace_id);
}

export async function getHubspotContactFromEmail(
    email: EmailRow,
    log = logger,
) {
    if (!email.contact_id) {
        log.warn("Email has no contact_id", { email });

        return null;
    }

    const { data: contact, error: contactError } = await supabase
        .from("contacts")
        .select("*")
        .eq("id", email.contact_id)
        .maybeSingle();

    if (contactError) {
        log.error("Error fetching contact", {
            contactError,
            email,
        });

        throw contactError;
    }

    if (!contact) {
        log.warn("Contact not found", {
            email,
        });

        return null;
    }

    if (!contact.source_id) {
        log.warn("Contact has no source_id", {
            contact,
        });

        return null;
    }

    const { data: hubspotContact, error: hubspotContactError } = await supabase
        .from("hubspot_contacts")
        .select("*")
        .eq("id", contact.source_id)
        .maybeSingle();

    if (hubspotContactError) {
        log.error("Error fetching Hubspot contact", {
            error: hubspotContactError,
            contact,
        });

        throw hubspotContactError;
    }

    return hubspotContact;
}
