import { route } from "@/server/utils/routes";
import { createSupabaseServiceClient } from "@/server/services/supabase";

export const GET = route<never, "jobId">(
    {
        auth: "required",
        roles: ["Owner", "Manager"],
    },
    async ({ workspace, params }) => {
        const { jobId } = params;
        const supabase = createSupabaseServiceClient();

        const { data: job, error } = await supabase
            .from("bulk_mailbox_jobs")
            .select("*")
            .eq("id", jobId)
            .eq("workspace_id", workspace.id)
            .single();

        if (error || !job) {
            return {
                success: false,
                error: "Job not found",
            };
        }

        return {
            success: true,
            job: {
                id: job.id,
                total: job.total_mailboxes,
                processed: job.processed_mailboxes,
                successful: job.successful_mailboxes,
                failed: job.failed_mailboxes,
                status: job.status,
                currentMailbox: job.current_mailbox,
                errorCsvUrl: job.error_csv_url,
                createdAt: job.created_at,
                completedAt: job.completed_at,
            },
        };
    },
);
