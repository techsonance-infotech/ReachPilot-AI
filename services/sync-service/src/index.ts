import Express, { json } from "express";
import helmet from "helmet";
import config from "@/config";
import logger from "@/utils/log";
import router from "@/routes";
import * as syncer from "@/components/syncer/consumer";
import { startGraphileWorker } from "@/worker";
import { startRateLimiter } from "@/services/rate-limiter";

const app = Express();

// Add Helmet middleware for security headers
app.use(helmet());

app.use("/", router);
app.use(json());

const port = config.app.PORT;
app.listen(port, () => {
    logger.info(`Server started on port ${port}`);
});

startRateLimiter();
startGraphileWorker();

syncer.start(config.syncer);
