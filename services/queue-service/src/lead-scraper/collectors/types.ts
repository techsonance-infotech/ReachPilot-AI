import type { ScraperSource } from "@reachpilot-ai/db";

export interface RawItem {
    source: ScraperSource;
    source_url: string;
    external_id: string;
    title: string;
    text: string;
    posted_at: string;
    meta: Record<string, unknown>;
}

export type HackerNewsStream =
    | "seeking_freelancer"
    | "who_is_hiring"
    | "show_hn";

export interface CollectOptions {
    maxItems?: number;
    windowDays?: number;
    streams?: HackerNewsStream[];
}
