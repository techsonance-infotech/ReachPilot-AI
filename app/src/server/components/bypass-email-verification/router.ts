import { z } from "zod";
import { route } from "@/server/utils/routes";
import { isSuperAdmin } from "@/server/utils/super-admin";
import { ApiError } from "@/common/models/api/ApiError";
import * as db from "./database";

const addBypassEmailSchema = z.object({
    email: z.string().email("Invalid email address"),
    reason: z.string().min(1, "Reason is required"),
});

const updateBypassEmailSchema = z.object({
    reason: z.string().min(1, "Reason is required"),
});

export const bypassEmailVerification = {
    // GET /api/bypass-email-verification
    GET: route(
        {
            auth: "required",
        },
        async function ({ user }) {
            if (!isSuperAdmin(user)) {
                throw new ApiError({
                    status: 403,
                    message: "Only super admins can view bypass list",
                });
            }

            const bypassEmails = await db.getAllBypassEmails();
            return { bypassEmails };
        },
    ),

    // POST /api/bypass-email-verification
    POST: route<typeof addBypassEmailSchema>(
        {
            auth: "required",
            body: addBypassEmailSchema,
        },
        async function ({ user, body }) {
            if (!isSuperAdmin(user)) {
                throw new ApiError({
                    status: 403,
                    message: "Only super admins can add bypass emails",
                });
            }

            const bypassEmail = await db.addBypassEmail(
                body.email,
                body.reason,
                user.id,
            );

            return { bypassEmail };
        },
    ),

    id: {
        // PUT /api/bypass-email-verification/[id]
        PUT: route<typeof updateBypassEmailSchema, "id">(
            {
                auth: "required",
                body: updateBypassEmailSchema,
            },
            async function ({ user, params, body }) {
                if (!isSuperAdmin(user)) {
                    throw new ApiError({
                        status: 403,
                        message: "Only super admins can update bypass emails",
                    });
                }

                const bypassEmail = await db.updateBypassEmail(params.id, {
                    reason: body.reason,
                });

                return { bypassEmail };
            },
        ),

        // DELETE /api/bypass-email-verification/[id]
        DELETE: route<never, "id">(
            {
                auth: "required",
            },
            async function ({ user, params }) {
                if (!isSuperAdmin(user)) {
                    throw new ApiError({
                        status: 403,
                        message: "Only super admins can delete bypass emails",
                    });
                }

                await db.deleteBypassEmail(params.id);
                return { success: true };
            },
        ),
    },
};
