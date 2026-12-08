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

export const SubscriptionIssueDialog = (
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

  // Determine if this is a cancelled or paused subscription
  const isCancelled = modelData?.reason === "subscription_cancelled";
  const isPaused = modelData?.reason === "subscription_paused";

  // Get the appropriate styling based on the issue type
  const getIssueColor = () => {
    if (isCancelled) {
      return "text-red-300";
    }
    if (isPaused) {
      return "text-amber-300";
    }
    return "text-zinc-300";
  };

  const getIssueTitle = () => {
    if (isCancelled) {
      return "Your subscription has been cancelled";
    }
    if (isPaused) {
      return "Your subscription is currently paused";
    }
    return "Subscription Issue";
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
            <p className={`mb-3 text-lg font-medium ${getIssueColor()}`}>
              {getIssueTitle()}
            </p>
            <p className="text-zinc-400">{modelData?.upgrade?.limitText}</p>
          </div>
        </div>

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
