import { Modals } from "@/client/components/modals/modal-renderer/ModalConfig";
import { useModal } from "@/client/components/modals/modal-renderer/useModal";
import { ScreenshotModalProps } from "@/client/components/modals/screenshot/modals/ScreenshotModal";

export type UseScreenshotModalOptions = {
  url: string;
  title?: string;
};

export function useScreenshotModal({ url, title }: UseScreenshotModalOptions) {
  const modal = useModal<ScreenshotModalProps>(Modals.ScreenshotModal);

  return {
    open: () => {
      modal.open({
        url,
        title,
      });
    },
    close: modal.close,
  };
}
