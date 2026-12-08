import { createSupabaseServiceClient } from "@/server/services/supabase";
import log from "@/server/utils/log";
import { EmailActivityEventInsert } from "@reachpilot-ai/db";

export async function insertEmailActivityEvent(
    emailActivityEvent: EmailActivityEventInsert,
) {
    const supabase = createSupabaseServiceClient();

    const { error } = await supabase
        .from("email_activity_events")
        .insert(emailActivityEvent);

    if (error) {
        log.error("Failed to insert email activity event", {
            emailActivityEvent,
            error,
        });

        throw error;
    }
}
