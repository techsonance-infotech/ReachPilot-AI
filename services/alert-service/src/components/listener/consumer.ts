import { receiveAlert } from "@/components/listener/controller";
import { queue } from "@/utils/sqs";
import { listenerPayload } from "@/models/queue/listener";

/**
 * This queue is used to send an alert to the contact emails
 * Once a message is received, it's forwarded to the
 */

export interface ListenerOptions {
    DISABLED: boolean;
    AWS_REGION: string;
    AWS_SQS_ENDPOINT: string;
    AWS_SQS_URL: string;
}

export function start(options: ListenerOptions) {
    return queue({
        payload: listenerPayload,
        disabled: options.DISABLED,
        region: options.AWS_REGION,
        queueUrl: options.AWS_SQS_URL,
        endpoint: options.AWS_SQS_ENDPOINT,
        queueName: "Listener",
        messageHandler: receiveAlert,
    });
}
