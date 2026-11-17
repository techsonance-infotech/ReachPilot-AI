import { createSupabaseServiceClient } from "@/server/services/supabase";
import log from "@/server/utils/log";

export const getAllPricingPlans = async () => {
    const supabase = createSupabaseServiceClient();

    const result = await supabase
        .from("pricing_plans")
        .select("*")
        .order("monthly_price", { ascending: true });

    if (result.error) {
        throw result.error;
    }

    return result.data;
};

export const getAllPricingPlansSortByLevel = async () => {
    const supabase = createSupabaseServiceClient();

    const result = await supabase
        .from("pricing_plans")
        .select("*")
        .order("plan_level", { ascending: true });

    if (result.error) {
        throw result.error;
    }

    return result.data;
};

export async function getPricingPlan(planId: string) {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("pricing_plans")
        .select("*")
        .eq("id", planId)
        .maybeSingle();

    if (error) {
        log.error("Error fetching pricing plan by id", {
            error,
            planId,
        });
        throw error;
    }

    return data;
}

export async function getFreePlanPricingPlan() {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("pricing_plans")
        .select("*")
        .eq("monthly_price", 0)
        .eq("annual_price", 0)
        .eq("is_deprecated", false)
        .single();

    if (error) {
        log.error("Error fetching free plan pricing plan", {
            error,
        });
        throw error;
    }

    return data;
}
