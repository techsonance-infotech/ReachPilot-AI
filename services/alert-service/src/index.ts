import config from "@/config";
import * as healthcheck from "@/healthcheck";
import * as listener from "@/components/listener/consumer";
import log from "@/utils/log";
import { startGraphileWorker } from "@/services/worker";

async function main() {
    try {
        if (config.env.PROD) {
            healthcheck.start(config);
        }

        listener.start({
            DISABLED: config.aws.listener.DISABLED,
            AWS_REGION: config.aws.AWS_REGION,
            AWS_SQS_ENDPOINT: config.aws.AWS_SQS_ENDPOINT,
            AWS_SQS_URL: config.aws.listener.AWS_SQS_URL,
        });

        startGraphileWorker();
    } catch (err) {
        log.error("Failed to start worker:", err);
        process.exit(1);
    }
}

main();
