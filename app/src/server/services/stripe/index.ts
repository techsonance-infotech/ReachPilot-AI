import Stripe from "stripe";
import logger from "@/server/utils/log";
import config from "@/server/config";

export const stripe = new Stripe(config.stripe.SECRET_KEY, {
    apiVersion: "2024-06-20",
});

export async function cancelStripeSubscription(stripeSubscriptionId: string) {
    try {
        // First, check if the subscription is already cancelled
        const existingSubscription =
            await stripe.subscriptions.retrieve(stripeSubscriptionId);

        if (existingSubscription.status === "canceled") {
            logger.info("Subscription already cancelled in Stripe", {
                stripeSubscriptionId,
                status: existingSubscription.status,
                canceledAt: existingSubscription.canceled_at,
            });
            return existingSubscription;
        }

        const canceledSubscription =
            await stripe.subscriptions.cancel(stripeSubscriptionId);
        logger.debug("Cancelled Stripe subscription", {
            stripeSubscriptionId,
            status: canceledSubscription.status,
        });
        return canceledSubscription;
    } catch (error) {
        logger.error("Error cancelling Stripe subscription", {
            error,
            stripeSubscriptionId,
        });
        throw error;
    }
}

export async function getStripeSubscription(stripeSubscriptionId: string) {
    const subscription = await stripe.subscriptions.retrieve(
        stripeSubscriptionId,
        {
            expand: ["plan"],
        },
    );
    return subscription;
}

export async function getStripeCheckoutSession(checkoutSessionId: string) {
    const checkoutSession = await stripe.checkout.sessions.retrieve(
        checkoutSessionId,
        {
            expand: ["line_items"],
        },
    );

    return checkoutSession;
}

export async function getStripeCustomer(customerId: string) {
    const customer = await stripe.customers.retrieve(customerId);
    return customer;
}
