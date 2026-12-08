import {
  useCreateEmailWarmup,
  useUpdateEmailWarmup,
  useDeleteEmailWarmup,
} from "@/client/api/mutations/mailbox/warmup";
import { featureCheckApi } from "@/client/api/query-keys/featureCheck";
import { mailboxApi } from "@/client/api/query-keys/mailbox";
import { DeleteMailboxAlertDialog } from "@/client/components/mailboxes/mailbox-list/DeleteMailboxAlertDialog";
import { useCreditCheckModal } from "@/client/components/modals/credit-check/hooks/useCreditCheckModal";
import { useHasCredits } from "@/client/hooks/useHasCredits";
import { useUser } from "@/client/hooks/useUser";
import { isMailboxSupportedForWarmup } from "@/common/utils/mailbox/warmup";
import { Switch } from "@/client/components/ui/switch";
import { MailboxRow, mailboxStatus, EmailProxyRow } from "@reachpilot-ai/db";
import { useQuery } from "@tanstack/react-query";
import {
  Mail,
  Flame,
  CircleCheckBig,
  CircleAlert,
  Loader2,
} from "lucide-react";
import toast from "react-hot-toast";
import { Button } from "@/client/components/ui/button";
import ReactSelect, { StylesConfig } from "react-select";
import Link from "next/link";
import { workspaceSettingsApi } from "@/client/api/query-keys/workspaceSettings";
import { useMemo } from "react";

export function MailboxItem({
  mailbox,
  emailsSentToday,
  isLoadingEmailSentToday,
  onClickReconnectAccount,
  reconnectLoadingMailbox,
  dedicatedIps = [],
  onChangeEmailProxy,
  updateLoading = false,
}: {
  mailbox: MailboxRow;
  emailsSentToday: number;
  isLoadingEmailSentToday: boolean;
  onClickReconnectAccount: (mailbox: MailboxRow) => void;
  reconnectLoadingMailbox: string | null;
  dedicatedIps?: EmailProxyRow[];
  onChangeEmailProxy?: (mailboxId: string, emailProxyId: string | null) => void;
  updateLoading?: boolean;
}) {
  const user = useUser();
  const { data: workspaceSettings, isLoading: isLoadingWorkspaceSettings } =
    useQuery(workspaceSettingsApi.current);
  const { data: leadwarmEmail, isLoading } = useQuery({
    ...mailboxApi.single(mailbox.id)._ctx.warmup,
    staleTime: Infinity,
  });
  const { hasEnoughCredits, openCreditsModal } = useHasCredits({
    creditRequirements: [{ type: "email_warmup_credits", amount: 1 }],
  });
  const {
    mutateAsync: createEmailWarmup,
    isPending: isCreateEmailWarmupPending,
  } = useCreateEmailWarmup();
  const {
    mutateAsync: updateEmailWarmup,
    isPending: isUpdateEmailWarmupPending,
  } = useUpdateEmailWarmup();
  const {
    mutateAsync: deleteEmailWarmup,
    isPending: isDeletingEmailWarmupPending,
  } = useDeleteEmailWarmup();

  const warmupAvailable = isMailboxSupportedForWarmup(mailbox);
  const isWarmupActive = leadwarmEmail?.sending_active;
  const healthScore = leadwarmEmail?.score
    ? Math.round(leadwarmEmail.score)
    : null;

  const toggleWarmupStatus = async () => {
    if (!leadwarmEmail) {
      return;
    }
    try {
      const shouldPauseWarmup = leadwarmEmail.sending_active;
      if (shouldPauseWarmup) {
        await deleteEmailWarmup({ mailboxId: mailbox.id });
      }
      if (!shouldPauseWarmup) {
        await updateEmailWarmup({
          mailboxId: mailbox.id,
          enabled: !leadwarmEmail.sending_active,
        });
      }
      toast.success(shouldPauseWarmup ? "Warmup paused" : "Warmup started");
    } catch (_error) {
      toast.error("Failed to update email warmup status");
    }
  };

  const startWarmup = async () => {
    if (!hasEnoughCredits) {
      openCreditsModal();
      return;
    }
    if (mailbox.leadwarm_email_id) {
      return toggleWarmupStatus();
    }
    try {
      await createEmailWarmup(mailbox.id);
      toast.success("Warmup started");
    } catch (_error) {
      toast.error("Email warmup is not available currently");
    }
  };

  const { data: emailWarmupAccess, refetch: refetchPremiumWarmupAccess } =
    useQuery(featureCheckApi.check(["premiumWarmup"]));
  const { open: openModal } = useCreditCheckModal({
    ...emailWarmupAccess,
  });

  const handleWarn = async (isStartingWarmup: boolean) => {
    if (isStartingWarmup) {
      const { data } = await refetchPremiumWarmupAccess();
      if (!data?.allowed) {
        openModal(data);
        return false;
      }
    }
    if (leadwarmEmail && isWarmupActive) {
      toggleWarmupStatus();
    } else {
      startWarmup();
    }
  };

  const selectOptions = useMemo(
    () => [
      { label: "Shared", value: "" },
      ...dedicatedIps.map((ip) => ({
        label: `Dedicated (${ip.ip_address})`,
        value: ip.id,
      })),
    ],
    [dedicatedIps],
  );

  const selectedOption = useMemo(
    () =>
      selectOptions.find((opt) => opt.value === (mailbox.email_proxy_id || "")),
    [selectOptions, mailbox.email_proxy_id],
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Mail className="h-5 w-5 text-blue-400" />
          <div className="flex items-center gap-6">
            <div className="font-medium text-white">{mailbox.email}</div>
            <div className="flex items-center gap-4 text-sm font-medium">
              <div className="flex items-center gap-1 text-blue-400">
                <span className="text-white/70">Sent:</span>
                <span>
                  {isLoadingEmailSentToday || isLoadingWorkspaceSettings
                    ? "..."
                    : `${emailsSentToday}/${workspaceSettings?.max_emails_per_mailbox_per_day || "??"}`}
                </span>
              </div>
              <div className="flex items-center gap-1 text-orange-400">
                <Flame className="h-3.5 w-3.5" />
                <span className="text-white/70">Warmup:</span>
                <span>
                  {isLoading
                    ? "..."
                    : leadwarmEmail?.emails_sent
                      ? leadwarmEmail.emails_sent.toLocaleString()
                      : 0}
                </span>
              </div>
              <div className="flex items-center gap-1 text-blue-400">
                <span className="text-white/70">Health:</span>
                <span>
                  {isLoading ? "..." : healthScore ? `${healthScore}%` : "-"}
                </span>
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {mailbox.status === mailboxStatus.Values.Connected && (
            <div className="flex items-center gap-1 text-sm text-blue-400">
              <CircleCheckBig className="h-4 w-4" />
              <span>Connected</span>
            </div>
          )}
          {mailbox.status === mailboxStatus.Values.Disconnected && (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 text-sm text-red-400">
                <CircleAlert className="h-4 w-4" />
                <span>Disconnected</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onClickReconnectAccount(mailbox)}
                disabled={reconnectLoadingMailbox !== null}>
                {reconnectLoadingMailbox === mailbox.id ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <span>Reconnect</span>
                )}
              </Button>
            </div>
          )}
          {warmupAvailable && (
            <div className="flex items-center gap-2">
              <Switch
                checked={!!leadwarmEmail?.sending_active}
                onCheckedChange={handleWarn}
                disabled={
                  isLoading ||
                  isCreateEmailWarmupPending ||
                  isUpdateEmailWarmupPending ||
                  isDeletingEmailWarmupPending ||
                  !user.canEdit
                }
              />
              <span className="text-sm text-gray-300">
                {isWarmupActive ? "Warming" : "Warm up"}
              </span>
            </div>
          )}
          <DeleteMailboxAlertDialog mailbox={mailbox} />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-sm text-white/70">IP type</span>
        <ReactSelect
          key={`${mailbox.id}-${mailbox.email_proxy_id}`}
          classNamePrefix="react-select"
          options={selectOptions}
          value={selectedOption}
          isLoading={updateLoading}
          isDisabled={updateLoading}
          onChange={(option: { value: string }) =>
            onChangeEmailProxy &&
            onChangeEmailProxy(mailbox.id, option?.value || null)
          }
          styles={
            {
              control: (base, state) => ({
                ...base,
                minWidth: 200,
                backgroundColor: "#18181b",
                borderColor: state.isFocused ? "#63b3ed" : "#252525",
                color: "white",
                borderRadius: 8,
                fontSize: 13,
              }),
              singleValue: (base) => ({ ...base, color: "white" }),
              option: (base, state) => ({
                ...base,
                backgroundColor: state.isSelected
                  ? "#23232b"
                  : state.isFocused
                    ? "#252525"
                    : "#18181b",
                color: "white",
              }),
              menu: (base) => ({
                ...base,
                backgroundColor: "#18181b",
                zIndex: 9999,
              }),
              menuPortal: (base) => ({ ...base, zIndex: 9999 }),
            } as StylesConfig
          }
          menuPortalTarget={
            typeof window !== "undefined" ? document.body : null
          }
          placeholder={updateLoading ? "Loading..." : undefined}
          isClearable={false}
        />
        <Link
          href="/settings/pricing"
          className="ml-auto text-xs text-blue-400 hover:text-blue-300">
          Purchase dedicated IP
        </Link>
      </div>
    </div>
  );
}
