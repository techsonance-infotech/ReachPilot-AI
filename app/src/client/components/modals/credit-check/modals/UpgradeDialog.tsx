"use client";
import { Button } from "@/client/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from "@/client/components/ui/dialog";
import { useRouter } from "next/navigation";
import { useModal } from "@/client/components/modals/modal-renderer/useModal";
import { CreditCheckModalData } from "../types";

export const UpgradeDialog = (
  modelData: CreditCheckModalData & { closeDisabled?: boolean },
) => {
  const router = useRouter();
  const { close } = useModal();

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

  return (
    <Dialog open={true} onOpenChange={handleClose}>
      <DialogContent className="modelData-[state=open]:animate-in modelData-[state=closed]:animate-out modelData-[state=closed]:fade-out-0 modelData-[state=open]:fade-in-0 modelData-[state=closed]:zoom-out-95 modelData-[state=open]:zoom-in-95 max-w-xl border border-zinc-800 bg-zinc-900 p-6 text-white">
        <DialogTitle className="mb-5 text-center text-2xl font-semibold">
          Hi{" "}
          <span className="font-bold text-yellow-400">
            {modelData?.user?.name}
          </span>
          ! <span className="text-yellow-300">👋</span>
        </DialogTitle>
        <DialogDescription />

        <div className="mb-5 rounded-lg border border-zinc-700/30 bg-zinc-800/50 px-3 py-5">
          <div className="mb-4 text-center">
            <p className="text-lg text-zinc-200">
              <span className="font-medium text-indigo-300">
                {modelData?.feature?.name}
              </span>{" "}
              is only available on the{" "}
              <span className="font-bold text-indigo-300">
                {modelData?.upgrade?.requiredPlan}
              </span>{" "}
              or higher. Upgrade your plan to unlock this feature.
            </p>
            <p className="mt-2 text-zinc-400">
              You're currently on the{" "}
              <span className="font-medium text-zinc-300">
                {modelData?.upgrade?.currentPlan}
              </span>{" "}
              plan, which doesn't include this feature.
            </p>
          </div>

          {modelData?.reason === "limit_reached" && (
            <div className="mb-4 rounded bg-zinc-700/30 p-3 text-center">
              <p className="mb-1 text-sm text-zinc-300">
                Your current usage:{" "}
                <span className="font-medium">
                  {modelData?.credits?.used}/
                  {modelData?.credits?.limit === -1
                    ? "∞"
                    : modelData?.credits?.limit}
                </span>
              </p>
              <div className="mb-1 h-2 w-full rounded-full bg-zinc-700">
                <div
                  className="h-2 rounded-full bg-indigo-500"
                  style={{
                    width:
                      modelData?.credits?.limit === -1
                        ? "100%"
                        : `${Math.min(100, ((modelData?.credits?.used ?? 0) / (modelData?.credits?.limit ?? 1)) * 100)}%`,
                  }}></div>
              </div>
            </div>
          )}
        </div>

        {modelData?.upgrade?.limitText && (
          <p className="mb-5 text-center text-sm text-zinc-400">
            {modelData?.upgrade?.limitText}
          </p>
        )}

        <DialogFooter className="flex flex-row space-x-3">
          <Button
            onClick={handleRedirect}
            className="group relative flex h-10 w-full flex-1 items-center justify-center gap-2 overflow-hidden rounded-md border border-[#2563eb]/20 bg-[#2563eb] px-3 py-3 text-base font-medium text-white shadow-md shadow-[#2563eb]/20 transition-all duration-200 hover:bg-[#1d4ed8]">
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
