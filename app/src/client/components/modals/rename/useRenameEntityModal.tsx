import { Modals } from "@/client/components/modals/modal-renderer/ModalConfig";
import { useModal } from "@/client/components/modals/modal-renderer/useModal";
import { RenameEntityModalProps } from "@/client/components/modals/rename/RenameEntityModal";

export type UseRenameEntityModalOptions = RenameEntityModalProps;

export function useRenameEntityModal(props: UseRenameEntityModalOptions) {
  const modal = useModal<RenameEntityModalProps>(Modals.RenameEntityModal);

  return {
    open: () => {
      modal.open(props);
    },
    close: modal.close,
  };
}
