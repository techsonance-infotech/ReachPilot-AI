import config from "@/config";
import * as healthcheck from "@/healthcheck";
import * as linker from "@/components/linker/consumer";
import * as follower from "@/components/follower/consumer";
import * as launcher from "@/components/launcher/consumer";
import { startGraphileWorker } from "./workers";
import log from "./utils/log";

async function main() {
    try {
        if (config.env.PROD) {
            healthcheck.start(config);
        }

        linker.start(config.linker);
        follower.start(config.follower);
        launcher.start(config.launcher);

        startGraphileWorker();
    } catch (err) {
        log.error("Failed to start worker:", err);
        process.exit(1);
    }
}

main();
