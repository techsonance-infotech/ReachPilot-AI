import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/server/services/supabase";
import log from "@/server/utils/log";

export async function PUT(
    req: NextRequest,
    { params }: { params: { id: string } },
) {
    const supabase = await createSupabaseServerClient();
    const { data: auth } = await supabase.auth.getUser();
    if (!auth?.user) {
        return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const patch = (await req.json()) as Partial<{
        allowed_domains: string[];
        active: boolean;
    }>;

    // Only allow updating allowed_domains and active status
    const updateData: Partial<{
        allowed_domains: string[];
        active: boolean;
        updated_at: string;
    }> = {
        updated_at: new Date().toISOString(),
    };

    if (patch.allowed_domains !== undefined) {
        updateData.allowed_domains = patch.allowed_domains;
    }
    if (patch.active !== undefined) {
        updateData.active = patch.active;
    }

    const { error } = await supabase
        .from("tracking_pixels")
        .update(updateData)
        .eq("id", params.id);

    if (error) {
        log.error("Failed to update tracking_pixel", {
            error,
            id: params.id,
            patch,
        });
        return NextResponse.json({ error: "failed" }, { status: 500 });
    }

    return NextResponse.json({ success: true });
}

export async function DELETE(
    _req: NextRequest,
    { params: _params }: { params: { id: string } },
) {
    return NextResponse.json(
        { error: "Tracking pixels cannot be deleted" },
        { status: 403 },
    );
}
