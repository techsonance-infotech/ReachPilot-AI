import { Button } from "@/client/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/client/components/ui/dialog";
import { Save } from "lucide-react";
import { useState } from "react";
export interface UseCampaignExitModalProps {
  handleSaveAndExit: () => Promise<void>;
  handleExitWithoutSaving: () => void;
  handleCancel: () => void;
}

export function CampaignExitModal({
  handleSaveAndExit,
  handleExitWithoutSaving,
  handleCancel,
}: UseCampaignExitModalProps) {
  const [isLoading, setIsLoading] = useState(false);

  const onClickSaveAndExit = async () => {
    try {
      setIsLoading(true);
      await handleSaveAndExit();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={true} onOpenChange={handleCancel}>
      <DialogContent className="border border-zinc-800/60 bg-[#0c0c0f] text-white shadow-2xl shadow-black/40">
        <DialogHeader>
          <DialogTitle className="text-xl font-medium">
            Exit Wizard?
          </DialogTitle>
          <DialogDescription className="mt-2 text-zinc-400">
            You have unsaved changes. Would you like to save your progress
            before exiting?
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="flex flex-col gap-2 sm:flex-row sm:gap-0">
          <Button
            variant="outline"
            onClick={handleCancel}
            className="h-8 border-zinc-800 px-3 py-1.5 text-xs font-normal text-zinc-300 hover:bg-zinc-800/50 hover:text-white">
            Cancel
          </Button>
          <Button
            variant="outline"
            onClick={handleExitWithoutSaving}
            className="h-8 border-zinc-800 px-3 py-1.5 text-xs font-normal text-zinc-300 hover:bg-zinc-800/50 hover:text-white">
            Exit Without Saving
          </Button>
          <Button
            onClick={onClickSaveAndExit}
            isLoading={isLoading}
            className="h-8 rounded-md bg-[#006139] px-3 py-1.5 text-xs font-normal text-white shadow-none transition-all duration-200 hover:bg-[#00512F]"
            icon={<Save className="h-4 w-4" />}>
            Save & Exit
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
