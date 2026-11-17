import { route } from "@/server/utils/routes";
import { connectMailboxBody } from "@/common/models/api/mailboxes/connect";
import { testImapAuth } from "@/server/services/mail";
import { ApiError, HTTP_CODES } from "@/common/models/api/ApiError";

export const POST = route<typeof connectMailboxBody>(
    {
        body: connectMailboxBody,
    },
    async ({ body }) => {
        try {
            await testImapAuth({
                host: body.imapHost,
                port: body.imapPort,
                secure: true,
                user: body.imapUsername ?? body.email,
                pass: body.imapPassword,
            });
        } catch (error) {
            throw new ApiError({
                status: HTTP_CODES.HTTP_CLIENT_ERROR,
                message:
                    error instanceof Error
                        ? error.message
                        : "An error occurred",
            });
        }

        return { success: true };
    },
);
