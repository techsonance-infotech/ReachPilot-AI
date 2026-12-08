import { WorkspaceRow } from "@reachpilot-ai/db";
import { ApiError, HTTP_CODES } from "@/common/models/api/ApiError";
import logger from "@/server/utils/log";
import { createSupabaseServiceClient } from "@/server/services/supabase";
import { encrypt } from "@/server/utils/crypto";

interface ExtendedError extends Error {
    status?: number;
    textCode?: string;
    code?: string | number;
}

/**
 * Retry function with exponential backoff for network operations
 */
async function retryWithBackoff<T>(
    operation: () => Promise<T>,
    maxRetries: number = 3,
    baseDelay: number = 1000,
    operationName: string = "operation",
): Promise<T> {
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            return await operation();
        } catch (error) {
            // Handle ApiError and other error types properly
            if (
                error instanceof Error ||
                (error && typeof error === "object" && "message" in error)
            ) {
                // Handle both Error instances and ApiError objects
                const errorObj = error as {
                    message?: string;
                    status?: number;
                    textCode?: string;
                    code?: string | number;
                };
                lastError = new Error(errorObj.message || errorObj.toString());
                // Preserve additional properties if they exist
                if (errorObj.status) {
                    (lastError as ExtendedError).status = errorObj.status;
                }
                if (errorObj.textCode) {
                    (lastError as ExtendedError).textCode = errorObj.textCode;
                }
                if (errorObj.code) {
                    (lastError as ExtendedError).code = errorObj.code;
                }
            } else {
                lastError = new Error(String(error));
            }

            // Don't retry on authentication errors or permanent failures
            const errorMessage = lastError.message.toLowerCase();
            if (
                errorMessage.includes("authentication") ||
                errorMessage.includes("invalid credentials") ||
                errorMessage.includes("username and password not accepted") ||
                errorMessage.includes("535") ||
                errorMessage.includes("534") ||
                errorMessage.includes("duplicate key") ||
                errorMessage.includes("already exists")
            ) {
                logger.info(
                    `Not retrying ${operationName} due to permanent error`,
                    {
                        error: lastError.message,
                        attempt,
                    },
                );
                throw lastError;
            }

            if (attempt === maxRetries) {
                logger.error(
                    `Failed ${operationName} after ${maxRetries} attempts`,
                    {
                        error: lastError.message,
                        attempts: maxRetries,
                    },
                );
                throw lastError;
            }

            const delay =
                baseDelay * Math.pow(2, attempt - 1) + Math.random() * 1000; // Add jitter
            logger.info(
                `Retrying ${operationName} (attempt ${attempt}/${maxRetries})`,
                {
                    error: lastError.message,
                    delayMs: Math.round(delay),
                    nextAttempt: attempt + 1,
                },
            );

            await new Promise((resolve) => setTimeout(resolve, delay));
        }
    }

    throw (
        lastError ||
        new Error(`Failed ${operationName} after ${maxRetries} attempts`)
    );
}

/**
 * Converts database error messages to user-friendly messages
 */
function getUserFriendlyErrorMessage(errorMessage: string): string {
    // Handle duplicate email constraint
    if (
        errorMessage.includes(
            "duplicate key value violates unique constraint",
        ) &&
        errorMessage.includes("mailboxes_email_unique_not_deleted")
    ) {
        return "This email address is already registered in your workspace. Please use a different email address or check if this mailbox already exists.";
    }

    // Handle other common database constraints
    if (
        errorMessage.includes("duplicate key value violates unique constraint")
    ) {
        return "This mailbox already exists in your workspace. Please check if you've already added this email address.";
    }

    // Handle connection timeout errors
    if (
        errorMessage.includes("timeout") ||
        errorMessage.includes("Timed out")
    ) {
        return "Connection timeout - the mail server took too long to respond. This might be due to server load or network issues. Please try again.";
    }

    // Handle authentication errors
    if (
        errorMessage.includes("authentication") ||
        errorMessage.includes("auth") ||
        errorMessage.includes("AUTHENTICATIONFAILED")
    ) {
        return "Authentication failed - please verify your email credentials (username and password).";
    }

    // Handle connection refused errors
    if (
        errorMessage.includes("ECONNREFUSED") ||
        errorMessage.includes("connection refused")
    ) {
        return "Cannot connect to the server - this might be a temporary server issue. Please check your hostname and port settings, or try again later.";
    }

    // Handle SSL/TLS errors
    if (
        errorMessage.includes("SSL") ||
        errorMessage.includes("TLS") ||
        errorMessage.includes("certificate")
    ) {
        return "SSL/TLS connection error - please check your security settings and port configuration.";
    }

    // Handle invalid credentials
    if (
        errorMessage.includes("invalid credentials") ||
        errorMessage.includes("login failed")
    ) {
        return "Invalid email credentials - please check your username and password.";
    }

    // Handle network errors
    if (
        errorMessage.includes("ENOTFOUND") ||
        errorMessage.includes("getaddrinfo")
    ) {
        return "Cannot resolve server hostname - please check your hostname settings.";
    }

    // Handle port errors
    if (errorMessage.includes("port") && errorMessage.includes("refused")) {
        return "Connection refused on the specified port - please check your port settings.";
    }

    // If it's a generic database error, make it more user-friendly
    if (errorMessage.includes("Database error:")) {
        return "Database error occurred while saving the mailbox. Please try again or contact support if the issue persists.";
    }

    // Handle API errors
    if (
        errorMessage.includes("ApiError") ||
        errorMessage.includes("API_ERROR")
    ) {
        return "Service error occurred while processing the mailbox. Please try again later.";
    }

    // Handle JSON parsing errors
    if (errorMessage.includes("JSON") || errorMessage.includes("parse")) {
        return "Invalid data format received. Please check your mailbox configuration.";
    }

    // Handle network/connection errors
    if (errorMessage.includes("fetch") || errorMessage.includes("network")) {
        return "Network error occurred. Please check your internet connection and try again.";
    }

    // Handle "[object Object]" specifically
    if (
        errorMessage === "[object Object]" ||
        errorMessage.includes("[object Object]")
    ) {
        return "An unexpected error occurred while processing the mailbox. Please try again or contact support.";
    }

    // Handle empty or generic errors
    if (
        !errorMessage ||
        errorMessage.trim() === "" ||
        errorMessage === "Unknown error occurred"
    ) {
        return "An unexpected error occurred while processing the mailbox. Please try again.";
    }

    // Return the original message if no specific pattern matches
    return errorMessage;
}

interface BulkMailboxData {
    imap_username: string;
    imap_password: string;
    imap_hostname: string;
    imap_port: number;
    smtp_username: string;
    smtp_password: string;
    smtp_hostname: string;
    smtp_port: number;
    warmup: boolean;
}

export async function bulkUploadMailboxes(
    workspace: WorkspaceRow,
    mailboxes: BulkMailboxData[],
) {
    try {
        const supabase = createSupabaseServiceClient();

        // Generate a unique job ID for tracking
        const jobId = `bulk-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

        // Store the bulk upload job in database for tracking
        const { error: jobError } = await supabase
            .from("bulk_mailbox_jobs")
            .insert({
                id: jobId,
                workspace_id: workspace.id,
                total_mailboxes: mailboxes.length,
                processed_mailboxes: 0,
                successful_mailboxes: 0,
                failed_mailboxes: 0,
                status: "processing",
                created_at: new Date().toISOString(),
            });

        if (jobError) {
            logger.error("Error creating bulk mailbox job", {
                error: jobError,
                workspaceId: workspace.id,
            });
            throw new ApiError({
                status: HTTP_CODES.HTTP_SERVER_ERROR,
                message: "Failed to create bulk upload job",
            });
        }
        // Start processing mailboxes asynchronously via queue service
        processBulkMailboxes(jobId, workspace, mailboxes); // Commented out - now using queue service

        return {
            success: true,
            jobId,
            message: `Started processing ${mailboxes.length} mailboxes`,
        };
    } catch (error) {
        logger.error("Error in bulk mailbox upload", {
            error: error instanceof Error ? error.message : String(error),
            workspaceId: workspace.id,
        });

        if (error instanceof ApiError) {
            throw error;
        }

        throw new ApiError({
            status: HTTP_CODES.HTTP_SERVER_ERROR,
            message: "Failed to start bulk mailbox upload",
        });
    }
}

async function processBulkMailboxes(
    jobId: string,
    workspace: WorkspaceRow,
    mailboxes: BulkMailboxData[],
) {
    const supabase = createSupabaseServiceClient();
    let processedCount = 0;
    let successfulCount = 0;
    let failedCount = 0;
    const failedMailboxes: Array<BulkMailboxData & { error: string }> = [];

    try {
        // Import required services
        const { testImapAuth, testSmtpAuth } = await import(
            "@/server/services/mail"
        );

        for (const mailbox of mailboxes) {
            const mailboxEmail = mailbox.smtp_username || mailbox.imap_username;

            try {
                // Update job progress
                processedCount++;

                logger.info("Processing mailbox", {
                    email: mailboxEmail,
                    jobId,
                });

                // First, check if mailbox already exists in database (fast check)
                const { data: existingMailbox } = await supabase
                    .from("mailboxes")
                    .select("id, email")
                    .eq("email", mailboxEmail)
                    .eq("workspace_id", workspace.id)
                    .is("deleted_at", null)
                    .single();

                if (existingMailbox) {
                    throw new Error(
                        "This email address is already registered in your workspace. Please use a different email address or check if this mailbox already exists.",
                    );
                }

                // Convert port to number for proper comparison
                const smtpPort = parseInt(mailbox.smtp_port.toString(), 10);
                const imapPort = parseInt(mailbox.imap_port.toString(), 10);

                // Test SMTP connection with retry logic
                await retryWithBackoff(
                    () =>
                        Promise.race([
                            testSmtpAuth({
                                host: mailbox.smtp_hostname,
                                port: smtpPort,
                                secure: smtpPort === 465,
                                user: mailbox.smtp_username,
                                pass: mailbox.smtp_password,
                            }),
                            new Promise((_, reject) =>
                                setTimeout(
                                    () =>
                                        reject(
                                            new Error(
                                                "SMTP connection timeout after 30 seconds",
                                            ),
                                        ),
                                    30000,
                                ),
                            ),
                        ]),
                    3, // max retries
                    2000, // base delay 2 seconds
                    `SMTP auth for ${mailboxEmail}`,
                );

                // Test IMAP connection with retry logic
                await retryWithBackoff(
                    () =>
                        Promise.race([
                            testImapAuth({
                                host: mailbox.imap_hostname,
                                port: imapPort,
                                secure: true,
                                user: mailbox.imap_username,
                                pass: mailbox.imap_password,
                            }),
                            new Promise((_, reject) =>
                                setTimeout(
                                    () =>
                                        reject(
                                            new Error(
                                                "IMAP connection timeout after 30 seconds",
                                            ),
                                        ),
                                    30000,
                                ),
                            ),
                        ]),
                    3, // max retries
                    2000, // base delay 2 seconds
                    `IMAP auth for ${mailboxEmail}`,
                );

                // Encrypt passwords
                const encryptedImapPassword = encrypt(mailbox.imap_password);
                const encryptedSmtpPassword = encrypt(mailbox.smtp_password);

                // Insert mailbox into database
                const { error: insertError } = await supabase
                    .from("mailboxes")
                    .insert({
                        email: mailboxEmail,
                        workspace_id: workspace.id,
                        imap_host: mailbox.imap_hostname,
                        imap_port: imapPort,
                        imap_username: mailbox.imap_username,
                        imap_password: encryptedImapPassword,
                        smtp_host: mailbox.smtp_hostname,
                        smtp_port: smtpPort,
                        smtp_username: mailbox.smtp_username,
                        smtp_password: encryptedSmtpPassword,
                        provider: "custom",
                        status: "Connected",
                    });

                if (insertError) {
                    throw new Error(`Database error: ${insertError.message}`);
                }

                successfulCount++;
                logger.info("Successfully processed mailbox", {
                    email: mailboxEmail,
                    jobId,
                });

                // Update job progress
                await supabase
                    .from("bulk_mailbox_jobs")
                    .update({
                        processed_mailboxes: processedCount,
                        successful_mailboxes: successfulCount,
                        failed_mailboxes: failedCount,
                        current_mailbox: mailboxEmail,
                    })
                    .eq("id", jobId);
            } catch (error) {
                failedCount++;

                // Better error message extraction
                let errorMessage = "Unknown error occurred";
                let errorCode = null;
                let errorType = null;

                // Enhanced error handling with more robust fallbacks
                try {
                    if (error instanceof Error) {
                        errorMessage = error.message || error.toString();
                        errorType = error.constructor.name;
                        // Extract error code if available
                        if ("code" in error) {
                            errorCode = (error as { code: string | number })
                                .code;
                        }
                        // Check for preserved properties from retryWithBackoff
                        if (
                            "textCode" in error &&
                            typeof error.textCode === "string"
                        ) {
                            errorCode = error.textCode;
                        }
                        if ("type" in error && typeof error.type === "string") {
                            errorType = error.type;
                        }
                    } else if (typeof error === "string") {
                        errorMessage = error;
                    } else if (error && typeof error === "object") {
                        // Handle various error object types
                        if (
                            "message" in error &&
                            typeof error.message === "string"
                        ) {
                            errorMessage = error.message;
                        } else if (
                            "error" in error &&
                            typeof error.error === "string"
                        ) {
                            errorMessage = error.error;
                        } else if ("code" in error && "message" in error) {
                            errorMessage = `${error.code}: ${error.message}`;
                            errorCode = error.code;
                        } else if (
                            "details" in error &&
                            typeof error.details === "string"
                        ) {
                            errorMessage = error.details;
                        } else if (
                            "description" in error &&
                            typeof error.description === "string"
                        ) {
                            errorMessage = error.description;
                        } else {
                            // Fallback: try to extract meaningful info
                            try {
                                errorMessage = JSON.stringify(error);
                            } catch {
                                errorMessage = String(error);
                            }
                        }
                    } else {
                        // Handle null, undefined, or other types
                        errorMessage = String(error);
                    }
                } catch (extractionError) {
                    // Ultimate fallback if error extraction itself fails
                    logger.error("Error extraction failed", {
                        originalError: error,
                        extractionError:
                            extractionError instanceof Error
                                ? extractionError.message
                                : String(extractionError),
                    });
                    errorMessage =
                        "Error processing failed - please check logs for details";
                }

                // Ensure errorMessage is never empty or "[object Object]"
                if (
                    !errorMessage ||
                    errorMessage === "[object Object]" ||
                    errorMessage.trim() === ""
                ) {
                    errorMessage =
                        "Unknown error occurred during mailbox processing";
                }

                failedMailboxes.push({
                    ...mailbox,
                    error: getUserFriendlyErrorMessage(errorMessage),
                });

                logger.error("Failed to process mailbox", {
                    originalError: error,
                    extractedErrorMessage: errorMessage,
                    userFriendlyError:
                        getUserFriendlyErrorMessage(errorMessage),
                    errorCode,
                    errorType,
                    errorConstructor: error?.constructor?.name,
                    errorStringified: JSON.stringify(error),
                    email: mailboxEmail,
                    jobId,
                });

                // Update job progress
                await supabase
                    .from("bulk_mailbox_jobs")
                    .update({
                        processed_mailboxes: processedCount,
                        successful_mailboxes: successfulCount,
                        failed_mailboxes: failedCount,
                        current_mailbox: mailboxEmail,
                    })
                    .eq("id", jobId);
            }
        }

        // Generate error CSV if there are failures
        let errorCsvUrl: string | undefined;
        if (failedMailboxes.length > 0) {
            errorCsvUrl = await generateErrorCsvUrl(jobId, failedMailboxes);
        }

        // Mark job as completed
        await supabase
            .from("bulk_mailbox_jobs")
            .update({
                status: "completed",
                error_csv_url: errorCsvUrl,
                completed_at: new Date().toISOString(),
            })
            .eq("id", jobId);

        logger.info("Bulk mailbox processing completed", {
            jobId,
            total: mailboxes.length,
            successful: successfulCount,
            failed: failedCount,
        });
    } catch (error) {
        // Better error logging for main processing errors
        const errorMessage =
            error instanceof Error
                ? error.message
                : typeof error === "string"
                  ? error
                  : JSON.stringify(error);

        logger.error("Error in bulk mailbox processing", {
            error: errorMessage,
            fullError: error instanceof Error ? error.stack : error,
            jobId,
        });

        // Mark job as failed
        await supabase
            .from("bulk_mailbox_jobs")
            .update({
                status: "failed",
                completed_at: new Date().toISOString(),
            })
            .eq("id", jobId);
    }
}

async function generateErrorCsvUrl(
    jobId: string,
    failedMailboxes: Array<BulkMailboxData & { error: string }>,
): Promise<string> {
    try {
        const supabase = createSupabaseServiceClient();

        // Debug logging
        logger.info("Storing failed mailboxes data", {
            jobId,
            failedCount: failedMailboxes.length,
            sampleData: failedMailboxes[0] || null,
        });

        // Store the failed mailboxes data as JSON in the database for retrieval
        // Type assertion needed until database types are regenerated
        const updateData = {
            failed_mailboxes_data: failedMailboxes,
        } as Record<string, unknown>;

        const { error: updateError } = await supabase
            .from("bulk_mailbox_jobs")
            .update(updateData)
            .eq("id", jobId);

        if (updateError) {
            logger.error("Error updating job with failed mailboxes data", {
                error: updateError,
                jobId,
            });
        } else {
            logger.info("Successfully stored failed mailboxes data", { jobId });
        }

        return `/api/mailboxes/bulk/${jobId}/errors`;
    } catch (error) {
        logger.error("Error storing failed mailboxes data", {
            error: error instanceof Error ? error.message : String(error),
            jobId,
        });
        return `/api/mailboxes/bulk/${jobId}/errors`;
    }
}
