import React, { useState } from "react";
import {
  ExternalLink,
  Mail,
  Users,
  AlertTriangle,
  Loader2,
  AlertCircle,
} from "lucide-react";
import Link from "next/link";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogOverlay,
} from "@/client/components/ui/dialog";
import { Button } from "@/client/components/ui/button";
import { SellerPersonaCampaignResponse } from "@/client/api/query-keys/sellerPersona";
import { useUpdateCampaign } from "@/client/api/mutations/campaign";
import { useUpdateMailboxSellerPersona } from "@/client/api/mutations/seller-persona";
import { campaignStatus } from "@reachpilot-ai/db";
import toast from "react-hot-toast";
import { queryClient } from "@/client/components/LayoutClient";
import { sellerPersonaApi } from "@/client/api/query-keys/sellerPersona";
import log from "@/client/utils/log";
import axios from "axios";
import { Alert, AlertDescription } from "@/client/components/ui/alert";

// Bulk removal dialog props
interface BulkRemoveMailboxDialogProps {
  isOpen: boolean;
  onClose: () => void;
  mailboxesToRemove: Array<{ id: string; email: string }>;
  sellerPersonaName: string;
  sellerPersonaId: string;
  currentMailboxIds: string[];
  campaigns: SellerPersonaCampaignResponse[];
  onMailboxesRemoved: (removedMailboxIds: string[]) => void;
}

// Bulk version of the mailbox removal logic
const replaceMailboxesInScheduledEmails = async (
  removedMailboxIds: string[],
  campaignIds: string[],
  availableMailboxIds: string[],
): Promise<void> => {
  if (availableMailboxIds.length === 0) {
    throw new Error("No available mailboxes to replace the removed ones");
  }

  // Select the first available mailbox as replacement
  const replacementMailboxId = availableMailboxIds[0];

  try {
    // Call API to replace mailboxes in scheduled emails
    const response = await axios.post("/api/emails/replace-mailboxes", {
      removedMailboxIds,
      replacementMailboxId,
      campaignIds,
    });

    log.info("Successfully replaced mailboxes in scheduled emails", {
      removedMailboxIds,
      replacementMailboxId,
      updatedEmailsCount: response.data.updatedEmailsCount,
    });
  } catch (error) {
    log.error("Failed to replace mailboxes in scheduled emails", {
      error,
      removedMailboxIds,
      replacementMailboxId,
    });
    throw error;
  }
};

export const BulkRemoveMailboxDialog = ({
  isOpen,
  onClose,
  mailboxesToRemove,
  sellerPersonaName,
  sellerPersonaId,
  currentMailboxIds,
  campaigns,
  onMailboxesRemoved,
}: BulkRemoveMailboxDialogProps) => {
  const [isPausing, setIsPausing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { mutateAsync: updateCampaign } = useUpdateCampaign();
  const { mutateAsync: updateMailboxSellerPersona } =
    useUpdateMailboxSellerPersona(sellerPersonaId);

  // Check campaign states upfront to determine if removal is allowed
  const runnableCampaigns = campaigns.filter(
    (campaignData) =>
      campaignData.campaigns.status === campaignStatus.Values.Running,
  );

  // Check if there will be multiple mailboxes available after removal
  const remainingMailboxCount =
    currentMailboxIds.length - mailboxesToRemove.length;
  const hasMultipleMailboxes = remainingMailboxCount > 0;

  // Since planning campaigns now allow immediate removal,
  // this dialog only handles Running campaigns
  const canRemoveMailboxes = true;

  // Pause all campaigns that use this sender persona and remove the mailboxes from the sender persona in the database
  const handlePauseAndRemove = async () => {
    setIsPausing(true);
    try {
      // Get the remaining mailbox IDs after removal
      const remainingMailboxIds = currentMailboxIds.filter(
        (id) => !mailboxesToRemove.some((mailbox) => mailbox.id === id),
      );
      const hasRemainingMailboxes = remainingMailboxIds.length > 0;

      // If there are remaining mailboxes, replace the removed mailboxes in scheduled emails
      // This should happen for ANY campaign status, not just running campaigns
      if (hasRemainingMailboxes && campaigns.length > 0) {
        const campaignIds = campaigns.map((c) => c.campaign_id);

        try {
          await replaceMailboxesInScheduledEmails(
            mailboxesToRemove.map((m) => m.id),
            campaignIds,
            remainingMailboxIds,
          );
        } catch (replacementError) {
          // Log the error but don't stop the removal process
          log.error(
            "Failed to replace mailboxes in emails, but continuing with removal",
            {
              error: replacementError,
              mailboxIds: mailboxesToRemove.map((m) => m.id),
              remainingMailboxIds,
            },
          );
        }
      }

      // Only pause running campaigns if this results in no remaining mailboxes
      if (runnableCampaigns.length > 0 && !hasRemainingMailboxes) {
        const pausePromises = runnableCampaigns.map((campaignData) =>
          updateCampaign({
            id: campaignData.campaign_id,
            status: campaignStatus.Values.Paused,
            pause_reason: `Mailboxes removed from sender persona`,
          }),
        );

        await Promise.all(pausePromises);
      }

      // Remove the mailboxes from the seller persona in the database
      await updateMailboxSellerPersona({
        personaId: sellerPersonaId,
        mailboxIds: remainingMailboxIds,
      });

      // Invalidate campaign data for this seller persona because we just paused campaigns
      // This ensures the UI knows campaigns are now "Paused" instead of "Running"
      // and prevents future incorrect blocking of mailbox removal attempts
      await queryClient.invalidateQueries({
        queryKey: sellerPersonaApi.campaign(sellerPersonaId).queryKey,
      });

      // Invalidate all seller personas data because we removed mailbox associations
      // This ensures other parts of the app see the updated mailbox relationships
      // and the seller persona lists show correct mailbox counts
      await queryClient.invalidateQueries({
        queryKey: sellerPersonaApi.all.queryKey,
      });

      // Trigger mailbox removal
      onMailboxesRemoved(mailboxesToRemove.map((m) => m.id));

      // Show appropriate success message based on what was actually done
      const pausedCount = runnableCampaigns.length;
      const totalCount = campaigns.length;
      const removedCount = mailboxesToRemove.length;

      if (pausedCount === 0) {
        if (hasRemainingMailboxes && totalCount > 0) {
          toast.success(
            `${removedCount} mailbox${removedCount > 1 ? "es" : ""} removed successfully. Scheduled emails have been reassigned to other mailboxes.`,
          );
        } else {
          toast.success(
            `${removedCount} mailbox${removedCount > 1 ? "es" : ""} removed successfully. No campaigns needed to be paused.`,
          );
        }
      } else if (!hasRemainingMailboxes) {
        // Only show pause messages if we actually paused campaigns (no remaining mailboxes scenario)
        if (pausedCount === totalCount) {
          toast.success(
            `Paused ${pausedCount} campaign${pausedCount > 1 ? "s" : ""} and removed ${removedCount} mailbox${removedCount > 1 ? "es" : ""}`,
          );
        } else {
          toast.success(
            `Paused ${pausedCount} of ${totalCount} campaigns and removed ${removedCount} mailbox${removedCount > 1 ? "es" : ""}. Some campaigns were already paused or completed.`,
          );
        }
      } else {
        // Multiple mailboxes scenario with running campaigns
        toast.success(
          `${removedCount} mailbox${removedCount > 1 ? "es" : ""} removed successfully. Scheduled emails have been reassigned to other mailboxes. Running campaigns continue without interruption.`,
        );
      }

      onClose();
    } catch (error) {
      setError("Failed to pause campaigns. Please try again.");
      log.error(
        "Failed to pause campaigns and remove mailboxes. Please try again.",
        { error },
      );
    } finally {
      setIsPausing(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogOverlay className="fixed inset-0 z-50 bg-black/80" />
      <DialogContent className="fixed left-[50%] top-[50%] z-50 w-full max-w-lg translate-x-[-50%] translate-y-[-50%] border border-zinc-800 bg-zinc-900 p-6 text-white shadow-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl font-semibold">
            <AlertTriangle className="h-5 w-5 text-yellow-400" />
            {hasMultipleMailboxes
              ? "Remove Mailboxes - Email Reassignment Required"
              : "Remove Mailboxes - Campaign Pause Required"}
          </DialogTitle>
          <DialogDescription className="text-zinc-400">
            {error && (
              <Alert variant="destructive" className="mb-4">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <div className="mt-2 space-y-4">
              {canRemoveMailboxes && (
                <div className="rounded-lg border border-yellow-500/20 bg-yellow-500/10 p-4">
                  <p className="mb-2 text-yellow-400">
                    ⚠️ {mailboxesToRemove.length} mailbox
                    {mailboxesToRemove.length > 1 ? "es" : ""} will be removed
                  </p>
                  <p className="text-zinc-300">
                    The following mailbox
                    {mailboxesToRemove.length > 1 ? "es" : ""} will be removed
                    from the sender persona{" "}
                    <span className="font-medium text-white">
                      {sellerPersonaName}
                    </span>
                    :
                  </p>

                  <div className="mt-3 max-h-[100px] space-y-2 overflow-y-auto">
                    {mailboxesToRemove.map((mailbox) => (
                      <div
                        key={mailbox.id}
                        className="rounded border border-zinc-700 bg-zinc-800/50 p-2">
                        <div className="flex items-center gap-2 text-zinc-300">
                          <Mail className="h-4 w-4 text-blue-400" />
                          <span className="font-medium text-white">
                            {mailbox.email}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {campaigns.length > 0 && (
                    <div className="mt-4">
                      <p className="mb-2 text-zinc-300">Affected campaigns:</p>
                      <div className="max-h-[150px] space-y-2 overflow-y-auto">
                        {campaigns.map((campaignData, index) => (
                          <div
                            key={index}
                            className="rounded border border-zinc-800 bg-zinc-900/50 p-2">
                            <div className="flex items-center gap-2 text-zinc-300">
                              <Users className="h-4 w-4 text-blue-400" />
                              <span>Campaign:</span>
                              <span className="font-medium text-white">
                                {campaignData.campaigns.name}
                              </span>
                            </div>
                            <div className="mt-1 flex items-center gap-2 text-zinc-300">
                              <Mail className="h-4 w-4 text-blue-400" />
                              <span>Status:</span>
                              <span className="font-medium capitalize text-white">
                                {campaignData.campaigns.status}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {canRemoveMailboxes && (
                <div className="space-y-3 rounded-lg bg-blue-500/10 p-4">
                  <p className="mb-2 font-medium text-blue-400">
                    What will happen when you remove these mailboxes:
                  </p>
                  <ul className="list-inside list-disc space-y-1 text-sm text-zinc-300">
                    {hasMultipleMailboxes ? (
                      <>
                        <li>
                          Scheduled emails will be automatically reassigned to
                          other mailboxes in this sender persona
                        </li>
                        <li>
                          Running campaigns will continue without interruption
                        </li>
                        <li>
                          The selected mailboxes will be removed from this
                          sender persona
                        </li>
                      </>
                    ) : (
                      <>
                        <li>
                          Running campaigns will be paused (this will be the
                          last mailbox{mailboxesToRemove.length > 1 ? "es" : ""}
                          )
                        </li>
                        <li>
                          You can resume campaigns after adding new mailboxes
                        </li>
                        <li>
                          The selected mailboxes will be removed from this
                          sender persona
                        </li>
                      </>
                    )}
                  </ul>
                </div>
              )}

              {canRemoveMailboxes && (
                <div className="space-y-3">
                  <Button
                    onClick={handlePauseAndRemove}
                    disabled={isPausing}
                    className="w-full bg-blue-600 text-white hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-zinc-900">
                    {isPausing ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        {hasMultipleMailboxes ? "Reassigning..." : "Pausing..."}
                      </>
                    ) : hasMultipleMailboxes ? (
                      <>Reassign Emails & Remove Mailboxes</>
                    ) : (
                      <>Pause Campaigns & Remove Mailboxes</>
                    )}
                  </Button>

                  <div className="flex items-center gap-2">
                    <Link
                      href="/campaigns"
                      className="flex w-full items-center justify-center gap-2 rounded-md border border-blue-500/20 bg-blue-500/10 px-4 py-2 text-blue-400 hover:bg-blue-500/20">
                      Go to Campaigns
                      <ExternalLink className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            variant="ghost"
            onClick={onClose}
            disabled={isPausing}
            className="w-full hover:bg-zinc-800">
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
