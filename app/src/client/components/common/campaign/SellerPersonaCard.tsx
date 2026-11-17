import Link from "next/link";
import { useMemo, useState } from "react";

import { SellerPersonaRowWithMailboxes } from "@/common/models/api/sellerPersonas/relationships";
import { SellerPersonaInfoCard } from "./SellerPersonaInfoCard";
import { Edit, Plus, X } from "lucide-react";
import { getPersonaColor, getPersonaGradient } from "./PersonaUtils";
import { useRouter } from "next/navigation";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/client/components/ui/avatar";
import { Button } from "@/client/components/ui/button";
import Tooltip from "@/client/components/common/INTooltip";
import DeleteSellerPersonaDialog from "./DeleteSellerPersonaDialog";
import { sellerPersonaApi } from "@/client/api/query-keys/sellerPersona";
import { useQuery } from "@tanstack/react-query";

type Props = {
  sellerPersona: SellerPersonaRowWithMailboxes;
  name: string;
  index: number;
  isView?: boolean;
  isAddPersona?: boolean;
  isActive?: boolean;
  onActivate?: (id: string) => Promise<void>;
  onDeactivate?: (id: string) => Promise<void>;
  isCampaignMode?: boolean;
  disableDeactivation?: boolean;
  isLinkedInCampaign?: boolean;
  isSelectable?: boolean;
};

export const SellerPersonaCard = ({
  sellerPersona,
  index,
  isView,
  isAddPersona,
  isActive = false,
  onActivate,
  onDeactivate,
  isCampaignMode = false,
  disableDeactivation = false,
  isLinkedInCampaign = false,
  isSelectable,
}: Props) => {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const router = useRouter();
  const memoizedSellerPersona = useMemo(() => {
    return sellerPersona;
  }, [sellerPersona]);

  const { data: campaignSellerPersonas } = useQuery({
    ...sellerPersonaApi.campaign(sellerPersona.id),
    enabled: !isAddPersona,
  });

  const personaColors = getPersonaColor(index);

  const [isActivating, setIsActivating] = useState(false);

  const onClickActivate = async () => {
    try {
      setIsActivating(true);
      await onActivate?.(sellerPersona.id);
    } finally {
      setIsActivating(false);
    }
  };

  const onClickDeactivate = async () => {
    try {
      setIsActivating(true);
      await onDeactivate?.(sellerPersona.id);
    } finally {
      setIsActivating(false);
    }
  };

  if (isAddPersona) {
    return (
      <div className="w-full max-w-[330px] cursor-pointer overflow-hidden rounded-lg border border-zinc-800 bg-black shadow-lg shadow-black/20 transition-all duration-200 hover:shadow-xl hover:shadow-black/30">
        <div className="relative w-full bg-zinc-800 px-5 py-4 text-center">
          <div className="flex flex-col items-center justify-center">
            <span className="text-lg font-semibold uppercase leading-tight tracking-wide text-white">
              Add New
            </span>
          </div>
        </div>

        <div
          className="relative flex h-[150px] items-center justify-center bg-gradient-to-b from-zinc-800/40 to-black"
          onClick={() => {
            if (isView) {
              return;
            }
            router.push("/settings/sender-persona/add-sender-persona");
          }}>
          <div className="flex h-[110px] w-[110px] items-center justify-center rounded-full bg-zinc-800">
            <Plus className="h-12 w-12 text-zinc-400" />
          </div>
        </div>

        <div className="bg-black p-5 text-center" style={{ height: "365px" }}>
          <div className="mb-1 flex items-center justify-center gap-1.5">
            <h3 className="text-xl font-bold text-zinc-300">Add New Persona</h3>
          </div>
          <p className="mb-3 text-sm text-zinc-400">
            Create a new persona for your campaigns
          </p>
        </div>
      </div>
    );
  }

  if (isCampaignMode && !isActive) {
    return (
      <div className="w-full max-w-[330px] overflow-hidden rounded-lg border border-zinc-700 bg-zinc-800/40 p-5 opacity-85 shadow-sm transition-opacity hover:opacity-100">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center">
            <div className="mr-3 h-12 w-12 overflow-hidden rounded-full bg-zinc-700">
              <Avatar className="h-12 w-12">
                <AvatarImage
                  src={sellerPersona.photo_url ?? undefined}
                  alt={sellerPersona.name}
                />
                <AvatarFallback
                  className={`bg-gradient-to-b ${getPersonaGradient(index)}`}>
                  {sellerPersona.name.slice(0, 2)?.toUpperCase()}
                </AvatarFallback>
              </Avatar>
            </div>
            <div>
              <h3 className="font-medium">{sellerPersona.name}</h3>
              <p className="text-xs text-zinc-400">
                {sellerPersona.title}, {sellerPersona.company_name}
              </p>
            </div>
          </div>
          <Tooltip
            content={
              !isSelectable
                ? "This persona does not meet the requirements for this campaign type."
                : undefined
            }
            delayDuration={300}
            disabled={isSelectable}>
            <Button
              variant="outline"
              size="sm"
              onClick={onClickActivate}
              className="ml-2 text-xs"
              disabled={!isSelectable || isView}
              isLoading={isActivating}>
              {isLinkedInCampaign ? "Select" : "Activate"}
            </Button>
          </Tooltip>
        </div>

        <div className="mt-2 flex items-center justify-center rounded-md bg-zinc-700/30 p-2">
          <span className="text-center text-xs text-zinc-300">
            Click <strong>{isLinkedInCampaign ? "Select" : "Activate"}</strong>{" "}
            to{" "}
            {isLinkedInCampaign
              ? "use for LinkedIn campaign"
              : "include in A/B testing"}
          </span>
        </div>

        {!isLinkedInCampaign && sellerPersona.mailboxes.length === 0 && (
          <div className="mt-3 flex items-center rounded-md border border-amber-800/30 bg-amber-950/40 p-3">
            <Tooltip
              content="You need to edit this persona and add at least one mailbox"
              delayDuration={300}>
              <div className="flex items-center">
                <span className="mr-2 flex-shrink-0 text-amber-500">⚠️</span>
                <p className="text-xs text-amber-200">
                  This persona cannot be used until mailboxes are associated
                  with it
                </p>
              </div>
            </Tooltip>
          </div>
        )}

        {/* LinkedIn account warning for LinkedIn campaign types */}
        {isLinkedInCampaign &&
          (!sellerPersona.linkedin_accounts ||
            sellerPersona.linkedin_accounts?.length === 0) && (
            <div className="mt-3 flex items-center rounded-md border border-amber-800/30 bg-amber-950/40 p-3">
              <Tooltip
                content={
                  isLinkedInCampaign === true
                    ? "You cannot use this persona until a LinkedIn account is associated."
                    : null
                }
                delayDuration={300}>
                <div className="flex items-center">
                  <span className="mr-2 flex-shrink-0 text-amber-500">⚠️</span>
                  <p className="text-xs text-amber-200">
                    {isLinkedInCampaign === true
                      ? "This persona cannot be used until a LinkedIn account is associated."
                      : null}
                  </p>
                </div>
              </Tooltip>
            </div>
          )}
      </div>
    );
  }

  return (
    <div
      className={`gap-1 overflow-hidden rounded-lg border bg-zinc-950 shadow-lg shadow-black/20 transition-all duration-200 hover:shadow-xl hover:shadow-black/30 ${personaColors.border} w-full max-w-[330px]`}>
      <div
        className={`relative w-full py-4 pr-20 ps-5 text-center ${personaColors.header}`}>
        {!isView && (
          <div className="absolute right-2 top-1/2 flex -translate-y-1/2 justify-end">
            <Link
              href={`/settings/sender-persona/edit-sender-persona/${sellerPersona.id}`}>
              <Button
                variant="ghost"
                size="icon"
                type="button"
                className="h-7 w-7 rounded-full bg-black/20 text-black hover:bg-black/40">
                <Edit className="h-3.5 w-3.5" />
              </Button>
            </Link>

            {isCampaignMode ? (
              <Tooltip
                disabled={disableDeactivation}
                content={"Disable this sender persona for this campaign"}>
                <Button
                  variant="ghost"
                  size="icon"
                  type="button"
                  onClick={onClickDeactivate}
                  isLoading={isActivating}
                  disabled={disableDeactivation}
                  className="ml-1 h-7 w-7 rounded-full bg-black/20 text-black hover:bg-black/40"
                  icon={<X className="h-3.5 w-3.5" />}
                />
              </Tooltip>
            ) : (
              <>
                <DeleteSellerPersonaDialog
                  setDeleteDialogOpen={setDeleteDialogOpen}
                  sellerPersona={sellerPersona}
                  deleteDialogOpen={deleteDialogOpen}
                  campaignSellerPersonas={campaignSellerPersonas ?? []}
                />
              </>
            )}
          </div>
        )}

        <div className="flex flex-col items-center justify-center ps-14">
          <span className="text-lg font-semibold uppercase leading-tight tracking-wide">
            {memoizedSellerPersona.title}
          </span>
        </div>
      </div>
      <div
        className={`h-[150px] bg-gradient-to-b ${getPersonaGradient(index)} relative flex items-center justify-center`}>
        <div className="h-[110px] w-[110px] overflow-hidden rounded-full border-4 border-white/10 shadow-xl">
          <Avatar className={`h-[6.5rem] w-[6.5rem]`}>
            <AvatarImage
              src={sellerPersona.photo_url ?? undefined}
              alt={sellerPersona.name}
            />
            <AvatarFallback
              className={`bg-gradient-to-b ${getPersonaGradient(index)}`}>
              {sellerPersona.name.slice(0, 2)?.toUpperCase()}
            </AvatarFallback>
          </Avatar>
        </div>
      </div>
      <div className="bg-zinc-950 p-5 text-center">
        <SellerPersonaInfoCard sellerPersona={memoizedSellerPersona} />

        {sellerPersona.mailboxes.length === 0 &&
          (sellerPersona.linkedin_accounts || [])?.length === 0 && (
            <div className="mt-3 flex items-center rounded-md border border-amber-800/30 bg-amber-950/40 p-3">
              <span className="mr-2 text-amber-500">⚠️</span>
              <p className="text-xs text-amber-200">
                This persona cannot be used until mailbox or LinkedIn associated
                with it
              </p>
            </div>
          )}
      </div>
    </div>
  );
};
