import log from "@/utils/log";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: "2024-06-20",
});

interface CreatePaymentIntentParams {
    amount: number;
    currency: string;
    metadata: Stripe.Metadata;
    subscriptionId: string;
}

export async function createPaymentIntent({
    amount,
    currency,
    metadata,
    subscriptionId,
}: CreatePaymentIntentParams) {
    try {
        log.info("Starting payment intent creation", {
            amount,
            currency,
            subscriptionId,
            metadata,
        });

        // Get the subscription to find the payment method
        log.info("Retrieving subscription details", { subscriptionId });

        const subscription = await stripe.subscriptions.retrieve(
            subscriptionId,
            {
                expand: ["default_payment_method"],
            },
        );

        if (!subscription.default_payment_method) {
            log.error("No default payment method found for subscription", {
                subscriptionId,
            });
            throw new Error("No default payment method found for subscription");
        }

        const paymentMethod =
            typeof subscription.default_payment_method === "string"
                ? subscription.default_payment_method
                : subscription.default_payment_method.id;

        log.info("Retrieved payment method for subscription", {
            subscriptionId,
            paymentMethod,
            customerId: subscription.customer.toString(),
        });

        log.info("Creating Stripe payment intent", {
            amount,
            currency,
            paymentMethod,
            customerId: subscription.customer.toString(),
            metadata,
        });

        const paymentIntent = await stripe.paymentIntents.create({
            amount,
            currency,
            payment_method: paymentMethod,
            customer: subscription.customer.toString(),
            metadata: metadata as Stripe.Metadata,
            confirm: true,
            off_session: true,
        });

        log.info("Successfully created and confirmed payment intent", {
            paymentIntentId: paymentIntent.id,
            amount: paymentIntent.amount,
            status: paymentIntent.status,
            subscriptionId,
            metadata,
        });

        return {
            success: true,
            paymentIntent,
        };
    } catch (error) {
        log.error("Error creating payment intent", {
            error,
            amount,
            metadata,
            subscriptionId,
        });
        return {
            success: false,
            error: "Failed to create payment intent",
        };
    }
}
