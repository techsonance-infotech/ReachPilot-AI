import http from "http";
import config from "@/config";
import log from "@/utils/log";

export function start(cfg: typeof config) {
    const server = http.createServer((_, res) => {
        res.writeHead(200);
        res.end();
    });

    const port = cfg.app.PORT;
    server.listen(port, () => {
        log.info(`Health check server started on port ${port}`);
    });
}
