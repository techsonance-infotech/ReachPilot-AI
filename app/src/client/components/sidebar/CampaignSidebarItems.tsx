"use client";

import { ReactNode, memo, useCallback } from "react";
import { useCampaignCreationContext } from "../campaigns/campaign-creation/CampaignCreationContext";
import Link from "next/link";
import { cn } from "@/client/utils/cn";
import { CampaignStep } from "@/client/components/campaigns/campaign-creation/campaignSteps";

export type CampaignSidebarItemType = {
  icon?: ReactNode;
  title: ReactNode;
  href: CampaignStep;
  aliases?: string[];
  numbers?: string;
  optional?: boolean;
};

type CampaignSidebarItemProps = {
  item: CampaignSidebarItemType;
  index: number;
};

export const CampaignSidebarItems = memo<CampaignSidebarItemProps>(
  ({ item, index }) => {
    const context = useCampaignCreationContext({ strictCampaign: false });
    const isVisited =
      context && context.wizard.visitedSteps.includes(item.href);
    const isActive = context && context.wizard.currentStep === item.href;
    const isClickable = !!context; // Allow clicking if context exists

    const handleClick = useCallback(
      (e: React.MouseEvent) => {
        if (!context) {
          return;
        }

        e.preventDefault();

        if (context.wizard.currentStep !== item.href) {
          context.wizard.goToStep(item.href);
        }
      },
      [context, item.href],
    );

    return (
      <Link
        href={item.href}
        onClick={handleClick}
        className={cn(
          "group mb-5 mt-1 block last:mb-0",
          isClickable
            ? "cursor-pointer opacity-100"
            : "pointer-events-none opacity-50",
        )}>
        <div
          className={`relative flex w-full cursor-pointer items-center pl-10 pr-2 opacity-100`}
          style={{ minHeight: "28px" }}>
          <div className="absolute left-[18px] -translate-x-1/2">
            {isVisited ? (
              <div
                className="relative flex items-center justify-center rounded-full bg-[#2563eb]"
                style={{ height: "24px", width: "24px" }}>
                <span className="text-xs font-medium text-white">
                  {index + 1}
                </span>
                <div
                  className={`absolute left-1/2 top-full h-5 w-0.5 -translate-x-1/2 bg-zinc-700 ${isVisited && "!bg-[#2563eb]"} group-last:hidden`}
                  style={{ top: "24px" }}></div>
              </div>
            ) : (
              <div
                className={`relative flex items-center justify-center rounded-full border border-zinc-700 bg-zinc-900 text-xs font-medium text-white ${isActive && "border-white/60 bg-white/10 !text-white"} ${item.optional && "border-zinc-600/70"}`}
                style={{
                  height: "24px",
                  width: "24px",
                  boxSizing: "border-box",
                }}>
                {index + 1}
                <div
                  className={`absolute left-1/2 top-full h-5 w-0.5 -translate-x-1/2 bg-zinc-700 group-last:hidden`}
                  style={{ top: "24px" }}></div>
              </div>
            )}
          </div>
          <div className="flex flex-col">
            <p
              className={cn(
                "text-sm font-medium text-zinc-400",
                isActive && "text-[15px] !font-bold !text-white",
              )}>
              {item.title}
            </p>
            {item.optional && (
              <span className="mt-0.5 w-fit rounded-sm bg-zinc-800/80 px-1 py-0.5 text-[9px] font-normal text-zinc-500">
                OPTIONAL
              </span>
            )}
          </div>
        </div>
      </Link>
    );
  },
);

CampaignSidebarItems.displayName = "CampaignSidebarItems";
