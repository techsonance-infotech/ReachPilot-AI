"use client";

import React from "react";
import { JobStatus, QueueDashboardStats } from "./types";
import {
  Activity,
  AlertTriangle,
  Clock,
  Layers,
  PlayCircle,
  Radio,
} from "lucide-react";

export type QueueCardSelection = JobStatus | "scheduled_emails" | "sqs";

interface QueueStatsCardsProps {
  stats: QueueDashboardStats;
  selectedStatus: string;
  onSelectStatus: (status: QueueCardSelection) => void;
}

export function QueueStatsCards({
  stats,
  selectedStatus,
  onSelectStatus,
}: QueueStatsCardsProps) {
  const cards: {
    id: QueueCardSelection;
    title: string;
    count: number;
    icon: typeof Layers;
    color: string;
    bg: string;
    activeBg: string;
    description: string;
    pulse?: boolean;
  }[] = [
    {
      id: "all",
      title: "Total Jobs",
      count: stats.totalJobs,
      icon: Layers,
      color: "text-zinc-300",
      bg: "bg-zinc-800/80 border-zinc-700/60",
      activeBg: "ring-2 ring-zinc-400 bg-zinc-800",
      description: "Total background jobs in Graphile",
    },
    {
      id: "running",
      title: "Active / Running",
      count: stats.runningJobs,
      icon: PlayCircle,
      color: "text-amber-400",
      bg: "bg-amber-950/20 border-amber-900/40",
      activeBg: "ring-2 ring-amber-400 bg-amber-950/40",
      pulse: stats.runningJobs > 0,
      description: "Currently executing in worker",
    },
    {
      id: "pending",
      title: "Pending / Ready",
      count: stats.pendingJobs,
      icon: Activity,
      color: "text-blue-400",
      bg: "bg-blue-950/20 border-blue-900/40",
      activeBg: "ring-2 ring-blue-400 bg-blue-950/40",
      description: "Ready to run immediately",
    },
    {
      id: "scheduled_emails",
      title: "Scheduled Emails",
      count: stats.scheduledEmailsCount || 0,
      icon: Clock,
      color: "text-purple-400",
      bg: "bg-purple-950/20 border-purple-900/40",
      activeBg: "ring-2 ring-purple-400 bg-purple-950/40",
      description: "Upcoming campaign emails in queue",
    },
    {
      id: "failed",
      title: "Failed",
      count: stats.failedJobs,
      icon: AlertTriangle,
      color: "text-red-400",
      bg: "bg-red-950/20 border-red-900/40",
      activeBg: "ring-2 ring-red-400 bg-red-950/40",
      description: "Errored or exceeded max attempts",
    },
    {
      id: "sqs",
      title: "SQS Messages",
      count: stats.totalSqsMessages,
      icon: Radio,
      color: "text-emerald-400",
      bg: "bg-emerald-950/20 border-emerald-900/40",
      activeBg: "ring-2 ring-emerald-400 bg-emerald-950/40",
      description: "Total messages across SQS queues",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
      {cards.map((card) => {
        const Icon = card.icon;
        const isSelected = selectedStatus === card.id;

        return (
          <button
            key={card.id}
            type="button"
            onClick={() => onSelectStatus(card.id)}
            className={`group relative flex flex-col justify-between rounded-xl border p-4 text-left transition-all duration-200 hover:scale-[1.02] ${
              card.bg
            } ${isSelected ? card.activeBg : ""}`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-400">
                {card.title}
              </span>
              <Icon
                className={`h-4 w-4 ${card.color} ${
                  card.pulse ? "animate-pulse" : ""
                }`}
              />
            </div>
            <div className="mt-3">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold tracking-tight text-white">
                  {card.count}
                </span>
                {card.pulse && (
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75"></span>
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-500"></span>
                  </span>
                )}
              </div>
              <p className="mt-1 truncate text-[11px] text-zinc-500">
                {card.description}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
