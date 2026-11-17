import { route } from "@/server/utils/routes";
import { z } from "zod";
import { bulkUploadMailboxes } from "@/server/components/mailboxes/bulk/controller";
import { createSupabaseServiceClient } from "@/server/services/supabase";

const bulkMailboxSchema = z.object({
    mailboxes: z.array(
        z.object({
            imap_username: z.string(),
            imap_password: z.string(),
            imap_hostname: z.string(),
            imap_port: z.string().transform((val) => parseInt(val, 10)),
            smtp_username: z.string(),
            smtp_password: z.string(),
            smtp_hostname: z.string(),
            smtp_port: z.string().transform((val) => parseInt(val, 10)),
            warmup: z.boolean(),
        }),
    ),
});

export const GET = route<never>(
    {
        auth: "required",
        roles: ["Owner", "Manager"],
    },
    async ({ workspace }) => {
        const supabase = createSupabaseServiceClient();

        const { data: jobs, error } = await supabase
            .from("bulk_mailbox_jobs")
            .select("*")
            .eq("workspace_id", workspace.id)
            .order("created_at", { ascending: false });

        if (error) {
            return {
                success: false,
                error: "Failed to fetch bulk jobs",
            };
        }

        const formattedJobs = jobs.map((job) => ({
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
        }));

        return {
            success: true,
            jobs: formattedJobs,
        };
    },
);

export const POST = route<typeof bulkMailboxSchema>(
    {
        auth: "required",
        roles: ["Owner", "Manager"],
        body: bulkMailboxSchema,
    },
    async ({ workspace, body }) => {
        return bulkUploadMailboxes(workspace, body.mailboxes);
    },
);
