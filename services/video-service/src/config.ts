import dotenv from "dotenv";

dotenv.config();

const env = process.env;

const config = {
    app: {
        isProd: env.NODE_ENV === "production",
        nodeEnv: env.NODE_ENV,
        port: env.PORT || 3000,
    },
    winston: {
        logLevel: env.LOG_LEVEL || "info",
    },
    aws: {
        region: env.AWS_REGION || "us-east-2",
        accessKeyId: env.AWS_ACCESS_KEY_ID || "",
        secretAccessKey: env.AWS_SECRET_ACCESS_KEY || "",
        s3: {
            inputBucket: env.AWS_S3_INPUT_BUCKET || "reachpilot-input-videos",
            outputBucket: env.AWS_S3_OUTPUT_BUCKET || "reachpilot-public-videos",
        },
    },
    db: {
        URL: env.DATABASE_URL || "",
    },
    landingPageService: {
        URL: env.LANDING_PAGE_SERVICE_URL || "",
    },
};

export default config;
