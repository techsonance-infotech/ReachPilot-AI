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

function getNumberFromEnv(key: string, defaultValue: number) {
    const value = env[key];
    return value && !isNaN(Number(value)) ? Number(value) : defaultValue;
}

checkEnv("DATABASE_URL");
checkEnv("AWS_REGION");
checkEnv("AWS_SQS_ENDPOINT", false);
checkEnv("APOLLO_API_KEY");
checkEnv("CONTACT_EMAILS");
checkEnv("MAILGUN_API_KEY");
checkEnv("MAILGUN_FROM_EMAIL");
checkEnv("MAILGUN_EMAIL_SERVER");

const disableListener = !isFalsy(env.DISABLE_LISTENER);
if (!disableListener) {
    checkEnv("LISTENER_AWS_SQS_URL", PROD);
}

const config = {
    email: {
        SERVER: env.MAILGUN_EMAIL_SERVER as string,
        FROM: env.MAILGUN_FROM_EMAIL as string,
        API_KEY: env.MAILGUN_API_KEY as string,
        CONTACT_EMAILS: env.CONTACT_EMAILS
            ? JSON.parse(env.CONTACT_EMAILS as string)
            : [],
    },
    db: {
        URL: env.DATABASE_URL as string,
    },
    winston: {
        LOG_LEVEL: (env.LOG_LEVEL ?? "info").toLowerCase(),
    },
    aws: {
        AWS_REGION: env.AWS_REGION as string,
        AWS_SQS_ENDPOINT:
            env.AWS_SQS_ENDPOINT ??
            `https://sqs.${env.AWS_REGION}.amazonaws.com`,
        listener: {
            DISABLED: disableListener,
            AWS_SQS_URL: env.LISTENER_AWS_SQS_URL as string,
        },
    },
    apollo: {
        API_KEY: env.APOLLO_API_KEY as string,
    },
    app: {
        PORT: getNumberFromEnv("PORT", 3002),
    },
    env: {
        PROD: env.NODE_ENV === "production",
        DEV: env.NODE_ENV !== "production",
        NODE_ENV: env.NODE_ENV,
    },
};

export default config;
