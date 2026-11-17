export function capitalize(str: string) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

export function normalizeLinkedInUrl(url: string): string {
    if (!url) {
        return url;
    }
    try {
        let normalized = url.trim();
        // Remove trailing slash
        if (normalized.endsWith("/")) {
            normalized = normalized.slice(0, -1);
        }
        // Force http
        normalized = normalized.replace(/^https:/, "http:");
        // Lowercase domain part
        const match = normalized.match(/^(http:\/\/)([^/]+)(.*)$/i);
        if (match) {
            normalized = match[1] + match[2].toLowerCase() + match[3];
        }
        return normalized;
    } catch {
        return url;
    }
}
