import { Consumer } from "sqs-consumer";
import log from "../../utils/log";
import { followMessage } from "./controller";
import { Message, SQSClient } from "@aws-sdk/client-sqs";
import config from "@/config";

export interface FollowerOptions {
    DISABLED: boolean;
    AWS_REGION: string;
    AWS_SQS_ENDPOINT: string;
    AWS_SQS_URL: string;
}

export function start(options: FollowerOptions) {
    if (options.DISABLED || !options.AWS_SQS_URL) {
        log.info("Skipping follower SQS consumer (using Graphile Worker)");
        return;
    }

    log.info("Starting follower consumer");

    const app = Consumer.create({
        region: options.AWS_REGION,
        queueUrl: options.AWS_SQS_URL,
        sqs: new SQSClient({
            region: options.AWS_REGION,
            useQueueUrlAsEndpoint: false,
            endpoint: options.AWS_SQS_ENDPOINT,
            credentials: config.env.DEV
                ? {
                      accessKeyId: "test",
                      secretAccessKey: "test",
                  }
                : undefined,
        }),
        async handleMessageBatch(messages) {
            const handledMessages = await Promise.allSettled(
                messages.map(async (message) => {
                    log.info("Received message in follower", {
                        body: message,
                    });

                    if (!message.Body) {
                        log.warn({
                            message: "No message body, skipping",
                            message_id: message.MessageId,
                        });
                        return message;
                    }

                    if (!message.MessageId) {
                        log.warn({
                            message: "No message id, skipping",
                            message_id: message.MessageId,
                        });
                        return message;
                    }

                    if (
                        await followMessage({
                            body: message.Body,
                            id: message.MessageId,
                        })
                    ) {
                        return message;
                    }
                }),
            );

            const successfulMessages = handledMessages
                .filter(
                    (message): message is PromiseFulfilledResult<Message> =>
                        message.status === "fulfilled",
                )
                .map((message) => message.value);

            handledMessages.forEach((message) => {
                if (message.status === "rejected") {
                    log.error({
                        message: "Failed to process message",
                        reason: message.reason,
                    });
                }
            });

            return successfulMessages;
        },
        batchSize: 3,
        waitTimeSeconds: 20,
        pollingWaitTimeMs: 5_000,
    });

    app.on("error", (err) => {
        log.error(`General SQS error in follower: ${err.message}`, {
            error: err,
        });
    });

    app.on("processing_error", (err) => {
        log.error(`General processing error in follower: ${err.message}`, {
            error: err,
        });
    });

    app.on("started", () => {
        log.info("Follower consumer started");
    });

    app.start();
}
