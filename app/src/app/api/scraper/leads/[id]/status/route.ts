import { z } from "zod";
import { route } from "@/server/utils/routes";
import { updateScraperLead } from "@/server/components/scraper/controller";

const patchBodySchema = z.object({
    status: z
        .enum(["new", "ready", "queued", "sent", "replied", "skip"])
        .optional(),
    email: z.string().email().nullable().optional(),
    email_status: z.enum(["valid", "risky", "invalid", "none"]).optional(),
    first_name: z.string().nullable().optional(),
    last_name: z.string().nullable().optional(),
    role: z.string().nullable().optional(),
    linkedin_url: z.string().nullable().optional(),
    need_summary: z.string().min(1).optional(),
    reason: z.string().min(1).optional(),
});

export const PATCH = route<typeof patchBodySchema, "id">(
    {
        auth: "required",
        roles: ["Owner", "Manager"],
        body: patchBodySchema,
    },
    async function ({ workspace, params, body }) {
        return updateScraperLead(workspace.id, params.id, body);
    },
);
