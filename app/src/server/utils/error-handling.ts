import { ApiError } from "@/common/models/api/ApiError";
import { sendAdminNotification } from "@/server/services/admin-notifications";
import logger from "@/server/utils/log";

export interface WorkspaceErrorContext {
    userId: string;
    workspaceId: string;
    userEmail?: string;
    metadata?: Record<string, unknown>;
}

/**
 * Handles workspace creation errors with admin notification and user-friendly response
 */
export async function handleWorkspaceCreationError(
    error: unknown,
    context: WorkspaceErrorContext,
): Promise<never> {
    // Log the error for debugging
    logger.error("Error creating workspace", {
        ...context,
        error: error instanceof Error ? error.message : error,
    });

    // Send admin notification
    const errorMessage =
        error instanceof Error ? error.message : JSON.stringify(error);
    const timestamp = new Date().toISOString();
    const utcDate = new Date().toUTCString();

    try {
        const htmlContent = `
                <h2>Workspace Creation Error</h2>
                <p>A user encountered an error while trying to create a workspace.</p>
                <ul>
                    <li><strong>User ID:</strong> ${context.userId}</li>
                    <li><strong>Workspace ID:</strong> ${context.workspaceId}</li>
                    <li style="color: red;"><strong>Error:</strong> ${errorMessage}</li>
                    <li><strong>Timestamp (ISO):</strong> ${timestamp}</li>
                    <li><strong>UTC Date:</strong> ${utcDate}</li>
                    ${
                        context.metadata
                            ? Object.entries(context.metadata)
                                  .map(
                                      ([key, value]) =>
                                          `<li><strong>${key}:</strong> ${value}</li>`,
                                  )
                                  .join("")
                            : ""
                    }
                </ul>
                <p>Please investigate this issue and contact the user if necessary.</p>
            `;
        const textContent = `
Workspace Creation Error

A user encountered an error while trying to create a workspace.

User ID: ${context.userId}
Workspace ID: ${context.workspaceId}
Error: ${errorMessage}
Timestamp (ISO): ${timestamp}
UTC Date: ${utcDate}
${
    context.metadata
        ? Object.entries(context.metadata)
              .map(([key, value]) => `${key}: ${value}`)
              .join("\n")
        : ""
}

Please investigate this issue and contact the user if necessary.
            `;
        await sendAdminNotification({
            subject: `${context.userEmail} is facing issue while creating new workspace`,
            html: htmlContent,
            text: textContent,
        });
    } catch (notificationError) {
        logger.error(
            "Failed to send admin notification for workspace creation error",
            {
                originalError: error,
                notificationError,
                context,
            },
        );
    }

    // Throw user-friendly error
    throw new ApiError({
        status: 500,
        message: "There was an internal error, we'll get back to you soon.",
    });
}
