import { getAllImportedDomains } from "@/server/components/domainsList/database";
import { json2csv } from "json-2-csv";

export async function getCsvFileForImportedDomainsExport(
    workspaceId: string,
    listId: string,
) {
    const domains = await getAllImportedDomains(workspaceId, listId);

    const contactData = domains.importedDomains.map((domain) => ({
        Domain: domain.name,
    }));

    const csv = json2csv(contactData, {
        emptyFieldValue: "",
    });

    return csv;
}
