"use client";

import React from "react";
import { ScheduledCampaignEmail } from "./types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/client/components/ui/table";
import { Badge } from "@/client/components/ui/badge";
import { Clock, Mail } from "lucide-react";

interface ScheduledEmailsTableProps {
  emails: ScheduledCampaignEmail[];
  totalCount: number;
}

function formatRelativeTime(dateString: string): string {
  try {
    const target = new Date(dateString);
    const now = new Date();
    const diffMs = target.getTime() - now.getTime();
    if (diffMs <= 0) {
      return "Due right now";
    }
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);

    if (diffMin < 1) {
      return `in ${diffSec}s`;
    }
    if (diffMin < 60) {
      return `in ${diffMin}m`;
    }
    return `in ${diffHour}h ${diffMin % 60}m`;
  } catch {
    return dateString;
  }
}

function formatExactTime(dateString: string): string {
  try {
    const date = new Date(dateString);
    return date.toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  } catch {
    return dateString;
  }
}

export function ScheduledEmailsTable({
  emails,
  totalCount,
}: ScheduledEmailsTableProps) {
  return (
    <div className="space-y-4">
      {/* Table Header Info */}
      <div className="flex items-center justify-between">
        <div className="text-xs text-zinc-400">
          Showing <span className="text-zinc-200 font-medium">{emails.length}</span> of{" "}
          <span className="text-zinc-200 font-medium">{totalCount}</span> upcoming scheduled campaign emails
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-zinc-900/70 border-b border-zinc-800">
            <TableRow className="hover:bg-transparent border-zinc-800">
              <TableHead className="w-12 text-zinc-400 text-xs">#</TableHead>
              <TableHead className="text-zinc-400 text-xs">Recipient</TableHead>
              <TableHead className="text-zinc-400 text-xs">Subject</TableHead>
              <TableHead className="text-zinc-400 text-xs">Campaign</TableHead>
              <TableHead className="text-zinc-400 text-xs">Mailbox</TableHead>
              <TableHead className="text-zinc-400 text-xs">Sequence</TableHead>
              <TableHead className="text-zinc-400 text-xs">Scheduled For</TableHead>
              <TableHead className="text-zinc-400 text-xs">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {emails.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={8}
                  className="h-32 text-center text-zinc-500 text-xs"
                >
                  No scheduled campaign emails in the queue right now.
                </TableCell>
              </TableRow>
            ) : (
              emails.map((email, idx) => (
                <TableRow
                  key={email.id}
                  className="border-zinc-800/60 hover:bg-zinc-900/40 transition-colors"
                >
                  <TableCell className="font-mono text-xs text-zinc-500">
                    {idx + 1}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5 font-medium text-xs text-zinc-100">
                      <Mail className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
                      <span>{email.toEmail.join(", ")}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-xs text-zinc-300 max-w-[200px] truncate">
                    {email.subject}
                  </TableCell>
                  <TableCell className="text-xs text-zinc-400 max-w-[180px] truncate">
                    {email.campaignName}
                  </TableCell>
                  <TableCell className="text-xs text-zinc-400 font-mono">
                    {email.mailboxEmail}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className="border-zinc-700 bg-zinc-800 text-zinc-300 text-[10px]"
                    >
                      Step {email.sequenceNumber}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col text-xs">
                      <span className="font-medium text-purple-300 flex items-center gap-1">
                        <Clock className="h-3 w-3 text-purple-400" />
                        {formatRelativeTime(email.sendAt)}
                      </span>
                      <span className="text-[11px] text-zinc-500">
                        {formatExactTime(email.sendAt)}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className="bg-purple-950/80 text-purple-300 border-purple-800/80 text-[11px]">
                      Scheduled
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
