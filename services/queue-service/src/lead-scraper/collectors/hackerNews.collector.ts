import config from "@/config";
import { stripHtmlToText } from "../lib/html";
import { fetchJson } from "../lib/http";
import type { CollectOptions, HackerNewsStream, RawItem } from "./types";

interface AlgoliaHit {
    objectID: string;
    title?: string | null;
    url?: string | null;
    story_text?: string | null;
    author?: string | null;
    created_at?: string;
    created_at_i?: number;
    points?: number | null;
}

interface AlgoliaSearchResponse {
    hits?: AlgoliaHit[];
}

interface AlgoliaItemChild {
    id: number;
    author?: string | null;
    text?: string | null;
    created_at?: string;
}

interface AlgoliaItemResponse {
    id: number;
    title?: string | null;
    children?: AlgoliaItemChild[];
}

export function isSeekingFreelancerComment(plainText: string): boolean {
    const normalized = plainText.trim();
    if (!normalized) {return false;}

    const upper = normalized.toUpperCase();
    const hasBuyerPrefix =
        upper.includes("SEEKING FREELANCER") ||
        upper.includes("SEEKING WORKER") ||
        upper.includes("SEEKING AGENCY") ||
        upper.includes("SEEKING DEVELOPER") ||
        upper.includes("SEEKING CONTRACTOR");

    if (!hasBuyerPrefix) {return false;}

    // Drop people advertising themselves under SEEKING WORK unless they also ask for freelancers
    if (
        /^SEEKING WORK\b/i.test(normalized) &&
        !upper.includes("SEEKING FREELANCER")
    ) {
        return false;
    }

    return true;
}

export function isEligibleWhoIsHiringComment(plainText: string): boolean {
    const lower = plainText.toLowerCase();
    if (lower.length < 60) {return false;}

    const matchesCapacityNeed =
        lower.includes("contract") ||
        lower.includes("freelance") ||
        lower.includes("founding engineer") ||
        lower.includes("first engineer") ||
        lower.includes("mvp") ||
        lower.includes("seed") ||
        lower.includes("early stage") ||
        lower.includes("ai agent") ||
        lower.includes("llm");

    return matchesCapacityNeed;
}

async function fetchLatestWhoIsHiringStory(
    titlePredicate: (title: string) => boolean,
): Promise<AlgoliaHit | null> {
    const res = await fetchJson<AlgoliaSearchResponse>(
        "https://hn.algolia.com/api/v1/search_by_date?tags=story,author_whoishiring&hitsPerPage=15",
    );

    const hits = res.hits ?? [];
    for (const hit of hits) {
        if (hit.title && titlePredicate(hit.title)) {
            return hit;
        }
    }

    return null;
}

async function collectThreadStream(
    stream: "seeking_freelancer" | "who_is_hiring",
    maxItems: number,
): Promise<RawItem[]> {
    const story = await fetchLatestWhoIsHiringStory((title) => {
        const lower = title.toLowerCase();
        if (stream === "seeking_freelancer") {
            return (
                lower.includes("seeking freelancer") ||
                lower.includes("freelancer?")
            );
        }
        return lower.includes("who is hiring");
    });

    if (!story) {return [];}

    const itemRes = await fetchJson<AlgoliaItemResponse>(
        `https://hn.algolia.com/api/v1/items/${story.objectID}`,
    );

    const children = itemRes.children ?? [];
    const items: RawItem[] = [];

    for (const child of children) {
        if (items.length >= maxItems) {break;}
        if (!child.text) {continue;}

        const plainText = stripHtmlToText(child.text);
        const eligible =
            stream === "seeking_freelancer"
                ? isSeekingFreelancerComment(plainText)
                : isEligibleWhoIsHiringComment(plainText);

        if (!eligible) {continue;}

        const firstLine =
            plainText.split("\n")[0]?.slice(0, 120) ||
            story.title ||
            "HN Comment";

        items.push({
            source: "hacker_news",
            source_url: `https://news.ycombinator.com/item?id=${child.id}`,
            external_id: `hn_${stream}_${child.id}`,
            title: firstLine,
            text: plainText.slice(0, 5000),
            posted_at: child.created_at || new Date().toISOString(),
            meta: {
                author: child.author || null,
                thread_type: stream,
                comment_id: child.id,
                parent_story_id: Number(story.objectID),
                story_title: story.title || null,
            },
        });
    }

    return items;
}

async function collectShowHnStream(
    windowDays: number,
    maxItems: number,
): Promise<RawItem[]> {
    const cutoffSec = Math.floor(
        (Date.now() - windowDays * 24 * 60 * 60 * 1000) / 1000,
    );
    const url = `https://hn.algolia.com/api/v1/search_by_date?tags=show_hn&numericFilters=created_at_i>${cutoffSec}&hitsPerPage=${Math.min(50, maxItems)}`;
    const res = await fetchJson<AlgoliaSearchResponse>(url);

    const items: RawItem[] = [];
    for (const hit of res.hits ?? []) {
        if (items.length >= maxItems) {break;}
        if (!hit.title) {continue;}

        const bodyText = stripHtmlToText(hit.story_text || "");
        const combinedText = [
            hit.url ? `Project URL: ${hit.url}` : "",
            bodyText,
        ]
            .filter(Boolean)
            .join("\n\n");

        items.push({
            source: "hacker_news",
            source_url: `https://news.ycombinator.com/item?id=${hit.objectID}`,
            external_id: `hn_show_${hit.objectID}`,
            title: hit.title,
            text: combinedText || hit.title,
            posted_at: hit.created_at || new Date().toISOString(),
            meta: {
                author: hit.author || null,
                thread_type: "show_hn",
                project_url: hit.url || null,
                points: hit.points ?? 0,
            },
        });
    }

    return items;
}

export async function collectHackerNews(
    options: CollectOptions = {},
): Promise<RawItem[]> {
    const streams: HackerNewsStream[] =
        options.streams && options.streams.length > 0
            ? options.streams
            : ["seeking_freelancer", "who_is_hiring", "show_hn"];
    const maxItems = options.maxItems ?? config.scraper.maxRawPerRun;
    const windowDays = options.windowDays ?? 14;

    const perStreamCap = Math.max(10, Math.ceil(maxItems / streams.length));
    const collected: RawItem[] = [];

    for (const stream of streams) {
        if (stream === "show_hn") {
            const items = await collectShowHnStream(windowDays, perStreamCap);
            collected.push(...items);
        } else {
            const items = await collectThreadStream(stream, perStreamCap);
            collected.push(...items);
        }
    }

    return collected.slice(0, maxItems);
}
