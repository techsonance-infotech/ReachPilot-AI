import { supabase } from "../api/supabase";

/**
 * This script fetches the can-spam address for each workspace
 * And updates all future (scheduled) emails by appending that address
 * To the end of the email body.
 * NOTE: If some scheduled emails already have the company address, it will be added again regardless
 * This script doesn't check if the address is already in the email body
 */
async function main() {
    const { data, error } = await supabase
        .from("company_details")
        .select("*")
        .not("company_address", "is", null)
        .neq("company_address", "");

    if (error) {
        throw error;
    }

    const { data: emails, error: emailsError } = await supabase
        .from("emails")
        .select("*")
        .eq("status", "Scheduled")
        .neq("from_email", "hello@reachpilot.ai")
        .in(
            "workspace_id",
            data.map((company) => company.workspace_id),
        );

    if (emailsError) {
        throw emailsError;
    }

    await Promise.all(
        emails.map(async (email) => {
            const companyDetail = data.find(
                (company) => company.workspace_id === email.workspace_id,
            );
            if (!companyDetail) {
                return null;
            }

            return supabase
                .from("emails")
                .update({
                    body_html: email.body_html
                        ? email.body_html +
                          `<div style="color: #888888; margin-top: 10px;">${companyDetail.company_address}</div>`
                        : undefined,
                    body_text: email.body_text
                        ? email.body_text +
                          `\n\n${companyDetail.company_address}`
                        : undefined,
                })
                .eq("id", email.id);
        }),
    );
}

export default main;
