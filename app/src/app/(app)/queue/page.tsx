"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  FormattedGraphileJob,
  JobStatus,
  QueueDashboardApiResponse,
  QueueDashboardStats,
  SqsQueueInfo,
  ScheduledCampaignEmail,
} from "@/client/components/queue/types";
import { QueueStatsCards } from "@/client/components/queue/QueueStatsCards";
import { GraphileJobsTable } from "@/client/components/queue/GraphileJobsTable";
import { SqsQueuesTable } from "@/client/components/queue/SqsQueuesTable";
import { ScheduledEmailsTable } from "@/client/components/queue/ScheduledEmailsTable";
import { Button } from "@/client/components/ui/button";
import {
  RotateCw,
  Layers,
  Radio,
  Server,
  AlertCircle,
  Mail,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default function QueueDashboardPage() {
  const [activeTab, setActiveTab] = useState<"graphile" | "scheduled_emails" | "sqs">("graphile");
  const [selectedStatus, setSelectedStatus] = useState<JobStatus>("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 50;

  const [stats, setStats] = useState<QueueDashboardStats>({
    totalJobs: 0,
    runningJobs: 0,
    pendingJobs: 0,
    scheduledJobs: 0,
    failedJobs: 0,
    totalSqsMessages: 0,
    scheduledEmailsCount: 0,
  });

  const [jobs, setJobs] = useState<FormattedGraphileJob[]>([]);
  const [totalJobsCount, setTotalJobsCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [sqsQueues, setSqsQueues] = useState<SqsQueueInfo[]>([]);
  const [scheduledEmails, setScheduledEmails] = useState<ScheduledCampaignEmail[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [actionLoadingJobId, setActionLoadingJobId] = useState<string | null>(
    null,
  );
  const [autoRefreshInterval, setAutoRefreshInterval] = useState<number>(5); // seconds, 0 = off
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchDashboardData = useCallback(
    async (isManual = false) => {
      if (isManual) {
        setIsLoading(true);
      }
      try {
        const queryParams = new URLSearchParams();
        if (selectedStatus !== "all") {
          queryParams.set("status", selectedStatus);
        }
        if (search.trim()) {
          queryParams.set("search", search.trim());
        }
        queryParams.set("page", String(page));
        queryParams.set("pageSize", String(pageSize));

        const res = await fetch(`/api/queue?${queryParams.toString()}`);
        const data: QueueDashboardApiResponse = await res.json();

        if (data.success && data.data) {
          setStats(data.data.stats);
          setJobs(data.data.jobs);
          setTotalJobsCount(data.data.totalJobsCount);
          setTotalPages(data.data.totalPages || 1);
          setSqsQueues(data.data.sqsQueues || []);
          setScheduledEmails(data.data.scheduledEmails || []);
          setErrorMessage(null);
        } else {
          setErrorMessage(data.error || "Failed to load queue data");
        }
      } catch (err) {
        setErrorMessage(
          err instanceof Error ? err.message : "Network error fetching queue data",
        );
      } finally {
        setIsLoading(false);
      }
    },
    [selectedStatus, search, page],
  );

  useEffect(() => {
    fetchDashboardData(true);
  }, [fetchDashboardData]);

  // Auto-refresh interval
  useEffect(() => {
    if (autoRefreshInterval <= 0) {
      return;
    }

    const timer = setInterval(() => {
      fetchDashboardData(false);
    }, autoRefreshInterval * 1000);

    return () => clearInterval(timer);
  }, [autoRefreshInterval, fetchDashboardData]);

  const handleRetryJob = async (jobId: string) => {
    setActionLoadingJobId(jobId);
    try {
      const res = await fetch(`/api/queue/jobs/${jobId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "retry" }),
      });
      const result = await res.json();
      if (result.success) {
        await fetchDashboardData(false);
      } else {
        alert(`Failed to retry job: ${result.error || "Unknown error"}`);
      }
    } catch (err) {
      alert(`Error retrying job: ${err instanceof Error ? err.message : "Network error"}`);
    } finally {
      setActionLoadingJobId(null);
    }
  };

  const handleDeleteJob = async (jobId: string) => {
    setActionLoadingJobId(jobId);
    try {
      const res = await fetch(`/api/queue/jobs/${jobId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "delete" }),
      });
      const result = await res.json();
      if (result.success) {
        await fetchDashboardData(false);
      } else {
        alert(`Failed to delete job: ${result.error || "Unknown error"}`);
      }
    } catch (err) {
      alert(`Error deleting job: ${err instanceof Error ? err.message : "Network error"}`);
    } finally {
      setActionLoadingJobId(null);
    }
  };

  return (
    <div className="min-h-screen p-6 md:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-zinc-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-indigo-500/10 p-2.5 border border-indigo-500/20">
            <Server className="h-6 w-6 text-indigo-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
              Queue Monitor
              <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-950/80 text-emerald-400 border border-emerald-800/60 font-normal">
                Live
              </span>
            </h1>
            <p className="text-xs text-zinc-400">
              Inspect PostgreSQL Graphile Worker tasks and AWS/LocalStack SQS queues
            </p>
          </div>
        </div>

        {/* Controls: Auto-refresh & Manual Refresh */}
        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          {/* Auto Refresh Select */}
          <div className="flex items-center gap-1.5 text-xs text-zinc-400 bg-zinc-900 border border-zinc-800 rounded-lg px-2.5 py-1.5">
            <span>Auto:</span>
            <select
              value={autoRefreshInterval}
              onChange={(e) => setAutoRefreshInterval(Number(e.target.value))}
              className="bg-transparent text-white text-xs outline-none cursor-pointer"
            >
              <option value={0} className="bg-zinc-900 text-white">
                Off
              </option>
              <option value={3} className="bg-zinc-900 text-white">
                3s
              </option>
              <option value={5} className="bg-zinc-900 text-white">
                5s
              </option>
              <option value={10} className="bg-zinc-900 text-white">
                10s
              </option>
            </select>
          </div>

          {/* Refresh Button */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => fetchDashboardData(true)}
            disabled={isLoading}
            className="h-8 border-zinc-800 bg-zinc-900 text-zinc-200 hover:bg-zinc-800 hover:text-white"
          >
            <RotateCw
              className={`h-3.5 w-3.5 mr-1.5 text-zinc-400 ${
                isLoading ? "animate-spin" : ""
              }`}
            />
            Refresh
          </Button>
        </div>
      </div>

      {/* Error alert if any */}
      {errorMessage && (
        <div className="rounded-lg bg-red-950/40 border border-red-900/60 p-3 flex items-center gap-2 text-xs text-red-300">
          <AlertCircle className="h-4 w-4 text-red-400 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Metrics Bar */}
      <QueueStatsCards
        stats={stats}
        selectedStatus={
          activeTab === "scheduled_emails"
            ? "scheduled_emails"
            : activeTab === "sqs"
            ? "sqs"
            : selectedStatus
        }
        onSelectStatus={(status) => {
          if (status === "sqs") {
            setActiveTab("sqs");
          } else if (status === "scheduled_emails") {
            setActiveTab("scheduled_emails");
          } else {
            setActiveTab("graphile");
            setSelectedStatus(status);
            setPage(1);
          }
        }}
      />

      {/* Main View Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-zinc-800 pb-2">
        <button
          type="button"
          onClick={() => setActiveTab("graphile")}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
            activeTab === "graphile"
              ? "bg-zinc-800 text-white shadow-sm ring-1 ring-zinc-700"
              : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40"
          }`}
        >
          <Layers className="h-3.5 w-3.5 text-indigo-400" />
          <span>Graphile Worker Jobs</span>
          <span className="ml-1 text-[11px] px-1.5 py-0.2 rounded-full bg-zinc-700/60 text-zinc-300">
            {stats.totalJobs}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("scheduled_emails")}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
            activeTab === "scheduled_emails"
              ? "bg-zinc-800 text-white shadow-sm ring-1 ring-zinc-700"
              : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40"
          }`}
        >
          <Mail className="h-3.5 w-3.5 text-purple-400" />
          <span>Scheduled Campaign Emails</span>
          <span className="ml-1 text-[11px] px-1.5 py-0.2 rounded-full bg-purple-900/60 text-purple-300 border border-purple-800/50">
            {stats.scheduledEmailsCount || scheduledEmails.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("sqs")}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
            activeTab === "sqs"
              ? "bg-zinc-800 text-white shadow-sm ring-1 ring-zinc-700"
              : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40"
          }`}
        >
          <Radio className="h-3.5 w-3.5 text-emerald-400" />
          <span>AWS / LocalStack SQS</span>
          <span className="ml-1 text-[11px] px-1.5 py-0.2 rounded-full bg-zinc-700/60 text-zinc-300">
            {sqsQueues.length}
          </span>
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === "graphile" ? (
        <GraphileJobsTable
          jobs={jobs}
          totalCount={totalJobsCount}
          selectedStatus={selectedStatus}
          onSelectStatus={setSelectedStatus}
          search={search}
          onSearchChange={setSearch}
          page={page}
          onPageChange={setPage}
          pageSize={pageSize}
          totalPages={totalPages}
          onRetryJob={handleRetryJob}
          onDeleteJob={handleDeleteJob}
          actionLoadingJobId={actionLoadingJobId}
        />
      ) : activeTab === "scheduled_emails" ? (
        <ScheduledEmailsTable
          emails={scheduledEmails}
          totalCount={stats.scheduledEmailsCount || scheduledEmails.length}
        />
      ) : (
        <SqsQueuesTable queues={sqsQueues} />
      )}
    </div>
  );
}
