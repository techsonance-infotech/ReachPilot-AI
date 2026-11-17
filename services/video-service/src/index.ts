import config from "@/config";
import log from "@/services/log";
import { startGraphileWorker } from "@/workers";
import express from "express";

const app = express();

app.get("/healthcheck", (_, res) => {
    res.status(200).send();
});

startGraphileWorker();

app.listen(config.app.port, () => {
    log.info(
        `Server is running at http://localhost:${config.app.port} in ${config.app.nodeEnv || "development"} mode`,
    );
});
