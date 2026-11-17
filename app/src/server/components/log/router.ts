import { logBody } from "@/common/models/api/log";
import log from "@/server/utils/log";
import { route } from "@/server/utils/routes";

export const POST = route(
    {
        auth: "optional",
        body: logBody,
    },
    async function ({ user, body: { log_level, message, meta } }) {
        log[log_level](message, {
            ...meta,
            user,
        });
    },
);
