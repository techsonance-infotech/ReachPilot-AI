"use client";

import React, { useState } from "react";
import { FormattedGraphileJob, JobStatus } from "./types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/client/components/ui/table";
import { Badge } from "@/client/components/ui/badge";
import { Button } from "@/client/components/ui/button";
import { Input } from "@/client/components/ui/input";
import {
  AlertTriangle,
  Clock,
  Eye,
  Play,
  RotateCw,
  Search,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { JobPayloadModal } from "./JobPayloadModal";

interface GraphileJobsTableProps {
  jobs: FormattedGraphileJob[];
  totalCount: number;
  selectedStatus: JobStatus;
  onSelectStatus: (status: JobStatus) => void;
  search: string;
  onSearchChange: (search: string) => void;
  page: number;
  onPageChange: (page: number) => void;
  pageSize: number;
  totalPages: number;
  onRetryJob: (jobId: string) => void;
  onDeleteJob: (jobId: string) => void;
  actionLoadingJobId: string | null;
}

export function GraphileJobsTable({
  jobs,
  totalCount,
  selectedStatus,
  onSelectStatus,
  search,
  onSearchChange,
  page,
  onPageChange,
  totalPages,
  onRetryJob,
  onDeleteJob,
  actionLoadingJobId,
}: GraphileJobsTableProps) {
  const [inspectJob, setInspectJob] = useState<FormattedGraphileJob | null>(
    null,
  );

  const statusTabs: { id: JobStatus; label: string }[] = [
    { id: "all", label: "All Jobs" },
    { id: "running", label: "Active" },
    { id: "pending", label: "Pending" },
    { id: "scheduled", label: "Scheduled" },
    { id: "failed", label: "Failed" },
  ];

  const getStatusBadge = (status: FormattedGraphileJob["status"]) => {
    switch (status) {
      case "running":
        return (
          <Badge className="bg-amber-950/80 text-amber-300 border-amber-800/80 flex items-center gap-1.5 font-normal">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-500"></span>
            </span>
            Running
          </Badge>
        );
      case "pending":
        return (
          <Badge className="bg-blue-950/80 text-blue-300 border-blue-800/80 flex items-center gap-1 font-normal">
            <Play className="h-3 w-3" />
            Pending
          </Badge>
        );
      case "scheduled":
        return (
          <Badge className="bg-purple-950/80 text-purple-300 border-purple-800/80 flex items-center gap-1 font-normal">
            <Clock className="h-3 w-3" />
            Scheduled
          </Badge>
        );
      case "failed":
        return (
          <Badge className="bg-red-950/80 text-red-300 border-red-800/80 flex items-center gap-1 font-normal">
            <AlertTriangle className="h-3 w-3" />
            Failed
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-4">
      {/* Search and Filters Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Status Tabs */}
        <div className="flex flex-wrap gap-1.5 rounded-lg bg-zinc-900/90 p-1 border border-zinc-800/80">
          {statusTabs.map((tab) => {
            const isActive = selectedStatus === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  onSelectStatus(tab.id);
                  onPageChange(1);
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                  isActive
                    ? "bg-zinc-800 text-white shadow-sm ring-1 ring-zinc-700"
                    : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <Input
            type="text"
            placeholder="Search task, key, or payload..."
            value={search}
            onChange={(e) => {
              onSearchChange(e.target.value);
              onPageChange(1);
            }}
            className="pl-9 bg-zinc-900 border-zinc-800 text-xs text-white placeholder:text-zinc-500 focus-visible:ring-zinc-700"
          />
        </div>
      </div>

      {/* Jobs Table */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-zinc-950/80 border-b border-zinc-800">
            <TableRow className="hover:bg-transparent border-zinc-800">
              <TableHead className="w-20 text-zinc-400 font-medium text-xs">
                ID
              </TableHead>
              <TableHead className="text-zinc-400 font-medium text-xs">
                Task Identifier
              </TableHead>
              <TableHead className="text-zinc-400 font-medium text-xs">
                Queue / Key
              </TableHead>
              <TableHead className="text-zinc-400 font-medium text-xs text-center">
                Attempts
              </TableHead>
              <TableHead className="text-zinc-400 font-medium text-xs">
                Status
              </TableHead>
              <TableHead className="text-zinc-400 font-medium text-xs">
                Scheduled For
              </TableHead>
              <TableHead className="text-zinc-400 font-medium text-xs text-right">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {jobs.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={7}
                  className="py-12 text-center text-zinc-500 text-sm"
                >
                  No jobs found matching the selected filters.
                </TableCell>
              </TableRow>
            ) : (
              jobs.map((job) => {
                const isLoading = actionLoadingJobId === job.id;

                return (
                  <TableRow
                    key={job.id}
                    className="border-b border-zinc-800/60 hover:bg-zinc-800/40 transition-colors"
                  >
                    <TableCell className="font-mono text-xs text-zinc-400">
                      #{job.id}
                    </TableCell>

                    <TableCell>
                      <div className="flex flex-col gap-0.5">
                        <span className="font-mono font-medium text-xs text-zinc-200">
                          {job.taskName}
                        </span>
                        {job.lockedBy && (
                          <span className="text-[11px] text-zinc-500 truncate max-w-xs">
                            locked by: {job.lockedBy}
                          </span>
                        )}
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="flex flex-col gap-0.5">
                        <span className="text-xs text-zinc-400">
                          {job.queueName || "default"}
                        </span>
                        {job.key && (
                          <span className="text-[11px] text-zinc-500 font-mono truncate max-w-[180px]">
                            {job.key}
                          </span>
                        )}
                      </div>
                    </TableCell>

                    <TableCell className="text-center font-mono text-xs text-zinc-300">
                      {job.attempts} / {job.maxAttempts}
                    </TableCell>

                    <TableCell>{getStatusBadge(job.status)}</TableCell>

                    <TableCell>
                      <div className="flex flex-col text-xs">
                        <span className="text-zinc-300">
                          {new Date(job.runAt).toLocaleTimeString()}
                        </span>
                        <span className="text-[11px] text-zinc-500">
                          {new Date(job.runAt).toLocaleDateString()}
                        </span>
                      </div>
                    </TableCell>

                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setInspectJob(job)}
                          className="h-7 px-2 text-zinc-400 hover:text-white hover:bg-zinc-800"
                          title="View Payload & Error Details"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </Button>

                        {(job.status === "failed" || job.attempts > 0) && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={isLoading}
                            onClick={() => onRetryJob(job.id)}
                            className="h-7 px-2 text-indigo-400 hover:text-indigo-300 hover:bg-indigo-950/40"
                            title="Retry Job Now"
                          >
                            <RotateCw
                              className={`h-3.5 w-3.5 ${
                                isLoading ? "animate-spin" : ""
                              }`}
                            />
                          </Button>
                        )}

                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={isLoading}
                          onClick={() => {
                            if (
                              window.confirm(
                                `Are you sure you want to delete job #${job.id}?`,
                              )
                            ) {
                              onDeleteJob(job.id);
                            }
                          }}
                          className="h-7 px-2 text-red-400 hover:text-red-300 hover:bg-red-950/40"
                          title="Delete Job"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>

        {/* Pagination Bar */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-zinc-800 px-4 py-3 bg-zinc-950/40 text-xs text-zinc-400">
            <div>
              Showing {jobs.length} of {totalCount} jobs
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => onPageChange(page - 1)}
                className="h-7 px-2 border-zinc-800 text-zinc-300 hover:bg-zinc-800 disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5 mr-1" />
                Previous
              </Button>
              <span>
                Page {page} of {totalPages}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => onPageChange(page + 1)}
                className="h-7 px-2 border-zinc-800 text-zinc-300 hover:bg-zinc-800 disabled:opacity-40"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Inspect Modal */}
      <JobPayloadModal
        job={inspectJob}
        isOpen={!!inspectJob}
        onClose={() => setInspectJob(null)}
        onRetry={onRetryJob}
      />
    </div>
  );
}
