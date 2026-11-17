import { route } from "@/server/utils/routes";
import { isSuperAdmin } from "@/server/utils/super-admin";
import logger from "@/server/utils/log";

// SECURITY: This endpoint reveals super-admin status
// While it doesn't expose sensitive data, it should be monitored for abuse
export const GET = route({ auth: "required" }, async ({ user }) => {
    const userIsSuperAdmin = isSuperAdmin(user);

    // Log status check attempts for security monitoring
    logger.info("Super-admin status check", {
        userEmail: user.email,
        userId: user.id,
        isSuperAdmin: userIsSuperAdmin,
        timestamp: new Date().toISOString(),
    });

    return { isSuperAdmin: userIsSuperAdmin };
});
