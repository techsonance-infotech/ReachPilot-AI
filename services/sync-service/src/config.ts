import assert from "assert";
import dotenv from "dotenv";

dotenv.config();

const env = process.env;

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

const PROD = env.NODE_ENV === "production";

checkEnv("SUPABASE_URL", PROD);
checkEnv("SUPABASE_SERVICE_ROLE_KEY", PROD);
checkEnv("HUBSPOT_SYNC_CRON_SCHEDULE", PROD);
checkEnv("HUBSPOT_CLIENT_ID", PROD);
checkEnv("HUBSPOT_CLIENT_SECRET", PROD);
checkEnv("SALESFORCE_SYNC_CRON_SCHEDULE", PROD);
checkEnv("SALESFORCE_CLIENT_ID", PROD);
checkEnv("SALESFORCE_CLIENT_SECRET", PROD);
checkEnv("SALESFORCE_LOGIN_URL", PROD);
checkEnv("DATABASE_URL", true);

const config = {
    app: {
        PORT: env.PORT ? Number(env.PORT) : 3003,
    },
    db: {
        URL: env.DATABASE_URL as string,
        SESSION_URL: env.SESSION_DATABASE_URL as string,
    },
    cron: {
        HUBSPOT_SYNC_SCHEDULE: env.HUBSPOT_SYNC_CRON_SCHEDULE || "0 0 * * *",
        SALESFORCE_SYNC_SCHEDULE:
            env.SALESFORCE_SYNC_CRON_SCHEDULE || "0 0 * * *",
    },
    supabase: {
        URL: env.SUPABASE_URL as string,
        SERVICE_ROLE_KEY: env.SUPABASE_SERVICE_ROLE_KEY as string,
    },
    winston: {
        LOG_LEVEL: env.LOG_LEVEL ?? "info",
    },
    env: {
        PROD: PROD,
        DEV: !PROD,
        NODE_ENV: env.NODE_ENV,
    },
    hubspot: {
        CLIENT_ID: env.HUBSPOT_CLIENT_ID as string,
        CLIENT_SECRET: env.HUBSPOT_CLIENT_SECRET as string,
        REDIRECT_URL: env.HUBSPOT_REDIRECT_URL as string,
        HUBSPOT_LINKER_AWS_SQS_URL: env.HUBSPOT_LINKER_AWS_SQS_URL as string,
    },
    salesforce: {
        CLIENT_ID: env.SALESFORCE_CLIENT_ID as string,
        CLIENT_SECRET: env.SALESFORCE_CLIENT_SECRET as string,
        LOGIN_URL: env.SALESFORCE_LOGIN_URL as string,
    },
    aws: {
        REGION: env.AWS_REGION as string,
    },
    syncer: {
        DISABLED: env.DISABLE_SYNCER === "true",
        AWS_REGION: env.AWS_REGION as string,
        AWS_SQS_ENDPOINT: env.AWS_SQS_ENDPOINT as string,
        AWS_SQS_URL: env.SYNCER_AWS_SQS_URL as string,
    },
};

export default config;
