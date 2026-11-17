import { z } from "zod";

export const workspaceSettingRow = z.object({
    id: z.string(),
    workspace_id: z.string(),
    max_emails_per_mailbox_per_day: z.number(),
    max_emails_per_domain_per_day: z.number(),
    created_at: z.string(),
    updated_at: z.string(),
});

export const workspaceSettingInsert = workspaceSettingRow.partial({
    id: true,
    created_at: true,
    updated_at: true,
});

export const workspaceSettingUpdate = workspaceSettingRow.partial();

export type WorkspaceSettingRow = z.infer<typeof workspaceSettingRow>;
export type WorkspaceSettingInsert = z.infer<typeof workspaceSettingInsert>;
export type WorkspaceSettingUpdate = z.infer<typeof workspaceSettingUpdate>;
