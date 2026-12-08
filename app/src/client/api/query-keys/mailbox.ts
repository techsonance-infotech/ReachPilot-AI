import apiClient from "@/client/services/api";
import {
    MailboxStatsBody,
    MailboxStatsResponse,
} from "@/common/models/api/mailboxes/stats";
import { MailboxCampaignRow, MailboxRow } from "@reachpilot-ai/db";
import type { LeadwarmEmail } from "@/server/services/leadwarm/types";
import type { MailboxDeletionContext } from "@/server/components/mailboxes/database";
import type {
    PaginatedMailboxesResult,
    MailboxFilters,
    MailboxPaginationOptions,
    MailboxSummaryStats,
} from "@/server/components/mailboxes/database";
import { createQueryKeys } from "@lukemorales/query-key-factory";

export const mailboxApi = createQueryKeys("mailboxes", {
    all: {
        queryKey: null,
        queryFn: function () {
            return apiClient.get<MailboxRow[]>("/mailboxes?all=true");
        },
        contextQueries: {
            allForFilters: {
                queryKey: ["all-for-filters"],
                queryFn: function () {
                    return apiClient.get<MailboxRow[]>("/mailboxes?all=true");
                },
            },
            paginated: (
                filters: MailboxFilters = {},
                pagination: MailboxPaginationOptions = {
                    page: 1,
                    page_size: 20,
                },
            ) => {
                return {
                    queryKey: ["paginated", filters, pagination],
                    queryFn: function () {
                        const params = new URLSearchParams();
                        params.set("page", pagination.page.toString());
                        params.set(
                            "page_size",
                            pagination.page_size.toString(),
                        );

                        if (filters.status) {
                            params.set("status", filters.status);
                        }
                        if (filters.warmup_status) {
                            params.set("warmup_status", filters.warmup_status);
                        }
                        if (filters.search) {
                            params.set("search", filters.search);
                        }

                        return apiClient.get<PaginatedMailboxesResult>(
                            `/mailboxes?${params.toString()}`,
                        );
                    },
                };
            },
            stats: (filters: MailboxStatsBody) => {
                return {
                    queryKey: ["stats", filters],
                    queryFn: function () {
                        return apiClient.post<MailboxStatsResponse>(
                            "/mailboxes/stats",
                            filters,
                        );
                    },
                };
            },
            summary: {
                queryKey: ["summary"],
                queryFn: function () {
                    return apiClient.get<MailboxSummaryStats>(
                        "/mailboxes/summary",
                    );
                },
            },
        },
    },
    single: (mailboxId: string) => ({
        queryKey: [mailboxId],
        queryFn: function () {
            return apiClient.get<MailboxRow>(`/mailboxes/${mailboxId}`);
        },
        contextQueries: {
            warmup: {
                queryKey: null,
                queryFn: function () {
                    return apiClient.get<LeadwarmEmail>(
                        `/mailboxes/${mailboxId}/warmup`,
                    );
                },
            },
            deletionContext: {
                queryKey: null,
                queryFn: function () {
                    return apiClient.get<MailboxDeletionContext>(
                        `/mailboxes/${mailboxId}/deletion-context`,
                    );
                },
            },
        },
    }),
    campaignMailboxDetails: {
        queryKey: null,
        queryFn: function () {
            return apiClient.get<MailboxCampaignRow[]>(
                "/mailboxes/campaign-mailbox",
            );
        },
    },
});

export const emailProxies = {
    all: () => ["emailProxies"] as const,
};
