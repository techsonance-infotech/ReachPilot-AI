export async function withRetry<T>(
    operation: () => Promise<T>,
    options: {
        maxRetries: number;
        backoffMs?: number;
        operationName?: string;
        validateResult?: (result: T) => boolean;
        logger?: {
            info: (message: string, meta?: Record<string, unknown>) => void;
            warn: (message: string, meta?: Record<string, unknown>) => void;
        };
    },
): Promise<T> {
    const {
        maxRetries,
        backoffMs = 1000,
        operationName = "operation",
        validateResult,
        logger,
    } = options;

    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            logger?.info(
                `Attempting ${operationName} (attempt ${attempt}/${maxRetries})`,
            );

            const result = await operation();

            // If validation function is provided, check if result is valid
            if (validateResult && !validateResult(result)) {
                throw new Error(
                    `${operationName} returned invalid result on attempt ${attempt}`,
                );
            }

            logger?.info(`${operationName} successful on attempt ${attempt}`);
            return result;
        } catch (error) {
            lastError =
                error instanceof Error ? error : new Error(String(error));
            logger?.warn(`${operationName} attempt ${attempt} failed`, {
                error: lastError.message,
                attemptsLeft: maxRetries - attempt,
            });

            // If this isn't the last attempt, wait before retrying
            if (attempt < maxRetries) {
                const delay = Math.pow(2, attempt - 1) * backoffMs; // Exponential backoff
                logger?.info(`Waiting ${delay}ms before retry...`);
                await new Promise((resolve) => setTimeout(resolve, delay));
            }
        }
    }

    // All attempts failed
    throw (
        lastError ||
        new Error(`${operationName} failed after ${maxRetries} attempts`)
    );
}
