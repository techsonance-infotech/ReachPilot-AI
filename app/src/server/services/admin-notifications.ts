import { sendEmail } from "./mailgun";
import config from "../config";
import logger from "../utils/log";

interface AdminNotificationOptions {
    subject: string;
    html: string;
    text: string;
}

export async function sendAdminNotification(options: AdminNotificationOptions) {
    if (!config.superAdmin.emails || config.superAdmin.emails.length === 0) {
        logger.warn("No admin emails configured, skipping admin notification", {
            subject: options.subject,
        });
        return;
    }

    try {
        // Send to all super admin emails
        await Promise.all(
            config.superAdmin.emails.map((adminEmail) =>
                sendEmail({
                    to: adminEmail,
                    subject: options.subject,
                    html: options.html,
                    text: options.text,
                }),
            ),
        );

        logger.info("Admin notification sent successfully", {
            subject: options.subject,
            recipientCount: config.superAdmin.emails.length,
        });
    } catch (error) {
        logger.error("Failed to send admin notification", {
            error,
            subject: options.subject,
            recipientCount: config.superAdmin.emails.length,
        });
    }
}
