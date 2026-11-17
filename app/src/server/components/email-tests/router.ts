import { sendTestEmailBody } from "@/common/models/api/emailTests";
import { route } from "@/server/utils/routes";
import * as controller from "./controller";
import { ApiError } from "@/common/models/api/ApiError";

export const testEmails = {
    send: {
        POST: route<typeof sendTestEmailBody, "id">(
            {
                auth: "required",
                roles: ["Owner", "Manager"],
                body: sendTestEmailBody,
            },
            async ({ body }) => {
                try {
                    return controller.sendTestEmail(body);
                } catch (error: unknown) {
                    throw new ApiError({
                        status: 500,
                        message: "Failed to send test email",
                        error: error instanceof Error ? error : undefined,
                    });
                }
            },
        ),
    },
};
