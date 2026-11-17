import { getHubspotListContacts } from "@/server/components/hubspot/database";
import { json2csv } from "json-2-csv";

export async function getCsvFileForHubspotListContacts(
    workspaceId: string,
    listId: string,
) {
    const { hubspotContacts } = await getHubspotListContacts(
        workspaceId,
        listId,
    );

    const hubspotContactData = hubspotContacts.map((hubspotContact) => {
        return {
            Email: hubspotContact.email,
            Address: hubspotContact.address,
            "Last name": hubspotContact.lastname,
            "First name": hubspotContact.firstname,
            City: hubspotContact.city,
            State: hubspotContact.state,
            Zip: hubspotContact.zip,
            "Company name": hubspotContact.company,
            "Job title": hubspotContact.jobtitle,
            "LinkedIn URL": hubspotContact.linkedin_url,
            Phone: hubspotContact.phone,
        };
    });

    const csv = json2csv(hubspotContactData, {
        emptyFieldValue: "",
    });

    return csv;
}
