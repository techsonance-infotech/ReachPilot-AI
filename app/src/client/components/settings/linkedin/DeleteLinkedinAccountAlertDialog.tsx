import React, { useState, useEffect } from "react";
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
import { Users, Mail, Loader2, AlertTriangle, Trash } from "lucide-react";
import {
  sellerPersonaApi,
  SellerPersonaCampaignResponse,
} from "@/client/api/query-keys/sellerPersona";
import {
  useGetAutomatedDeletionPreview,
  useDeleteLinkedinAccountAutomated,
  AccountDisassociationPreview,
} from "@/client/api/mutations/linkedin";

interface DeleteLinkedinAccountAlertDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDelete: () => Promise<void>;
  linkedinAccount: {
    id: string;
    liEmail?: string;
    // add other fields as needed
  } | null;
  associatedPersonas: {
    id: string;
    name?: string;
    // add other fields as needed
  }[];
  userId?: string;
  workspaceId?: string;
}

export const DeleteLinkedinAccountAlertDialog = ({
  linkedinAccount,
  associatedPersonas,
  onDelete,
  open,
  onOpenChange,
  userId,
  workspaceId,
}: DeleteLinkedinAccountAlertDialogProps) => {
  const [campaignUsages, setCampaignUsages] = useState<
    {
      persona: { id: string; name?: string };
      campaigns: { id: string; name?: string }[];
    }[]
  >([]);
  const [loading, setLoading] = useState(false);
  const [automatedPreview, setAutomatedPreview] =
    useState<AccountDisassociationPreview | null>(null);
  const [showAutomatedOption, setShowAutomatedOption] = useState(false);

  const { mutateAsync: getAutomatedPreview, isPending: isLoadingPreview } =
    useGetAutomatedDeletionPreview();
  const { mutateAsync: deleteAutomated, isPending: isDeletingAutomated } =
    useDeleteLinkedinAccountAutomated(userId, workspaceId);

  useEffect(() => {
    let isMounted = true;
    async function fetchCampaigns() {
      setLoading(true);
      const usages: {
        persona: { id: string; name?: string };
        campaigns: { id: string; name?: string }[];
      }[] = [];
      for (const persona of associatedPersonas) {
        try {
          const campaigns = (await sellerPersonaApi
            .campaign(persona.id)
            .queryFn({
              queryKey: sellerPersonaApi.campaign(persona.id).queryKey,
              signal: new AbortController().signal,
              meta: undefined,
            })) as SellerPersonaCampaignResponse[];
          usages.push({
            persona: persona,
            campaigns: (campaigns || []).map((c) => ({
              id: c.campaigns.id,
              name: c.campaigns.name,
              status: c.campaigns.status,
            })),
          });
        } catch (_e) {
          // ignore error
        }
      }
      if (isMounted) {
        setCampaignUsages(usages);
        setLoading(false);
      }
    }
    async function fetchAutomatedPreview() {
      if (linkedinAccount?.id) {
        try {
          const preview = await getAutomatedPreview(linkedinAccount.id);
          if (isMounted) {
            setAutomatedPreview(preview);
            setShowAutomatedOption(true);
          }
        } catch (_error) {
          // Failed to fetch automated preview, hide automated option
          if (isMounted) {
            setShowAutomatedOption(false);
          }
        }
      }
    }

    if (open) {
      fetchCampaigns();
      fetchAutomatedPreview();
    }
    return () => {
      isMounted = false;
    };
  }, [open, associatedPersonas, linkedinAccount?.id, getAutomatedPreview]);

  const [isDeleting, setIsDeleting] = useState(false);
  const handleDelete = async () => {
    setIsDeleting(true);
    await onDelete();
    setIsDeleting(false);
    onOpenChange(false);
  };

  const handleAutomatedDelete = async () => {
    if (!linkedinAccount?.id) {
      return;
    }

    try {
      setIsDeleting(true);
      await deleteAutomated(linkedinAccount.id);
      await onDelete();
      onOpenChange(false);
    } catch (_error) {
      // Handle automated deletion failure silently
      // Error will be shown by the mutation hook
    } finally {
      setIsDeleting(false);
    }
  };

  const personasWithCampaigns = campaignUsages.filter(
    (u) => u.campaigns.length > 0,
  );
  return (
    <Dialog open={open} onOpenChange={loading ? () => {} : onOpenChange}>
      <DialogOverlay className="fixed inset-0 z-50 bg-black/80" />
      <DialogContent className="fixed left-[50%] top-[50%] z-50 w-full max-w-lg translate-x-[-50%] translate-y-[-50%] border border-zinc-800 bg-zinc-900 p-6 text-white shadow-lg">
        {loading || isLoadingPreview ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Loader2 className="mb-4 h-10 w-10 animate-spin text-zinc-300" />
            <div className="text-lg text-zinc-300">
              Checking campaign associations...
            </div>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="text-xl font-semibold">
                {personasWithCampaigns.length > 0
                  ? "Delete LinkedIn Account"
                  : "Delete LinkedIn Account Confirmation"}
              </DialogTitle>
              <DialogDescription className="text-zinc-400">
                {personasWithCampaigns.length > 0 ? (
                  <div className="mt-2 space-y-4">
                    <div className="rounded-lg border border-yellow-500/20 bg-yellow-500/10 p-4">
                      <p className="mb-2 text-yellow-400">
                        ⚠️ This LinkedIn account is currently in use
                      </p>
                      <p className="text-zinc-300">
                        This LinkedIn account is being used in multiple sender
                        personas and campaigns:
                      </p>
                      <div className="mt-4 max-h-[300px] space-y-4 overflow-y-auto">
                        {personasWithCampaigns.map((usage, index) => (
                          <div
                            key={index}
                            className="rounded border border-zinc-800 bg-zinc-900/50 p-3">
                            <div className="flex items-center gap-2 text-zinc-300">
                              <Users className="h-4 w-4 text-blue-400" />
                              <span>Sender Persona:</span>
                              <span className="font-medium text-white">
                                {usage.persona.name || usage.persona.id}
                              </span>
                            </div>
                            <div className="mt-1 flex items-center gap-2 text-zinc-300">
                              <Mail className="h-4 w-4 text-green-400" />
                              <span className="whitespace-nowrap">
                                Used in campaign:
                              </span>
                              <span className="font-medium text-white">
                                {usage.campaigns
                                  .map((c) => c.name || c.id)
                                  .join(", ")}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {showAutomatedOption && automatedPreview && (
                      <div className="space-y-3 rounded-lg border border-blue-500/20 bg-blue-500/10 p-4">
                        <p className="font-medium text-blue-400">
                          This will happen if you confirm:
                        </p>
                        <div className="space-y-2 text-sm text-zinc-300">
                          {automatedPreview.actions.campaignsToPause > 0 && (
                            <div className="flex items-center gap-2">
                              <AlertTriangle className="h-4 w-4 text-orange-400" />
                              <span>
                                Pause{" "}
                                {automatedPreview.actions.campaignsToPause}{" "}
                                running campaign(s)
                              </span>
                            </div>
                          )}
                          {automatedPreview.actions.campaignsToRemoveFrom >
                            0 && (
                            <div className="flex items-center gap-2">
                              <Mail className="h-4 w-4 text-blue-400" />
                              <span>
                                Remove associated sender persona from{" "}
                                {automatedPreview.actions.campaignsToRemoveFrom}{" "}
                                campaign(s)
                              </span>
                            </div>
                          )}
                          {automatedPreview.actions.personasToDisassociate >
                            0 && (
                            <div className="flex items-center gap-2">
                              <Users className="h-4 w-4 text-purple-400" />
                              <span>
                                Disassociate this LinkedIn account from{" "}
                                {
                                  automatedPreview.actions
                                    .personasToDisassociate
                                }{" "}
                                sender persona(s)
                              </span>
                            </div>
                          )}
                          <div className="flex items-center gap-2">
                            <Trash className="h-4 w-4 text-red-400" />
                            <span>Delete this LinkedIn account</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="mt-4 text-xl text-zinc-200">
                    Are you sure you want to delete{" "}
                    {linkedinAccount?.liEmail || "this"} LinkedIn account?
                  </div>
                )}
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="mt-6 flex gap-3">
              {personasWithCampaigns.length > 0 ? (
                <div className="flex w-full flex-col gap-3">
                  {showAutomatedOption && automatedPreview && (
                    <Button
                      onClick={handleAutomatedDelete}
                      disabled={isDeletingAutomated}
                      className="w-full border border-green-500/20 bg-green-500/10 text-green-400 hover:bg-green-500/20">
                      {isDeletingAutomated ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        "Confirm Deletion"
                      )}
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    onClick={() => onOpenChange(false)}
                    className="w-full hover:bg-zinc-800">
                    Close
                  </Button>
                </div>
              ) : (
                <>
                  <Button
                    variant="ghost"
                    onClick={() => onOpenChange(false)}
                    className="flex-1 hover:bg-zinc-800">
                    Cancel
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={handleDelete}
                    disabled={isDeleting}
                    className="flex-1 bg-red-500/10 text-red-400 hover:bg-red-500/20">
                    {isDeleting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      "Delete LinkedIn Account"
                    )}
                  </Button>
                </>
              )}
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};
