import { route } from "@/server/utils/routes";
import { NextResponse } from "next/server";
import { z } from "zod";
import { workspaceRole } from "@reachpilot-ai/db";
import * as controller from "./controller";

type DateRange =
    | "all_time"
    | "last_30_days"
    | "last_6_months"
    | "last_12_months";

const dateRangeSchema = z
    .enum(["all_time", "last_30_days", "last_6_months", "last_12_months"])
    .optional()
    .nullable();

const searchParamsSchema = z.object({
    limit: z.string().optional(),
    starting_after: z.string().optional(),
    dateRange: dateRangeSchema,
});

type InvoiceSearchParams = z.infer<typeof searchParamsSchema>;

export const invoiceList = {
    GET: route<never, never, keyof InvoiceSearchParams>(
        {
            auth: "required",
            roles: [workspaceRole.Values.Owner],
            searchParams: searchParamsSchema,
        },
        async ({ workspace, searchParams }) => {
            try {
                const limit = searchParams.limit
                    ? parseInt(searchParams.limit)
                    : 10;
                const startingAfter = searchParams.starting_after || null;
                const dateRange = searchParams.dateRange as DateRange | null;

                const result = await controller.getWorkspaceInvoices(
                    workspace,
                    limit,
                    startingAfter,
                    dateRange,
                );

                return NextResponse.json(result);
            } catch (error) {
                return NextResponse.json(
                    {
                        error: "Failed to fetch invoices",
                        message:
                            error instanceof Error
                                ? error.message
                                : "Unknown error",
                    },
                    { status: 500 },
                );
            }
        },
    ),
};
