import type { CronItem } from "graphile-worker";
import config from "@/config";
import { JobTypes } from "@/models/jobs";

export interface ScraperCronConfig {
    techCrunch: string;
    hnFreelancerEarly: string;
    hnFreelancerLate: string;
    hnHiringEarly: string;
    hnHiringLate: string;
    hnShow: string;
    productHuntDaily: string;
    productHuntWeekly: string;
    pipeline: string;
}

export function buildScraperCronItems(
    crons: ScraperCronConfig = config.scraper.crons,
): CronItem[] {
    return [
        {
            identifier: "scraper_techcrunch",
            task: JobTypes.RunLeadScraperCollector,
            match: crons.techCrunch,
            payload: {
                source: "techcrunch",
                triggerType: "cron",
            },
            options: {
                backfillPeriod: 0,
                maxAttempts: 2,
                jobKey: "scraper_techcrunch",
            },
        },
        {
            identifier: "scraper_hn_freelancer_early",
            task: JobTypes.RunLeadScraperCollector,
            match: crons.hnFreelancerEarly,
            payload: {
                source: "hacker_news",
                streams: ["seeking_freelancer"],
                triggerType: "cron",
            },
            options: {
                backfillPeriod: 0,
                maxAttempts: 2,
                jobKey: "scraper_hn_freelancer_early",
            },
        },
        {
            identifier: "scraper_hn_freelancer_late",
            task: JobTypes.RunLeadScraperCollector,
            match: crons.hnFreelancerLate,
            payload: {
                source: "hacker_news",
                streams: ["seeking_freelancer"],
                triggerType: "cron",
            },
            options: {
                backfillPeriod: 0,
                maxAttempts: 2,
                jobKey: "scraper_hn_freelancer_late",
            },
        },
        {
            identifier: "scraper_hn_hiring_early",
            task: JobTypes.RunLeadScraperCollector,
            match: crons.hnHiringEarly,
            payload: {
                source: "hacker_news",
                streams: ["who_is_hiring"],
                triggerType: "cron",
            },
            options: {
                backfillPeriod: 0,
                maxAttempts: 2,
                jobKey: "scraper_hn_hiring_early",
            },
        },
        {
            identifier: "scraper_hn_hiring_late",
            task: JobTypes.RunLeadScraperCollector,
            match: crons.hnHiringLate,
            payload: {
                source: "hacker_news",
                streams: ["who_is_hiring"],
                triggerType: "cron",
            },
            options: {
                backfillPeriod: 0,
                maxAttempts: 2,
                jobKey: "scraper_hn_hiring_late",
            },
        },
        {
            identifier: "scraper_hn_show",
            task: JobTypes.RunLeadScraperCollector,
            match: crons.hnShow,
            payload: {
                source: "hacker_news",
                streams: ["show_hn"],
                windowDays: 14,
                triggerType: "cron",
            },
            options: {
                backfillPeriod: 0,
                maxAttempts: 2,
                jobKey: "scraper_hn_show",
            },
        },
        {
            identifier: "scraper_product_hunt_daily",
            task: JobTypes.RunLeadScraperCollector,
            match: crons.productHuntDaily,
            payload: {
                source: "product_hunt",
                windowDays: 2,
                triggerType: "cron",
            },
            options: {
                backfillPeriod: 0,
                maxAttempts: 2,
                jobKey: "scraper_product_hunt_daily",
            },
        },
        {
            identifier: "scraper_product_hunt_weekly",
            task: JobTypes.RunLeadScraperCollector,
            match: crons.productHuntWeekly,
            payload: {
                source: "product_hunt",
                windowDays: 30,
                triggerType: "cron",
            },
            options: {
                backfillPeriod: 0,
                maxAttempts: 2,
                jobKey: "scraper_product_hunt_weekly",
            },
        },
        {
            identifier: "scraper_pipeline_sweep",
            task: JobTypes.RunLeadScraperPipeline,
            match: crons.pipeline,
            payload: {
                triggerType: "cron",
                batchSize: 5,
                maxBatches: 10,
            },
            options: {
                backfillPeriod: 0,
                maxAttempts: 1,
                jobKey: "scraper_pipeline_sweep",
            },
        },
    ];
}
