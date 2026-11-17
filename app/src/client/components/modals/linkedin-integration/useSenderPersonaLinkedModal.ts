import { SellerPersonaRowWithMailboxes } from "@/common/models/api/sellerPersonas/relationships";
import { Modals } from "../modal-renderer/ModalConfig";
import { useModal } from "../modal-renderer/useModal";

interface SenderPersonaLinkedModalProps {
    senderPersonaList?: SellerPersonaRowWithMailboxes[];
    userId?: string;
    workspaceId?: string;
    currentLinkedInId?: string;
}

export function useSenderPersonaLinkedModal({
    senderPersonaList,
    userId,
    workspaceId,
}: SenderPersonaLinkedModalProps) {
    const modal = useModal<SenderPersonaLinkedModalProps>(
        Modals.SenderPersonaLinkedModal,
    );

    return {
        open: (options?: Partial<SenderPersonaLinkedModalProps>) => {
            modal.open({
                senderPersonaList,
                userId,
                workspaceId,
                ...options,
            });
        },
        close: modal.close,
    };
}
