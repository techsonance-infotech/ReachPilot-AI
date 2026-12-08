import { mailboxApi } from "@/client/api/query-keys/mailbox";
import { queryClient } from "@/client/components/LayoutClient";
import apiClient from "@/client/services/api";
import { MailboxRow } from "@reachpilot-ai/db";
import type { LeadwarmEmail } from "@/server/services/leadwarm/types";
import { useMutation } from "@tanstack/react-query";

export function useDeleteEmailWarmup() {
    return useMutation({
        mutationFn: ({ mailboxId }: { mailboxId: string }) => {
            return apiClient.delete(`/mailboxes/${mailboxId}/warmup`);
        },
        onSuccess: (_, { mailboxId }) => {
            queryClient.setQueryData(
                mailboxApi.single(mailboxId)._ctx.warmup.queryKey,
                (previousLeadwarmEmail: LeadwarmEmail) => {
                    return {
                        ...previousLeadwarmEmail,
                        sending_active: !previousLeadwarmEmail.sending_active,
                    } satisfies LeadwarmEmail;
                },
            );
        },
    });
}

export function useUpdateEmailWarmup() {
    return useMutation({
        mutationFn: ({
            mailboxId,
            enabled,
        }: {
            mailboxId: string;
            enabled: boolean;
        }) => {
            return apiClient.patch<{ enabled: boolean }>(
                `/mailboxes/${mailboxId}/warmup`,
                { enabled },
            );
        },
        onSuccess: (_, { mailboxId }) => {
            queryClient.setQueryData(
                mailboxApi.single(mailboxId)._ctx.warmup.queryKey,
                (previousLeadwarmEmail: LeadwarmEmail) => {
                    return {
                        ...previousLeadwarmEmail,
                        sending_active: !previousLeadwarmEmail.sending_active,
                    } satisfies LeadwarmEmail;
                },
            );
        },
    });
}

export function useCreateEmailWarmup() {
    return useMutation({
        mutationFn: (mailboxId: string) => {
            return apiClient.post<LeadwarmEmail>(
                `/mailboxes/${mailboxId}/warmup`,
            );
        },
        onSuccess: (leadwarmEmail, mailboxId) => {
            queryClient.setQueryData(
                mailboxApi.single(mailboxId)._ctx.warmup.queryKey,
                leadwarmEmail,
            );

            queryClient.setQueryData(
                mailboxApi.single(mailboxId).queryKey,
                (previousMailbox: MailboxRow) => ({
                    ...previousMailbox,
                    leadwarm_email_id: leadwarmEmail.id,
                }),
            );

            queryClient.setQueryData(
                mailboxApi.all.queryKey,
                (previousMailboxes: MailboxRow[]) => {
                    return previousMailboxes.map((mailbox) => {
                        if (mailbox.id === mailboxId) {
                            return {
                                ...mailbox,
                                leadwarm_email_id: leadwarmEmail.id,
                            };
                        }
                        return mailbox;
                    });
                },
            );
        },
    });
}
