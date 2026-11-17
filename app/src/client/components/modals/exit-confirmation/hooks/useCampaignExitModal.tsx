import { Modals } from "../../modal-renderer/ModalConfig";
import { useModal } from "../../modal-renderer/useModal";
import { UseCampaignExitModalProps } from "../modals/CampaignExitModal";

interface CampaignExitModalData {
  handleSaveAndExit: () => Promise<void>;
  handleExitWithoutSaving: () => void;
  handleCancel: () => void;
}

export function useCampaignExitModal({
  handleSaveAndExit,
  handleExitWithoutSaving,
  handleCancel,
}: UseCampaignExitModalProps) {
  const modal = useModal<CampaignExitModalData>(Modals.CampaignExitModal);

  return {
    open: () => {
      modal.open({
        handleSaveAndExit,
        handleExitWithoutSaving,
        handleCancel,
      });
    },
    close: modal.close,
  };
}
