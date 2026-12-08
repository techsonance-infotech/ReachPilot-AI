import { mailboxApi } from "@/client/api/query-keys/mailbox";
import { queryClient } from "@/client/components/LayoutClient";
import apiClient from "@/client/services/api";
import { ConnectMailboxBody } from "@/common/models/api/mailboxes/connect";
import { MailboxRow, MailboxUpdate, WithId } from "@reachpilot-ai/db";
import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";

export function useDeleteMailbox() {
    return useMutation({
        mutationFn: (id: string) => apiClient.delete(`/mailboxes/${id}`),
        onSuccess: (_, mailboxId) => {
            // Update the summary query data if it exists
            queryClient.setQueryData(
                mailboxApi.all._ctx.summary.queryKey,
                (previousSummary: unknown) => {
                    if (
                        previousSummary &&
                        typeof previousSummary === "object" &&
                        "total" in previousSummary
                    ) {
                        const summary = previousSummary as { total: number };
                        return {
                            ...previousSummary,
                            total: Math.max(0, summary.total - 1),
                        };
                    }
                    return previousSummary;
                },
            );

            // Invalidate specific mailbox queries that need to be refreshed
            queryClient.invalidateQueries({
                queryKey: ["mailboxes", "all", "paginated"],
                exact: false,
            });

            queryClient.invalidateQueries({
                queryKey: ["mailboxes", "all", "summary"],
                exact: false,
            });

            queryClient.invalidateQueries({
                queryKey: ["mailboxes", "all", "all-for-filters"],
                exact: false,
            });

            // Remove the specific mailbox query
            queryClient.removeQueries({
                queryKey: mailboxApi.single(mailboxId).queryKey,
                exact: true,
            });

            // Invalidate related queries that might be affected by mailbox deletion
            queryClient.invalidateQueries({
                queryKey: mailboxApi.campaignMailboxDetails.queryKey,
            });

            // Invalidate campaign queries since some campaigns might have been paused
            queryClient.invalidateQueries({
                queryKey: ["campaigns"],
                exact: false,
            });

            // Invalidate seller persona queries since mailbox associations changed
            queryClient.invalidateQueries({
                queryKey: ["sellerPersonas"],
                exact: false,
            });
        },
    });
}

export function useConnectMailbox() {
    return useMutation({
        mutationFn: (body: ConnectMailboxBody) => {
            return apiClient.post<MailboxRow, ConnectMailboxBody>(
                "/mailboxes/connect",
                body,
            );
        },
        onSuccess: (mailbox) => {
            // Set the individual mailbox data
            queryClient.setQueryData(
                mailboxApi.single(mailbox.id).queryKey,
                mailbox,
            );

            // Invalidate all mailbox-related queries to ensure the new mailbox appears everywhere
            queryClient.invalidateQueries({
                queryKey: ["mailboxes"],
                exact: false, // This will match all mailbox queries including paginated, summary, etc.
            });

            // Specifically invalidate the summary stats
            queryClient.invalidateQueries({
                queryKey: mailboxApi.all._ctx.summary.queryKey,
                exact: true,
            });

            // Specifically invalidate the all-for-filters query (used by Unibox)
            queryClient.invalidateQueries({
                queryKey: mailboxApi.all._ctx.allForFilters.queryKey,
                exact: true,
            });

            toast.success("Successfully added your mailbox!");
        },
    });
}

export function useReconnectMailbox() {
    return useMutation({
        mutationFn: ({
            body,
            mailboxId,
        }: {
            body: ConnectMailboxBody;
            mailboxId: string;
        }) => {
            return apiClient.post<MailboxRow, ConnectMailboxBody>(
                `/mailboxes/connect?mailboxId=${mailboxId}`,
                body,
            );
        },
        onSuccess: (mailbox, { mailboxId }) => {
            // Set the individual mailbox data if returned
            if (mailbox) {
                queryClient.setQueryData(
                    mailboxApi.single(mailboxId).queryKey,
                    mailbox,
                );
            }

            // Invalidate all mailbox-related queries to reflect the reconnection
            queryClient.invalidateQueries({
                queryKey: ["mailboxes"],
                exact: false,
            });

            // Specifically invalidate the summary stats
            queryClient.invalidateQueries({
                queryKey: mailboxApi.all._ctx.summary.queryKey,
                exact: true,
            });

            toast.success("Mailbox connected successfully!");
        },
    });
}

export function useUpdateMailbox() {
    return useMutation({
        mutationFn: ({ id, ...body }: WithId<MailboxUpdate>) => {
            return apiClient.patch<MailboxRow, MailboxUpdate>(
                `/mailboxes/${id}`,
                body,
            );
        },
        onSuccess: (mailbox) => {
            // Set the individual mailbox data
            queryClient.setQueryData(
                mailboxApi.single(mailbox.id).queryKey,
                mailbox,
            );

            // Update all paginated mailbox queries - use proper query key structure
            queryClient.setQueriesData(
                { queryKey: ["mailboxes"] },
                (previousData: unknown) => {
                    if (!previousData || typeof previousData !== "object") {
                        return previousData;
                    }

                    // Handle paginated data structure
                    if (
                        "data" in previousData &&
                        Array.isArray(previousData.data)
                    ) {
                        const paginatedData = previousData as {
                            data: (MailboxRow | null)[];
                            total: number;
                        };
                        return {
                            ...previousData,
                            data: paginatedData.data.map((previousMailbox) =>
                                previousMailbox &&
                                previousMailbox.id === mailbox.id
                                    ? mailbox
                                    : previousMailbox,
                            ),
                        };
                    }

                    // Handle direct array (fallback)
                    if (Array.isArray(previousData)) {
                        return previousData.map(
                            (previousMailbox: MailboxRow | null) =>
                                previousMailbox &&
                                previousMailbox.id === mailbox.id
                                    ? mailbox
                                    : previousMailbox,
                        );
                    }

                    return previousData;
                },
            );

            // Update all-for-filters query if it exists
            queryClient.setQueryData(
                mailboxApi.all._ctx.allForFilters.queryKey,
                (previousMailboxes: MailboxRow[] | undefined) => {
                    if (Array.isArray(previousMailboxes)) {
                        return previousMailboxes.map((previousMailbox) =>
                            previousMailbox.id === mailbox.id
                                ? mailbox
                                : previousMailbox,
                        );
                    }
                    return previousMailboxes;
                },
            );

            // Invalidate summary to ensure it reflects any status changes
            queryClient.invalidateQueries({
                queryKey: mailboxApi.all._ctx.summary.queryKey,
                exact: true,
            });
        },
    });
}

export function useTestSMTP() {
    return useMutation({
        mutationFn: (body: ConnectMailboxBody) => {
            return apiClient.post<MailboxRow, ConnectMailboxBody>(
                "/mailboxes/verify/smtp",
                body,
            );
        },
        onSuccess: () => {
            toast.success("SMTP connection verified");
        },
    });
}

export function useTestIMAP() {
    return useMutation({
        mutationFn: (body: ConnectMailboxBody) => {
            return apiClient.post<MailboxRow, ConnectMailboxBody>(
                "/mailboxes/verify/imap",
                body,
            );
        },
        onSuccess: () => {
            toast.success("IMAP connection verified");
        },
    });
}

export function useBulkDeleteMailboxes() {
    return useMutation({
        mutationFn: async (mailboxIds: string[]) => {
            // Use the new bulk delete API endpoint
            const response = await apiClient.post<{
                successful: number;
                failed: number;
                deletedMailboxIds: string[];
            }>("/mailboxes/bulk-delete", { mailboxIds });

            return response;
        },
        onSuccess: (result) => {
            // Update the summary query data if it exists
            queryClient.setQueryData(
                mailboxApi.all._ctx.summary.queryKey,
                (previousSummary: unknown) => {
                    if (
                        previousSummary &&
                        typeof previousSummary === "object" &&
                        "total" in previousSummary
                    ) {
                        const summary = previousSummary as { total: number };
                        return {
                            ...previousSummary,
                            total: Math.max(
                                0,
                                summary.total - result.successful,
                            ),
                        };
                    }
                    return previousSummary;
                },
            );

            // Invalidate specific mailbox queries that need to be refreshed
            queryClient.invalidateQueries({
                queryKey: ["mailboxes", "all", "paginated"],
                exact: false,
            });

            queryClient.invalidateQueries({
                queryKey: ["mailboxes", "all", "summary"],
                exact: false,
            });

            queryClient.invalidateQueries({
                queryKey: ["mailboxes", "all", "all-for-filters"],
                exact: false,
            });

            // Remove the specific mailbox queries
            result.deletedMailboxIds.forEach((mailboxId) => {
                queryClient.removeQueries({
                    queryKey: mailboxApi.single(mailboxId).queryKey,
                    exact: true,
                });
            });

            // Invalidate related queries that might be affected by mailbox deletion
            queryClient.invalidateQueries({
                queryKey: mailboxApi.campaignMailboxDetails.queryKey,
            });

            // Invalidate campaign queries since some campaigns might have been paused
            queryClient.invalidateQueries({
                queryKey: ["campaigns"],
                exact: false,
            });

            // Invalidate seller persona queries since mailbox associations changed
            queryClient.invalidateQueries({
                queryKey: ["sellerPersonas"],
                exact: false,
            });

            toast.success(
                `Successfully deleted ${result.successful} mailbox(es)`,
            );
        },
        onError: (error) => {
            toast.error(error.message || "Failed to delete mailboxes");
        },
    });
}

export function useBulkAssignMailboxesToPersona() {
    return useMutation({
        mutationFn: async ({
            mailboxIds,
            personaId,
        }: {
            mailboxIds: string[];
            personaId: string;
        }) => {
            // Use the new bulk assign API endpoint
            const response = await apiClient.post<{
                successful: number;
                failed: number;
                assignedMailboxIds: string[];
            }>("/mailboxes/bulk-assign-persona", { mailboxIds, personaId });

            return response;
        },
        onSuccess: (result) => {
            // Invalidate mailbox queries to refresh the data
            queryClient.invalidateQueries({
                queryKey: ["mailboxes"],
                exact: false,
            });

            // Invalidate seller persona queries since mailbox associations changed
            queryClient.invalidateQueries({
                queryKey: ["sellerPersonas"],
                exact: false,
            });

            // Invalidate campaign queries since mailbox associations might affect campaigns
            queryClient.invalidateQueries({
                queryKey: ["campaigns"],
                exact: false,
            });

            toast.success(
                `Successfully assigned ${result.successful} mailbox(es) to persona`,
            );
        },
        onError: (error) => {
            toast.error(
                error.message || "Failed to assign mailboxes to persona",
            );
        },
    });
}

export function useBulkAssignIpToMailboxes() {
    return useMutation({
        mutationFn: async (
            assignments: Array<{
                mailboxId: string;
                emailProxyId: string;
            }>,
        ) => {
            // Use the new bulk IP assign API endpoint
            const response = await apiClient.post<{
                successful: number;
                failed: number;
                assignedMailboxIds: string[];
            }>("/mailboxes/bulk-assign-ip", { assignments });

            return response;
        },
        onSuccess: (result) => {
            // Invalidate mailbox queries to refresh the data
            queryClient.invalidateQueries({
                queryKey: ["mailboxes"],
                exact: false,
            });

            // Invalidate email proxies queries since assignments changed
            queryClient.invalidateQueries({
                queryKey: ["emailProxies"],
                exact: false,
            });

            toast.success(
                `Successfully assigned IPs to ${result.successful} mailbox(es)`,
            );
        },
        onError: (error) => {
            toast.error(error.message || "Failed to assign IPs to mailboxes");
        },
    });
}
