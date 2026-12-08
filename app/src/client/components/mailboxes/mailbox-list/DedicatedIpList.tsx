import React from "react";
import { EmailProxyRow, emailProxyStatus } from "@reachpilot-ai/db";
import Link from "next/link";
import { PlusCircle, Server, Globe } from "lucide-react";
import { Badge } from "@/client/components/common/badge";
import { cn } from "@/client/utils/cn";

type DedicatedIpListProps = {
  dedicatedIps: EmailProxyRow[];
};

const statusBadgeColor = {
  [emailProxyStatus.Values.Pending]: "bg-yellow-500",
  [emailProxyStatus.Values.Active]: "bg-blue-500",
  [emailProxyStatus.Values.Failed]: "bg-red-500",
  [emailProxyStatus.Values.Creating]: "bg-blue-500",
};

export function DedicatedIpList({ dedicatedIps }: DedicatedIpListProps) {
  return (
    <div className="rounded-2xl border border-white/[0.03] bg-[radial-gradient(circle_at_30%_20%,rgba(25,25,28,0.95),rgba(12,12,14,0.98))] p-6 shadow-[0_15px_35px_rgba(0,0,0,0.9)] backdrop-blur-[10px]">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-purple-500/20 bg-purple-500/10 text-purple-500">
            <Server className="h-5 w-5" />
          </div>
          <h2 className="text-lg font-semibold text-white">Dedicated IPs</h2>
        </div>
        <Link href="/settings/pricing">
          <button className="flex items-center gap-2 rounded-lg bg-blue-500/10 px-3 py-2 text-sm text-blue-400 transition-colors hover:bg-blue-500/20 hover:text-blue-300">
            <PlusCircle className="h-4 w-4" />
            <span>Purchase IP</span>
          </button>
        </Link>
      </div>

      <div className="space-y-3">
        {dedicatedIps.length === 0 ? (
          <div className="flex items-center gap-3 rounded-lg border border-white/[0.05] bg-white/[0.02] p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-500/20 bg-gray-500/10">
              <Globe className="h-5 w-5 text-gray-400" />
            </div>
            <div>
              <div className="text-sm font-medium text-white">
                No dedicated IPs
              </div>
              <div className="text-xs text-gray-400">
                Purchase a dedicated IP to improve deliverability
              </div>
            </div>
          </div>
        ) : (
          dedicatedIps.map((ip) => (
            <div
              key={ip.id}
              className="flex items-center justify-between rounded-lg border border-white/[0.05] bg-white/[0.02] p-4 transition-colors hover:bg-white/[0.04]">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-purple-500/20 bg-purple-500/10">
                  <Globe className="h-5 w-5 text-purple-400" />
                </div>
                <div>
                  <div className="font-mono text-sm font-medium text-white">
                    {ip.ip_address || "No IP address assigned"}
                  </div>
                  <div className="text-xs text-gray-400">
                    Dedicated IP Address
                  </div>
                </div>
              </div>
              <Badge
                className={cn(
                  "text-xs font-medium",
                  statusBadgeColor[ip.status],
                )}>
                {ip.status}
              </Badge>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
