import { z } from "zod";
import logger from "@/utils/log";
import { Consumer, ConsumerOptions } from "sqs-consumer";
import { Message, SQSClient } from "@aws-sdk/client-sqs";
import config from "@/config";
import { Logger } from "winston";

export type QueueOptions<T extends z.ZodType> = {
    payload: T;
    disabled: boolean;
    region: string;
    queueUrl: string;
    endpoint: string;
    queueName: string;
    messageHandler: (payload: z.infer<T>, log?: Logger) => Promise<boolean>;
    log?: Logger;
} & ConsumerOptions;

export function queue<T extends z.ZodType>(options: QueueOptions<T>) {
    const log = logger.child({
        queue: options.queueName,
    });

    if (options.disabled) {
        log.info("Skipping queue startup");
        return;
    }

    log.info("Queue consumer starting");

    const app = Consumer.create({
        region: options.region,
        queueUrl: options.queueUrl,
        sqs: new SQSClient({
            region: options.region,
            useQueueUrlAsEndpoint: false,
            endpoint: options.endpoint,
            credentials: config.env.DEV
                ? {
                      accessKeyId: "test",
                      secretAccessKey: "test",
                  }
                : undefined,
        }),
        handleMessageBatch: (messages) => {
            return messagesHandler(messages, options);
        },
        batchSize: 3,
        waitTimeSeconds: 20,
        pollingWaitTimeMs: 5_000,
    });

    app.on("error", (error) => {
        log.error("SQS error", {
            error,
        });
    });

    app.on("processing_error", (error) => {
        log.error("SQS processing error", {
            error,
        });
    });

    app.on("started", () => {
        log.info("Queue consumer started");
    });

    app.start();
}

async function messagesHandler<T extends z.ZodType>(
    messages: Message[],
    { log = logger, ...options }: QueueOptions<T>,
) {
    const handledMessages = await Promise.allSettled(
        messages.map(async (message) => {
            const messageLog = log.child({
                messageId: message.MessageId,
            });

            messageLog.info("Received message", {
                data: message,
            });

            if (!message.Body) {
                log.warn("No message body, skipping");
                return message;
            }

            if (!message.MessageId) {
                log.warn("No message id, skipping");
                return message;
            }

            let parsedMessage;
            try {
                parsedMessage = JSON.parse(message.Body);
            } catch (error) {
                messageLog.error("Message parsing for JSON failed", {
                    error,
                    body: message.Body,
                });
                return message;
            }

            const { data, error, success } =
                options.payload.safeParse(parsedMessage);
            if (error || !success) {
                messageLog.error("Zod error parsing message", {
                    error,
                    body: message.Body,
                    parsedMessage,
                });
                return message;
            }

            if (await options.messageHandler(data, messageLog)) {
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
            log.error("Failed to process message", {
                reason: message.reason,
                queueName: options.queueName,
            });
        }
    });

    return successfulMessages;
}
