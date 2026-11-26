"use client";

import React from "react";
import { SqsQueueInfo } from "./types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/client/components/ui/table";
import { Badge } from "@/client/components/ui/badge";
import { Radio, CheckCircle, Activity, AlertCircle } from "lucide-react";

interface SqsQueuesTableProps {
  queues: SqsQueueInfo[];
}

export function SqsQueuesTable({ queues }: SqsQueuesTableProps) {
  const getQueueStatus = (queue: SqsQueueInfo) => {
    const total =
      queue.approximateNumberOfMessages +
      queue.approximateNumberOfMessagesNotVisible +
      queue.approximateNumberOfMessagesDelayed;

    if (queue.approximateNumberOfMessagesNotVisible > 0) {
      return (
        <Badge className="bg-emerald-950/80 text-emerald-300 border-emerald-800/80 flex items-center gap-1 font-normal">
          <Activity className="h-3 w-3 animate-pulse" />
          Processing
        </Badge>
      );
    }

    if (total > 50) {
      return (
        <Badge className="bg-amber-950/80 text-amber-300 border-amber-800/80 flex items-center gap-1 font-normal">
          <AlertCircle className="h-3 w-3" />
          Backlogged
        </Badge>
      );
    }

    if (total > 0) {
      return (
        <Badge className="bg-blue-950/80 text-blue-300 border-blue-800/80 flex items-center gap-1 font-normal">
          Queued
        </Badge>
      );
    }

    return (
      <Badge className="bg-zinc-800 text-zinc-400 border-zinc-700/60 flex items-center gap-1 font-normal">
        <CheckCircle className="h-3 w-3 text-zinc-500" />
        Idle
      </Badge>
    );
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-zinc-800 bg-zinc-950/60 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Radio className="h-4 w-4 text-emerald-400" />
            <h3 className="text-sm font-semibold text-white">
              AWS / LocalStack SQS Queues
            </h3>
          </div>
          <span className="text-xs text-zinc-400">
            {queues.length} {queues.length === 1 ? "queue" : "queues"} detected
          </span>
        </div>

        <Table>
          <TableHeader className="bg-zinc-950/40 border-b border-zinc-800">
            <TableRow className="hover:bg-transparent border-zinc-800">
              <TableHead className="text-zinc-400 font-medium text-xs">
                Queue Name
              </TableHead>
              <TableHead className="text-zinc-400 font-medium text-xs text-center">
                Available
              </TableHead>
              <TableHead className="text-zinc-400 font-medium text-xs text-center">
                In Flight (Processing)
              </TableHead>
              <TableHead className="text-zinc-400 font-medium text-xs text-center">
                Delayed
              </TableHead>
              <TableHead className="text-zinc-400 font-medium text-xs text-center">
                Total Messages
              </TableHead>
              <TableHead className="text-zinc-400 font-medium text-xs text-right">
                Status
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {queues.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={6}
                  className="py-12 text-center text-zinc-500 text-sm"
                >
                  No active SQS queues found on the configured endpoint.
                </TableCell>
              </TableRow>
            ) : (
              queues.map((q) => {
                const total =
                  q.approximateNumberOfMessages +
                  q.approximateNumberOfMessagesNotVisible +
                  q.approximateNumberOfMessagesDelayed;

                return (
                  <TableRow
                    key={q.url}
                    className="border-b border-zinc-800/60 hover:bg-zinc-800/40 transition-colors"
                  >
                    <TableCell>
                      <div className="flex flex-col gap-0.5">
                        <span className="font-mono font-medium text-xs text-zinc-200">
                          {q.name}
                        </span>
                        <span className="text-[11px] text-zinc-500 font-mono truncate max-w-sm">
                          {q.url}
                        </span>
                      </div>
                    </TableCell>

                    <TableCell className="text-center font-mono text-xs">
                      <span
                        className={
                          q.approximateNumberOfMessages > 0
                            ? "text-blue-300 font-semibold"
                            : "text-zinc-500"
                        }
                      >
                        {q.approximateNumberOfMessages}
                      </span>
                    </TableCell>

                    <TableCell className="text-center font-mono text-xs">
                      <span
                        className={
                          q.approximateNumberOfMessagesNotVisible > 0
                            ? "text-emerald-300 font-semibold"
                            : "text-zinc-500"
                        }
                      >
                        {q.approximateNumberOfMessagesNotVisible}
                      </span>
                    </TableCell>

                    <TableCell className="text-center font-mono text-xs">
                      <span
                        className={
                          q.approximateNumberOfMessagesDelayed > 0
                            ? "text-purple-300 font-semibold"
                            : "text-zinc-500"
                        }
                      >
                        {q.approximateNumberOfMessagesDelayed}
                      </span>
                    </TableCell>

                    <TableCell className="text-center font-mono text-xs font-semibold text-zinc-200">
                      {total}
                    </TableCell>

                    <TableCell className="text-right">
                      {getQueueStatus(q)}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
