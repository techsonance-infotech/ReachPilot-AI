import { Modals } from "@/client/components/modals/modal-renderer/ModalConfig";
import { useModal } from "@/client/components/modals/modal-renderer/useModal";

export type UseAccountInfoMissingModalOptions = {
  hasCompanyInfo: boolean;
  hasSellerPersonaInfo: boolean;
  hasMailboxInfo: boolean;
  hasLinkedinInfo: boolean;
  hasConnectedMailboxes: boolean;
  hasLinkedinAccount?: boolean;
  isLinkedinCampaign?: boolean;
  hasConnectedLinkedIn?: boolean;
  isSalesNavigatorRequired?: boolean;
  hasSalesNavigatorLinkedIn?: boolean;
};

export type AccountInfoMissingModalProps = UseAccountInfoMissingModalOptions & {
  isOpen: boolean;
  onClose: () => void;
};

export function useAccountInfoMissingModal({
  hasCompanyInfo,
  hasSellerPersonaInfo,
  hasMailboxInfo,
  hasConnectedMailboxes,
  hasSalesNavigatorLinkedIn,
  hasConnectedLinkedIn,
  hasLinkedinInfo,
}: UseAccountInfoMissingModalOptions) {
  const modal = useModal<AccountInfoMissingModalProps>(
    Modals.AccountInfoMissingModal,
  );
  return {
    open: (campaignType: string = "") => {
      modal.open({
        isOpen: true,
        onClose: modal.close,
        hasCompanyInfo,
        hasSellerPersonaInfo,
        hasMailboxInfo,
        hasLinkedinInfo,
        hasConnectedMailboxes,
        hasConnectedLinkedIn,
        hasSalesNavigatorLinkedIn,

        isSalesNavigatorRequired:
          campaignType === "linkedin-sales-navigator" || false,
        isLinkedinCampaign: campaignType?.toLowerCase().includes("linkedin"),
      });
    },
    close: modal.close,
  };
}
