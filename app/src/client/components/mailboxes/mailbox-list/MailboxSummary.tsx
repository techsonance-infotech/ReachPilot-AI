"use client";

import { Mail, Wifi, WifiOff, Flame } from "lucide-react";
import type { MailboxSummaryStats } from "@/server/components/mailboxes/database";

interface MailboxSummaryProps {
  summary?: MailboxSummaryStats;
  isLoading?: boolean;
}

export function MailboxSummary({ summary, isLoading }: MailboxSummaryProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-4 rounded-lg border border-zinc-800 bg-zinc-900/50 p-4 md:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="flex animate-pulse items-center gap-3 rounded-lg border border-zinc-700/50 bg-zinc-800/50 p-3">
            <div className="rounded-lg bg-zinc-700/50 p-2">
              <div className="h-5 w-5 rounded bg-zinc-600/50"></div>
            </div>
            <div className="flex flex-col gap-1">
              <div className="h-6 w-12 rounded bg-zinc-600/50"></div>
              <div className="h-3 w-16 rounded bg-zinc-600/50"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Use summary data if available, otherwise show empty stats
  const totalCount = summary?.total || 0;
  const connectedCount = summary?.connected || 0;
  const disconnectedCount = summary?.disconnected || 0;
  const warmingCount = summary?.warming || 0;

  const stats = [
    {
      label: "Total Mailboxes",
      value: totalCount,
      icon: Mail,
      color: "text-blue-400",
      bgColor: "bg-blue-400/10",
    },
    {
      label: "Connected",
      value: connectedCount,
      icon: Wifi,
      color: "text-green-400",
      bgColor: "bg-green-400/10",
    },
    {
      label: "Disconnected",
      value: disconnectedCount,
      icon: WifiOff,
      color: "text-red-400",
      bgColor: "bg-red-400/10",
    },
    {
      label: "Warming Up",
      value: warmingCount,
      icon: Flame,
      color: "text-orange-400",
      bgColor: "bg-orange-400/10",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 rounded-lg border border-zinc-800 bg-zinc-900/50 p-4 md:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.label}
            className="flex items-center gap-3 rounded-lg border border-zinc-700/50 bg-zinc-800/50 p-3">
            <div className={`rounded-lg p-2 ${stat.bgColor}`}>
              <Icon className={`h-5 w-5 ${stat.color}`} />
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-bold text-white">
                {stat.value}
              </span>
              <span className="text-sm text-zinc-400">{stat.label}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
