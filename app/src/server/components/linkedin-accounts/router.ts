import { route } from "@/server/utils/routes";
import { z } from "zod";
import {
    resetLinkedInAccountUsage,
    resetAllLinkedInAccountsUsage,
} from "./credit-manager";

// Validation schema for reset request
const resetUsageBody = z.object({
    linkedinAccountId: z.string().optional(), // If not provided, reset all accounts
});

export const linkedinAccounts = {
    reset: {
        POST: route<typeof resetUsageBody>(
            {
                body: resetUsageBody,
                apiKey: true,
            },
            async ({ body }) => {
                const { linkedinAccountId } = body;

                if (linkedinAccountId) {
                    // Reset specific account
                    const success =
                        await resetLinkedInAccountUsage(linkedinAccountId);
                    if (!success) {
                        throw new Error(
                            "Failed to reset LinkedIn account usage",
                        );
                    }
                    return {
                        success: true,
                        message: "LinkedIn account usage reset successfully",
                    };
                } else {
                    // Reset all accounts
                    const success = await resetAllLinkedInAccountsUsage();
                    if (!success) {
                        throw new Error(
                            "Failed to reset all LinkedIn accounts usage",
                        );
                    }
                    return {
                        success: true,
                        message:
                            "All LinkedIn accounts usage reset successfully",
                    };
                }
            },
        ),
    },
    test: {
        GET: route(
            {
                apiKey: true,
            },
            async () => {
                return {
                    success: true,
                    message: "LinkedIn accounts API is working",
                    note: "Use POST /linkedin-accounts/reset to reset usage",
                };
            },
        ),
    },
};
