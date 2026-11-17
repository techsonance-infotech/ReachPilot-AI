"use client";

import { useEffect, useRef, useState } from "react";
import { workspaceSettingsApi } from "@/client/api/query-keys/workspaceSettings";
import { useUpdateWorkspaceSettings } from "@/client/api/mutations/workspace-settings";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Mail } from "lucide-react";
import { Input } from "@/client/components/ui/input";

type EmailLimitsSettingsProps = {
  className?: string;
};

export function EmailLimitsSettings({ className }: EmailLimitsSettingsProps) {
  const { data: workspaceSettings } = useQuery(workspaceSettingsApi.current);
  const updateWorkspaceSettingsMutation = useUpdateWorkspaceSettings();
  const [mailboxValue, setMailboxValue] = useState<string>(
    workspaceSettings?.max_emails_per_mailbox_per_day?.toString() || "30",
  );
  const [domainValue, setDomainValue] = useState<string>(
    workspaceSettings?.max_emails_per_domain_per_day?.toString() || "150",
  );
  const mailboxDebounceRef = useRef<number | null>(null);
  const domainDebounceRef = useRef<number | null>(null);
  const lastFocusedIdRef = useRef<string | null>(null);
  const prevPendingRef = useRef<boolean>(false);

  useEffect(() => {
    setMailboxValue(
      workspaceSettings?.max_emails_per_mailbox_per_day?.toString() || "30",
    );
  }, [workspaceSettings?.max_emails_per_mailbox_per_day]);

  useEffect(() => {
    setDomainValue(
      workspaceSettings?.max_emails_per_domain_per_day?.toString() || "150",
    );
  }, [workspaceSettings?.max_emails_per_domain_per_day]);

  useEffect(() => {
    if (prevPendingRef.current && !updateWorkspaceSettingsMutation.isPending) {
      if (lastFocusedIdRef.current) {
        const el = document.getElementById(
          lastFocusedIdRef.current,
        ) as HTMLInputElement | null;
        if (el) {
          el.focus();
          const len = el.value?.length ?? 0;
          if (
            el.type !== "number" &&
            typeof el.setSelectionRange === "function"
          ) {
            el.setSelectionRange(len, len);
          }
        }
        lastFocusedIdRef.current = null;
      }
    }
    prevPendingRef.current = updateWorkspaceSettingsMutation.isPending;
  }, [updateWorkspaceSettingsMutation.isPending]);

  useEffect(() => {
    return () => {
      if (mailboxDebounceRef.current) {
        window.clearTimeout(mailboxDebounceRef.current);
      }
      if (domainDebounceRef.current) {
        window.clearTimeout(domainDebounceRef.current);
      }
    };
  }, []);

  const content = (
    <>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <Mail className="h-4 w-4 text-blue-400" />
            <label className="text-sm font-medium text-white">
              Emails per mailbox per day
            </label>
          </div>
          <Input
            id="max_emails_per_mailbox_per_day"
            type="number"
            min={1}
            max={100}
            value={mailboxValue}
            onChange={(e) => {
              const v = e.target.value;
              setMailboxValue(v);
              if (mailboxDebounceRef.current) {
                window.clearTimeout(mailboxDebounceRef.current);
              }
              mailboxDebounceRef.current = window.setTimeout(() => {
                const n = parseInt(v, 10);
                if (!Number.isNaN(n)) {
                  const clamped = Math.min(100, Math.max(1, n));
                  lastFocusedIdRef.current = "max_emails_per_mailbox_per_day";
                  updateWorkspaceSettingsMutation.mutate({
                    max_emails_per_mailbox_per_day: clamped,
                  });
                }
              }, 500);
            }}
            disabled={updateWorkspaceSettingsMutation.isPending}
            className="border-zinc-700 bg-zinc-900"
          />
        </div>

        <div>
          <div className="mb-2 flex items-center gap-2">
            <Mail className="h-4 w-4 text-green-400" />
            <label className="text-sm font-medium text-white">
              Emails per domain per day
            </label>
          </div>
          <Input
            id="max_emails_per_domain_per_day"
            type="number"
            min={50}
            max={500}
            value={domainValue}
            onChange={(e) => {
              const v = e.target.value;
              setDomainValue(v);
              if (domainDebounceRef.current) {
                window.clearTimeout(domainDebounceRef.current);
              }
              domainDebounceRef.current = window.setTimeout(() => {
                const n = parseInt(v, 10);
                if (!Number.isNaN(n)) {
                  const clamped = Math.min(500, Math.max(50, n));
                  lastFocusedIdRef.current = "max_emails_per_domain_per_day";
                  updateWorkspaceSettingsMutation.mutate({
                    max_emails_per_domain_per_day: clamped,
                  });
                }
              }, 500);
            }}
            disabled={updateWorkspaceSettingsMutation.isPending}
            className="border-zinc-700 bg-zinc-900"
          />
        </div>
      </div>

      {updateWorkspaceSettingsMutation.isPending && (
        <div className="mt-4 flex items-center gap-2 text-sm text-blue-400">
          <Loader2 className="h-4 w-4 animate-spin" />
          Updating settings...
        </div>
      )}
    </>
  );

  return <div className={className}>{content}</div>;
}
