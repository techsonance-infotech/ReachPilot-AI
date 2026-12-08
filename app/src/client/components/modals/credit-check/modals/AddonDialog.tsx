"use client";
import { Button } from "@/client/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from "@/client/components/ui/dialog";
import { useModal } from "@/client/components/modals/modal-renderer/useModal";
import { CreditCheckModalData } from "../types";
import { useRouter } from "next/navigation";

export const AddonDialog = (
  modelData: CreditCheckModalData & { closeDisabled?: boolean },
) => {
  const { close } = useModal();
  const router = useRouter();

  const handleRedirect = () => {
    router.push("/settings/pricing");
    close();
  };

  const handleClose = () => {
    if (modelData?.closeDisabled) {
      router.push("/dashboard");
    }
    close();
  };

  // Determine if this feature has an addon available
  const hasAddon = Boolean(modelData?.addon?.costText);
  const upgradeToHigherPlanText = modelData.plan.next
    ? `Please upgrade your plan to ${modelData.plan.next} or higher.`
    : "Please upgrade your plan to a higher.";
  const purchaseAddonText =
    hasAddon && modelData.feature.name
      ? `Purchase more credits via ${modelData.feature.name} Addon`
      : "";

  return (
    <Dialog open={true} onOpenChange={handleClose}>
      <DialogContent className="modelData-[state=open]:animate-in modelData-[state=closed]:animate-out modelData-[state=closed]:fade-out-0 modelData-[state=open]:fade-in-0 modelData-[state=closed]:zoom-out-95 modelData-[state=open]:zoom-in-95 max-w-2xl border border-zinc-800 bg-zinc-900 p-6 text-white">
        <DialogTitle className="mb-4 text-center text-2xl font-semibold">
          {modelData?.reason === "plan_upgrade_required"
            ? `Feature Unavailable`
            : `You're out of ${modelData?.feature?.name}`}
        </DialogTitle>
        <DialogDescription className="sr-only" />

        <div className="mb-5 text-center">
          <p className="mb-3 text-xl">
            Hi <span className="font-bold">{modelData?.user?.name}</span>! 👋
          </p>

          {modelData?.credits && (
            <div className="mb-4 rounded-lg bg-zinc-800 p-3">
              <p className="mb-2 text-balance text-base font-medium">
                {hasAddon
                  ? `You have used ${modelData?.credits?.used}/${modelData?.credits?.limit === -1 ? "∞" : modelData?.credits?.limit} credits. ${purchaseAddonText}`.trim()
                  : `You have used ${modelData?.credits?.used}/${modelData?.credits?.limit === -1 ? "∞" : modelData?.credits?.limit} credits. ${upgradeToHigherPlanText} ${purchaseAddonText}`.trim()}
              </p>
              <div className="mb-1 h-2 w-full rounded-full bg-zinc-700">
                <div
                  className="h-2 rounded-full bg-amber-500"
                  style={{
                    width:
                      modelData?.credits?.limit === -1
                        ? "100%"
                        : `${Math.min(100, (modelData?.credits?.used / modelData?.credits?.limit) * 100)}%`,
                  }}></div>
              </div>
            </div>
          )}

          {modelData?.reason === "plan_upgrade_required" &&
            modelData?.upgrade && (
              <p className="mb-3 text-base font-medium text-white">
                This feature is only available in{" "}
                {modelData?.upgrade?.requiredPlan} plan. Please upgrade to
                access it.
              </p>
            )}

          {modelData?.feature?.description && (
            <p className="mb-3 text-sm italic text-zinc-400">
              "{modelData?.feature?.description}"
            </p>
          )}
        </div>

        <p className="text-base text-zinc-200">You have following options:</p>
        <div className="mb-5 space-y-4">
          {modelData?.addon?.costText &&
            modelData?.reason !== "plan_upgrade_required" && (
              <div className="hover:bg-zinc-750 rounded border border-zinc-700 bg-zinc-800 p-4 transition-colors">
                <div className="flex items-start gap-3">
                  <span className="flex-shrink-0 text-lg">🔹</span>
                  <div className="min-w-0 flex-1">
                    <span className="block text-lg font-medium text-white">
                      Buy more {modelData?.feature?.name}
                    </span>
                    <span className="text-base text-zinc-300">
                      Quick top-up at just{" "}
                      <span className="font-medium">
                        {modelData?.addon?.costText}
                      </span>
                      .
                    </span>
                  </div>
                </div>
              </div>
            )}

          {modelData?.upgrade && (
            <div className="hover:bg-zinc-750 rounded border border-zinc-700 bg-zinc-800 p-4 transition-colors">
              <div className="flex items-start gap-3">
                <span className="flex-shrink-0 text-lg">🔹</span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-medium text-white">
                      Upgrade to '{modelData?.upgrade?.requiredPlan}' plan
                    </span>
                    <span className="rounded-full bg-zinc-700 px-2 py-0.5 text-xs text-zinc-300">
                      Most popular
                    </span>
                  </div>
                  <span className="mb-2 block text-base text-zinc-300">
                    Various additional credits, premium features, and advanced
                    tools to help you scale faster! 🚀
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="mt-5 flex flex-row space-x-3">
          <Button
            className="group relative flex h-10 w-full flex-1 items-center justify-center gap-2 overflow-hidden rounded-md border border-[#2563eb]/20 bg-[#2563eb] px-3 py-3 text-base font-medium text-white shadow-md shadow-[#2563eb]/20 transition-all duration-200 hover:bg-[#1d4ed8]"
            onClick={handleRedirect}>
            <span className="absolute inset-0 bg-gradient-to-r from-[#2563eb]/0 via-[#2563eb]/30 to-[#2563eb]/0 transition-transform duration-1000 ease-in-out group-hover:translate-x-full"></span>
            <span className="text-lg">🚀</span>
            <span>Go to pricing</span>
          </Button>
          <Button
            variant="outline"
            onClick={handleClose}
            className="h-10 w-full flex-1 rounded border-zinc-700 bg-[#020817] px-3 py-3 text-base text-zinc-400 hover:bg-zinc-800">
            Not right now
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
