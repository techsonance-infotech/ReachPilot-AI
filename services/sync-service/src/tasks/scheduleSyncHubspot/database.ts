import { supabase } from "@/services/supabase";
import logger from "@/utils/log";

export async function getAllHubspotAuths() {
    const { data, error } = await supabase.from("hubspot_auth").select("*");

    if (error) {
        logger.error("Error fetching hubspot auths", { error });

        throw error;
    }

    return data;
}
