import { z } from "zod";
import { emailProxyStatus } from "./enums";

export const emailProxyRow = z.object({
    id: z.string(),
    ec2_instance_id: z.string().nullable(),
    workspace_id: z.string().nullable(),
    created_at: z.string(),
    updated_at: z.string(),
    ip_address: z.string().nullable(),
    status: emailProxyStatus,
    is_running: z.boolean(),
    last_rotated_at: z.string().nullable(),
});
export const emailProxyInsert = emailProxyRow.partial({
    id: true,
    created_at: true,
    updated_at: true,
    ec2_instance_id: true,
    ip_address: true,
    workspace_id: true,
    status: true,
    is_running: true,
    last_rotated_at: true,
});
export const emailProxyUpdate = emailProxyRow.partial();

export type EmailProxyRow = z.infer<typeof emailProxyRow>;
export type EmailProxyInsert = z.infer<typeof emailProxyInsert>;
export type EmailProxyUpdate = z.infer<typeof emailProxyUpdate>;
