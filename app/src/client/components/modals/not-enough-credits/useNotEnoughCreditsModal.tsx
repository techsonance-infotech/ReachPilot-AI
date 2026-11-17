import { NotEnoughCreditsModalProps } from "@/client/components/modals/not-enough-credits/NotEnoughCreditsModal";
import { Modals } from "@/client/components/modals/modal-renderer/ModalConfig";
import { useModal } from "@/client/components/modals/modal-renderer/useModal";

export function useNotEnoughCreditsModal(props: NotEnoughCreditsModalProps) {
  const modal = useModal<NotEnoughCreditsModalProps>(
    Modals.NotEnoughCreditsModal,
  );

  return {
    open: (options?: Partial<NotEnoughCreditsModalProps>) => {
      modal.open({
        ...props,
        ...options,
      });
    },
    close: modal.close,
  };
}
