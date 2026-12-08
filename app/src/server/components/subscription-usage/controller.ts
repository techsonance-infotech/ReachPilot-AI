import { SubscriptionRow } from "@reachpilot-ai/db";
import * as db from "@/server/components/subscriptions/database";
import dayjs from "@/common/utils/dayjs";
import { renewSubscription } from "@/server/components/subscriptions/controller";
import { ApiError } from "@/common/models/api/ApiError";

export async function getSubscriptionCredits(subscription: SubscriptionRow) {
    if (subscription.renewal_date <= dayjs().toISOString()) {
        const subscriptionWithPlan = await db.getSubscription(subscription.id);
        if (!subscriptionWithPlan) {
            throw new ApiError({
                status: 404,
                message: "Subscription not found",
            });
        }
        await renewSubscription(subscriptionWithPlan, "subscription_cycle");
    }

    const subscriptionCredits = await db.getSubscriptionCredits(subscription);

    return subscriptionCredits;
}
