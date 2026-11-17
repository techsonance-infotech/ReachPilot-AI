import { Modals } from "@/client/components/modals/modal-renderer/ModalConfig";
import { useModal } from "@/client/components/modals/modal-renderer/useModal";
import { PurchaseCreditModalProps } from "@/client/components/modals/purchase-credit/modals/PurchaseCreditModal";

export function usePurchaseCreditModal(props: PurchaseCreditModalProps) {
  const modal = useModal<PurchaseCreditModalProps>(Modals.PurchaseCreditModal);

  return {
    open: () => {
      modal.open(props);
    },
    close: modal.close,
  };
}
