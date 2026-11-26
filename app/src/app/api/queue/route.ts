import { NextRequest, NextResponse } from "next/server";
import {
    getQueueDashboardData,
} from "@/server/components/queue-dashboard/controller";
import { JobStatusFilter } from "@/server/components/queue-dashboard/database";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);

        const status = (searchParams.get("status") || "all") as JobStatusFilter;
        const taskName = searchParams.get("taskName") || undefined;
        const search = searchParams.get("search") || undefined;
        const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
        const pageSize = Math.min(
            100,
            Math.max(10, parseInt(searchParams.get("pageSize") || "50", 10)),
        );

        const offset = (page - 1) * pageSize;

        const data = await getQueueDashboardData({
            status,
            taskName,
            search,
            limit: pageSize,
            offset,
        });

        return NextResponse.json({
            success: true,
            data: {
                ...data,
                page,
                pageSize,
                totalPages: Math.ceil(data.totalJobsCount / pageSize),
            },
        });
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
