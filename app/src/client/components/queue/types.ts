export type JobStatus = "all" | "running" | "pending" | "scheduled" | "failed";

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

export interface ScheduledCampaignEmail {
  id: string;
  campaignId: string;
  campaignName: string;
  toEmail: string[];
  fromEmail: string;
  sendAt: string;
  subject: string;
  sequenceNumber: number;
  mailboxEmail: string;
}

export interface QueueDashboardStats {
  totalJobs: number;
  runningJobs: number;
  pendingJobs: number;
  scheduledJobs: number;
  failedJobs: number;
  totalSqsMessages: number;
  scheduledEmailsCount: number;
}

export interface QueueDashboardApiResponse {
  success: boolean;
  data: {
    stats: QueueDashboardStats;
    jobs: FormattedGraphileJob[];
    totalJobsCount: number;
    sqsQueues: SqsQueueInfo[];
    scheduledEmails: ScheduledCampaignEmail[];
    page: number;
    pageSize: number;
    totalPages: number;
  };
  error?: string;
}
