"use client";

import React, { useMemo, useCallback } from "react";
import {
  CampaignSidebarItems,
  CampaignSidebarItemType,
} from "./CampaignSidebarItems";
import Link from "next/link";
import Image from "next/image";
import config from "@/config";
import { useCampaignExitModal } from "../modals/exit-confirmation/hooks/useCampaignExitModal";
import { useRouter, useSearchParams } from "next/navigation";
import { useCampaignCreationContext } from "../campaigns/campaign-creation/CampaignCreationContext";
import toast from "react-hot-toast";
import { Button } from "../ui/button";
import { ArrowLeft } from "lucide-react";
import log from "@/client/utils/log";
import {
  campaignTypeConfigs as _campaignTypeConfigs,
  getCampaignSteps,
} from "@/client/components/campaigns/campaign-creation/campaignSteps";
import { CampaignType, campaignType } from "@reachpilot-ai/db";

type CampaignSidebarProps = {
  steps?: CampaignSidebarItemType[];
};

export const CampaignSidebar = React.memo<CampaignSidebarProps>(({ steps }) => {
  const router = useRouter();
  const context = useCampaignCreationContext({ strictCampaign: false });

  const { data, state, mutations } = context || {};

  const searchParams = useSearchParams();
  // If the campaign is in the creation process, use the type from the search params
  const type = searchParams?.get("type");

  const navigateToCampaigns = useCallback(() => {
    router.push("/campaigns");
  }, [router]);

  const { open: openExitModal, close: closeModal } = useCampaignExitModal({
    handleSaveAndExit: async () => {
      await mutations?.onClickSaveAsDraft();
      const isValid = await mutations?.validateFormBeforeNavigation();
      if (!isValid) {
        toast.error("Unable to save the campaign.");
        return;
      }
      navigateToCampaigns();
      closeModal();
    },
    handleExitWithoutSaving: () => {
      navigateToCampaigns();
      closeModal();
    },
    handleCancel: () => {
      closeModal();
    },
  });

  const handleBackButton = useCallback(async () => {
    if (state?.isViewOnly || !data?.campaign?.id) {
      navigateToCampaigns();
    } else {
      try {
        const isValid = await mutations?.validateFormBeforeNavigation();

        if (isValid) {
          navigateToCampaigns();
        } else {
          openExitModal();
        }
      } catch (error) {
        log.error("Error checking form state", { error });
        openExitModal();
      }
    }
  }, [
    state?.isViewOnly,
    data?.campaign?.id,
    mutations,
    navigateToCampaigns,
    openExitModal,
  ]);

  // If the campaign is already created, use the existing campaign type
  const existingCampaignType = data?.campaign?.type as CampaignType;

  const getSteps = useMemo(() => {
    return (
      steps ??
      getCampaignSteps(
        existingCampaignType ??
          (type as CampaignType) ??
          campaignType.Values["One click"],
        data?.campaign?.is_freeform_campaign || false,
      )
    );
  }, [steps, existingCampaignType, type, data?.campaign?.is_freeform_campaign]);

  return (
    <aside className="inset-y-0 z-[39] h-screen min-w-56 overflow-y-auto overflow-x-hidden border-r bg-zinc-950 shadow-md">
      <div className="relative flex h-[calc(100%-50px)] flex-col items-center justify-between overflow-y-auto">
        <div className="w-full">
          <div className="flex flex-col items-center p-4">
            <Link href="/dashboard">
              <Image
                src="/logo.png"
                alt={config.appName || "ReachPilot-AI"}
                width={175}
                height={35}
                className="h-auto w-[175px] object-contain"
                priority
              />
              <div className="mt-2 h-[2px] w-[60px] rounded-sm bg-gradient-to-r from-white/70 to-white/10"></div>
            </Link>
          </div>

          <div className="border-b border-t border-zinc-800 px-3 pb-4 pt-8 text-center">
            <div className="mb-3 text-center">
              <span className="text-[13px] font-bold uppercase tracking-wide text-zinc-400">
                CAMPAIGN WIZARD
              </span>
            </div>
            <div className="flex justify-center">
              <Button
                variant="outline"
                onClick={handleBackButton}
                className="flex h-8 w-full items-center justify-center gap-1.5 rounded-md border-0 bg-zinc-800/80 py-1 text-xs text-zinc-300 transition-colors hover:bg-zinc-700 hover:text-white">
                <ArrowLeft className="h-4 w-4" />
                <span>Exit</span>
              </Button>
            </div>
          </div>
          <div className="flex flex-1 justify-center p-4 pt-4">
            <div className="w-full">
              {getSteps.map((item: CampaignSidebarItemType, index: number) => (
                <CampaignSidebarItems
                  key={`sidebar-item-${item.title}`}
                  item={item}
                  index={index}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="fixed bottom-3 left-0 z-40 w-[220px] px-4">
        <div className="flex items-center text-[13px] text-zinc-300">
          <span className="mr-2 inline-flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#2563eb]"></span>
          <span>= visited/completed</span>
        </div>
      </div>
    </aside>
  );
});

CampaignSidebar.displayName = "CampaignSidebar";
