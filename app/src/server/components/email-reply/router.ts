import { sendEmailReplyBody } from "@/common/models/api/emailReply";
import { route } from "@/server/utils/routes";
import * as controller from "./controller";
import { ApiError } from "@/common/models/api/ApiError";

export const emailReply = {
    send: {
        POST: route<typeof sendEmailReplyBody>(
            {
                auth: "required",
                roles: ["Owner", "Manager"],
                body: sendEmailReplyBody,
            },
            async ({ body, workspace }) => {
                try {
                    return controller.sendEmailReply(body, workspace.id);
                } catch (error: unknown) {
                    throw new ApiError({
                        status: 500,
                        message: "Failed to send email reply",
                        error: error instanceof Error ? error : undefined,
                    });
                }
            },
        ),
    },
};
