import { supabase } from "../api/supabase";

export default async function main() {
    const { data, error } = await supabase.from("workspaces").select("*");
    if (error) {
        console.error("Couldn't get workspaces");
        throw error;
    }

    for (const workspace of data) {
        const { owner_id } = workspace;

        const { data: pricingPlan } = await supabase
            .from("pricing_plans")
            .select("*")
            .eq("plan_name", "Custom Plan")
            .maybeSingle();
        //  id we did not find the free plan
        if (!pricingPlan) {
            throw new Error("No Custom Plan plan found");
        }

        const { data: result, error } = await supabase
            .from("subscriptions")
            .insert({
                plan_id: pricingPlan.id,
                end_date: new Date("2030-01-01").toISOString(),
                renewal_date: new Date("2030-01-01").toISOString(),
                renewal_period: "monthly",
                start_date: new Date().toISOString(),
                status: "active",
                threshold: 90,
                topup_amount: 0,
                is_default: true,
            })
            .select()
            .maybeSingle();

        if (error || !result) {
            throw new Error("Error while saving subscription");
        }

        const creditsResult = await supabase
            .from("subscription_credits")
            .insert({
                subscription_id: result.id,
                campaign_credits: 100000,
                email_credits: 100000,
                customer_fit_credits: 100000,
                email_warmup_credits: 100000,
                workspace_credits: 100000,
                workspace_credits_limit: 100000,
                expires_at: new Date("2030-01-01").toISOString(),
                lead_enrichment_credits: 100000,
                lead_search_credits: 100000,
                seat_credits: 100000,
                video_credits: 100000,
                linkedin_credits: 100000,
                ai_research_credits: 100000,
            })
            .single();

        if (creditsResult.error) {
            throw creditsResult.error;
        }

        await supabase
            .from("workspaces")
            .update({ subscription_id: result.id })
            .eq("owner_id", owner_id);
    }
}

main();
