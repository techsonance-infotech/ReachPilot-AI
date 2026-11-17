export interface CreditCheckModalData {
    allowed: boolean;
    feature: { name: string; description?: string };
    user: {
        id: string;
        name: string;
    };
    plan: {
        current: string;
        next: string | null;
    };
    credits?: {
        limit: number;
        used: number;
        available: number;
        unlimited: boolean;
    } | null;
    reason?: string;
    upgrade?: {
        requiredPlan: string;
        currentPlan: string;
        limitText?: string;
    };
    addonCost?: number;
    addon?: {
        costText: string;
    } | null;
    open?: boolean;
}
