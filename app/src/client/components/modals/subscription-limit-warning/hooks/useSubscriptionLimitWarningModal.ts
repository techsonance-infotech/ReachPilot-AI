import { Modals } from "../../modal-renderer/ModalConfig";
import { useModal } from "../../modal-renderer/useModal";

interface SubscriptionLimitWarningModalProps {
    currentUsage: number;
    limit: number;
    csvRowCount: number;
}

export function useSubscriptionLimitWarningModal() {
    const modal = useModal<SubscriptionLimitWarningModalProps>(
        Modals.SubscriptionLimitWarningModal,
    );

    return {
        open: ({
            currentUsage,
            limit,
            csvRowCount,
        }: SubscriptionLimitWarningModalProps) => {
            modal.open({
                currentUsage,
                limit,
                csvRowCount,
            });
        },
        close: modal.close,
    };
}
