import { route } from "@/server/utils/routes";
import { createSupabaseServiceClient } from "@/server/services/supabase";
import { NextResponse } from "next/server";

export const GET = route<never, "jobId">(
    {
        auth: "required",
        roles: ["Owner", "Manager"],
    },
    async ({ workspace, params }) => {
        const { jobId } = params;
        const supabase = createSupabaseServiceClient();

        // Get job details
        const { data: job, error: jobError } = await supabase
            .from("bulk_mailbox_jobs")
            .select("*")
            .eq("id", jobId)
            .eq("workspace_id", workspace.id)
            .single();

        if (jobError || !job) {
            return new Response("Job not found", { status: 404 });
        }

        if (!job.error_csv_url) {
            return new Response("No error CSV available for this job", {
                status: 404,
            });
        }

        // TODO: In a real implementation, you'd fetch the CSV from storage
        // For now, we'll generate it on the fly
        const csvContent = await generateErrorCsv(job);

        // Use NextResponse instead of Response for proper route wrapper compatibility
        return new NextResponse(csvContent, {
            status: 200,
            headers: {
                "Content-Type": "text/csv; charset=utf-8",
                "Content-Disposition": `attachment; filename="bulk-mailbox-errors-${jobId}.csv"`,
            },
        });
    },
);

async function generateErrorCsv(job: Record<string, unknown>): Promise<string> {
    const headers = [
        "IMAP Username",
        "IMAP Password",
        "IMAP Host",
        "IMAP Port",
        "SMTP Username",
        "SMTP Password",
        "SMTP Host",
        "SMTP Port",
        "Warmup Enabled",
        "Error",
    ];

    // Get failed mailboxes data from the job
    const failedMailboxes =
        (job.failed_mailboxes_data as Array<Record<string, unknown>>) || [];
    // If no failed mailboxes, return empty CSV with just headers
    if (!failedMailboxes || failedMailboxes.length === 0) {
        return headers.map((header) => `"${header}"`).join(",");
    }

    const rows = failedMailboxes.map((mailbox: Record<string, unknown>) => [
        String(mailbox.imap_username || ""),
        String(mailbox.imap_password || ""),
        String(mailbox.imap_hostname || ""),
        String(mailbox.imap_port || ""),
        String(mailbox.smtp_username || ""),
        String(mailbox.smtp_password || ""),
        String(mailbox.smtp_hostname || ""),
        String(mailbox.smtp_port || ""),
        mailbox.warmup ? "TRUE" : "FALSE",
        String(mailbox.error || "Unknown error"),
    ]);

    const csvContent = [headers, ...rows]
        .map((row) =>
            row
                .map((cell: string) => `"${cell.replace(/"/g, '""')}"`)
                .join(","),
        )
        .join("\n");
    return csvContent;
}
