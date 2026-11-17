import log from "@/utils/log";
import { decrypt } from "@/utils/encrypt";
import { route } from "@/utils/routes";
import { handleTrackingEvent } from "@/components/tracking/controller";
import { trackingEvent as trackingEventModel } from "@/models/tracking";
import dayjs from "dayjs";
import { DecryptError } from "@/utils/routes/DecryptError";

// This is a base64 encoded image of a 1x1 transparent pixel
const pixelImageBase64 =
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAABHNCSVQICAgIfAhkiAAAAAtJREFUCJljYAACAAAFAAFiVTKIAAAAAElFTkSuQmCC";
const pixelImageBuffer = Buffer.from(pixelImageBase64, "base64");

// Route for tracking events in emails
const router = route<never, "secret">(
    { path: "/t/:secret" },
    async function ({ params }, _, res) {
        try {
            const requestTimestamp = dayjs();
            const { secret } = params;

            log.info("Received tracking request", {
                secret,
            });

            const decoded = decrypt(secret);

            log.debug("Decoded tracking secret", {
                decoded,
            });

            const parsed =
                typeof decoded === "string" ? JSON.parse(decoded) : decoded;

            const {
                data: trackingEvent,
                error,
                success,
            } = trackingEventModel.safeParse(parsed);
            log.debug("Parsed tracking secret", {
                parsed,
            });

            if (!success) {
                log.error("Failed to parse secret as tracking event", {
                    zodError: error,
                    decoded,
                    parsed,
                });
                return;
            }

            handleTrackingEvent(trackingEvent, requestTimestamp);

            switch (trackingEvent.type) {
                case "Open":
                    res.writeHead(200, {
                        "Content-Type": "image/png",
                        "Content-Length": pixelImageBuffer.length,
                    });
                    res.end(pixelImageBuffer);
                    return;
                case "LinkClick":
                    res.writeHead(302, {
                        Location: trackingEvent.payload.url,
                    });
                    res.end();
                    return;
                case "Unsubscribe":
                    return "Unsubscribed successfully.";
            }
        } catch (error) {
            if (!(error instanceof DecryptError)) {
                log.error("Error handling tracking event", {
                    error,
                    params,
                });
            }
        }
    },
);

export default router;
