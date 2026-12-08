import { AlertCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/client/components/ui/dialog";
import { Button } from "@/client/components/ui/button";
import { useModal } from "../../modal-renderer/useModal";
import { useRouter } from "next/navigation";

interface SubscriptionLimitWarningModalProps {
  currentUsage: number;
  limit: number;
  csvRowCount: number;
}

export const SubscriptionLimitWarningModal: React.FC<
  SubscriptionLimitWarningModalProps
> = ({ currentUsage, limit, csvRowCount }) => {
  const { close } = useModal();
  const router = useRouter();
  const remaining = limit - currentUsage;

  const handleRedirect = () => {
    router.push("/settings/pricing");
    close();
  };

  return (
    <Dialog open={true} onOpenChange={close}>
      <DialogContent className="rounded-lg border border-zinc-700 bg-zinc-900 p-8 shadow-lg sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center text-lg font-bold text-red-500">
            <AlertCircle className="mr-2 h-6 w-6" />
            Contact Upload Limit Exceeded
          </DialogTitle>
          <DialogDescription className="whitespace-pre-line pt-6 text-base text-zinc-300">
            You've uploaded {currentUsage.toLocaleString()} contacts out of your{" "}
            {limit.toLocaleString()} contact limit for this month. You're trying
            to upload {csvRowCount.toLocaleString()} more.
            <br />
            <br />
            {remaining > 0
              ? `Please upload up to ${remaining.toLocaleString()} contacts, or upgrade your plan to increase your limit.`
              : "Please upgrade your plan to increase your limit."}
          </DialogDescription>
        </DialogHeader>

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
            onClick={close}
            className="h-10 w-full flex-1 rounded border-zinc-700 bg-[#020817] px-3 py-3 text-base text-zinc-400 hover:bg-zinc-800">
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
