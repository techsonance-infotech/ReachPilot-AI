import { workspaceSettingUpdate } from "@reachpilot-ai/db";
import { z } from "zod";

export const updateWorkspaceSettingsBody = workspaceSettingUpdate
    .pick({
        max_emails_per_mailbox_per_day: true,
        max_emails_per_domain_per_day: true,
    })
    .partial();

export type UpdateWorkspaceSettingsBody = z.infer<
    typeof updateWorkspaceSettingsBody
>;
