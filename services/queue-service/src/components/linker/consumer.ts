import { Consumer } from "sqs-consumer";
import log from "../../utils/log";
import { linkMessage } from "./controller";
import { Message, SQSClient } from "@aws-sdk/client-sqs";
import config from "@/config";

export interface LinkerOptions {
    DISABLED: boolean;
    AWS_REGION: string;
    AWS_SQS_URL: string;
    AWS_SQS_ENDPOINT: string;
    FOLLOWER_AWS_SQS_URL: string;
    SYNCER_AWS_SQS_URL: string;
}

export function start(options: LinkerOptions) {
    if (options.DISABLED || !options.AWS_SQS_URL) {
        log.info("Skipping linker SQS consumer (using Graphile Worker)");
        return;
    }

    log.info("Starting linker consumer");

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
                    log.info("Received message in linker", {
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
                        await linkMessage({
                            message: {
                                body: message.Body,
                                id: message.MessageId,
                            },
                            followerQueueUrl: options.FOLLOWER_AWS_SQS_URL,
                            syncerQueueUrl: options.SYNCER_AWS_SQS_URL,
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
                    log.error("Failed to process message in linker", {
                        error: message.reason,
                    });
                }
            });

            return successfulMessages;
        },
        batchSize: 10,
        waitTimeSeconds: 20,
        pollingWaitTimeMs: 5_000,
    });

    app.on("error", (err) => {
        log.error(`General SQS error in linker: ${err.message}`, {
            error: err,
        });
    });

    app.on("processing_error", (err) => {
        log.error(`General processing error in linker: ${err.message}`, {
            error: err,
        });
    });

    app.on("started", () => {
        log.info("Linker consumer started");
    });

    app.start();
}
