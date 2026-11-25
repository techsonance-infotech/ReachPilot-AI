"use client";

import React, { useState } from "react";
import { FormattedGraphileJob } from "./types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/client/components/ui/dialog";
import { Button } from "@/client/components/ui/button";
import { Badge } from "@/client/components/ui/badge";
import { Check, Copy, AlertTriangle, Terminal } from "lucide-react";

interface JobPayloadModalProps {
  job: FormattedGraphileJob | null;
  isOpen: boolean;
  onClose: () => void;
  onRetry?: (jobId: string) => void;
}

export function JobPayloadModal({
  job,
  isOpen,
  onClose,
  onRetry,
}: JobPayloadModalProps) {
  const [copiedPayload, setCopiedPayload] = useState(false);
  const [copiedError, setCopiedError] = useState(false);

  if (!job) {
    return null;
  }

  const handleCopyPayload = () => {
    navigator.clipboard.writeText(JSON.stringify(job.payload, null, 2));
    setCopiedPayload(true);
    setTimeout(() => setCopiedPayload(false), 2000);
  };

  const handleCopyError = () => {
    if (job.lastError) {
      navigator.clipboard.writeText(job.lastError);
      setCopiedError(true);
      setTimeout(() => setCopiedError(false), 2000);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl bg-zinc-900 border-zinc-800 text-white">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center gap-2 text-lg font-semibold text-white">
              <Terminal className="h-5 w-5 text-indigo-400" />
              <span>Job #{job.id}</span>
              <Badge
                variant="outline"
                className="ml-2 font-mono text-xs bg-zinc-800 text-zinc-300 border-zinc-700"
              >
                {job.taskName}
              </Badge>
            </DialogTitle>
          </div>
        </DialogHeader>

        {/* Metadata summary */}
        <div className="grid grid-cols-2 gap-3 text-xs bg-zinc-950/60 p-3 rounded-lg border border-zinc-800/80">
          <div>
            <span className="text-zinc-500">Queue:</span>{" "}
            <span className="text-zinc-300 font-mono">
              {job.queueName || "default"}
            </span>
          </div>
          <div>
            <span className="text-zinc-500">Attempts:</span>{" "}
            <span className="text-zinc-300 font-mono">
              {job.attempts} / {job.maxAttempts}
            </span>
          </div>
          <div>
            <span className="text-zinc-500">Scheduled:</span>{" "}
            <span className="text-zinc-300 font-mono">
              {new Date(job.runAt).toLocaleString()}
            </span>
          </div>
          <div>
            <span className="text-zinc-500">Key:</span>{" "}
            <span className="text-zinc-300 font-mono truncate">
              {job.key || "none"}
            </span>
          </div>
        </div>

        {/* Error Section */}
        {job.lastError && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-red-400">
              <span className="flex items-center gap-1.5">
                <AlertTriangle className="h-4 w-4" /> Last Error
              </span>
              <button
                type="button"
                onClick={handleCopyError}
                className="flex items-center gap-1 text-[11px] text-zinc-400 hover:text-white"
              >
                {copiedError ? (
                  <Check className="h-3 w-3 text-emerald-400" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
                {copiedError ? "Copied" : "Copy Error"}
              </button>
            </div>
            <pre className="max-h-40 overflow-auto rounded-lg bg-red-950/30 border border-red-900/50 p-3 font-mono text-xs text-red-300 whitespace-pre-wrap break-all">
              {job.lastError}
            </pre>
          </div>
        )}

        {/* Payload Section */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-zinc-400">
            <span>Payload Arguments</span>
            <button
              type="button"
              onClick={handleCopyPayload}
              className="flex items-center gap-1 text-[11px] text-zinc-400 hover:text-white"
            >
              {copiedPayload ? (
                <Check className="h-3 w-3 text-emerald-400" />
              ) : (
                <Copy className="h-3 w-3" />
              )}
              {copiedPayload ? "Copied" : "Copy JSON"}
            </button>
          </div>
          <pre className="max-h-60 overflow-auto rounded-lg bg-zinc-950 border border-zinc-800/80 p-3 font-mono text-xs text-emerald-400">
            {JSON.stringify(job.payload, null, 2)}
          </pre>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2 pt-2 border-t border-zinc-800">
          {onRetry && (job.status === "failed" || job.attempts > 0) && (
            <Button
              type="button"
              size="sm"
              variant="default"
              onClick={() => {
                onRetry(job.id);
                onClose();
              }}
              className="bg-indigo-600 hover:bg-indigo-500 text-white"
            >
              Retry Job Now
            </Button>
          )}
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={onClose}
            className="border-zinc-700 text-zinc-300 hover:bg-zinc-800"
          >
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
