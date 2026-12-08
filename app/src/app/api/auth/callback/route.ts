import { NextResponse, NextRequest } from "next/server";
import config from "@/config";
import {
    createSupabaseServerClient,
    createSupabaseServiceClient,
} from "@/server/services/supabase";
import { getOrigin } from "@/common/utils/convert";
import logger from "@/server/utils/log";
import { stripe } from "@/server/services/stripe";
import {
    getWorkspace,
    updateWorkspace,
} from "@/server/components/workspaces/database";
import { updateSubscription } from "@/server/components/subscriptions/database";
import log from "@/server/utils/log";

export const dynamic = "force-dynamic";

// This route is called after a successful login. It exchanges the code for a session and redirects to the callback URL (see config.js).
export async function GET(req: NextRequest) {
    const requestUrl = req.nextUrl;

    const code = requestUrl.searchParams.get("code");

    const origin = getOrigin();

    const error = requestUrl.searchParams.get("error_description");
    if (error === "Database error saving new user") {
        const redirectUrl = new URL("signin", origin);
        redirectUrl.searchParams.append(
            "error",
            "Only business emails are allowed to prevent spam. Contact help@reachpilot.ai if you need to sign in.",
        );

        return NextResponse.redirect(redirectUrl);
    }

    if (code) {
        const supabase = await createSupabaseServerClient();
        const { data: session, error } =
            await supabase.auth.exchangeCodeForSession(code);
        if (error) {
            logger.error({
                message: "Failed to exchange code for session",
                error,
            });

            const redirectUrl = new URL("signin", origin);
            redirectUrl.searchParams.append(
                "error",
                "An error has occurred while signing in. Please try again",
            );

            return NextResponse.redirect(redirectUrl);
        }
        const { data } = await supabase.auth.getUser();
        if (!data.user) {
            logger.error({
                message:
                    "User not found after code exchange. Attempting to get from session",
                session,
            });
            if (!session.user) {
                logger.error({
                    message: "No user found in session",
                    session,
                });
            }
            const redirectUrl = new URL("signin", origin);
            redirectUrl.searchParams.append(
                "error",
                "We couldn't log you in. Please try again and make sure that cookies are enabled in your browser.",
            );

            return NextResponse.redirect(redirectUrl);
        }

        // Get the user's workspace
        const workspace = await getWorkspace(
            data?.user?.app_metadata?.current_workspace_id,
        );
        if (workspace) {
            // If workspace exists but no Stripe customer ID, create one
            if (workspace && !workspace.stripe_customer_id) {
                try {
                    // Create Stripe customer
                    const customer = await stripe.customers.create({
                        email: data.user.email,
                        metadata: {
                            workspace_id: workspace.id,
                            user_id: data.user.id,
                        },
                    });

                    // Update workspace with Stripe customer ID
                    await updateWorkspace({
                        id: workspace.id,
                        stripe_customer_id: customer.id,
                    });

                    const supabase = createSupabaseServiceClient();

                    const { data: subscription, error } = await supabase
                        .from("subscriptions")
                        .select(
                            "*, pricing_plan:pricing_plans!inner(*), workspaces!inner(*)",
                        )
                        .eq("workspaces.id", workspace.id)
                        .is("is_default", true)
                        .maybeSingle();

                    if (error) {
                        log.error(
                            "Error fetching active subscription for workspace",
                            {
                                error,
                                workspaceId: workspace.id,
                            },
                        );
                        throw error;
                    }

                    if (!subscription) {
                        log.error("Subscription not found", {
                            workspaceId: workspace.id,
                        });
                        throw new Error("Subscription not found");
                    }

                    const prices = await stripe.prices.list({
                        product: subscription.pricing_plan.stripe_product_id,
                        active: true,
                        recurring: {
                            interval: "month", // Free plan is always monthly
                        },
                    });

                    if (!prices?.data?.[0]?.id) {
                        logger.info({
                            message: "Created Stripe customer for workspace",
                            workspaceId: workspace.id,
                            customerId: customer.id,
                        });
                    }

                    // Create a new subscription with the free plan
                    const stripeSubscription =
                        await stripe.subscriptions.create({
                            customer: customer.id,
                            items: [{ price: prices.data[0].id }],
                            metadata: {
                                id: prices.data[0].id,
                                plan_id:
                                    subscription?.pricing_plan
                                        ?.stripe_product_id,
                                workspaceId: workspace.id,
                                preserveAddOns: "false",
                                subscriptionId: subscription.id,
                            },
                            trial_period_days: 14,
                            trial_settings: {
                                end_behavior: {
                                    missing_payment_method: "pause",
                                },
                            },
                        });

                    // Update our subscription record with the Stripe subscription ID
                    await updateSubscription({
                        id: subscription.id,
                        stripe_subscription_id: stripeSubscription.id,
                    });

                    logger.info({
                        message: "Created Stripe customer for workspace",
                        workspaceId: workspace.id,
                        customerId: customer.id,
                    });
                } catch (error) {
                    logger.error({
                        message: "Failed to create Stripe customer",
                        error,
                        workspaceId: workspace.id,
                    });
                }
            }
        }
    }

    // URL to redirect to after sign in process completes
    return NextResponse.redirect(origin + config.auth.callbackUrl);
}
