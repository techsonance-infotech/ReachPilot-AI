import crypto from "node:crypto";
import { knex as dbTypes } from "@reachpilot-ai/db";
import pg from "@/services/db";

const DEFAULT_TTL_MS = 24 * 60 * 60 * 1000;

interface MemoryCacheEntry {
    statusCode: number;
    contentText: string;
    expiresAtMs: number;
}

const memoryCache = new Map<string, MemoryCacheEntry>();

function hashUrl(url: string): string {
    return crypto.createHash("sha256").update(url).digest("hex");
}

export async function getCachedPage(
    url: string,
): Promise<{ statusCode: number; contentText: string } | null> {
    const key = hashUrl(url);
    const now = Date.now();
    const mem = memoryCache.get(key);
    if (mem && mem.expiresAtMs > now) {
        return {
            statusCode: mem.statusCode,
            contentText: mem.contentText,
        };
    }
    if (mem) {
        memoryCache.delete(key);
    }

    try {
        const row = await pg<dbTypes.ScraperPageCache>(
            dbTypes.Table.ScraperPageCache,
        )
            .where("url_hash", key)
            .andWhere("expires_at", ">", new Date())
            .first();

        if (!row) {return null;}

        memoryCache.set(key, {
            statusCode: row.status_code,
            contentText: row.content_text,
            expiresAtMs: new Date(row.expires_at).getTime(),
        });

        return {
            statusCode: row.status_code,
            contentText: row.content_text,
        };
    } catch {
        // Allow running in isolated unit tests without DB connectivity
        return null;
    }
}

export async function setCachedPage(
    url: string,
    domain: string,
    statusCode: number,
    contentText: string,
    ttlMs = DEFAULT_TTL_MS,
): Promise<void> {
    const key = hashUrl(url);
    const expiresAt = new Date(Date.now() + ttlMs);

    memoryCache.set(key, {
        statusCode,
        contentText,
        expiresAtMs: expiresAt.getTime(),
    });

    try {
        await pg<dbTypes.ScraperPageCache>(dbTypes.Table.ScraperPageCache)
            .insert({
                url_hash: key,
                url,
                domain,
                status_code: statusCode,
                content_text: contentText.slice(0, 100_000),
                expires_at: expiresAt,
            })
            .onConflict("url_hash")
            .merge(["status_code", "content_text", "expires_at"]);
    } catch {
        // Ignore DB cache write failures so crawling keeps memory cache intact
    }
}

export function clearMemoryPageCache(): void {
    memoryCache.clear();
}
