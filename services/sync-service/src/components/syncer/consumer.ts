import { Consumer } from "sqs-consumer";
import log from "../../utils/log";
import { SQSClient } from "@aws-sdk/client-sqs";
import config from "../../config";
import { syncMessageMessage } from "../../models/queues/syncer";
import { processMessage } from "@/components/syncer/controller";

export interface SyncerOptions {
    DISABLED: boolean;
    AWS_REGION: string;
    AWS_SQS_ENDPOINT: string;
    AWS_SQS_URL: string;
}

export function start(options: SyncerOptions) {
    if (options.DISABLED) {
        log.info("Skipping syncer");
        return;
    }

    log.info("Starting syncer consumer");

    const consumer = Consumer.create({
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
            await Promise.allSettled(
                messages.map(async (message) => {
                    log.info("Received message in syncer", {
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

                    const { Body: body, MessageId: messageId } = message;

                    const { data, error } = syncMessageMessage.safeParse(
                        JSON.parse(body),
                    );
                    if (error) {
                        log.error("Zod error parsing message", {
                            error,
                            body,
                            messageId,
                            service: "SYNCER",
                        });

                        return false;
                    }

                    try {
                        const processingSucceeded = await processMessage({
                            messageId,
                            data,
                        });

                        if (processingSucceeded) {
                            return message;
                        }
                    } catch (error) {
                        log.error("Error processing message", {
                            error,
                            messageId,
                        });
                    }
                }),
            );
        },
        batchSize: 10,
        waitTimeSeconds: 20,
    });

    consumer.on("error", (err) => {
        log.error(`General SQS error in syncer: ${err.message}`, {
            error: err,
        });
    });

    consumer.on("processing_error", (err) => {
        log.error(`General processing error in syncer: ${err.message}`, {
            error: err,
        });
    });

    consumer.on("started", () => {
        log.info("Syncer consumer started");
    });

    consumer.start();
}
