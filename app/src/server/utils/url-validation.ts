/**
 * Utility functions for URL validation to prevent SSRF attacks
 */

export interface URLValidationOptions {
    allowHttp?: boolean;
    allowedDomains?: string[];
    allowLocalhost?: boolean;
    allowPrivateNetworks?: boolean;
}

/**
 * Validates a URL to prevent SSRF attacks
 * @param url - The URL to validate
 * @param options - Validation options
 * @returns true if the URL is safe, false otherwise
 */
export function validateUrl(
    url: string,
    options: URLValidationOptions = {},
): boolean {
    const {
        allowHttp = false,
        allowedDomains = ["reachpilot.ai"],
        allowLocalhost = true,
        allowPrivateNetworks = false,
    } = options;

    if (!url || typeof url !== "string") {
        return false;
    }

    try {
        const urlObj = new URL(url);

        // Protocol validation
        if (!allowHttp && urlObj.protocol !== "https:") {
            return false;
        }

        if (!["http:", "https:"].includes(urlObj.protocol)) {
            return false;
        }

        // Domain validation
        const hostname = urlObj.hostname.toLowerCase();

        // Check allowed domains
        const isAllowedDomain = allowedDomains.some(
            (domain) => hostname === domain || hostname.endsWith(`.${domain}`),
        );

        // Check localhost
        const isLocalhost =
            allowLocalhost &&
            (hostname === "localhost" ||
                hostname === "127.0.0.1" ||
                hostname === "::1");

        // Check private networks (if allowed)
        const isPrivateNetwork =
            allowPrivateNetworks && isPrivateNetworkAddress(hostname);

        if (!isAllowedDomain && !isLocalhost && !isPrivateNetwork) {
            return false;
        }

        // Additional security checks
        if (urlObj.username || urlObj.password) {
            return false; // No credentials in URLs
        }

        // Check for suspicious patterns in the path/query
        const urlPath = urlObj.pathname + urlObj.search + urlObj.hash;
        if (urlPath.includes("..") || urlPath.includes("//")) {
            return false;
        }

        return true;
    } catch (_error) {
        return false;
    }
}

/**
 * Check if a hostname is a private network address
 */
function isPrivateNetworkAddress(hostname: string): boolean {
    // Check for private IP ranges
    const privateRanges = [
        /^10\./,
        /^172\.(1[6-9]|2[0-9]|3[01])\./,
        /^192\.168\./,
        /^169\.254\./, // Link-local
    ];

    return privateRanges.some((range) => range.test(hostname));
}

/**
 * Validates an environment variable containing a URL
 * @param envVar - The environment variable value
 * @param varName - The name of the environment variable (for logging)
 * @param options - Validation options
 * @returns the validated URL or throws an error
 */
export function validateEnvironmentUrl(
    envVar: string | undefined,
    varName: string,
    options: URLValidationOptions = {},
): string {
    if (!envVar) {
        throw new Error(`Environment variable ${varName} is required`);
    }

    if (!validateUrl(envVar, options)) {
        throw new Error(
            `Environment variable ${varName} contains an invalid or unsafe URL: ${envVar}`,
        );
    }

    return envVar;
}

/**
 * Create a safe axios config with validated base URL
 */
export function createSafeAxiosConfig(
    baseURL: string,
    options: URLValidationOptions = {},
) {
    const validatedUrl = validateUrl(baseURL, options);

    if (!validatedUrl) {
        throw new Error(`Invalid base URL for axios: ${baseURL}`);
    }

    return {
        baseURL,
        timeout: 30000, // 30 second timeout
        headers: {
            "User-Agent": "ReachPilot-AI/1.0",
        },
    };
}
