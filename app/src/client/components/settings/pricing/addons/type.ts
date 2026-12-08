import { LucideIcon } from "lucide-react";
import { ReactNode } from "react";
import { AddOnProductListType } from "../type";
import { PricingPlanRow } from "@reachpilot-ai/db";

export interface showConfirmationMessageType {
    showConfirmationMessage: boolean;
}
export interface AddonsConfirmationMessageProps {
    nextBillingDate: Date;
    formatDate: (date: Date) => string;
    formatTime: (date: Date) => string;
    showConfirmationMessage?: boolean;
}

export interface AddonUsage {
    id?: string;
    allocated?: number;
    used?: number;
    price: number;
    unit: string;
    name: string;
    description: string;
    icon: LucideIcon; // Replace `any` with the appropriate icon type if available
    color: string;
    oneTime?: boolean;
    isNew?: boolean;
    unit_amount?: number;
    minPurchase?: number;
    customDescription?: ReactNode;
    minimumRequiredPlan?: Pick<
        PricingPlanRow,
        "id" | "plan_name" | "plan_level"
    >;
    currentPlan: PricingPlanRow;
}

export interface AddonValues {
    [key: string]: number;
}

export interface DefaultAddonValues {
    [key: string]: number;
}

export interface CurrentUsage {
    [key: string]: AddonUsage;
}

export interface PendingReduction {
    name: string;
    oldValue: number;
    newValue: number;
    reduction: number;
    effectiveDate: Date;
}

export interface PendingChanges {
    confirmed: boolean;
    reductions: Record<string, PendingReduction>;
    effectiveDate?: Date;
}

// Functions provided in the export
export interface AddonSummaryProps {
    formatDate: (date: Date) => string;
    nextBillingDate: Date;
    formatCurrency: (amount: number) => string;
    defaultAddonValues: DefaultAddonValues | undefined;
    currentUsage: CurrentUsage | Record<string, AddOnProductListType>;
    pendingChanges: PendingChanges;
    formatTime: (date: Date) => string;
    calculateTotalCost: () => number;
    calculateRemovalSavings: () => number;
    calculateOneTimeCost: () => number;
    calculateAddonTotalCost: () => number;
    hasAdditions: () => boolean;
    addonValues: AddonValues;
    hasReductions: () => boolean;
    basePlanPrice?: number;
    renewalPeriod: string;
}

export interface SummaryFooterProps {
    footerCollapsed: boolean;
    setFooterCollapsed: (data: boolean) => void;
    hasReductions: () => boolean;
    addonValues: AddonValues;
    defaultAddonValues: DefaultAddonValues;
    currentUsage: CurrentUsage;
    hasAdditions: () => boolean;
    formatCurrency: (amount: number) => string;
    calculateTotalCost: () => number;
    calculateRemovalSavings: () => number;
    calculateOneTimeCost: () => number;
    calculateAddonTotalCost: () => number;
    handleUpdateBilling: () => void;
    purchasingCredit: boolean;
    basePlanPrice?: number;
}

export interface AddonItemProps {
    itemData: AddonUsage;
    addonValues: AddonValues;
    unit_amount: number | undefined;
    defaultAddonValues: DefaultAddonValues;
    handleDecrease: (
        key: string,
        decrementSize: number | undefined,
        isOneTime: boolean,
    ) => void;
    handleIncrease: (
        key: string,
        incrementSize: number | undefined,
        isOneTime: boolean,
    ) => void;
    itemKey: string;
    renewalPeriod: string;
    isPurchasingCredits: boolean;
}
export interface AddonItemsGridProps {
    currentUsage: CurrentUsage | {};
    addonValues: AddonValues;
    defaultAddonValues: DefaultAddonValues;
    handleDecrease: (
        key: string,
        decrementSize: number | undefined,
        isOneTime: boolean,
    ) => void;
    handleIncrease: (
        key: string,
        incrementSize: number | undefined,
        isOneTime: boolean,
    ) => void;
    renewalPeriod: string;
    isPurchasingCredits: boolean;
}
