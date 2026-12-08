import config from "@/config";
import {
    TECHCRUNCH_EXCLUDE_TITLE_TERMS,
    TECHCRUNCH_FEEDS,
    TECHCRUNCH_INCLUDE_TITLE_TERMS,
} from "../lib/constants";
import {
    extractArticleText,
    parseRssXml,
    type ParsedRssItem,
} from "../lib/html";
import { fetchPoliteText } from "../lib/http";
import type { CollectOptions, RawItem } from "./types";

function extractRoundHint(text: string): string | null {
    const match = /\b(pre-seed|preseed|seed|series\s+[ab])\b/i.exec(text);
    return match ? match[1] : null;
}

function extractAmountHint(text: string): string | null {
    const match = /(\$[0-9]+(?:\.[0-9]+)?\s*(?:million|billion|m|b|k)?)/i.exec(
        text,
    );
    return match ? match[1] : null;
}

export function isEligibleTechCrunchRssItem(item: ParsedRssItem): boolean {
    const combined = `${item.title} ${item.description}`.toLowerCase();
    const hasInclude = TECHCRUNCH_INCLUDE_TITLE_TERMS.some((term) =>
        combined.includes(term),
    );
    if (!hasInclude) {return false;}

    const hasExclude = TECHCRUNCH_EXCLUDE_TITLE_TERMS.some((term) =>
        item.title.toLowerCase().includes(term),
    );
    return !hasExclude;
}

export async function collectTechCrunch(
    options: CollectOptions = {},
): Promise<RawItem[]> {
    const maxItems = options.maxItems ?? config.scraper.maxRawPerRun;
    const seenUrls = new Set<string>();
    const results: RawItem[] = [];

    for (const feed of TECHCRUNCH_FEEDS) {
        if (results.length >= maxItems) {break;}

        const rssRes = await fetchPoliteText(feed.url, {
            useCache: false,
            respectRobots: true,
        });
        if (!rssRes || rssRes.status >= 400) {continue;}

        const parsedItems = parseRssXml(rssRes.text);
        for (const item of parsedItems) {
            if (results.length >= maxItems) {break;}
            if (seenUrls.has(item.link)) {continue;}
            if (!isEligibleTechCrunchRssItem(item)) {continue;}

            seenUrls.add(item.link);

            let articleText = item.description;
            const articleRes = await fetchPoliteText(item.link, {
                useCache: true,
                respectRobots: true,
            });
            if (articleRes && articleRes.status < 400 && articleRes.text) {
                const extracted = extractArticleText(articleRes.text);
                if (extracted.length > articleText.length) {
                    articleText = extracted;
                }
            }

            const truncatedBody = articleText.slice(0, 5000);
            const postedIso = (() => {
                const parsedDate = new Date(item.pubDate);
                return Number.isNaN(parsedDate.getTime())
                    ? new Date().toISOString()
                    : parsedDate.toISOString();
            })();

            results.push({
                source: "techcrunch",
                source_url: item.link,
                external_id: `tc_${item.guid}`,
                title: item.title,
                text: truncatedBody,
                posted_at: postedIso,
                meta: {
                    feed_category: feed.category,
                    extracted_round_hint: extractRoundHint(
                        `${item.title} ${truncatedBody}`,
                    ),
                    extracted_amount_hint: extractAmountHint(
                        `${item.title} ${truncatedBody}`,
                    ),
                    author: item.creator,
                },
            });
        }
    }

    return results;
}
