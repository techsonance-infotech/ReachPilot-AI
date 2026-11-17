import { createSupabaseServiceClient } from "@/server/services/supabase";
import log from "@/server/utils/log";

export async function getAllSubscriptionCreditProducts() {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("subscription_credit_products")
        .select("*, minimum_required_plan(id, plan_name, plan_level)");

    if (error) {
        log.error("Error fetching subscription credit products", { error });
        throw error;
    }

    return data;
}
