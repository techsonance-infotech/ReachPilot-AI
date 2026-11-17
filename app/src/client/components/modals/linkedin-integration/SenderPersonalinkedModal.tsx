import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/client/components/ui/dialog";
import { useModal } from "../modal-renderer/useModal";
import { BorderShine } from "../../common/BorderShine";
import { useState, useEffect, useCallback } from "react";
import {
  useCreateLinkedinSellerPersona,
  useDeleteLinkedinSellerPersona,
} from "@/client/api/mutations/seller-persona";
import { SellerPersonaRowWithMailboxes } from "@/common/models/api/sellerPersonas/relationships";
import { AlertTriangle, X, Linkedin } from "lucide-react";
import { Button } from "@/client/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/client/components/ui/select";
import { Label } from "@/client/components/ui/label";
import { sellerPersonaApi } from "@/client/api/query-keys/sellerPersona";
import { SellerPersonaCampaignResponse } from "../../common/campaign/DeleteSellerPersonaDialog";

export type ExistingLeadsCampaignCreationModalProps = {
  senderPersonaList?: SellerPersonaRowWithMailboxes[];
  currentLinkedInId?: string;
  userId: string;
  workspaceId: string;
};

export function SenderPersonaLinkedModal({
  senderPersonaList,
  currentLinkedInId,
  userId,
  workspaceId,
}: ExistingLeadsCampaignCreationModalProps) {
  const { close } = useModal();
  const [selectedPersonas, setSelectedPersonas] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const { mutateAsync: createLinkedinSellerPersona } =
    useCreateLinkedinSellerPersona(userId, workspaceId);
  const { mutateAsync: deleteLinkedinSellerPersona } =
    useDeleteLinkedinSellerPersona(userId, workspaceId);

  // Get currently associated personas for this LinkedIn account
  const getCurrentlyAssociatedPersonas = useCallback(() => {
    if (!senderPersonaList || !currentLinkedInId) {
      return [];
    }

    return senderPersonaList
      .filter((persona) =>
        persona.linkedin_accounts?.some(
          (account) => account.id === currentLinkedInId,
        ),
      )
      .map((persona) => persona.id);
  }, [senderPersonaList, currentLinkedInId]);

  // Initialize selected personas with currently associated ones
  useEffect(() => {
    const currentlyAssociated = getCurrentlyAssociatedPersonas();
    setSelectedPersonas(currentlyAssociated);
  }, [senderPersonaList, currentLinkedInId, getCurrentlyAssociatedPersonas]);

  const handlePersonaSelect = (personaId: string) => {
    if (!selectedPersonas.includes(personaId)) {
      setSelectedPersonas((prev) => [...prev, personaId]);
    }
  };

  const removePersona = async (
    persona?: SellerPersonaRowWithMailboxes | null,
  ) => {
    if (!persona) {
      return;
    }

    let campaignSellerPersonas: SellerPersonaCampaignResponse[] = [];
    try {
      campaignSellerPersonas = await sellerPersonaApi
        .campaign(persona.id)
        .queryFn({
          queryKey: sellerPersonaApi.campaign(persona.id).queryKey,
          signal: new AbortController().signal,
          meta: undefined,
        });
    } catch {
      campaignSellerPersonas = [];
    }
    if (
      (campaignSellerPersonas || []).length > 0 &&
      persona.linkedin_accounts?.some(
        (linkedinAcc) => linkedinAcc?.id === currentLinkedInId,
      )
    ) {
      const campaignNames = campaignSellerPersonas
        ?.map(({ campaigns }) => campaigns.name)
        .join(", ");
      setError(
        `The sender persona "${persona.name}" is associated with campaign ${campaignNames}`,
      );
      return;
    }
    setError("");
    setSelectedPersonas((prev) => prev.filter((id) => id !== persona.id));
  };

  const handleSubmit = async () => {
    try {
      if (!currentLinkedInId) {
        return;
      }

      setIsLoading(true);
      setError(null);

      const currentlyAssociated = getCurrentlyAssociatedPersonas();
      const toAdd = selectedPersonas.filter(
        (id) => !currentlyAssociated.includes(id),
      );
      const toRemove = currentlyAssociated.filter(
        (id) => !selectedPersonas.includes(id),
      );

      // Create new associations
      for (const personaId of toAdd) {
        await createLinkedinSellerPersona({
          personaId,
          linkedin_id: currentLinkedInId,
        });
      }

      // Remove old associations
      for (const personaId of toRemove) {
        await deleteLinkedinSellerPersona({
          personaId,
        });
      }

      close();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "An error has occurred while updating associations. Please try again",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open onOpenChange={close}>
      <DialogContent className="max-w-xl">
        <BorderShine />
        <button
          onClick={close}
          className="ring-offset-background focus:ring-ring data-[state=open]:bg-accent data-[state=open]:text-muted-foreground absolute right-4 top-4 rounded-sm opacity-70 transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:pointer-events-none">
          <X className="h-4 w-4" />
          <span className="sr-only">Close</span>
        </button>

        <DialogHeader>
          <DialogTitle>Associate Sender Personas</DialogTitle>
          <DialogDescription>
            Select which sender personas should be associated with this LinkedIn
            account:
          </DialogDescription>
        </DialogHeader>

        <div className="px-6">
          <div className="mb-3 flex items-center justify-between">
            <Label className="flex items-center">Associated personas</Label>
            <span className="rounded-md bg-zinc-800 px-2 py-1 text-xs text-zinc-400">
              {selectedPersonas.length} of {senderPersonaList?.length ?? 0}{" "}
              connected
            </span>
          </div>

          <div className="mb-3 rounded-md border border-zinc-800 bg-zinc-900/50 p-4">
            {selectedPersonas.length === 0 ? (
              <div className="flex items-center rounded-md border border-amber-800/30 bg-amber-950/40 p-3">
                <AlertTriangle className="mr-2 h-5 w-5 flex-shrink-0 text-amber-500" />
                <p className="text-sm text-amber-200">
                  You haven't associated any personas to this LinkedIn account.
                  You won't be able to use this LinkedIn account in a campaign
                  if it's not associated to any personas.
                </p>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {senderPersonaList
                  ?.filter((persona) => selectedPersonas.includes(persona.id))
                  .map((persona) => (
                    <div
                      key={persona.id}
                      className="flex items-center rounded-md bg-zinc-800 px-3 py-1 text-xs text-white">
                      <Linkedin className="mr-1.5 h-3 w-3 text-zinc-400" />
                      <span className="mr-1.5">{persona.name}</span>
                      <button
                        type="button"
                        className="text-zinc-500 transition-colors hover:text-red-400"
                        onClick={() => removePersona(persona)}>
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between">
            <Select
              key={`persona-select-${selectedPersonas.join("-")}`}
              disabled={
                senderPersonaList?.length === selectedPersonas.length &&
                senderPersonaList?.length !== undefined
              }
              onValueChange={handlePersonaSelect}>
              <SelectTrigger
                className={`mr-2 h-auto w-full rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-[9px] text-white ${
                  senderPersonaList?.length === selectedPersonas.length &&
                  senderPersonaList?.length !== undefined
                    ? "cursor-not-allowed opacity-70"
                    : ""
                }`}>
                <SelectValue
                  placeholder={
                    senderPersonaList?.length === selectedPersonas.length &&
                    senderPersonaList?.length !== undefined
                      ? "All personas selected"
                      : "Add another persona..."
                  }
                />
              </SelectTrigger>
              <SelectContent className="bg-zinc-800">
                {senderPersonaList &&
                senderPersonaList.filter(
                  (persona) => !selectedPersonas.includes(persona.id),
                ).length > 0 ? (
                  senderPersonaList
                    .filter(
                      (persona) =>
                        !selectedPersonas.includes(persona.id) &&
                        persona.linkedin_accounts?.filter(
                          (per) => per.id !== currentLinkedInId,
                        )?.length !== 1,
                    )
                    .map((persona) => (
                      <SelectItem
                        key={persona.id}
                        value={persona.id}
                        className="text-zinc-400 hover:!bg-zinc-700/20 hover:!text-white">
                        {persona.name}
                      </SelectItem>
                    ))
                ) : (
                  <div className="px-2 py-2 text-sm text-zinc-500">
                    All personas are already selected
                  </div>
                )}
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter className="gap-3">
          <Button variant="outline" onClick={close} disabled={isLoading}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isLoading}>
            {isLoading ? "Updating..." : "Update Associations"}
          </Button>
        </DialogFooter>

        {error && (
          <div className="relative m-4 mt-5 rounded-lg border border-red-800 bg-red-950/50 p-4 text-sm">
            <button
              onClick={() => setError("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 hover:bg-red-800/50">
              <X className="h-4 w-4 text-red-400" />
            </button>

            <p className="pr-6 text-center text-red-400">{error}</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
