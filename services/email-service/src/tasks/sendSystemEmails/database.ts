import { supabase } from "@/services/supabase";
import { emailStatus } from "@reachpilot-ai/db";
import config from "@/config";
import logger from "@/utils/log";
import dayjs from "@/utils/dayjs";

export async function getAllSystemEmails(timeAfter = dayjs(), log = logger) {
    const { data, error } = await supabase
        .from("emails")
        .select("*")
        .eq("status", emailStatus.Values.Scheduled)
        .eq("from_email", config.mailgun.CONTACT_EMAIL)
        .lte("send_at", timeAfter.toISOString());

    if (error) {
        log.error("Error fetching system emails", { error });

        throw error;
    }

    return data;
}
