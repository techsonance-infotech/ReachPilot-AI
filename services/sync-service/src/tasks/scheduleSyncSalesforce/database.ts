import { supabase } from "@/services/supabase";
import logger from "@/utils/log";

export async function getAllSalesforceAuths() {
    const { data, error } = await supabase.from("salesforce_auth").select("*");

    if (error) {
        logger.error("Error fetching salesforce auths", { error });

        throw error;
    }

    return data;
}
