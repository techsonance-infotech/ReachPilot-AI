import { launchCampaign } from "@/components/launcher/controller";
import { linkMessage } from "@/components/linker/controller";
import { followMessage } from "@/components/follower/controller";
import { launchCampaignMessage } from "@/models/queue/launcher";
import { linkMessageMessage } from "@/models/queue/linker";
import { followMessageMessage } from "@/models/queue/follower";
import { task } from "@/utils/tasks";
import config from "@/config";

/**
 * Graphile Worker tasks replacing AWS SQS consumers for launcher, linker, and follower.
 */
export const launchCampaignTask = task(
    { body: launchCampaignMessage },
    async function (payload, { jobHelpers }) {
        const ok = await launchCampaign({
            body: JSON.stringify(payload),
            id: String(jobHelpers.job.id),
        });
        if (!ok) {
            throw new Error(`launchCampaign failed for campaign ${payload.campaign_id}`);
        }
    },
);

export const linkEmailReplyTask = task(
    { body: linkMessageMessage },
    async function (payload, { jobHelpers }) {
        const ok = await linkMessage({
            message: {
                body: JSON.stringify(payload),
                id: String(jobHelpers.job.id),
            },
            followerQueueUrl: config.linker.FOLLOWER_AWS_SQS_URL || "",
            syncerQueueUrl: config.linker.SYNCER_AWS_SQS_URL || "",
        });
        if (!ok) {
            throw new Error(`linkEmailReply failed for email ${payload.emailId}`);
        }
    },
);

export const followEmailReplyTask = task(
    { body: followMessageMessage },
    async function (payload, { jobHelpers }) {
        const ok = await followMessage({
            body: JSON.stringify(payload),
            id: String(jobHelpers.job.id),
        });
        if (!ok) {
            throw new Error(`followEmailReply failed for email ${payload.email_id}`);
        }
    },
);
