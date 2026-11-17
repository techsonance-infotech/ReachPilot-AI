import React, { LazyExoticComponent } from "react";
export enum Modals {
    AccountInfoMissingModal,
    ConfirmationModal,
    RenameEntityModal,
    JoinWorkspaceModal,
    ScreenshotModal,
    PurchaseCreditModal,
    SenderPersonaLinkedModal,
    NotEnoughCreditsModal,
    CampaignExitModal,
    UpgradeDialog,
    AddonDialog,
    SubscriptionIssueDialog,
    SubscriptionLimitWarningModal,
    ContactSalesModal,
}

// NOTE: Once a modal is rendered it does not react to state changes until
// It is re-mounted
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const modalsConfig: Record<Modals, LazyExoticComponent<any>> = {
    [Modals.AccountInfoMissingModal]: React.lazy(() =>
        import("../account-info-missing/modals/AccountInfoMissingModal").then(
            (mod) => ({
                default: mod.AccountInfoMissingModal,
            }),
        ),
    ),
    [Modals.ScreenshotModal]: React.lazy(() =>
        import("../screenshot/modals/ScreenshotModal").then((mod) => ({
            default: mod.ScreenshotModal,
        })),
    ),
    [Modals.ConfirmationModal]: React.lazy(() =>
        import("../confirmation/modals/ConfirmationModal").then((mod) => ({
            default: mod.ConfirmationModal,
        })),
    ),
    [Modals.RenameEntityModal]: React.lazy(() =>
        import("../rename/RenameEntityModal").then((mod) => ({
            default: mod.RenameEntityModal,
        })),
    ),
    [Modals.JoinWorkspaceModal]: React.lazy(() =>
        import("../workspaces/join-workspace/JoinWorkspaceModal").then(
            (mod) => ({
                default: mod.JoinWorkspaceModal,
            }),
        ),
    ),
    [Modals.NotEnoughCreditsModal]: React.lazy(() =>
        import("../not-enough-credits/NotEnoughCreditsModal").then((mod) => ({
            default: mod.NotEnoughCreditsModal,
        })),
    ),
    [Modals.PurchaseCreditModal]: React.lazy(() =>
        import("../purchase-credit/modals/PurchaseCreditModal").then((mod) => ({
            default: mod.PurchaseCreditModal,
        })),
    ),
    [Modals.SenderPersonaLinkedModal]: React.lazy(() =>
        import("../linkedin-integration/SenderPersonalinkedModal").then(
            (mod) => ({
                default: mod.SenderPersonaLinkedModal,
            }),
        ),
    ),
    [Modals.CampaignExitModal]: React.lazy(() =>
        import("../exit-confirmation/modals/CampaignExitModal").then((mod) => ({
            default: mod.CampaignExitModal,
        })),
    ),
    [Modals.UpgradeDialog]: React.lazy(() =>
        import("../credit-check/modals/UpgradeDialog").then((mod) => ({
            default: mod.UpgradeDialog,
        })),
    ),
    [Modals.AddonDialog]: React.lazy(() =>
        import("../credit-check/modals/AddonDialog").then((mod) => ({
            default: mod.AddonDialog,
        })),
    ),
    [Modals.SubscriptionIssueDialog]: React.lazy(() =>
        import("../credit-check/modals/SubscriptionIssueDialog").then(
            (mod) => ({
                default: mod.SubscriptionIssueDialog,
            }),
        ),
    ),
    [Modals.SubscriptionLimitWarningModal]: React.lazy(() =>
        import(
            "../subscription-limit-warning/modals/SubscriptionLimitWarningModal"
        ).then((mod) => ({
            default: mod.SubscriptionLimitWarningModal,
        })),
    ),
    [Modals.ContactSalesModal]: React.lazy(() =>
        import("../contact-sales/modals/ContactSalesModal").then((mod) => ({
            default: mod.ContactSalesModal,
        })),
    ),
};
