import { NextRequest, NextResponse } from "next/server";
import {
    handleRetryJob,
    handleDeleteJob,
} from "@/server/components/queue-dashboard/controller";

export const dynamic = "force-dynamic";

export async function POST(
    request: NextRequest,
    context: { params: { id: string } },
) {
    try {
        const { id } = context.params;
        const body = await request.json();
        const action = body?.action;

        if (action === "retry") {
            const result = await handleRetryJob(id);
            return NextResponse.json({
                success: true,
                message: `Job ${id} scheduled for retry`,
                result,
            });
        }

        if (action === "delete") {
            const result = await handleDeleteJob(id);
            return NextResponse.json({
                success: true,
                message: `Job ${id} deleted`,
                result,
            });
        }

        return NextResponse.json(
            {
                success: false,
                error: "Invalid action. Supported actions: retry, delete",
            },
            { status: 400 },
        );
    } catch (error) {
        return NextResponse.json(
            {
                success: false,
                error: error instanceof Error ? error.message : "Internal server error",
            },
            { status: 500 },
        );
    }
}
