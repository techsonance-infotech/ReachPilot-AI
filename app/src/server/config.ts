import dotenv from "dotenv";
import {
    validateEnvironmentUrl,
    URLValidationOptions,
} from "@/server/utils/url-validation";

dotenv.config();

const IS_BUILD_TIME = process.env.NEXT_PHASE === "phase-production-build";

const env = process.env;

function checkEnv(key: string, mandatory = true): boolean {
    // Skip validation during build time
    if (IS_BUILD_TIME) {
        return true;
    }

    const hasEnv = !!env[key];

    if (mandatory && !hasEnv) {
        throw new Error(
            `❌ Missing environment variable: ${key}. Create a .env.local file in the root and add it there.`,
        );
    }

    return hasEnv;
}

const PROD = env.NODE_ENV === "production";

// URL validation options for different types of services
const defaultUrlOptions: URLValidationOptions = {
    allowHttp: !PROD, // Allow HTTP only in development
    allowedDomains: ["reachpilot.ai", "supabase.co", "supabase.com","onrender.com"],
    allowLocalhost: !PROD,
    allowPrivateNetworks: !PROD,
};

const _externalApiOptions: URLValidationOptions = {
    allowHttp: false,
    allowedDomains: [
        "api.openai.com",
        "api.perplexity.ai",
        "api.stripe.com",
        "api.mailgun.net",
        "app.apollo.io",
        "api.hubapi.com",
        "login.salesforce.com",
        "api.million-verifier.com",
        "api.leadwarm.com",
        "app.findymail.com",
    ],
    allowLocalhost: false,
    allowPrivateNetworks: false,
};

// Helper function to validate URL environment variables
function getValidatedUrl(
    key: string,
    options: URLValidationOptions = defaultUrlOptions,
    mandatory = true,
): string | undefined {
    // Skip validation during build time
    if (IS_BUILD_TIME) {
        return env[key]; // Return a default value during build
    }

    const value = env[key];
    if (!value) {
        if (mandatory) {
            throw new Error(`❌ Missing environment variable: ${key}`);
        }
        return undefined;
    }

    try {
        return validateEnvironmentUrl(value, key, options);
    } catch (error) {
        throw new Error(
            `❌ Invalid URL in environment variable ${key}: ${error instanceof Error ? error.message : "Unknown error"}`,
        );
    }
}

const activeLlmProvider = (env.LLM_PROVIDER || "gemini").toLowerCase();
const isGeminiProvider = activeLlmProvider === "gemini";
const isOpenAiProvider = activeLlmProvider === "openai";

[
    { name: "LOG_LEVEL", mandatory: false },
    { name: "EMAIL_SERVER", mandatory: true },
    { name: "MAILGUN_API_KEY", mandatory: true },
    { name: "NEXT_PUBLIC_SUPABASE_URL", mandatory: true },
    { name: "NEXT_PUBLIC_SUPABASE_ANON_KEY", mandatory: true },
    { name: "SUPABASE_SERVICE_ROLE_KEY", mandatory: true },
    { name: "DATABASE_URL", mandatory: true },
    { name: "STRIPE_SECRET_KEY", mandatory: PROD },
    { name: "STRIPE_WEBHOOK_SECRET", mandatory: PROD },
    { name: "APOLLO_API_KEY", mandatory: true },
    { name: "OPENAI_API_KEY", mandatory: isOpenAiProvider },
    { name: "GEMINI_API_KEY", mandatory: isGeminiProvider },
    { name: "GEMINI_MODEL", mandatory: isGeminiProvider },
    { name: "LEADWARM_API_KEY", mandatory: PROD },
    { name: "NEXTAUTH_URL", mandatory: true },
    { name: "NEXTAUTH_SECRET", mandatory: true },
    { name: "NEXT_PUBLIC_GOOGLE_ID", mandatory: true },
    { name: "GOOGLE_SECRET", mandatory: true },
    { name: "AZURE_AD_CLIENT_ID", mandatory: PROD },
    { name: "AZURE_AD_TENANT_ID", mandatory: false },
    { name: "AZURE_AD_CLIENT_SECRET", mandatory: PROD },
    { name: "AES_SECRET", mandatory: true },
    { name: "HUBSPOT_CLIENT_ID", mandatory: false },
    { name: "HUBSPOT_CLIENT_SECRET", mandatory: false },
    { name: "SF_CLIENT_ID", mandatory: false },
    { name: "SF_CLIENT_SECRET", mandatory: false },
    { name: "SF_LOGIN_URL", mandatory: false },
    { name: "AWS_SQS_REGION", mandatory: false },
    { name: "AWS_SQS_LAUNCH_CAMPAIGNS_QUEUE", mandatory: false },
    { name: "AWS_SQS_ENDPOINT", mandatory: false },
    { name: "SYNC_SERVICE_URL", mandatory: false },
    { name: "CONTACT_EMAIL", mandatory: PROD },
    { name: "AWS_ACCESS_KEY_ID", mandatory: false },
    { name: "AWS_SECRET_ACCESS_KEY", mandatory: false },
    { name: "AWS_S3_REGION", mandatory: false },
    { name: "AWS_S3_VIDEOS_BUCKET_NAME", mandatory: false },
    { name: "PERPLEXITY_API_KEY", mandatory: PROD },
    { name: "NEXT_PUBLIC_CAMPAIGNS_START_WORKING_HOURS", mandatory: false },
    { name: "NEXT_PUBLIC_CAMPAIGNS_END_WORKING_HOURS", mandatory: false },
    { name: "MILLION_VERIFIER_API_KEY", mandatory: PROD },
    { name: "IDENTITY_MATRIX_API_KEY", mandatory: false },
    { name: "IDENTITY_MATRIX_URL", mandatory: false },
    { name: "SERVER_API_KEY", mandatory: true },
    { name: "LINKEDIN_API_URL", mandatory: false },
    { name: "LINKEDIN_X_API_KEY", mandatory: false },
    { name: "SUPER_ADMIN_EMAILS", mandatory: false },
].forEach((v) => {
    checkEnv(v.name, v.mandatory);
});

const config = {
    nextjs: {
        IS_BUILD_TIME,
    },
    app: {
        URL: getValidatedUrl("NEXTAUTH_URL", defaultUrlOptions, true) as string,
    },
    winston: {
        LOG_LEVEL: (env.LOG_LEVEL ?? "debug").toLowerCase(),
    },
    mailgun: {
        EMAIL_SERVER: env.EMAIL_SERVER as string,
        API_KEY: env.MAILGUN_API_KEY as string,
        CONTACT_EMAIL: env.CONTACT_EMAIL as string,
    },
    db: {
        URL: env.DATABASE_URL as string,
    },
    supabase: {
        URL: getValidatedUrl(
            "NEXT_PUBLIC_SUPABASE_URL",
            {
                ...defaultUrlOptions,
                allowedDomains: ["supabase.co", "supabase.com"],
            },
            true,
        ) as string,
        ANON_KEY: env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string,
        SERVICE_ROLE_KEY: env.SUPABASE_SERVICE_ROLE_KEY as string,
    },
    stripe: {
        SECRET_KEY: env.STRIPE_SECRET_KEY as string,
        WEBHOOK_SECRET: env.STRIPE_WEBHOOK_SECRET as string,
    },
    apollo: {
        API_KEY: env.APOLLO_API_KEY as string,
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
    leadwarm: {
        API_KEY: env.LEADWARM_API_KEY as string,
    },
    millionVerifier: {
        API_KEY: env.MILLION_VERIFIER_API_KEY as string,
    },
    identityMatrix: {
        API_KEY: env.IDENTITY_MATRIX_API_KEY as string,
        URL:
            env.IDENTITY_MATRIX_URL ||
            "https://api.enrichment.identitymatrix.ai",
    },
    nextAuth: {
        SERVER_API_KEY: env.SERVER_API_KEY as string,
        URL: env.NEXTAUTH_URL as string,
        SECRET: env.NEXTAUTH_SECRET as string,
    },
    google: {
        GOOGLE_ID: env.NEXT_PUBLIC_GOOGLE_ID as string,
        SECRET: env.GOOGLE_SECRET as string,
    },
    azure: {
        AD_CLIENT_ID: env.AZURE_AD_CLIENT_ID as string,
        AD_TENANT_ID: env.AZURE_AD_TENANT_ID || "common",
        AD_CLIENT_SECRET: env.AZURE_AD_CLIENT_SECRET as string,
    },
    crypto: {
        AES_SECRET: env.AES_SECRET as string,
    },
    hubspot: {
        CLIENT_ID: env.HUBSPOT_CLIENT_ID as string,
        CLIENT_SECRET: env.HUBSPOT_CLIENT_SECRET as string,
    },
    salesforce: {
        CLIENT_ID: env.SF_CLIENT_ID as string,
        CLIENT_SECRET: env.SF_CLIENT_SECRET as string,
        LOGIN_URL: env.SF_LOGIN_URL as string,
    },
    aws: {
        ACCESS_KEY_ID: env.AWS_ACCESS_KEY_ID || "",
        SECRET_ACCESS_KEY: env.AWS_SECRET_ACCESS_KEY || "",
        sqs: {
            LAUNCH_CAMPAIGNS_QUEUE:
                env.AWS_SQS_LAUNCH_CAMPAIGNS_QUEUE as string,
            INTEGRATION_SYNCER_QUEUE:
                env.AWS_SQS_INTEGRATION_SYNCER_QUEUE as string,
            LISTENER_QUEUE: env.AWS_SQS_LISTENER_QUEUE as string,
            PERPLEXITY_QUEUE: env.AWS_SQS_PERPLEXITY_QUEUE as string,
            ENRICH_PEOPLE_QUEUE: env.AWS_SQS_ENRICH_PEOPLE_QUEUE as string,
            SEARCH_PEOPLE_QUEUE: env.AWS_SQS_SEARCH_PEOPLE_QUEUE as string,
            ENDPOINT: env.AWS_SQS_ENDPOINT as string,
            REGION: env.AWS_SQS_REGION || "us-east-1",
        },
        s3: {
            REGION: env.AWS_S3_REGION || "us-east-1",
            VIDEOS_BUCKET_NAME: env.AWS_S3_VIDEOS_BUCKET_NAME as string,
        },
    },
    env: {
        PROD: PROD,
        DEV: !PROD,
        DEMO: (env.NODE_ENV as string) === "demo",
        NODE_ENV: env.NODE_ENV,
    },
    syncService: {
        URL: env.SYNC_SERVICE_URL,
    },
    landingPageService: {
        URL: env.LANDING_PAGE_SERVICE_URL || "http://localhost:3002",
    },
    campaigns: {
        startWorkingHours: env.NEXT_PUBLIC_CAMPAIGNS_START_WORKING_HOURS
            ? parseInt(env.NEXT_PUBLIC_CAMPAIGNS_START_WORKING_HOURS, 10)
            : 6,
        endWorkingHours: env.NEXT_PUBLIC_CAMPAIGNS_END_WORKING_HOURS
            ? parseInt(env.NEXT_PUBLIC_CAMPAIGNS_END_WORKING_HOURS, 10)
            : 19,
    },
    linkedIn: {
        apiUrl: env.LINKEDIN_API_URL || null,
        xApiKey: env.LINKEDIN_X_API_KEY || null,
        workflowIds: {
            salesNavigatorAccount: "688b6e9a81132b809825c1f9",
            basicAccount: "688c4ba46f5904e264aa68e9",
        },
    },
    superAdmin: {
        emails: env.SUPER_ADMIN_EMAILS
            ? env.SUPER_ADMIN_EMAILS.split(",").map((email) => email.trim())
            : [],
    },
};

export default config;
