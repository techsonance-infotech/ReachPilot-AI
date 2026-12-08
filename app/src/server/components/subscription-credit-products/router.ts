import { getAllSubscriptionCreditProducts } from "@/server/components/subscription-credit-products/database";
import { route } from "@/server/utils/routes";
import { workspaceRole } from "@reachpilot-ai/db";

export const GET = route(
    {
        auth: "required",
        roles: [workspaceRole.Values.Owner],
    },
    async () => {
        const subscriptionCreditProducts =
            await getAllSubscriptionCreditProducts();

        return subscriptionCreditProducts;
    },
);
