import { Modals } from "../../modal-renderer/ModalConfig";
import { useModal } from "../../modal-renderer/useModal";
import { CreditCheckModalData } from "../types";

export function useCreditCheckModal(
    partialData: Partial<CreditCheckModalData> & { closeDisabled?: boolean },
) {
    const defaultData: CreditCheckModalData = {
        allowed: false,
        feature: {
            name: "",
            description: "",
        },
        user: {
            id: "",
            name: "",
        },
        plan: {
            current: "",
            next: "",
        },
        reason: "",
        upgrade: {
            requiredPlan: "",
            currentPlan: "",
            limitText: "",
        },
        credits: {
            limit: 0,
            used: 0,
            available: 0,
            unlimited: false,
        },
        addonCost: 0,
        addon: {
            costText: "",
        },
        open: false,
    };

    const modelData: CreditCheckModalData & { closeDisabled?: boolean } = {
        ...defaultData,
        ...partialData,
    };

    const insufficientCreditsModal = useModal<
        CreditCheckModalData & { closeDisabled?: boolean }
    >(Modals.AddonDialog);

    const upgradeModal = useModal<
        CreditCheckModalData & { closeDisabled?: boolean }
    >(Modals.UpgradeDialog);

    const subscriptionIssueModal = useModal<
        CreditCheckModalData & { closeDisabled?: boolean }
    >(Modals.SubscriptionIssueDialog);

    return {
        open: (data?: Partial<CreditCheckModalData>) => {
            const reason = data?.reason || modelData?.reason;
            const isCreditLimitReached = reason === "limit_reached";
            const isSubscriptionIssue =
                reason === "subscription_cancelled" ||
                reason === "subscription_paused";

            let modal;
            if (isCreditLimitReached) {
                modal = insufficientCreditsModal;
            } else if (isSubscriptionIssue) {
                modal = subscriptionIssueModal;
            } else {
                modal = upgradeModal;
            }

            modal.open({
                ...modelData,
                ...data,
                open: true,
            });
        },
    };
}
