import log from "@/utils/log";
import Express, { json } from "express";
import helmet from "helmet";
import router from "@/routes";
import nocache from "nocache";
import config from "@/config";
import * as graphile from "@/services/graphile";

const app = Express();

// 🔒 Security: Add Helmet middleware for security headers
app.use(helmet());

app.use("/", router);
app.use(json());
app.use("/t", nocache());

const port = config.app.PORT;
app.listen(port, () => {
    log.info(`Server started on port ${port}`);
});

graphile.start();
