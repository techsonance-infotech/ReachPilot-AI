/**
 * Sanitizes string content by:
 * 1. Replacing em-dashes (—) with simple dashes (-)
 * 2. Removing extra spaces from newlines and br tags
 * 3. Cleaning up excessive whitespace
 */
export function normalizeText(
    string: string,
    removeNewlines: boolean = true,
): string {
    string = string
        .replace(/\u2013|\u2014/g, "-")
        .replace(/\s*<br\s*\/?>\s*/gi, "");

    // If removing newlines, clean up newlines
    if (removeNewlines) {
        string = string.replace(/\s*\n\s*/g, "\n");
    }

    return string;
}
