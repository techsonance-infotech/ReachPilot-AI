import {
    DeleteMessageCommand,
    DeleteMessageCommandInput,
    SQSClient,
    SendMessageBatchCommand,
    SendMessageBatchCommandInput,
    SendMessageBatchRequestEntry,
    SendMessageCommand,
    SendMessageCommandInput,
    SendMessageRequest,
} from "@aws-sdk/client-sqs";
import config from "@/server/config";

export const sqsClient = new SQSClient({
    useQueueUrlAsEndpoint: false,
    endpoint: config.aws.sqs.ENDPOINT || undefined,
    region: config.aws.sqs.REGION || "us-east-1",
    credentials: config.env.DEV
        ? {
              accessKeyId: "test",
              secretAccessKey: "test",
          }
        : undefined,
});

type BatchMessageEntries = Omit<SendMessageBatchRequestEntry, "MessageBody"> & {
    MessageBody: Record<string, unknown>;
};
type MessageEntry = Omit<SendMessageRequest, "QueueUrl" | "MessageBody"> & {
    MessageBody: Record<string, unknown>;
};

export function sendMessageBatch(entries: BatchMessageEntries[]) {
    if (!config.aws.sqs.LAUNCH_CAMPAIGNS_QUEUE) {
        return Promise.resolve(undefined);
    }
    const params: SendMessageBatchCommandInput = {
        QueueUrl: config.aws.sqs.LAUNCH_CAMPAIGNS_QUEUE,
        Entries: entries.map((entry) => ({
            ...entry,
            MessageBody: JSON.stringify(entry.MessageBody),
        })),
    };

    const command = new SendMessageBatchCommand(params);

    return sqsClient.send(command);
}

export function sendMessage(message: MessageEntry & { QueueUrl?: string }) {
    const queueUrl = message.QueueUrl ?? config.aws.sqs.LAUNCH_CAMPAIGNS_QUEUE;
    if (!queueUrl) {
        return Promise.resolve(undefined);
    }
    const params: SendMessageCommandInput = {
        ...message,
        QueueUrl: queueUrl,
        MessageBody: JSON.stringify(message.MessageBody),
    };

    const command = new SendMessageCommand(params);

    return sqsClient.send(command);
}

export function deleteMessage(queueUrl: string, messageId: string) {
    const params: DeleteMessageCommandInput = {
        QueueUrl: queueUrl,
        ReceiptHandle: messageId,
    };

    const command = new DeleteMessageCommand(params);

    return sqsClient.send(command);
}
