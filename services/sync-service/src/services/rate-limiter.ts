import {
    IRateLimiterPostgresOptions,
    RateLimiterPostgres,
    RateLimiterQueue,
} from "rate-limiter-flexible";
import { Pool } from "pg";
import config from "@/config";

const pool = new Pool({
    connectionString: config.db.SESSION_URL,
    min: 0,
    max: 2,
    idleTimeoutMillis: 0,
});

const schemaName = "rate_limits";
const defaultTableName = "sync";

type RateLimiterPostgresOptions = Omit<
    IRateLimiterPostgresOptions,
    "storeClient"
>;

const salesforceLimiterOptions: RateLimiterPostgresOptions = {
    tableName: `salesforce_${defaultTableName}`,
    schemaName,
    // Duration in seconds (1 day)
    duration: 60 * 60 * 24,
    points: 100_000,
};

const hubspotLimiterOptions: RateLimiterPostgresOptions = {
    tableName: `hubspot_${defaultTableName}`,
    schemaName,
    // Duration in seconds (11 seconds)
    duration: 11,
    points: 100,
};

export const rateLimiter = {
    hubspot: null,
    salesforce: null,
} as unknown as {
    hubspot: RateLimiterPostgres;
    salesforce: RateLimiterPostgres;
};

export const queueLimiter = {
    hubspot: null,
    salesforce: null,
} as unknown as {
    hubspot: RateLimiterQueue;
    salesforce: RateLimiterQueue;
};

export function initializeRateLimiterPostgres(
    options: RateLimiterPostgresOptions,
): Promise<RateLimiterPostgres> {
    return new Promise((resolve, reject) => {
        // eslint-disable-next-line prefer-const
        let rateLimiter: RateLimiterPostgres;
        const ready = (err: unknown) => {
            if (err) {
                reject(err);
            } else {
                resolve(rateLimiter);
            }
        };

        rateLimiter = new RateLimiterPostgres(
            {
                ...options,
                storeClient: pool,
            },
            ready,
        );
    });
}

export async function startRateLimiter() {
    const salesforceLimiter = await initializeRateLimiterPostgres(
        salesforceLimiterOptions,
    );
    const hubspotLimiter = await initializeRateLimiterPostgres(
        hubspotLimiterOptions,
    );

    rateLimiter.hubspot = hubspotLimiter;
    rateLimiter.salesforce = salesforceLimiter;

    queueLimiter.hubspot = new RateLimiterQueue(hubspotLimiter);
    queueLimiter.salesforce = new RateLimiterQueue(salesforceLimiter);
}
