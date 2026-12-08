"use client";

import { mailboxApi } from "@/client/api/query-keys/mailbox";
import { mailboxProvider, MailboxRow } from "@reachpilot-ai/db";
import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useMemo, useCallback } from "react";
import toast from "react-hot-toast";
import { Loader2, MailX, Settings } from "lucide-react";
import { MailboxTipCard } from "./MailboxTipCard";
import { DedicatedIpList } from "./DedicatedIpList";
import { emailProxiesApi } from "@/client/api/query-keys/emailProxies";
import { MailboxItem } from "@/client/components/mailboxes/mailbox-list/MailboxItem";
import { useUpdateMailbox } from "@/client/api/mutations/mailbox";
import { EmailLimitsSettings } from "./EmailLimitsSettings";
import { MailboxFilters } from "./MailboxFilters";
import { MailboxSummary } from "./MailboxSummary";
import type {
  MailboxFilters as MailboxFiltersType,
  MailboxPaginationOptions,
} from "@/server/components/mailboxes/database";

export function MailboxList() {
  const router = useRouter();

  // Get mailbox summary stats
  const { data: mailboxSummary, isLoading: isSummaryLoading } = useQuery({
    ...mailboxApi.all._ctx.summary,
    // Cache for 2 minutes since summary data changes less frequently
    staleTime: 2 * 60 * 1000,
  });

  // State for filters and pagination
  const [filters, setFilters] = useState<MailboxFiltersType>({});

  // Memoize filters to prevent unnecessary re-renders
  const memoizedFilters = useMemo(() => filters, [filters]);
  const [pagination, setPagination] = useState<MailboxPaginationOptions>({
    page: 1,
    page_size: 10,
  });

  // Ensure pagination values are always valid (memoized to prevent unnecessary re-renders)
  const safePagination = useMemo<MailboxPaginationOptions>(
    () => ({
      page: Math.max(1, pagination.page || 1),
      page_size: Math.max(1, pagination.page_size || 10),
    }),
    [pagination.page, pagination.page_size],
  );

  // Query for paginated mailboxes with filters
  const {
    data: paginatedMailboxes,
    isLoading,
    error,
    isFetching,
  } = useQuery({
    ...mailboxApi.all._ctx.paginated(memoizedFilters, safePagination),
    // Keep previous data while loading new data to prevent layout shifts
    placeholderData: (previousData) => previousData,
    // Cache for 5 minutes
    staleTime: 5 * 60 * 1000,
  });

  // Show loading state for table content when fetching new data
  const isTableLoading = isLoading || isFetching;

  // Query for mailbox stats
  const { data: mailboxStats, isLoading: isLoadingStats } = useQuery(
    mailboxApi.all._ctx.stats({
      start_time: dayjs().startOf("day").toISOString(),
      end_time: dayjs().endOf("day").toISOString(),
    }),
  );

  const { data: emailProxies = [] } = useQuery(emailProxiesApi.all);

  const [reconnectLoadingMailbox, setReconnectLoadingMailbox] = useState<
    string | null
  >(null);
  const updateMailboxMutation = useUpdateMailbox();

  // Handle filter changes
  const handleFiltersChange = (newFilters: MailboxFiltersType) => {
    setFilters(newFilters);
    setPagination((prev) => ({ ...prev, page: 1 })); // Reset to first page when filters change
  };

  // Handle pagination changes
  const handlePaginationChange = (newPagination: MailboxPaginationOptions) => {
    setPagination(newPagination);
  };

  // Clear all filters
  const handleClearFilters = () => {
    setFilters({});
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handleChangeEmailProxy = useCallback(
    async (mailboxId: string, emailProxyId: string | null) => {
      await updateMailboxMutation.mutateAsync({
        id: mailboxId,
        email_proxy_id: emailProxyId,
      });
    },
    [updateMailboxMutation],
  );

  const onClickReconnectAccount = useCallback(
    async (mailbox: MailboxRow) => {
      setReconnectLoadingMailbox(mailbox.id);
      if (
        mailbox.provider === mailboxProvider.Values.custom ||
        mailbox.provider === mailboxProvider.Values.gmail ||
        mailbox.provider === mailboxProvider.Values.outlook
      ) {
        router.push(`/mailboxes/${mailbox.id}/edit`);
        return;
      }
      if (mailbox.provider === mailboxProvider.Values.gmail_api) {
        return signIn("google", { redirect: true });
      }
      if (mailbox.provider === mailboxProvider.Values.outlook_api) {
        return signIn("azure-ad", { redirect: true });
      }

      toast.error("The provider for this mailbox is not supported");
    },
    [setReconnectLoadingMailbox, router],
  );

  // Memoized mailbox items for DataTable
  const mailboxItems = useMemo(() => {
    if (!paginatedMailboxes?.data) {
      return [];
    }

    return paginatedMailboxes.data.map((mailbox) => (
      <div
        key={mailbox.id}
        className="relative isolate overflow-hidden rounded-2xl border border-white/[0.03] bg-[radial-gradient(circle_at_30%_20%,rgba(25,25,28,0.95),rgba(12,12,14,0.98))] p-6 shadow-[0_15px_35px_rgba(0,0,0,0.9)] backdrop-blur-[10px] transition-all duration-300 hover:shadow-[0_20px_40px_rgba(0,0,0,0.95)]">
        <MailboxItem
          mailbox={mailbox}
          isLoadingEmailSentToday={isLoadingStats}
          emailsSentToday={mailboxStats?.data?.[mailbox.id]?.emails_sent ?? 0}
          onClickReconnectAccount={onClickReconnectAccount}
          reconnectLoadingMailbox={reconnectLoadingMailbox}
          dedicatedIps={emailProxies}
          onChangeEmailProxy={handleChangeEmailProxy}
          updateLoading={
            updateMailboxMutation.isPending &&
            updateMailboxMutation.variables?.id === mailbox.id
          }
        />
      </div>
    ));
  }, [
    paginatedMailboxes?.data,
    isLoadingStats,
    mailboxStats,
    emailProxies,
    reconnectLoadingMailbox,
    updateMailboxMutation.isPending,
    updateMailboxMutation.variables?.id,
    onClickReconnectAccount,
    handleChangeEmailProxy,
  ]);

  // Show loading while paginated query is initially loading
  if (isLoading) {
    return <Loader2 className="mx-auto h-8 w-8 animate-spin" />;
  }

  // Show error if paginated query failed
  if (error) {
    return (
      <div className="py-8 text-center">
        <div className="mb-2 text-red-400">Failed to load mailboxes</div>
        <div className="text-sm text-zinc-400">
          There was an error loading the mailbox data. Please try refreshing the
          page.
        </div>
      </div>
    );
  }

  // Show "no mailboxes" only if we have summary data and total is 0
  if (mailboxSummary && mailboxSummary.total === 0) {
    return (
      <div className="space-y-6">
        <div className="text-muted-foreground text-center text-lg">
          <div className="bg-foreground/10 mx-auto flex h-12 w-12 items-center justify-center rounded-full">
            <MailX className="h-6 w-6" />
          </div>
          <div className="text-foreground mt-4">No mailboxes found</div>
          <p className="text-muted-foreground mt-2 text-sm">
            Add a new mailbox to get started
          </p>
        </div>
        <DedicatedIpList dedicatedIps={emailProxies} />

        <div className="mb-8 rounded-2xl border border-white/[0.03] bg-[radial-gradient(circle_at_30%_20%,rgba(25,25,28,0.95),rgba(12,12,14,0.98))] p-6 shadow-[0_15px_35px_rgba(0,0,0,0.9)] backdrop-blur-[10px]">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-500/20 bg-blue-500/10 text-blue-500">
              <Settings className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-semibold text-white">Email Limits</h2>
          </div>
          <EmailLimitsSettings />
        </div>

        <MailboxTipCard />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Statistics */}
      <MailboxSummary summary={mailboxSummary} isLoading={isSummaryLoading} />

      {/* Filters */}
      <MailboxFilters
        filters={filters}
        onFiltersChange={handleFiltersChange}
        onClearFilters={handleClearFilters}
      />

      {/* Mailbox List */}
      <div className="relative space-y-6">
        {paginatedMailboxes && paginatedMailboxes.data?.length ? (
          <>
            {/* Loading overlay for table updates */}
            {isTableLoading && (
              <div className="absolute inset-0 z-10 flex items-center justify-center rounded-lg bg-zinc-900/50 backdrop-blur-sm">
                <div className="flex items-center gap-2 text-zinc-300">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Loading...</span>
                </div>
              </div>
            )}
            {mailboxItems}

            {/* Custom Pagination */}
            {paginatedMailboxes.total_pages > 1 && (
              <div className="mt-6 flex items-center justify-between">
                <div className="text-sm text-zinc-400">
                  Showing{" "}
                  {(safePagination.page - 1) * safePagination.page_size + 1} to{" "}
                  {Math.min(
                    safePagination.page * safePagination.page_size,
                    paginatedMailboxes.total,
                  )}{" "}
                  of {paginatedMailboxes.total} mailboxes
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      handlePaginationChange({
                        ...pagination,
                        page: pagination.page - 1,
                      })
                    }
                    disabled={safePagination.page <= 1}
                    className="rounded-md bg-zinc-800 px-3 py-2 text-sm text-zinc-200 hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50">
                    Previous
                  </button>
                  <span className="rounded-md bg-zinc-700 px-3 py-2 text-sm text-zinc-200">
                    Page {safePagination.page} of{" "}
                    {paginatedMailboxes.total_pages}
                  </span>
                  <button
                    onClick={() =>
                      handlePaginationChange({
                        ...pagination,
                        page: pagination.page + 1,
                      })
                    }
                    disabled={
                      safePagination.page >= paginatedMailboxes.total_pages
                    }
                    className="rounded-md bg-zinc-800 px-3 py-2 text-sm text-zinc-200 hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50">
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="py-8 text-center">
            <div className="text-zinc-400">No mailboxes match your filters</div>
            <button
              onClick={handleClearFilters}
              className="mt-2 text-sm text-blue-400 hover:text-blue-300">
              Clear filters to see all mailboxes
            </button>
          </div>
        )}
      </div>

      <DedicatedIpList dedicatedIps={emailProxies} />
      <div className="mb-8 rounded-2xl border border-white/[0.03] bg-[radial-gradient(circle_at_30%_20%,rgba(25,25,28,0.95),rgba(12,12,14,0.98))] p-6 shadow-[0_15px_35px_rgba(0,0,0,0.9)] backdrop-blur-[10px]">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-500/20 bg-blue-500/10 text-blue-500">
            <Settings className="h-5 w-5" />
          </div>
          <h2 className="text-lg font-semibold text-white">Email Limits</h2>
        </div>
        <EmailLimitsSettings />
      </div>
      <MailboxTipCard />
    </div>
  );
}
