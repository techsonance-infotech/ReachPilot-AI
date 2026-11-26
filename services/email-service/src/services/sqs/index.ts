import {
    SQSClient,
    SendMessageBatchCommand,
    SendMessageBatchCommandInput,
    SendMessageBatchRequestEntry,
    SendMessageCommand,
    SendMessageCommandInput,
} from "@aws-sdk/client-sqs";
import config from "@/config";

export const sqsClient = new SQSClient({
    region: config.aws.REGION || "us-east-1",
    useQueueUrlAsEndpoint: false,
    endpoint: config.aws.SQS_ENDPOINT,
    credentials: config.env.DEV
        ? {
              accessKeyId: "test",
              secretAccessKey: "test",
          }
        : undefined,
});

type BatchMessageEntries = Omit<SendMessageBatchRequestEntry, "MessageBody"> & {
    MessageBody: unknown;
};

export const sqs = {
    sendMessageBatch: (entries: BatchMessageEntries[], queueUrl: string) => {
        if (!queueUrl) {
            return Promise.resolve(undefined);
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
    sendMessage: (queueUrl: string, messageBody: unknown) => {
        if (!queueUrl) {
            return Promise.resolve(undefined);
        }
        const params: SendMessageCommandInput = {
            QueueUrl: queueUrl,
            MessageBody: JSON.stringify(messageBody),
        };

        const command = new SendMessageCommand(params);

        return sqsClient.send(command);
    },
};
