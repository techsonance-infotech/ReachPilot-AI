import {
    SQSClient,
    SendMessageBatchCommand,
    SendMessageBatchCommandInput,
    SendMessageBatchRequestEntry,
    SendMessageCommand,
    SendMessageCommandInput,
    SendMessageRequest,
} from "@aws-sdk/client-sqs";
import config from "../../config";

export const sqsClient = new SQSClient({
    region: config.common.AWS_REGION || "us-east-1",
    useQueueUrlAsEndpoint: false,
    endpoint: config.common.AWS_SQS_ENDPOINT,
    credentials: config.env.DEV
        ? {
              accessKeyId: "test",
              secretAccessKey: "test",
          }
        : undefined,
});

type BatchMessageEntries = Omit<SendMessageBatchRequestEntry, "MessageBody"> & {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    MessageBody: Record<string, any>;
};
type MessageEntry = Omit<SendMessageRequest, "QueueUrl" | "MessageBody"> & {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    MessageBody: Record<string, any>;
};

export const sqs = {
    sendMessageBatch: async function (
        queueUrl: string,
        entries: BatchMessageEntries[],
    ) {
        if (!queueUrl) {
            return;
        }
        const params: SendMessageBatchCommandInput = {
            QueueUrl: queueUrl,
            Entries: entries.map((entry) => ({
                ...entry,
                MessageBody: JSON.stringify(entry.MessageBody),
            })),
        };

        const command = new SendMessageBatchCommand(params);

        return sqsClient.send(command);
    },
    sendMessage: async function (queueUrl: string, message: MessageEntry) {
        if (!queueUrl) {
            return;
        }
        const params: SendMessageCommandInput = {
            QueueUrl: queueUrl,
            ...message,
            MessageBody: JSON.stringify(message.MessageBody),
        };

        const command = new SendMessageCommand(params);

        return sqsClient.send(command);
    },
};
