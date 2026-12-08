import assert from "assert";
import dotenv from "dotenv";
dotenv.config();

const env = process.env;
const PROD = env.NODE_ENV === "production";

function isFalsy(value: unknown) {
    return !value || value === "false" || value === "0";
}

function checkEnv(key: string, mandatory = true): boolean {
    const haveEnv = typeof env[key] === "string";

    if (mandatory) {
        assert(haveEnv, `${key} environment variable is not set`);
    } else {
        if (!haveEnv) {
            // eslint-disable-next-line no-console
            console.warn(`${key} environment variable is not set`);
        }
    }

    return haveEnv;
}

function getNumber(key: string, defaultValue: number) {
    const value = env[key];
    return value && !isNaN(Number(value)) ? Number(value) : defaultValue;
}

function getCronExpr(key: string, defaultCron: string): string {
    const value = env[key]?.trim();
    return value ? value : defaultCron;
}

checkEnv("AWS_REGION", false);
checkEnv("AWS_SQS_ENDPOINT", false);
const disableLinker = !isFalsy(env.DISABLE_LINKER);

if (!disableLinker) {
    checkEnv("LINKER_AWS_SQS_URL", false);
}

const disableFollower = !isFalsy(env.DISABLE_FOLLOWER);

if (!(disableFollower && disableLinker)) {
    checkEnv("FOLLOWER_AWS_SQS_URL", false);
}

const disableLauncher = !isFalsy(env.DISABLE_LAUNCHER);

if (!disableLauncher) {
    checkEnv("LAUNCHER_AWS_SQS_URL", false);
}

const disableESG = !isFalsy(env.DISABLE_ESG);

const activeLlmProvider = (env.LLM_PROVIDER || "gemini").toLowerCase();
const isGeminiProvider = activeLlmProvider === "gemini";
const isOpenAiProvider = activeLlmProvider === "openai";

checkEnv("OPENAI_API_KEY", isOpenAiProvider);
checkEnv("GEMINI_API_KEY", isGeminiProvider);
checkEnv("GEMINI_MODEL", isGeminiProvider);
checkEnv("APOLLO_API_KEY");
checkEnv("SUPABASE_URL");
checkEnv("SUPABASE_SERVICE_ROLE_KEY");
checkEnv("REACHPILOT_CONTACT_EMAIL");
checkEnv("PERPLEXITY_API_KEY", PROD);
checkEnv("LANDING_PAGE_SERVICE_URL", false);
checkEnv("ICY_PEAS_API_KEY");

const awsRegion = (env.AWS_REGION as string) || "us-east-1";

const config = {
    common: {
        AWS_REGION: awsRegion,
        AWS_SQS_ENDPOINT:
            env.AWS_SQS_ENDPOINT ?? `https://sqs.${awsRegion}.amazonaws.com`,
        AWS_LISTENER_QUEUE: env.AWS_LISTENER_QUEUE as string,
        REACHPILOT_CONTACT_EMAIL: env.REACHPILOT_CONTACT_EMAIL as string,
    },
    db: {
        URL: env.DATABASE_URL as string,
    },
    mailgun: {
        EMAIL_SERVER: env.EMAIL_SERVER as string,
        API_KEY: env.MAILGUN_API_KEY as string,
        CONTACT_EMAIL: env.CONTACT_EMAIL as string,
    },
    winston: {
        LOG_LEVEL: (env.LOG_LEVEL ?? "info").toLowerCase(),
    },
    linker: {
        DISABLED: disableLinker,
        AWS_REGION: awsRegion,
        AWS_SQS_ENDPOINT:
            env.AWS_SQS_ENDPOINT ?? `https://sqs.${awsRegion}.amazonaws.com`,
        AWS_SQS_URL: env.LINKER_AWS_SQS_URL as string,
        FOLLOWER_AWS_SQS_URL: env.FOLLOWER_AWS_SQS_URL as string,
        SYNCER_AWS_SQS_URL: env.SYNCER_AWS_SQS_URL as string,
    },
    follower: {
        DISABLED: disableFollower,
        AWS_REGION: awsRegion,
        AWS_SQS_ENDPOINT:
            env.AWS_SQS_ENDPOINT ?? `https://sqs.${awsRegion}.amazonaws.com`,
        AWS_SQS_URL: env.FOLLOWER_AWS_SQS_URL as string,
    },
    launcher: {
        DISABLED: disableLauncher,
        AWS_REGION: awsRegion,
        AWS_SQS_ENDPOINT:
            env.AWS_SQS_ENDPOINT ?? `https://sqs.${awsRegion}.amazonaws.com`,
        AWS_SQS_URL: env.LAUNCHER_AWS_SQS_URL as string,
    },
    syncer: {
        AWS_SQS_URL: env.SYNCER_AWS_SQS_URL as string,
    },
    supabase: {
        URL: env.SUPABASE_URL as string,
        SERVICE_ROLE_KEY: env.SUPABASE_SERVICE_ROLE_KEY as string,
    },
    openai: {
        API_KEY: env.OPENAI_API_KEY as string,
        CHAT_MODEL: env.OPENAI_MODEL || "gpt-4o-mini",
    },
    gemini: {
        API_KEY: env.GEMINI_API_KEY as string,
        MODEL: env.GEMINI_MODEL as string,
    },
    llm: {
        PROVIDER: activeLlmProvider,
        RPM_LIMIT: parseInt(env.LLM_RPM_LIMIT || "5", 10),
        RPD_LIMIT: parseInt(env.LLM_RPD_LIMIT || "100", 10),
    },
    perplexity: {
        API_KEY: env.PERPLEXITY_API_KEY as string,
        CHAT_MODEL: "sonar",
    },
    apollo: {
        API_KEY: env.APOLLO_API_KEY as string,
    },
    stripe: {
        SECRET_KEY: env.STRIPE_SECRET_KEY as string,
    },
    app: {
        PORT: Number(env.PORT ?? 3002),
    },
    env: {
        PROD: env.NODE_ENV === "production",
        DEV: env.NODE_ENV !== "production",
        NODE_ENV: env.NODE_ENV,
    },
    landingPageService: {
        URL: env.LANDING_PAGE_SERVICE_URL ?? "https://vidoeshq.com",
    },
    millionVerifier: {
        API_KEY: env.MILLION_VERIFIER_API_KEY as string,
    },
    campaigns: {
        cronScheduleProcessCampaignSequence:
            env.SCHEDULE_PROCESS_CAMPAIGN_SEQUENCE ?? "*/5 * * * *",
        startWorkingHours: getNumber("CAMPAIGNS_START_WORKING_HOURS", 6),
        endWorkingHours: getNumber("CAMPAIGNS_END_WORKING_HOURS", 19),
        timezone: (env.CAMPAIGNS_TIMEZONE as string) || "Asia/Kolkata",
    },
    linkedInService: {
        URL: env.LINKED_IN_SERVICE_API_URL as string,
        API_KEY: env.LINKED_IN_SERVICE_API_KEY as string,
    },
    findymail: {
        API_KEY: env.FINDYMAIL_API_KEY as string,
    },
    icyPeas: {
        API_KEY: env.ICY_PEAS_API_KEY as string,
    },
    esg: {
        DISABLED: disableESG,
    },
    scraper: {
        enabled: !isFalsy(env.SCRAPER_ENABLED),
        workspaceId: env.SCRAPER_WORKSPACE_ID?.trim() || "",
        maxRawPerRun: getNumber("SCRAPER_MAX_RAW_PER_RUN", 100),
        productHuntToken: env.PRODUCT_HUNT_TOKEN?.trim() || "",
        reacherApiUrl: env.REACHER_API_URL?.trim() || "",
        reacherApiKey: env.REACHER_API_KEY?.trim() || "",
        reacherProxy: env.REACHER_PROXY_HOST?.trim()
            ? {
                  host: env.REACHER_PROXY_HOST.trim(),
                  port: getNumber("REACHER_PROXY_PORT", 1080),
                  username: env.REACHER_PROXY_USERNAME?.trim() || undefined,
                  password: env.REACHER_PROXY_PASSWORD?.trim() || undefined,
              }
            : null,
        emailVerifierProvider:
            (env.EMAIL_VERIFIER_PROVIDER || "reacher").toLowerCase() ===
            "million_verifier"
                ? ("million_verifier" as const)
                : ("reacher" as const),
        crons: {
            techCrunch: getCronExpr("SCRAPER_CRON_TECHCRUNCH", "15 */6 * * *"),
            hnFreelancerEarly: getCronExpr(
                "SCRAPER_CRON_HN_FREELANCER_EARLY",
                "0 1,13 1-7 * *",
            ),
            hnFreelancerLate: getCronExpr(
                "SCRAPER_CRON_HN_FREELANCER_LATE",
                "0 13 8-31 * *",
            ),
            hnHiringEarly: getCronExpr(
                "SCRAPER_CRON_HN_HIRING_EARLY",
                "10 1,13 1-7 * *",
            ),
            hnHiringLate: getCronExpr(
                "SCRAPER_CRON_HN_HIRING_LATE",
                "10 13 8-31 * *",
            ),
            hnShow: getCronExpr("SCRAPER_CRON_HN_SHOW", "30 */6 * * *"),
            productHuntDaily: getCronExpr(
                "SCRAPER_CRON_PRODUCT_HUNT_DAILY",
                "0 14 * * *",
            ),
            productHuntWeekly: getCronExpr(
                "SCRAPER_CRON_PRODUCT_HUNT_WEEKLY",
                "0 15 * * 0",
            ),
            pipeline: getCronExpr("SCRAPER_CRON_PIPELINE", "45 */6 * * *"),
        },
    },
};

export default config;
