import { NextRequest, NextResponse } from "next/server";
import { getSkippedContactsWithDetails } from "@/server/components/campaigns/database";
import log from "@/server/utils/log";

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } },
) {
    try {
        const { searchParams } = new URL(request.url);
        const page = searchParams.get("page") || "0";
        const pageSize = searchParams.get("page_size") || "20";

        const result = await getSkippedContactsWithDetails(params.id, {
            page,
            page_size: pageSize,
        });

        return NextResponse.json(result);
    } catch (error) {
        log.error("Error fetching skipped contacts", { error });
        return NextResponse.json(
            { error: "Failed to fetch skipped contacts" },
            { status: 500 },
        );
    }
}
