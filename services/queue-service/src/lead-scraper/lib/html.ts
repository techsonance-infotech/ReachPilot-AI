import { EMAIL_REGEX } from "./constants";

export interface ParsedRssItem {
    guid: string;
    title: string;
    link: string;
    pubDate: string;
    description: string;
    creator: string | null;
}

export interface ExtractedPageSignals {
    title: string;
    description: string;
    text: string;
    emails: string[];
    internalLinks: string[];
    linkedinUrls: string[];
    githubUrls: string[];
}

const ENTITY_MAP: Record<string, string> = {
    "&amp;": "&",
    "&lt;": "<",
    "&gt;": ">",
    "&quot;": '"',
    "&#39;": "'",
    "&apos;": "'",
    "&nbsp;": " ",
};

export function decodeHtmlEntities(input: string): string {
    return input
        .replace(/&#x([0-9a-fA-F]+);/g, (_, hex: string) =>
            String.fromCodePoint(parseInt(hex, 16)),
        )
        .replace(/&#(\d+);/g, (_, dec: string) =>
            String.fromCodePoint(parseInt(dec, 10)),
        )
        .replace(
            /&(?:amp|lt|gt|quot|#39|apos|nbsp);/g,
            (entity) => ENTITY_MAP[entity] ?? entity,
        );
}

function unwrapCdata(input: string): string {
    return input
        .replace(/^<!\[CDATA\[([\s\S]*?)\]\]>$/i, "$1")
        .trim();
}

export function stripHtmlToText(html: string): string {
    const withoutBlocks = html
        .replace(/<script[\s\S]*?<\/script>/gi, " ")
        .replace(/<style[\s\S]*?<\/style>/gi, " ")
        .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
        .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
        .replace(/<!--[\s\S]*?-->/g, " ");

    const withBreaks = withoutBlocks
        .replace(/<\/(p|div|li|h[1-6]|tr|section|article|blockquote)>/gi, "\n")
        .replace(/<br\s*\/?>/gi, "\n");

    const plain = decodeHtmlEntities(withBreaks.replace(/<[^>]+>/g, " "));
    return plain
        .replace(/[ \t\r]+/g, " ")
        .replace(/\n[ \t]+/g, "\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
}

function extractTag(block: string, tagNames: string[]): string {
    for (const tag of tagNames) {
        const escaped = tag.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const match = new RegExp(
            `<${escaped}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${escaped}>`,
            "i",
        ).exec(block);
        if (match && match[1]) {
            return decodeHtmlEntities(unwrapCdata(match[1].trim()));
        }
    }
    return "";
}

export function parseRssXml(xml: string): ParsedRssItem[] {
    const items: ParsedRssItem[] = [];
    const itemMatches = xml.match(/<item\b[\s\S]*?<\/item>/gi) || [];

    for (const block of itemMatches) {
        const title = stripHtmlToText(extractTag(block, ["title"]));
        const link = extractTag(block, ["link"]).trim();
        const guid = extractTag(block, ["guid"]) || link;
        const pubDate = extractTag(block, ["pubDate", "dc:date"]);
        const rawDescription = extractTag(block, [
            "content:encoded",
            "description",
        ]);
        const creator = extractTag(block, ["dc:creator", "author"]) || null;

        if (!title || !link) {continue;}

        items.push({
            guid,
            title,
            link,
            pubDate: pubDate || new Date().toISOString(),
            description: stripHtmlToText(rawDescription),
            creator,
        });
    }

    return items;
}

export function extractArticleText(html: string): string {
    const articleMatch =
        /<article\b[\s\S]*?<\/article>/i.exec(html) ||
        /<main\b[\s\S]*?<\/main>/i.exec(html);
    const scope = articleMatch ? articleMatch[0] : html;

    const cleanedScope = scope
        .replace(/<nav[\s\S]*?<\/nav>/gi, " ")
        .replace(/<header[\s\S]*?<\/header>/gi, " ")
        .replace(/<footer[\s\S]*?<\/footer>/gi, " ")
        .replace(/<aside[\s\S]*?<\/aside>/gi, " ");

    const paragraphs = cleanedScope.match(/<(?:p|h[1-3]|li)\b[\s\S]*?<\/(?:p|h[1-3]|li)>/gi);
    if (paragraphs && paragraphs.length >= 3) {
        return paragraphs
            .map((p) => stripHtmlToText(p))
            .filter((line) => line.length > 25)
            .join("\n\n");
    }

    return stripHtmlToText(cleanedScope);
}

export function extractPageSignals(
    html: string,
    baseUrl: string,
): ExtractedPageSignals {
    const title = stripHtmlToText(extractTag(html, ["title"]));
    const metaDescMatch =
        /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["'][^>]*>/i.exec(
            html,
        ) ||
        /<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["'][^>]*>/i.exec(
            html,
        );
    const description = metaDescMatch
        ? decodeHtmlEntities(metaDescMatch[1].trim())
        : "";

    const bodyNoChrome = html
        .replace(/<nav[\s\S]*?<\/nav>/gi, " ")
        .replace(/<script[\s\S]*?<\/script>/gi, " ")
        .replace(/<style[\s\S]*?<\/style>/gi, " ");

    const text = stripHtmlToText(bodyNoChrome).slice(0, 12_000);

    const emailSet = new Set<string>();
    const mailtoMatches =
        html.match(/mailto:([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/gi) ||
        [];
    for (const m of mailtoMatches) {
        emailSet.add(m.replace(/^mailto:/i, "").toLowerCase());
    }
    const textEmails = text.match(EMAIL_REGEX) || [];
    for (const email of textEmails) {
        if (!email.endsWith(".png") && !email.endsWith(".jpg")) {
            emailSet.add(email.toLowerCase());
        }
    }

    const internalLinks = new Set<string>();
    const linkedinUrls = new Set<string>();
    const githubUrls = new Set<string>();

    let baseParsed: URL | null = null;
    try {
        baseParsed = new URL(baseUrl);
    } catch {
        baseParsed = null;
    }

    const hrefRegex = /href=["']([^"'#]+)["']/gi;
    let hrefMatch: RegExpExecArray | null;
    while ((hrefMatch = hrefRegex.exec(html)) !== null) {
        const rawHref = hrefMatch[1]?.trim();
        if (!rawHref || rawHref.startsWith("mailto:") || rawHref.startsWith("javascript:")) {
            continue;
        }
        try {
            const resolved = baseParsed ? new URL(rawHref, baseParsed) : new URL(rawHref);
            const hrefStr = resolved.toString();
            const host = resolved.hostname.toLowerCase();

            if (host.includes("linkedin.com") && (hrefStr.includes("/in/") || hrefStr.includes("/company/"))) {
                linkedinUrls.add(hrefStr.split("?")[0]);
            } else if (host === "github.com" || host === "www.github.com") {
                githubUrls.add(hrefStr.split("?")[0]);
            } else if (
                baseParsed &&
                host.replace(/^www\./, "") ===
                    baseParsed.hostname.toLowerCase().replace(/^www\./, "")
            ) {
                internalLinks.add(hrefStr);
            }
        } catch {
            // Skip invalid relative/malformed links
        }
    }

    return {
        title,
        description,
        text,
        emails: Array.from(emailSet),
        internalLinks: Array.from(internalLinks),
        linkedinUrls: Array.from(linkedinUrls),
        githubUrls: Array.from(githubUrls),
    };
}
