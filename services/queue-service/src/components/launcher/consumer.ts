import { Consumer } from "sqs-consumer";
import log from "../../utils/log";
import { launchCampaign } from "./controller";
import { Message, SQSClient } from "@aws-sdk/client-sqs";
import config from "@/config";

export interface LauncherOptions {
    DISABLED: boolean;
    AWS_REGION: string;
    AWS_SQS_ENDPOINT: string;
    AWS_SQS_URL: string;
}

async function messagesHandler(messages: Message[]) {
    const handledMessages = await Promise.allSettled(
        messages.map(async (message) => {
            log.info({
                message: "Received message in launcher",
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
                await launchCampaign({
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
                message.status === "fulfilled" && message.value !== undefined,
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
}

export function start(options: LauncherOptions) {
    if (options.DISABLED || !options.AWS_SQS_URL) {
        log.info("Skipping launcher SQS consumer (using Graphile Worker)");
        return;
    }

    log.info("Starting launcher consumer");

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
        handleMessageBatch: messagesHandler,
        batchSize: 3,
        waitTimeSeconds: 20,
        pollingWaitTimeMs: 5_000,
    });

    app.on("error", (err) => {
        log.error(`General SQS error in launcher: ${err.message}`, {
            error: err,
        });
    });

    app.on("processing_error", (err) => {
        log.error(`General processing error in launcher: ${err.message}`, {
            error: err,
        });
    });

    app.on("started", () => {
        log.info("Launcher consumer started");
    });

    app.start();
}
