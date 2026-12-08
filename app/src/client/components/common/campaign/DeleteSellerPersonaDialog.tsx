import { SellerPersonaRow } from "@reachpilot-ai/db";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../ui/dialog";
import { Loader2, Mail, Trash2, Users } from "lucide-react";
import { ExternalLink } from "lucide-react";
import React, { useState } from "react";
import { Button } from "../../ui/button";
import { useDeleteSellerPersona } from "@/client/api/mutations/seller-persona";
import { toast } from "react-hot-toast";
import Link from "next/link";

export interface SellerPersonaCampaignResponse {
  created_at: string;
  campaign_id: string;
  seller_persona_id: string;
  campaigns: {
    id: string;
    name: string;
    status: string;
  };
}

type Props = {
  sellerPersona: SellerPersonaRow;
  deleteDialogOpen: boolean;
  setDeleteDialogOpen: (open: boolean) => void;
  campaignSellerPersonas: SellerPersonaCampaignResponse[];
};

const DeleteSellerPersonaDialog = ({
  sellerPersona,
  deleteDialogOpen,
  setDeleteDialogOpen,
  campaignSellerPersonas,
}: Props) => {
  const [confirmDeleteDialogOpen, setConfirmDeleteDialogOpen] = useState(false);

  const {
    mutateAsync: deleteSellerPersona,
    isPending: isDeletingSellerPersona,
  } = useDeleteSellerPersona();

  const onDeleteSellerPersona = async () => {
    try {
      await deleteSellerPersona(sellerPersona.id);
      setConfirmDeleteDialogOpen(false);
      toast.success("Seller persona deleted successfully");
    } catch (error: unknown) {
      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error("Failed to delete mailbox");
      }
    }
  };

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        type="button"
        onClick={() => {
          if (campaignSellerPersonas.length > 0) {
            setDeleteDialogOpen(true);
          } else {
            setConfirmDeleteDialogOpen(true);
          }
        }}
        className="ml-1 h-7 w-7 rounded-full bg-black/20 text-black hover:bg-red-400 hover:bg-opacity-60">
        <Trash2 className="h-3.5 w-3.5" />
      </Button>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="fixed left-[50%] top-[50%] z-50 max-h-screen w-full max-w-lg translate-x-[-50%] translate-y-[-50%] overflow-y-auto border border-zinc-800 bg-zinc-900 p-6 text-white shadow-lg">
          <DialogHeader>
            <DialogTitle className="text-2xl font-semibold">
              Cannot Delete Seller Persona
            </DialogTitle>
            <DialogDescription asChild>
              <div className="mt-4 space-y-4">
                <div className="rounded-lg border border-yellow-500/20 bg-yellow-500/10 p-4">
                  <div className="mb-2 text-yellow-400">
                    ⚠️ This seller persona is currently in use
                  </div>
                  <div className="text-zinc-300">
                    This seller persona is being used in the following
                    campaigns:
                  </div>

                  <div className="mt-4 max-h-40 space-y-4 overflow-y-auto">
                    {campaignSellerPersonas.length > 0 &&
                      campaignSellerPersonas.map((campaign) => (
                        <div
                          key={campaign.campaign_id}
                          className="rounded border border-zinc-800 bg-zinc-900/50 p-3">
                          <div className="flex items-center gap-2 text-zinc-300">
                            <Mail className="h-4 w-4 text-blue-400" />
                            <span>Campaign:</span>
                            <span className="font-medium text-white">
                              {campaign.campaigns.name.length > 40
                                ? `${campaign.campaigns.name.slice(0, 40)}...`
                                : campaign.campaigns.name}
                            </span>
                          </div>
                          <div className="mt-1 flex items-center gap-2 text-zinc-300">
                            <Users className="h-4 w-4 text-blue-400" />
                            <span>Status:</span>
                            <span className="font-medium text-white">
                              {campaign.campaigns.status}
                            </span>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>

                <div className="space-y-3 rounded-lg bg-zinc-800/50 p-4">
                  <div className="text-zinc-300">
                    To delete this seller persona:
                  </div>
                  <ol className="list-decimal space-y-2 pl-4 text-zinc-300">
                    <li>
                      Go to <span className="text-white">Campaigns</span>
                    </li>
                    <li>
                      Remove this seller persona from all campaigns listed above
                    </li>
                    <li>Return here to delete the seller persona</li>
                  </ol>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href="/campaigns"
                    className="flex w-full items-center justify-center gap-2 rounded-md border border-blue-500/20 bg-blue-500/10 px-4 py-2 text-blue-400 hover:bg-blue-500/20">
                    Go to Campaigns
                    <ExternalLink className="h-5 w-5" />
                  </Link>
                </div>
              </div>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-6">
            <Button
              variant="ghost"
              onClick={() => setDeleteDialogOpen(false)}
              className="w-full rounded-md bg-zinc-800 px-4 py-2 text-white hover:bg-zinc-700 hover:text-zinc-600">
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={confirmDeleteDialogOpen}
        onOpenChange={setConfirmDeleteDialogOpen}>
        <DialogContent className="fixed left-[50%] top-[50%] z-50 w-full max-w-lg translate-x-[-50%] translate-y-[-50%] border border-zinc-800 bg-zinc-900 p-6 text-white shadow-lg">
          <DialogHeader>
            <DialogTitle className="text-2xl font-semibold">
              Delete sender persona confirmation
            </DialogTitle>
            <DialogDescription className="mt-4 text-xl text-zinc-200">
              Are you sure you want to delete{" "}
              <strong>{sellerPersona?.name}</strong>
              &apos;s sender persona?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-6 flex gap-3">
            <Button
              variant="ghost"
              onClick={() => setConfirmDeleteDialogOpen(false)}
              className="flex-1 hover:bg-zinc-800">
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={onDeleteSellerPersona}
              disabled={isDeletingSellerPersona}
              className="flex-1 bg-red-500/10 text-red-400 hover:bg-red-500/20">
              {isDeletingSellerPersona ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Delete Seller Persona"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default DeleteSellerPersonaDialog;
