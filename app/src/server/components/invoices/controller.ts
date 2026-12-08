import { stripe } from "@/server/services/stripe";
import * as db from "./database";
import { WorkspaceRow } from "@reachpilot-ai/db";
import Stripe from "stripe";

type DateRange =
    | "all_time"
    | "last_30_days"
    | "last_6_months"
    | "last_12_months";

interface TransformedInvoice {
    id: string;
    number: string;
    date: string;
    amount: number;
    status: string | null;
    pdf: string | null;
}

interface InvoiceListResult {
    invoices: TransformedInvoice[];
    hasMore: boolean;
}

export async function getWorkspaceInvoices(
    workspace: WorkspaceRow,
    limit: number = 10,
    startingAfter: string | null = null,
    dateRange: DateRange | null = null,
): Promise<InvoiceListResult> {
    const subscription =
        await db.getWorkspaceSubscriptionForInvoices(workspace);

    if (!subscription?.stripe_subscription_id) {
        return {
            invoices: [],
            hasMore: false,
        };
    }

    const stripeParams: Stripe.InvoiceListParams = {
        subscription: subscription.stripe_subscription_id,
        limit: limit,
        status: "paid",
        expand: ["data.payment_intent"],
    };

    if (startingAfter) {
        stripeParams.starting_after = startingAfter;
    }

    if (dateRange && dateRange !== "all_time") {
        const nowTimestamp = Math.floor(Date.now() / 1000);
        let filterTimestamp: number;

        switch (dateRange) {
            case "last_30_days":
                filterTimestamp = nowTimestamp - 30 * 24 * 60 * 60;
                break;
            case "last_6_months":
                filterTimestamp = nowTimestamp - 6 * 30 * 24 * 60 * 60;
                break;
            case "last_12_months":
                filterTimestamp = nowTimestamp - 12 * 30 * 24 * 60 * 60;
                break;
            default:
                filterTimestamp = nowTimestamp - 30 * 24 * 60 * 60;
        }

        stripeParams.created = {
            gte: filterTimestamp,
            lte: nowTimestamp,
        };
    }

    const invoices = await stripe.invoices.list(stripeParams);

    const transformedInvoices = invoices.data.map((invoice) => ({
        id: invoice.id,
        number: invoice.number || `INV-${invoice.id.substring(3, 9)}`,
        date: new Date(invoice.created * 1000).toISOString(),
        amount: invoice.amount_paid / 100,
        status: invoice.status,
        pdf: invoice.invoice_pdf || null,
    }));

    return {
        invoices: transformedInvoices,
        hasMore: invoices.has_more || false,
    };
}
