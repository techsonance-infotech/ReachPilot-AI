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

checkEnv("SYNC_CRON_SCHEDULE");
checkEnv("SEND_CRON_SCHEDULE");
checkEnv("AWS_REGION", false);
checkEnv("LINKER_AWS_SQS_URL", false);
checkEnv("LISTENER_AWS_SQS_URL", false);
checkEnv("AWS_SQS_ENDPOINT", false);
checkEnv("EMAIL_SERVICE_URL");
checkEnv("AES_SECRET");
checkEnv("SUPABASE_URL");
checkEnv("SUPABASE_SERVICE_ROLE_KEY");
checkEnv("GOOGLE_CLIENT_ID");
checkEnv("GOOGLE_CLIENT_SECRET");
checkEnv("AZURE_AD_CLIENT_ID");
checkEnv("AZURE_AD_CLIENT_SECRET");
checkEnv("AZURE_AD_TENANT_ID", false);
checkEnv("MAILGUN_API_KEY");
checkEnv("EMAIL_SERVER");
checkEnv("CONTACT_EMAIL");
checkEnv("DATABASE_URL");

const config = {
    common: {
        EMAIL_SERVICE_URL: env.EMAIL_SERVICE_URL as string,
    },
    cron: {
        SCHEDULE_EMAIL_PROXY_TASKS_SCHEDULE:
            env.SCHEDULE_EMAIL_PROXY_TASKS_SCHEDULE ?? "* * * * *",
        SYNC_SCHEDULE: env.SYNC_CRON_SCHEDULE ?? "*/5 * * * *",
        SEND_SCHEDULE: "* * * * *",
        SEND_SYSTEM_SCHEDULE: env.SEND_SYSTEM_CRON_SCHEDULE ?? "*/5 * * * *",
    },
    aws: {
        REGION: (env.AWS_REGION as string) || "us-east-1",
        LINKER_SQS_URL: env.LINKER_AWS_SQS_URL as string,
        SYNCER_SQS_URL: env.SYNCER_AWS_SQS_URL as string,
        LISTENER_SQS_URL: env.LISTENER_AWS_SQS_URL as string,
        SQS_ENDPOINT: env.AWS_SQS_ENDPOINT as string,
        EMAIL_PROXY_LAUNCH_TEMPLATE_ID:
            env.AWS_EMAIL_PROXY_LAUNCH_TEMPLATE_ID as string,
    },
    google: {
        CLIENT_ID: env.GOOGLE_CLIENT_ID as string,
        CLIENT_SECRET: env.GOOGLE_CLIENT_SECRET as string,
    },
    azure: {
        CLIENT_ID: env.AZURE_AD_CLIENT_ID as string,
        CLIENT_SECRET: env.AZURE_AD_CLIENT_SECRET as string,
        TENANT_ID: env.AZURE_AD_TENANT_ID ?? "common",
    },
    supabase: {
        URL: env.SUPABASE_URL as string,
        SERVICE_ROLE_KEY: env.SUPABASE_SERVICE_ROLE_KEY as string,
    },
    secrets: {
        AES: env.AES_SECRET as string,
    },
    winston: {
        LOG_LEVEL: env.LOG_LEVEL ?? "info",
    },
    mailgun: {
        API_KEY: env.MAILGUN_API_KEY as string,
        EMAIL_SERVER: env.EMAIL_SERVER as string,
        CONTACT_EMAIL: env.CONTACT_EMAIL as string,
        ADMIN_EMAILS: JSON.parse(env.ADMIN_EMAILS ?? "[]") as string[],
    },
    app: {
        PORT: Number(env.PORT ?? 3001),
        DISABLE_SEND: env.DISABLE_SEND?.toString() === "true",
        DISABLE_SYNC: env.DISABLE_SYNC?.toString() === "true",
    },
    env: {
        PROD: env.NODE_ENV === "production",
        DEV: env.NODE_ENV !== "production",
        NODE_ENV: env.NODE_ENV,
    },
    db: {
        URL: env.DATABASE_URL,
    },
    emailProxy: {
        SOCKS5_PORT: Number(env.SOCKS5_EMAIL_PROXY_PORT ?? 1080),
        SOCKS5_USERNAME: env.SOCKS5_EMAIL_PROXY_USERNAME,
        SOCKS5_PASSWORD: env.SOCKS5_EMAIL_PROXY_PASSWORD,
        HTTP_PORT: Number(env.HTTP_EMAIL_PROXY_PORT ?? 3128),
        HTTP_USERNAME:
            env.HTTP_EMAIL_PROXY_USERNAME || env.SOCKS5_EMAIL_PROXY_USERNAME,
        HTTP_PASSWORD:
            env.HTTP_EMAIL_PROXY_PASSWORD || env.SOCKS5_EMAIL_PROXY_PASSWORD,
        DISABLED:
            env.DISABLE_EMAIL_PROXY !== undefined
                ? env.DISABLE_EMAIL_PROXY?.toString() === "true"
                : true,
    },
    leadwarm: {
        API_KEY: env.LEADWARM_API_KEY as string,
    },
};

export default config;
