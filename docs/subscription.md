# Subscription

## Project setup

1. Setup stripe Account
2. Add product to Supabase DB
3. Create a `.env` file in `app/.env.local` & `app/.env.docker` with the following:

```
STRIPE_SECRET_KEY=<your key>
STRIPE_WEBHOOK_SECRET=<your key>
```

You will find over here ![image](https://github.com/user-attachments/assets/de47566f-b62b-41bd-bdd8-4baa034ccfbd) ![image](https://github.com/user-attachments/assets/1ce47b3c-7c72-482f-934b-220c86154b11)

## Stripe Account Setup

1. Visit below URL and setup stripe Account

    - https://dashboard.stripe.com/dashboard

2. Visit below URL and add default products

    - https://dashboard.stripe.com/products ![image](https://github.com/user-attachments/assets/bc40c8c9-e198-48cc-8df5-936f8dc21826) ![image](https://github.com/user-attachments/assets/bcccd455-1ed1-4c4f-bd4a-bfc56aeebd39)

    - Then copy stripe product id and update DB to particular product ![image](https://github.com/user-attachments/assets/9f30df50-cff9-4d4b-abd6-3e3232934715)

3. Create products for additional credit purchases (the name in each row is the name of the product)

    - Set the price to be one-time -> Package pricing

    1. Video Email Credits
    2. Research & Enrichment Bundle
    3. Additional Seats
    4. LinkedIn Integration
    5. Lead Fit Analysis
    6. Lead Search Credits
    7. Lead Enrichment Credits
    8. Video Email Credits
    9. Premium Warmup
    10. Account fit Analysis
    11. Mailbox Setup

4. Visit below link & Create webhook and enable webhook for below events

    - https://dashboard.stripe.com/workbench/webhooks

        a.checkout.session.completed

        b.invoice.created

        c.invoice.payment_failed

    - after this you will able to see below image and get Signing secret and update it into STRIPE_WEBHOOK_SECRET ![image](https://github.com/user-attachments/assets/f36046e2-30f7-4b78-8d80-6410c76d91bd)

## Database Tables

### Pricing Plans

| Column Name | Data Type | Description |
| --- | --- | --- |
| `id` | string | Unique identifier for each pricing plan. |
| `plan_name` | string | Name of the plan (e.g., "Basic", "Pro"). |
| `interval` | string | Plan interval (e.g., "monthly", "annual"). |
| `monthly_price` | number | Monthly price of the plan. |
| `annual_price` | number | Annual price of the plan. |
| `stripe_product_id` | string/null | Stripe ID for the product. |
| `email_credits` | number | Maximum number of emails allowed per month. |
| `campaign_credits` | number | Maximum number of campaigns allowed. |
| `workspace_credits` | number | Maximum number of workspaces allowed. |
| `seat_credits` | number | Maximum number of team members (seats). |
| `customer_fit_credits` | number | Number of customer fit analysis credits. |
| `lead_enrichment_credits` | number | Number of lead enrichment credits. |
| `lead_search_credits` | number | Number of lead search credits. |
| `video_credits` | number | Number of personalized video email credits. |
| `email_warmup_credits` | number | Number of email warmup credits. |
| `linkedin_credits` | number | Number of LinkedIn usage credits. |
| `uploaded_contacts_per_month` | number | Number of contacts that can be uploaded per month. |
| `reachpilot_leads_per_month` | number | Number of ReachPilot-AI leads allowed per month. |
| `reachpilot_emails_per_month` | number | Number of ReachPilot-AI emails allowed per month. |
| `ab_tests` | number | Number of A/B tests that can be run. |
| `chat_support` | boolean | Indicates if chat support is included. |
| `export_capabilities` | boolean | Indicates if data export is supported. |
| `advanced_analytics` | boolean | Indicates if advanced analytics features are included. |
| `hubspot_integration` | boolean | Indicates if Hubspot integration is available. |
| `salesforce_integration` | boolean | Indicates if Salesforce integration is available. |
| `linkedin_campaign` | boolean | If LinkedIn campaigns are allowed. |
| `gif_email` | boolean | Indicates if GIF emails are allowed. |
| `video_email` | boolean | Indicates if video emails are supported. |
| `newsletter` | boolean | Indicates if newsletter sending is enabled. |
| `feedback_loop` | boolean | Indicates if feedback loop is enabled. |
| `created_at` | string | Timestamp of when the plan was created. |
| `updated_at` | string | Timestamp of the last plan update. |

---

### Subscriptions

| Column Name | Data Type | Description |
| --- | --- | --- |
| `id` | string | Unique identifier for the subscription. |
| `plan_id` | string | ID of the associated pricing plan. |
| `status` | string | Status of the subscription |
| `start_date` | string | ISO date string when the subscription started. |
| `end_date` | string | ISO date string when the subscription ends. |
| `renewal_date` | string | ISO date string for the next renewal. |
| `renewal_period` | string | Duration of the renewal cycle (e.g., "monthly", "annually"). |
| `auto_credit_topup` | boolean | Indicates if auto top-up of credits is enabled. |
| `threshold` | number | Credit threshold at which top-up is triggered. |
| `topup_amount` | number | Amount of credits added during each auto top-up. |
| `stripe_subscription_id` | string | Stripe subscription ID if billing is handled via Stripe. |
| `created_at` | string | ISO date string when the subscription was created. |
| `updated_at` | string | ISO date string when the subscription was last updated. |
| `cancelled_at` | string | ISO date string when the subscription was cancelled, if applicable. |
| `is_default` | boolean | Indicates if this is the default subscription for the workspace/account. |

---

### Subscription Credits

| Column Name | Data Type | Description |
| --- | --- | --- |
| `id` | string | Unique identifier for credit entries. |
| `subscription_id` | string | ID of the associated subscription. |
| `workspace_credits` | number | Number of workspaces allowed. |
| `seat_credits` | number | Number of team members (seats) allowed. |
| `email_credits` | number | Number of email sends allowed. |
| `campaign_credits` | number | Number of campaigns allowed. |
| `lead_search_credits` | number | Number of lead search credits. |
| `lead_enrichment_credits` | number | Number of lead enrichment credits. |
| `video_credits` | number | Number of personalized video email credits. |
| `customer_fit_credits` | number | Number of customer fit analysis credits. |
| `email_warmup_credits` | number | Number of email warmup credits. |
| `linkedin_credits` | number | Number of LinkedIn usage credits. |
| `bundle_credits` | number | Number of bundle credits for purchases or automation. |
| `one_time_setup_credits` | number | Number of credits used for one-time setup services. |
| `uploaded_contacts_per_month` | number | Number of contacts that can be uploaded per month. |
| `reachpilot_leads_per_month` | number | Number of ReachPilot-AI leads allowed per month. |
| `reachpilot_emails_per_month` | number | Number of ReachPilot-AI emails allowed per month. |
| `ab_tests` | number | Number of A/B tests allowed. |
| `chat_support` | boolean | Indicates if chat support is included. |
| `export_capabilities` | boolean | Indicates if data export is supported. |
| `advanced_analytics` | boolean | Indicates if advanced analytics are available. |
| `hubspot_integration` | boolean | Indicates if Hubspot integration is available. |
| `salesforce_integration` | boolean | Indicates if Salesforce integration is available. |
| `account_fit_analysis` | number | Number of account fit analysis credits. |

---

## Subscription Flow works

## Upgrade/Downgrade any other subscription

    Suppose a user with a **Basic** plan, priced at $10 per month, decides to upgrade to a **Pro** plan, priced at $20 per month. The upgrade or downgrade follows these steps:

### Scenario

When a user selects a pricing plan (monthly or annual), a Stripe Checkout session is created to initiate a new subscription for the selected workspace.

---

### Function

```ts
createStripeCheckoutSession({
    planId,
    isAnnual,
    workspaceId,
});
```

**Purpose:**  
Creates a new Stripe Checkout session based on the selected plan and billing interval.

**Location:**  
`createStripeCheckoutSession` is typically used when upgrading a workspace to a paid plan.

---

### Parameters

| Parameter     | Type    | Description                                      |
| ------------- | ------- | ------------------------------------------------ |
| `planId`      | string  | The ID of the selected pricing plan.             |
| `isAnnual`    | boolean | Indicates whether the plan is annual or monthly. |
| `workspaceId` | string  | The ID of the workspace initiating the upgrade.  |

---

### Flow

1. **Validate the Workspace**

    - Fetch workspace by `workspaceId`.
    - Throw a 404 error if the workspace is not found.

2. **Validate the Pricing Plan**

    - Fetch the pricing plan by `planId`.
    - Throw a 404 if the plan doesn’t exist.
    - Ensure the plan has a valid `stripe_product_id`.

3. **Fetch Stripe Price**

    - Query Stripe for active prices matching the product and billing interval (monthly or yearly).
    - Throw a 500 error if no prices are found.

4. **Prepare Metadata**

    - Generate metadata to associate the session with:
        - Pricing plan ID
        - Workspace ID
        - Subscription ID (if available)

5. **Create Line Item**

    - Build a line item with the retrieved Stripe price and quantity `1`.

6. **Create Checkout Session**

    - Set mode to `subscription`.
    - Attach metadata to both session and `subscription_data`.
    - Define success and cancel redirect URLs.

7. **Return Session Details**
    - Returns the Stripe session ID and checkout URL for redirect.

### code implementation

```javascript
export async function createStripeCheckoutSession({
    planId,
    isAnnual,
    workspaceId,
}: CreateStripeCheckoutSessionOptions) {
    try {
        const workspace = await getWorkspace(workspaceId);

        if (!workspace) {
            throw new ApiError({
                status: 404,
                message: "Workspace not found",
            });
        }

        const pricingPlan = await getPricingPlan(planId);

        if (!pricingPlan) {
            throw new ApiError({
                status: 404,
                message: "Pricing plan not found",
            });
        }
        if (!pricingPlan.stripe_product_id) {
            log.error("Pricing plan invalid, missing stripe_product_id", {
                planId,
                plan: pricingPlan,
            });
            throw new ApiError({
                status: 500,
                message: "Pricing plan invalid",
            });
        }

        const prices = await stripe.prices.list({
            product: pricingPlan.stripe_product_id,
            active: true,
            recurring: { interval: isAnnual ? "year" : "month" },
        });

        if (prices.data.length === 0) {
            log.error("No prices found for the provided product ID.", {
                planId,
                pricingPlan,
            });
            throw new ApiError({
                status: 500,
                message: "Pricing plan invalid",
            });
        }

        const priceId = prices.data[0].id;
        const metadata: StripeCheckoutSessionMetadata = {
            id: pricingPlan.id,
            plan_id: planId,
            workspaceId,
            subscriptionId: workspace.subscription_id || "",
        };

        const transformedLineItems = {
            price: priceId,
            quantity: 1,
        };

        const now = new Date();
        const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

        // Create the checkout session
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ["card"],
            line_items: [transformedLineItems],
            mode: "subscription",
            metadata,
            subscription_data: {
                metadata,
            },
            success_url: `${process.env.APP_URL}/settings/pricing?payment=success`,
            cancel_url: `${process.env.APP_URL}/settings/pricing?payment=failure`,
        });

        return { id: session.id, url: session.url };
    } catch (error) {
        log.error("Stripe checkout error", {
            message: (error as Error).message || "Unknown error", // Cast error to Error type
        });

        throw new ApiError({
            status: 500,
            message:
                "An error occurred while creating a checkout session. Please try again.",
        });
    }
}

```

---

### Code Snippet

```ts
const session = await createStripeCheckoutSession({
    planId: "pro_annual",
    isAnnual: true,
    workspaceId: "abc123",
});

// Redirect the user to session.url
```

---

### Error Handling

| Condition | Response Code | Message |
| --- | --- | --- |
| Workspace not found | 404 | "Workspace not found" |
| Pricing plan not found | 404 | "Pricing plan not found" |
| Pricing plan has no Stripe product ID | 500 | "Pricing plan invalid" |
| No prices found for the Stripe product ID | 500 | "Pricing plan invalid" |
| Stripe session creation failure | 500 | "An error occurred while creating a checkout session. Please try again." |

---

### Stripe Checkout URLs

-   `success_url`: Redirects to `APP_URL/settings/pricing?payment=success`
-   `cancel_url`: Redirects to `APP_URL/settings/pricing?payment=failure`

    -   Add remaining credits from the old subscription to the new subscription's credit entry for a smooth transition:
        ```javascript
        total_campaign_credits =
            remaining_campaign_credits + newPlan.campaign_limit;
        total_email_credits = remaining_email_credits + newPlan.email_limit;
        ```

---

#### Code Flow Example

This example shows the flow for upgrading or downgrading a subscription.

```javascript
const status =
    (newPlan.monthly_price || 0) > currentPlan.monthly_price
        ? "upgrade"
        : "downgrade";
const { data: subscription, error } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("user_id", ownerId)
    .eq("is_default", true)
    .gte("end_date", dayjs().format())
    .single();

if (subscription) {
    await supabase
        .from("subscriptions")
        .update({ is_default: false, status })
        .eq("id", subscription.id);
    if (subscription.stripe_subscription_id) {
        await cancelStripeSubscription(subscription.stripe_subscription_id);
    }
}

// Calculate remaining credits
remaining_campaign_credits =
    (subscriptionCredit.total_campaign_credits || 0) -
    (subscriptionUsage.campaigns_used || 0);
remaining_email_credits =
    (subscriptionCredit.total_email_credits || 0) -
    (subscriptionUsage.emails_used || 0);

// Insert New Subscription
const { data: newSubscription } = await supabase
    .from("subscriptions")
    .insert({ user_id: userId, plan_id: newPlan.id })
    .select()
    .single();

// Add Remaining Credits to New Subscription
await supabase
    .from("subscription_credits")
    .insert({
        subscription_id: newSubscription.id,
        total_campaign_credits:
            remaining_campaign_credits + newPlan.campaign_limit,
        total_email_credits: remaining_email_credits + newPlan.email_limit,
    })
    .single();
```

## Pause Subscription

#### Overview

When a user pauses a subscription, the following actions take place:

1. **Stripe Subscription**: The active subscription is paused in Stripe.
2. **Database Update**: The subscription status in the database is updated to "paused."

---

### Scenario Example

A user decides to pause their current subscription. The process should:

-   **Pause the Stripe subscription** using the `pauseStripeSubscription` function.
-   **Update the subscription in the database** by setting the status to "paused" using the `pauseSubscription` function.

---

### Step-by-Step Flow

1. **Stripe Subscription**  
   The function `pauseStripeSubscription` updates the Stripe subscription to pause the billing collection.

    ```typescript
    export const pauseStripeSubscription = async (
        stripeSubscriptionId: string,
    ) => {
        try {
            const stripe = new Stripe(config.stripe.SECRET_KEY, {
                apiVersion: "2024-06-20",
            });

            const pausedSubscription = await stripe.subscriptions.update(
                stripeSubscriptionId,
                { pause_collection: { behavior: "void" } },
            );
            logger.info(`Stripe subscription paused successfully`, {
                stripeSubscriptionId,
                status: pausedSubscription.status,
            });
            return pausedSubscription;
        } catch (error) {
            logger.error(`Error pausing Stripe subscription`, {
                error,
                stripeSubscriptionId,
            });
            throw error;
        }
    };
    ```

## Stripe Subscription

-   After the "CANCEL" action, the system will cancel the user's current subscription in Stripe.

#### Steps Involved Fetch Active Subscriptions

Retrieve all active subscriptions for the specified user. If an error occurs or no subscriptions are found, log and throw an error. Cancel Subscription (Helper Function)

For each active subscription: Cancel the subscription in Stripe if a valid Stripe subscription ID exists. Log and continue if the Stripe subscription ID is absent. Update the Supabase database with: status set to "cancelled" is_default set to false cancel_at timestamped with the cancellation time. Fetch Free Plan and Update Subscription

Attempt to retrieve the "Free Plan" plan from the pricing_plans table. Log an error if fetching fails or if the plan is missing. Update the subscription with the new plan. Process All Cancellations

Run cancelSubscription for each active subscription. Return only successful cancellations by filtering out nulls.

#### Database Flow

1. **Update Old Subscription**

    - Set the status of the old subscription to `"cancelled"` and `is_default` to `false`.
    - If applicable, link the new subscription to a relevant plan (e.g., `"Free Plan"` or `"Custom Plan"`).

2. **Supabase and Stripe Subscription Cancellation**

    ```typescript
    const supabase = createSupabaseServiceClient();

    // Fetch active subscriptions
    const { data: subscriptions, error: fetchError } = await supabase
        .from("subscriptions")
        .select("*")
        .eq("user_id", userId)
        .eq("status", "active");

    if (fetchError) {
        logger.error(`Error fetching active subscriptions`, {
            error: fetchError,
            userId,
        });
        throw fetchError;
    }

    if (!subscriptions || subscriptions.length === 0) {
        logger.error(`No active subscriptions found for user`, { userId });
        throw new Error(`No active subscriptions found`);
    }

    // Helper function to handle subscription cancellation
    const cancelSubscription = async (subscription: SubscriptionRow) => {
        if (subscription.stripe_subscription_id) {
            try {
                await cancelStripeSubscription(
                    subscription.stripe_subscription_id,
                );
            } catch (error) {
                logger.error(`Error cancelling subscription in Stripe`, {
                    error,
                    subscriptionId: subscription.id,
                    stripeSubscriptionId: subscription.stripe_subscription_id,
                });
                return null;
            }
        } else {
            logger.warn(`Subscription has no Stripe subscription ID`, {
                subscriptionId: subscription.id,
            });
        }

        // Update the subscription status in Supabase
        await supabase
            .from("subscriptions")
            .update({
                status: "cancelled",
                is_default: false, // Ensure this is always a boolean
                cancel_at: dayjs().toISOString(),
            })
            .eq("id", subscription.id)
            .single();

        const { data: freePlan, error: freePlanError } = await supabase
            .from("pricing_plans")
            .select("*")
            .eq("plan_name", "Free Plan")
            .single();

        if (freePlanError) {
            logger.error(`Error fetching free plan: ${freePlanError.message}`);
            throw new Error("Failed to fetch free plan");
        }

        if (!freePlan) {
            logger.error("Free plan not found");
            throw new Error("Free plan not found");
        }

        await updateSubscription({
            subscription,
            plan: freePlan,
            userId,
        });
    };

    try {
        // Process all subscription cancellations concurrently
        const cancelledSubscriptions = await Promise.all(
            subscriptions.map(cancelSubscription),
        );

        // Filter out null values (failed cancellations)
        return cancelledSubscriptions.filter(Boolean);
    } catch (error) {
        logger.error(`Error processing subscription cancellations`, {
            error,
            userId,
        });
        throw new Error(`Failed to cancel subscriptions for user ${userId}`);
    }
    ```

## Due to any reason user is not able to pay for subscription

#### Scenario:

If a user fails to make a payment for their subscription, the following steps will be taken:

-   The current subscription will be paused in the database.
-   A popup will be shown across the application to inform the user.

#### Implementation Steps:

### Database Flow:

1. Retrieve the subscription details from the database using the `stripe_subscription_id`.
2. If the subscription exists, proceed to pause it.
3. If the subscription does not exist, throw an error.

### Code Implementation:

```javascript
const supabase = createSupabaseServiceClient();

const { data: subscription, error } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("stripe_subscription_id", stripeSubscriptionId)
    .single();

if (error) {
    throw error;
}

if (!subscription) {
    throw new Error("Subscription not found");
}

// Pause the subscription in the database
await pauseSubscription(subscription.id);
return;
```

## Purchase Add-ons

### Scenario:

When a user decides to purchase additional add-ons (credit-based), a Stripe Checkout session is created and the user is redirected to complete payment. Depending on whether the user has an active Stripe subscription, the flow handles both one-time add-ons and recurring add-ons, updating the Stripe subscription accordingly.

### Implementation Steps:

### Flow:

1. Authenticate the user and ensure they are a workspace owner.

2. Retrieve the active subscription for the workspace.

3. Determine if the subscription is monthly or yearly.

4. Retrieve all available subscription credit products and pricing plans.

5. Filter the add-ons the user wants to purchase.

6. For each add-on:

-   Find the matching product.

-   Retrieve its Stripe price.

-   Calculate the price per unit and construct line_items.

7. Prepare metadata (subscriptionId) for Stripe Checkout.

8. If no existing Stripe subscription:

-   Create a new Stripe Checkout subscription session with billing anchored to the next month.

-   Include all add-ons and base plan in the session.

-   Redirect the user to Stripe Checkout.

9. If a Stripe subscription exists:

-   Retrieve the existing subscription.

-   Separate new add-ons, upgrades, downgrades, and unchanged items.

-   Update the subscription items accordingly:

Upgrades/New Add-ons: use "always_invoice" proration.

Downgrades: use "none" proration.

-   Create an invoice if there are upgrades.

Return a success response

### code implementation

```javascript

export const subscriptionCredits = {
    purchase: {
        POST: route(
            {
                auth: "required",
                body: purchaseCreditsBody,
                roles: [workspaceRole.Values.Owner],
            },
            async ({ body, workspace }) => {
                const subscription =
                    await getActiveSubscriptionForWorkspace(workspace);

                const isMonthly = subscription.renewal_period == "monthly";

                const subscriptionCreditProducts =
                    await getAllSubscriptionCreditProducts();

                const subscriptionPlans = await getAllPricingPlans();

                const lineItems: Array<Stripe.Checkout.SessionCreateParams.LineItem> =
                    await Promise.all(
                        body
                            .filter((item) => item.unitAmount > 0)
                            .map(async (item) => {
                                const product = subscriptionCreditProducts.find(
                                    (p) =>
                                        p.id ===
                                        item.subscriptionCreditProductId,
                                );

                                if (!product) {
                                    throw new ApiError({
                                        status: 400,
                                        message: `Product ${item.subscriptionCreditProductId} not found`,
                                    });
                                }

                                const price = await stripe.prices.retrieve(
                                    product.stripe_price_id,
                                );

                                const amountPerUnit = Math.ceil(
                                    product.price_per_unit /
                                        product.unit_amount,
                                );

                                return {
                                    price_data: {
                                        currency: "usd",
                                        product: price.product as string,
                                        unit_amount:
                                            amountPerUnit *
                                            100 *
                                            (isMonthly ? 1 : 12),
                                        ...(product?.internal_name.includes(
                                            "one_time",
                                        )
                                            ? {}
                                            : {
                                                  recurring: {
                                                      interval: isMonthly
                                                          ? "month"
                                                          : "year",
                                                  },
                                              }),
                                    },
                                    quantity: item.unitAmount,
                                };
                            }),
                    );

                const addCreditsMetadata: AddCreditsMetadata = {
                    subscriptionId: subscription.id,
                };

                if (!subscription.stripe_subscription_id) {
                    const prices = await stripe.prices.list({
                        product: subscription.pricing_plan.stripe_product_id,
                        active: true,
                        recurring: {
                            interval: isMonthly ? "month" : "year",
                        },
                    });

                    if (!prices?.data?.[0]?.id) {
                        throw new ApiError({
                            status: 400,
                            message: `Subscription not found`,
                        });
                    }

                    const subscriptionLineItem: Stripe.Checkout.SessionCreateParams.LineItem =
                        {
                            price: prices.data[0].id,
                            quantity: 1,
                        };
                    lineItems.push(subscriptionLineItem);

                    const now = new Date();
                    const nextMonth = new Date(
                        now.getFullYear(),
                        now.getMonth() + 1,
                        1,
                    );

                    const session = await stripe.checkout.sessions.create({
                        payment_method_types: ["card"],
                        line_items:
                            lineItems as Stripe.Checkout.SessionCreateParams.LineItem[],
                        mode: "subscription",
                        metadata: addCreditsMetadata,
                        subscription_data: {
                            billing_cycle_anchor: Math.floor(
                                nextMonth.getTime() / 1000,
                            ),
                        },
                        success_url: `${process.env.APP_URL}/settings/pricing?payment=success`,
                        cancel_url: `${process.env.APP_URL}/settings/pricing?payment=failure`,
                    });

                    return { checkout_session_url: session.url };
                }

                const stripeSubscription = await getStripeSubscription(
                    `${subscription.stripe_subscription_id}`,
                );

                const downgradeItems = [];
                const upgradedItems = [];
                const unchangedItems = [];

                const newAddOns = lineItems
                    .filter((li) => {
                        return !stripeSubscription.items.data.find(
                            (item) =>
                                hasPriceData(li) &&
                                li.price_data.product === item.price.product &&
                                li.quantity !== undefined,
                        );
                    })
                    .filter((li) => {
                        return !!li.quantity;
                    });

                for (const item of stripeSubscription.items.data) {
                    const lineItem = lineItems.find(
                        (lineItem) =>
                            hasPriceData(lineItem) &&
                            lineItem.price_data.product === item.price.product,
                    );

                    if (lineItem) {
                        const oldQty = item.quantity ?? 0;
                        const newQty = lineItem.quantity ?? 0;
                        if (newQty > oldQty) {
                            upgradedItems.push({
                                id: item.id,
                                quantity: lineItem.quantity,
                                deleted: !lineItem.quantity,
                            });
                        } else if (newQty < oldQty) {
                            downgradeItems.push({
                                id: item.id,
                                quantity: lineItem.quantity,
                                deleted: !lineItem.quantity,
                            });
                        } else {
                            unchangedItems.push({
                                id: item.id,
                                quantity: lineItem.quantity,
                                deleted: !lineItem.quantity,
                            });
                        }

                        continue;
                    }

                    const existingPlan = subscriptionPlans.find((plan) => {
                        return plan.stripe_product_id === item.price.product;
                    });

                    if (existingPlan) {
                        unchangedItems.push({
                            id: item.id,
                            quantity: item.quantity,
                        });

                        continue;
                    }

                    downgradeItems.push({
                        id: item.id,
                        price: item.price.id,
                        quantity: 0,
                        deleted: true,
                    });
                }

                if (upgradedItems.length > 0 || newAddOns.length > 0) {
                    await stripe.subscriptions.update(stripeSubscription.id, {
                        items: [
                            ...upgradedItems,
                            ...newAddOns,
                            ...unchangedItems,
                        ] as Stripe.SubscriptionUpdateParams.Item[],
                        proration_behavior: "always_invoice",
                        metadata: {
                            ...stripeSubscription.metadata,
                            ...addCreditsMetadata,
                        },
                    });

                    await stripe.invoices.create({
                        customer: stripeSubscription.customer as string,
                        subscription: stripeSubscription.id,
                        auto_advance: true,
                    });
                }

                if (downgradeItems.length > 0) {
                    await stripe.subscriptions.update(stripeSubscription.id, {
                        items: [...downgradeItems, ...unchangedItems],
                        proration_behavior: "none",
                        metadata: {
                            ...stripeSubscription.metadata,
                            ...addCreditsMetadata,
                        },
                    });
                }

                return { success: true };
            },
        ),
    },
};

```

## Calculate Remaining Credits

    - Calculate remaining credits in `campaigns`, `emails`, `sequences`, and `workspaces`:
        ```javascript


    remaining_campaign_credits =
            subscriptionCredit.campaign_credits -
            subscriptionUsage.campaigns_used;
    remaining_email_credits =
            subscriptionCredit.email_credits -
            subscriptionUsage.emails_used;
        ```

## Calculate remaining bundle credits

    - Bundle credits refers to a bundle including all the credits, it could be used in place of any of the existing credits.
    - Calculate remaining bundle_credits


    ```javascript
    function checkBundleBalance(
    subscription: SubscriptionRow,
    ): Promise<number> {
    const subscriptionCredits = await getSubscriptionCredits(subscription);
    if (+subscriptionCredits.bundle_credits <= 0) {
        return 0;
    }

    const creditUsage = await getSubscriptionUsage(subscription);

    let bundleCreditLeft = +subscriptionCredits.bundle_credits;

    const creditTypes: Array<keyof typeof subscriptionCredits> = [
        "campaign_credits",
        "workspace_credits",
        "email_credits",
        "seat_credits",
        "lead_search_credits",
        "lead_enrichment_credits",
        "video_credits",
        "customer_fit_credits",
        "email_warmup_credits",
        "linkedin_credits",
        "uploaded_contacts_per_month",
        "reachpilot_leads_per_month",
        "reachpilot_emails_per_month",
        "ab_tests",
        "account_fit_analysis",
    ];

    creditTypes.forEach((creditType) => {
        if (
            typeof subscriptionCredits[creditType] === "boolean" ||
            typeof creditUsage[creditType] === "boolean" ||
            !subscriptionCredits[creditType] ||
            !creditUsage[creditType]
        ) {
            return;
        }
        const creditLeft =
            subscriptionCredits[creditType] - creditUsage[creditType];
        if (creditLeft < 0) {
            bundleCreditLeft -= creditLeft;
        }
    });

    return Math.max(bundleCreditLeft, 0);
    }

```

```
