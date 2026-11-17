import { getImportedContactsFromList } from "@/server/components/contactLists/database";
import { json2csv } from "json-2-csv";

export async function getCsvFileForImportedContactsExport(
    workspaceId: string,
    listId: string,
) {
    const contacts = await getImportedContactsFromList(workspaceId, listId);

    const contactData = contacts.map((contact) => ({
        "First name": contact.first_name,
        "Last name": contact.last_name,
        Email: contact.email,
        Company: contact.company_name,
        "LinkedIn URL": contact.linkedin_url,
        Phone: contact.phone_number,
        "Website URL": contact.website_url,
        "Job title": contact.job_title,
        Country: contact.country,
        Name: contact.name,
        "Company name": contact.company_name,
    }));

    const csv = json2csv(contactData, {
        emptyFieldValue: "",
    });

    return csv;
}
