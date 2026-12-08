import { ConfigProps } from "./types/config";
import { toNumber } from "@/common/utils/convert";

const config = {
    // REQUIRED
    appName: "ReachPilot-AI",
    // REQUIRED: a short description of your app for SEO tags (can be overwritten)
    appDescription: "",
    // REQUIRED (no https://, not trialing slash at the end, just the naked domain)
    domainName: "app.reachpilot.ai",
    campaigns: {
        startWorkingHours:
            toNumber(process.env.NEXT_PUBLIC_CAMPAIGNS_START_WORKING_HOURS) ??
            8,
        endWorkingHours:
            toNumber(process.env.NEXT_PUBLIC_CAMPAIGNS_END_WORKING_HOURS) ?? 19,
    },
    auth: {
        // REQUIRED — the path to log in users. It's use to protect private routes. It's used in apiClient (/libs/api.js) upon 401 errors from our API
        loginUrl: "/signin",
        // REQUIRED — the path you want to redirect users after successful login (i.e. /private). This is normally a private page for users to manage their accounts. It's used in apiClient (/libs/api.js) upon 401 errors from our API & in ButtonSignin.js
        callbackUrl: "/dashboard",
    },
    environment: {
        isDemoOrDev:
            // @ts-ignore
            process.env.NEXT_PUBLIC_IS_DEMO === true ||
            process.env.NEXT_PUBLIC_IS_DEMO === "true",
    },
    landingPageService: {
        customDomainDns:
            process.env.NEXT_PUBLIC_LANDING_PAGE_SERVICE_CUSTOM_DOMAIN_DNS ||
            null,
        url:
            process.env.NEXT_PUBLIC_LANDING_PAGE_SERVICE_URL ||
            "https://vidoeshq.com",
    },
    linkedIn: {
        workflowIds: {
            salesNavigatorAccount: "688b6e9a81132b809825c1f9",
            basicAccount: "688c4ba46f5904e264aa68e9",
        },
    },
} as ConfigProps;

export default config;
