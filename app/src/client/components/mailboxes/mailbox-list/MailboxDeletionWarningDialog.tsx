import { useDeleteMailbox } from "@/client/api/mutations/mailbox";
import { MailboxRow, campaignStatus } from "@reachpilot-ai/db";
import { AlertTriangle, Mail, Users, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogOverlay,
} from "../../ui/dialog";
import { Button } from "../../ui/button";
import { useState } from "react";
import type { MailboxDeletionContext } from "@/server/components/mailboxes/database";

interface MailboxDeletionWarningDialogProps {
  isOpen: boolean;
  onClose: () => void;
  mailbox: MailboxRow;
  deletionContext: MailboxDeletionContext;
  onMailboxDeleted: () => void;
}

export function MailboxDeletionWarningDialog({
  isOpen,
  onClose,
  mailbox,
  deletionContext,
  onMailboxDeleted,
}: MailboxDeletionWarningDialogProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const { mutateAsync: deleteMailbox } = useDeleteMailbox();

  const runningCampaigns = deletionContext.affectedCampaigns.filter(
    (campaign) => campaign.status === campaignStatus.Values.Running,
  );

  const handleDeleteWithReassignment = async () => {
    setIsDeleting(true);
    try {
      await deleteMailbox(mailbox.id);
      onClose(); // Close dialog first
      toast.success("Mailbox deleted successfully with email reassignment");
      onMailboxDeleted();
    } catch (error: unknown) {
      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error("Failed to delete mailbox");
      }
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogOverlay className="fixed inset-0 z-50 bg-black/80" />
      <DialogContent className="fixed left-[50%] top-[50%] z-50 w-full max-w-lg translate-x-[-50%] translate-y-[-50%] border border-zinc-800 bg-zinc-900 p-6 text-white shadow-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl font-semibold">
            <AlertTriangle className="h-5 w-5 text-yellow-400" />
            Delete Mailbox - Campaign Impact Warning
          </DialogTitle>
          <DialogDescription className="text-zinc-400">
            <div className="mt-2 space-y-4">
              <div className="rounded-lg border border-yellow-500/20 bg-yellow-500/10 p-4">
                <p className="mb-2 text-yellow-400">
                  ⚠️ This mailbox is currently in use by active campaigns
                </p>
                <p className="text-zinc-300">
                  Deleting the mailbox{" "}
                  <span className="font-medium text-white">
                    {mailbox.email}
                  </span>{" "}
                  will affect{" "}
                  <span className="font-medium text-white">
                    {deletionContext.totalAffectedCampaigns}
                  </span>{" "}
                  campaign(s).
                </p>
              </div>

              <div className="max-h-[400px] space-y-3 overflow-y-auto">
                {deletionContext.affectedCampaigns.map((campaign) => (
                  <div
                    key={campaign.campaignId}
                    className="rounded border border-zinc-800 bg-zinc-900/50 p-3">
                    <div className="flex items-center gap-2 text-zinc-300">
                      <Mail className="h-4 w-4 text-blue-400" />
                      <span>Campaign:</span>
                      <span className="font-medium text-white">
                        {campaign.campaignName}
                      </span>
                      <span
                        className={`ml-auto rounded px-2 py-1 text-xs ${
                          campaign.status === campaignStatus.Values.Running
                            ? "bg-blue-500/20 text-blue-400"
                            : "bg-gray-500/20 text-gray-400"
                        }`}>
                        {campaign.status}
                      </span>
                    </div>

                    <div className="mt-2 space-y-2">
                      {campaign.affectedSellerPersonas.map((persona) => (
                        <div
                          key={persona.sellerPersonaId}
                          className="ml-4 border-l-2 border-zinc-700 pl-3">
                          <div className="flex items-center gap-2 text-sm text-zinc-400">
                            <Users className="h-3 w-3 text-blue-400" />
                            <span>Sender Persona:</span>
                            <span className="text-white">
                              {persona.sellerPersonaName}
                            </span>
                          </div>

                          {persona.hasValidReassignmentTargets ? (
                            <div className="mt-1 text-xs text-blue-400">
                              ✅ Emails will be reassigned to other mailboxes (
                              {persona.remainingMailboxes.length} available)
                            </div>
                          ) : (
                            <div className="mt-1 text-xs text-yellow-400">
                              ⚠️{" "}
                              {campaign.status === campaignStatus.Values.Running
                                ? "Campaign will be paused (last mailbox)"
                                : "No email reassignment needed (not running)"}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {runningCampaigns.length > 0 && (
                <div className="rounded-lg bg-blue-500/10 p-4">
                  <p className="mb-2 font-medium text-blue-400">
                    What will happen when you delete this mailbox:
                  </p>
                  <ul className="list-inside list-disc space-y-1 text-sm text-zinc-300">
                    {deletionContext.requiresEmailReassignment && (
                      <li>
                        Scheduled emails will be automatically reassigned to
                        other mailboxes within the same sender personas
                      </li>
                    )}
                    {deletionContext.requiresPausingCampaigns && (
                      <li>
                        Campaigns with no remaining mailboxes will be paused
                      </li>
                    )}
                    <li>
                      The mailbox will be permanently removed from your account
                    </li>
                  </ul>
                </div>
              )}
            </div>
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="mt-6 flex gap-3">
          <Button
            variant="ghost"
            onClick={onClose}
            disabled={isDeleting}
            className="flex-1 hover:bg-zinc-800">
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleDeleteWithReassignment}
            disabled={isDeleting}
            className="flex-1 bg-red-500/10 text-red-400 hover:bg-red-500/20">
            {isDeleting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Deleting...
              </>
            ) : (
              "Delete Mailbox"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
