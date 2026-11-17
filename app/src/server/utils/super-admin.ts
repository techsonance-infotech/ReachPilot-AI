import { User } from "@supabase/supabase-js";
import config from "@/server/config";
import logger from "@/server/utils/log";

/**
 * Check if a user is a super-admin based on their email
 * SECURITY: This function determines access to privileged super-admin endpoints
 * @param user - The user object from Supabase
 * @returns boolean indicating if user is a super-admin
 */
export function isSuperAdmin(user: User): boolean {
    if (!user?.email) {
        return false;
    }

    // If no super-admin emails are configured, nobody is a super-admin
    if (!config.superAdmin.emails || config.superAdmin.emails.length === 0) {
        return false;
    }

    const isAuthorized = config.superAdmin.emails.includes(user.email);

    // Log for security monitoring (but don't log the actual emails in production)
    if (process.env.NODE_ENV !== "production") {
        logger.debug("isSuperAdmin check:", {
            userEmail: user.email,
            superAdminEmails: config.superAdmin.emails,
            isIncluded: isAuthorized,
        });
    }

    return isAuthorized;
}

/**
 * Check if a user email is a super-admin
 * @param email - The email address to check
 * @returns boolean indicating if email is a super-admin
 */
export function isSuperAdminEmail(email: string): boolean {
    if (!config.superAdmin.emails || config.superAdmin.emails.length === 0) {
        return false;
    }
    return config.superAdmin.emails.includes(email);
}

/**
 * Get the list of super-admin emails
 * @returns array of super-admin email addresses
 */
export function getSuperAdminEmails(): string[] {
    return config.superAdmin.emails || [];
}
