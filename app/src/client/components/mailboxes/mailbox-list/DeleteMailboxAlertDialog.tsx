import { useDeleteMailbox } from "@/client/api/mutations/mailbox";
import { mailboxApi } from "@/client/api/query-keys/mailbox";
import { useUser } from "@/client/hooks/useUser";
import { MailboxRow } from "@reachpilot-ai/db";
import { useQuery } from "@tanstack/react-query";
import { ExternalLink, Mail, Trash2, Users, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import Link from "next/link";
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
import { useState, useEffect } from "react";
import { MailboxDeletionWarningDialog } from "./MailboxDeletionWarningDialog";

interface MailboxUsage {
  senderPersona: string;
  campaign: string;
}

export const DeleteMailboxAlertDialog = ({
  mailbox,
}: {
  mailbox: MailboxRow;
}) => {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [confirmDeleteDialogOpen, setConfirmDeleteDialogOpen] = useState(false);
  const [warningDialogOpen, setWarningDialogOpen] = useState(false);
  const [shouldFetchContext, setShouldFetchContext] = useState(false);
  const user = useUser();

  // Fetch deletion context when user clicks delete
  const { data: deletionContext, isLoading: isLoadingContext } = useQuery({
    ...mailboxApi.single(mailbox.id)._ctx.deletionContext,
    enabled: shouldFetchContext,
  });

  // Legacy query for backward compatibility (fallback)
  const { data: campaignMailboxes, refetch } = useQuery(
    mailboxApi.campaignMailboxDetails,
  );

  const { mutateAsync: deleteMailbox, isPending: isDeletingMailbox } =
    useDeleteMailbox();

  const getMailboxUsages = (): MailboxUsage[] => {
    if (!campaignMailboxes) {
      return [];
    }

    const usages: MailboxUsage[] = [];
    campaignMailboxes
      .filter((item) => item?.mailboxId === mailbox?.id)
      .forEach((item) => {
        usages.push({
          senderPersona: item.sellerPersonaCompanyName,
          campaign: item.campaignName,
        });
      });

    return usages;
  };

  const mailboxUsages = getMailboxUsages();

  const onDeleteMailbox = async () => {
    try {
      await deleteMailbox(mailbox.id);
      handleCloseAllDialogs();
      toast.success("Mailbox deleted successfully");
      refetch();
    } catch (error: unknown) {
      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error("Failed to delete mailbox");
      }
    }
  };

  const handleOpenModal = () => {
    // Start fetching deletion context - the useEffect will handle showing the appropriate dialog
    setShouldFetchContext(true);
  };

  const handleMailboxDeleted = () => {
    refetch();
  };

  const handleCloseAllDialogs = () => {
    setDeleteDialogOpen(false);
    setConfirmDeleteDialogOpen(false);
    setWarningDialogOpen(false);
    setShouldFetchContext(false);
  };

  // Automatically show appropriate dialog once deletion context is loaded
  useEffect(() => {
    if (shouldFetchContext && !isLoadingContext && deletionContext) {
      // Use new deletion context logic
      if (
        deletionContext.canDeleteImmediately &&
        deletionContext.totalAffectedCampaigns === 0
      ) {
        // No campaigns affected - simple deletion
        setConfirmDeleteDialogOpen(true);
      } else if (
        deletionContext.canDeleteImmediately &&
        deletionContext.totalRunningCampaigns === 0
      ) {
        // Has campaigns but none are running - simple deletion with info
        setConfirmDeleteDialogOpen(true);
      } else {
        // Has running campaigns or requires complex handling - show warning dialog
        setWarningDialogOpen(true);
      }
    } else if (shouldFetchContext && !isLoadingContext && !deletionContext) {
      // Fallback to old behavior if deletion context is not available after loading
      if (mailboxUsages.length > 0) {
        setDeleteDialogOpen(true);
      } else {
        setConfirmDeleteDialogOpen(true);
      }
    }
  }, [
    shouldFetchContext,
    isLoadingContext,
    deletionContext,
    mailboxUsages.length,
  ]);

  return (
    <>
      <Button
        variant="outline"
        size="icon"
        disabled={!user.canEdit || isLoadingContext}
        onClick={() => handleOpenModal()}>
        {isLoadingContext ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Trash2 />
        )}
      </Button>

      {/* Enhanced Warning Dialog */}
      {deletionContext && (
        <MailboxDeletionWarningDialog
          isOpen={warningDialogOpen}
          onClose={handleCloseAllDialogs}
          mailbox={mailbox}
          deletionContext={deletionContext}
          onMailboxDeleted={handleMailboxDeleted}
        />
      )}

      {/* Legacy Blocking Dialog - Keep for fallback scenarios */}
      <Dialog
        open={deleteDialogOpen}
        onOpenChange={(open) => !open && handleCloseAllDialogs()}>
        <DialogOverlay className="fixed inset-0 z-50 bg-black/80" />
        <DialogContent className="fixed left-[50%] top-[50%] z-50 w-full max-w-lg translate-x-[-50%] translate-y-[-50%] border border-zinc-800 bg-zinc-900 p-6 text-white shadow-lg">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">
              Cannot Delete Mailbox
            </DialogTitle>
            <DialogDescription className="text-zinc-400">
              <div className="mt-2 space-y-4">
                <div className="rounded-lg border border-yellow-500/20 bg-yellow-500/10 p-4">
                  <p className="mb-2 text-yellow-400">
                    ⚠️ This mailbox is currently in use
                  </p>
                  <p className="text-zinc-300">
                    This mailbox is being used in multiple sender personas and
                    campaigns:
                  </p>

                  <div className="mt-4 max-h-[300px] space-y-4 overflow-y-auto">
                    {mailboxUsages.map((usage, index) => (
                      <div
                        key={index}
                        className="rounded border border-zinc-800 bg-zinc-900/50 p-3">
                        <div className="flex items-center gap-2 text-zinc-300">
                          <Users className="h-4 w-4 text-blue-400" />
                          <span>Sender Persona:</span>
                          <span className="font-medium text-white">
                            {usage.senderPersona}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center gap-2 text-zinc-300">
                          <Mail className="h-4 w-4 text-blue-400" />
                          <span>Used in campaign:</span>
                          <span className="font-medium text-white">
                            {usage.campaign}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-3 rounded-lg bg-zinc-800/50 p-4">
                  <p className="text-zinc-300">To delete this mailbox:</p>
                  <ol className="list-decimal space-y-2 pl-4 text-zinc-300">
                    <li>
                      Go to{" "}
                      <span className="text-white">
                        Settings {`>`} Sender Personas
                      </span>
                    </li>
                    <li>
                      Remove this mailbox from all sender personas listed above
                    </li>
                    <li>Return here to delete the mailbox</li>
                  </ol>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href="/settings/sender-persona"
                    className="flex w-full items-center justify-center gap-2 rounded-md border border-blue-500/20 bg-blue-500/10 px-4 py-2 text-blue-400 hover:bg-blue-500/20">
                    Go to Sender Personas
                    <ExternalLink className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-6 flex gap-3">
            <Button
              variant="ghost"
              onClick={handleCloseAllDialogs}
              className="w-full hover:bg-zinc-800">
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Simple Confirmation Dialog */}
      <Dialog
        open={confirmDeleteDialogOpen}
        onOpenChange={(open) => !open && handleCloseAllDialogs()}>
        <DialogOverlay className="fixed inset-0 z-50 bg-black/80" />
        <DialogContent className="fixed left-[50%] top-[50%] z-50 w-full max-w-lg translate-x-[-50%] translate-y-[-50%] border border-zinc-800 bg-zinc-900 p-6 text-white shadow-lg">
          <DialogHeader>
            <DialogTitle className="text-2xl font-semibold">
              Delete mailbox confirmation
            </DialogTitle>
            <DialogDescription className="mt-4 text-xl text-zinc-200">
              Are you sure you want to delete {mailbox.email}'s mailbox?
            </DialogDescription>
            {deletionContext &&
              deletionContext.totalAffectedCampaigns > 0 && (
                <div className="mt-2 text-sm text-zinc-400">
                  This will affect {deletionContext.totalAffectedCampaigns}{" "}
                  campaign(s), but no running campaigns will be interrupted.
                </div>
              )}
          </DialogHeader>
          <DialogFooter className="mt-6 flex gap-3">
            <Button
              variant="ghost"
              onClick={handleCloseAllDialogs}
              className="flex-1 hover:bg-zinc-800">
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={onDeleteMailbox}
              disabled={isDeletingMailbox}
              className="flex-1 bg-red-500/10 text-red-400 hover:bg-red-500/20">
              {isDeletingMailbox ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete mailbox"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
