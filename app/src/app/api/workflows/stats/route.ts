import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/server/services/supabase";

export async function GET() {
    try {
        const supabase = await createSupabaseServerClient();

        // Total workflows and active workflows
        const { data: workflows, error: workflowsError } = await supabase
            .from("campaign_workflows")
            .select("id, is_active");

        if (workflowsError) {
            return NextResponse.json(
                { success: false, error: workflowsError.message },
                { status: 500 },
            );
        }

        const total_workflows = workflows?.length ?? 0;
        const active_workflows =
            workflows?.filter((w) => w.is_active).length ?? 0;

        // Total enrollments
        const { count: totalEnrollments, error: enrollmentsError } =
            await supabase
                .from("workflow_enrollments")
                .select("id", { count: "exact", head: true });

        if (enrollmentsError) {
            return NextResponse.json(
                { success: false, error: enrollmentsError.message },
                { status: 500 },
            );
        }

        // Placeholder for avg completion rate (requires more detailed metrics)
        const avg_completion_rate = 0;

        return NextResponse.json({
            success: true,
            data: {
                total_workflows,
                active_workflows,
                total_enrollments: totalEnrollments ?? 0,
                avg_completion_rate,
            },
        });
    } catch (_e) {
        return NextResponse.json(
            { success: false, error: "Internal server error" },
            { status: 500 },
        );
    }
}
