import {
    getGraphileJobs,
    getGraphileJobStats,
    retryGraphileJob,
    deleteGraphileJob,
    getScheduledCampaignEmails,
    JobStatusFilter,
    RawGraphileJobRow,
    ScheduledCampaignEmailRow,
} from "./database";
import { sqsClient } from "@/server/services/sqs";
import config from "@/server/config";
import {
    ListQueuesCommand,
    GetQueueAttributesCommand,
} from "@aws-sdk/client-sqs";

export interface FormattedGraphileJob {
    id: string;
    taskName: string;
    queueName: string | null;
    key: string | null;
    priority: number;
    runAt: string;
    attempts: number;
    maxAttempts: number;
    lastError: string | null;
    lockedAt: string | null;
    lockedBy: string | null;
    isAvailable: boolean;
    payload: unknown;
    status: "running" | "pending" | "scheduled" | "failed";
    createdAt?: string;
    updatedAt?: string;
}

export interface SqsQueueInfo {
    name: string;
    url: string;
    approximateNumberOfMessages: number;
    approximateNumberOfMessagesNotVisible: number;
    approximateNumberOfMessagesDelayed: number;
    createdTimestamp?: string;
    lastModifiedTimestamp?: string;
}

export interface QueueDashboardData {
    stats: {
        totalJobs: number;
        runningJobs: number;
        pendingJobs: number;
        scheduledJobs: number;
        failedJobs: number;
        totalSqsMessages: number;
        scheduledEmailsCount: number;
    };
    jobs: FormattedGraphileJob[];
    totalJobsCount: number;
    sqsQueues: SqsQueueInfo[];
    scheduledEmails: ScheduledCampaignEmailRow[];
}

function computeJobStatus(job: RawGraphileJobRow): "running" | "pending" | "scheduled" | "failed" {
    if (job.locked_at) {
        return "running";
    }
    if (job.last_error || job.attempts >= job.max_attempts) {
        return "failed";
    }
    const runAtDate = new Date(job.run_at);
    if (runAtDate > new Date()) {
        return "scheduled";
    }
    return "pending";
}

function formatJob(row: RawGraphileJobRow): FormattedGraphileJob {
    return {
        id: String(row.id),
        taskName: row.task_name,
        queueName: row.queue_name,
        key: row.key,
        priority: row.priority,
        runAt: row.run_at,
        attempts: row.attempts,
        maxAttempts: row.max_attempts,
        lastError: row.last_error,
        lockedAt: row.locked_at,
        lockedBy: row.locked_by,
        isAvailable: row.is_available,
        payload: row.payload,
        status: computeJobStatus(row),
        createdAt: row.created_at,
        updatedAt: row.updated_at,
    };
}

export async function fetchSqsQueues(): Promise<SqsQueueInfo[]> {
    if (!config.aws.sqs.ENDPOINT && !config.aws.sqs.LAUNCH_CAMPAIGNS_QUEUE) {
        return [];
    }

    try {
        const listCommand = new ListQueuesCommand({});
        const listResponse = await sqsClient.send(listCommand);
        const queueUrls = listResponse.QueueUrls || [];

        const queuesInfo: SqsQueueInfo[] = [];

        for (const url of queueUrls) {
            try {
                const name = url.split("/").pop() || url;
                const attrCommand = new GetQueueAttributesCommand({
                    QueueUrl: url,
                    AttributeNames: [
                        "ApproximateNumberOfMessages",
                        "ApproximateNumberOfMessagesNotVisible",
                        "ApproximateNumberOfMessagesDelayed",
                        "CreatedTimestamp",
                        "LastModifiedTimestamp",
                    ],
                });
                const attrResponse = await sqsClient.send(attrCommand);
                const attrs = attrResponse.Attributes || {};

                queuesInfo.push({
                    name,
                    url,
                    approximateNumberOfMessages: Number(attrs.ApproximateNumberOfMessages || 0),
                    approximateNumberOfMessagesNotVisible: Number(
                        attrs.ApproximateNumberOfMessagesNotVisible || 0,
                    ),
                    approximateNumberOfMessagesDelayed: Number(
                        attrs.ApproximateNumberOfMessagesDelayed || 0,
                    ),
                    createdTimestamp: attrs.CreatedTimestamp,
                    lastModifiedTimestamp: attrs.LastModifiedTimestamp,
                });
            } catch (_err) {
                // If fetching attributes for a single queue fails, continue
                const name = url.split("/").pop() || url;
                queuesInfo.push({
                    name,
                    url,
                    approximateNumberOfMessages: 0,
                    approximateNumberOfMessagesNotVisible: 0,
                    approximateNumberOfMessagesDelayed: 0,
                });
            }
        }

        return queuesInfo.sort((a, b) => a.name.localeCompare(b.name));
    } catch (_error) {
        // Return known queue endpoints if discovery fails
        return [];
    }
}

export async function getQueueDashboardData(params: {
    status?: JobStatusFilter;
    taskName?: string;
    search?: string;
    limit?: number;
    offset?: number;
    workspaceId?: string;
}): Promise<QueueDashboardData> {
    const [stats, jobsResult, sqsQueues, scheduledEmailsResult] = await Promise.all([
        getGraphileJobStats(),
        getGraphileJobs(params),
        fetchSqsQueues(),
        getScheduledCampaignEmails(params.workspaceId),
    ]);

    const formattedJobs = jobsResult.jobs.map(formatJob);

    const totalSqsMessages = sqsQueues.reduce(
        (sum, q) =>
            sum +
            q.approximateNumberOfMessages +
            q.approximateNumberOfMessagesNotVisible +
            q.approximateNumberOfMessagesDelayed,
        0,
    );

    return {
        stats: {
            ...stats,
            totalSqsMessages,
            scheduledEmailsCount: scheduledEmailsResult.totalCount,
        },
        jobs: formattedJobs,
        totalJobsCount: jobsResult.totalCount,
        sqsQueues,
        scheduledEmails: scheduledEmailsResult.emails,
    };
}

export async function handleRetryJob(jobId: string) {
    if (!jobId) {
        throw new Error("Job ID is required");
    }
    const success = await retryGraphileJob(jobId);
    return { success, jobId };
}

export async function handleDeleteJob(jobId: string) {
    if (!jobId) {
        throw new Error("Job ID is required");
    }
    const success = await deleteGraphileJob(jobId);
    return { success, jobId };
}
