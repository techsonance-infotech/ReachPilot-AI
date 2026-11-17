export function capitalize(str: string) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

export function getDomainFromUrl(url: string) {
    let result: string | null = null;
    let match: RegExpMatchArray | null = null;

    // Remove leading @ symbol if present
    const processedUrl = url.startsWith("@") ? url.substring(1) : url;

    // Normalize URL by replacing consecutive dots with a single dot
    const normalizedUrl = processedUrl.replace(/\.{2,}/g, ".");

    if (
        (match = normalizedUrl.match(
            /^(?:https?:\/\/)?(?:[^@\/\n]+@)?(?:www\.)?([^:\/?\n]+\.+[^:\/?\n]+)/im,
        ))
    ) {
        result = match[1];
        if ((match = result.match(/^[^\.]+\.(.+\..+)$/))) {
            result = match[1];
        }
    }

    return result;
}

export function areLinkedInUrlsMatching(urlA: string, urlB: string) {
    const fullUrlA = new URL(urlA);
    const fullUrlB = new URL(urlB);
    const areLinkedInUrlsMatching =
        fullUrlA.pathname.includes(fullUrlB.pathname) ||
        fullUrlB.pathname.includes(fullUrlA.pathname) ||
        urlA === urlB;

    return areLinkedInUrlsMatching;
}

/**
 * Validates if a URL is a valid LinkedIn profile URL
 * Accepts:
 * - LinkedIn profile URLs: https://www.linkedin.com/in/username
 * - LinkedIn company URLs: https://www.linkedin.com/company/companyname
 * - LinkedIn short URLs: https://lnkd.in/...
 *
 * Rejects:
 * - Any other website URLs (e.g., https://example.com)
 * - Empty or null values
 */
export function isValidLinkedInProfileUrl(
    url: string | null | undefined,
): boolean {
    if (!url || typeof url !== "string") {
        return false;
    }

    const trimmedUrl = url.trim();
    if (trimmedUrl.length === 0) {
        return false;
    }

    try {
        // LinkedIn profile URL patterns
        const linkedInProfilePattern =
            /^https?:\/\/(www\.)?linkedin\.com\/(?:(in\/[^\/\s]+)|(sales\/[\w\/,]+\/profile))/i;

        // LinkedIn short URL pattern
        const linkedInShortPattern = /^https?:\/\/lnkd\.in\/[a-zA-Z0-9\/_-]+/i;

        return (
            linkedInProfilePattern.test(trimmedUrl) ||
            linkedInShortPattern.test(trimmedUrl)
        );
    } catch {
        return false;
    }
}
