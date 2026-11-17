import { getCampaignEmailPrompts } from "@/server/components/campaigns/database";

export type TestEmails = Awaited<ReturnType<typeof getCampaignEmailPrompts>>;

export const sortAbTestingEmails = (emails: TestEmails) => {
    return emails.sort((a, b) => {
        // First sort by email type (sequence number)
        const emailTypeA = a.email_prompt_type || "";
        const emailTypeB = b.email_prompt_type || "";

        // Check for test number in the name (e.g., "Test 1: Something")
        const testNumberA = a.name.match(/^Test (\d+):/i);
        const testNumberB = b.name.match(/^Test (\d+):/i);

        // If both have test numbers in their names, sort by those numbers
        if (testNumberA && testNumberB) {
            return parseInt(testNumberA[1]) - parseInt(testNumberB[1]);
        }

        // If only one has a test number, prioritize it
        if (testNumberA) {
            return -1;
        }

        if (testNumberB) {
            return 1;
        }

        // Fall back to email type if no test number in names
        if (emailTypeA !== emailTypeB) {
            // Extract sequence number from email type (e.g., "send_email_1" -> 1)
            const seqNumA = parseInt(emailTypeA.split("_").pop() || "0");
            const seqNumB = parseInt(emailTypeB.split("_").pop() || "0");
            return seqNumA - seqNumB;
        }

        // If email types are the same, sort by name
        return a.name.localeCompare(b.name);
    });
};
