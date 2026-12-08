import { CampaignType } from "@reachpilot-ai/db";

const campaignSteps = {
    CAMPAIGN_NAME: {
        title: "Campaign Name",
        href: "campaign",
        optional: false,
    },
    LEAD_SEARCH: {
        title: "Lead Search",
        href: "lead-search",
        optional: false,
    },
    SENDER_PERSONAS: {
        title: "Sender Personas",
        href: "sender-personas",
        optional: false,
    },
    CAMPAIGN_OFFER: {
        title: "Campaign Offer",
        href: "campaign-offer",
        optional: false,
    },
    EVENT_WEBINAR: {
        title: "Event Webinar",
        href: "event-webinar",
        optional: false,
    },
    VIDEO_EMAILS: {
        title: "Video Emails",
        href: "video-emails",
        optional: true,
    },
    EMAIL_QA: {
        title: "Email Quality Assurance",
        href: "email-qa",
        optional: false,
    },
    EMAIL_TESTING: {
        title: "Email A/B Testing",
        href: "email-testing",
        optional: false,
    },
    AB_TESTING: {
        title: "A/B Testing",
        href: "ab-testing",
        optional: false,
    },
    EMAIL_SEQUENCE: {
        title: "Email Sequence",
        href: "email-sequence",
        optional: false,
    },
    RESPONSE_HANDLING: {
        title: "Response Handling",
        href: "response-handling",
        optional: false,
    },
    LINKEDIN_SEQUENCE: {
        title: "LinkedIn Sequence",
        href: "linkedin-sequence",
        optional: false,
    },
    LAUNCH_CAMPAIGN: {
        title: "Launch Campaign",
        href: "launch-campaign",
        optional: false,
    },
    ACCOUNT_SEARCH_ANALYSIS: {
        title: "Account Search",
        href: "account-search-analysis",
        optional: true,
    },
} as const;
export type CampaignStep =
    (typeof campaignSteps)[keyof typeof campaignSteps]["href"];
export const requiredCampaignWizardSteps: CampaignStep[] = Object.values(
    campaignSteps,
)
    .filter((step) => !step.optional)
    .map((step) => step.href);

// Function to get campaign steps based on campaign type and whether it's freeform
export const getCampaignSteps = (
    campaignType: CampaignType,
    isFreeform: boolean = false,
): (typeof campaignSteps)[keyof typeof campaignSteps][] => {
    const baseConfigs: Record<
        CampaignType,
        (typeof campaignSteps)[keyof typeof campaignSteps][]
    > = {
        "One click": [
            campaignSteps.CAMPAIGN_NAME,
            campaignSteps.CAMPAIGN_OFFER,
            campaignSteps.ACCOUNT_SEARCH_ANALYSIS,
            campaignSteps.LEAD_SEARCH,
            campaignSteps.SENDER_PERSONAS,
            campaignSteps.VIDEO_EMAILS,
            campaignSteps.EMAIL_QA,
            campaignSteps.EMAIL_TESTING,
            campaignSteps.EMAIL_SEQUENCE,
            campaignSteps.RESPONSE_HANDLING,
            campaignSteps.LAUNCH_CAMPAIGN,
        ],
        "Existing leads": [
            campaignSteps.CAMPAIGN_NAME,
            campaignSteps.CAMPAIGN_OFFER,
            campaignSteps.SENDER_PERSONAS,
            campaignSteps.VIDEO_EMAILS,
            campaignSteps.EMAIL_QA,
            campaignSteps.EMAIL_TESTING,
            campaignSteps.EMAIL_SEQUENCE,
            campaignSteps.RESPONSE_HANDLING,
            campaignSteps.LAUNCH_CAMPAIGN,
        ],
        LinkedIn: [
            campaignSteps.CAMPAIGN_NAME,
            campaignSteps.CAMPAIGN_OFFER,
            campaignSteps.LEAD_SEARCH,
            campaignSteps.SENDER_PERSONAS,
            campaignSteps.AB_TESTING,
            campaignSteps.RESPONSE_HANDLING,
            campaignSteps.LINKEDIN_SEQUENCE,
            campaignSteps.LAUNCH_CAMPAIGN,
        ],
        Event: [
            campaignSteps.CAMPAIGN_NAME,
            campaignSteps.CAMPAIGN_OFFER,
            campaignSteps.SENDER_PERSONAS,
            campaignSteps.VIDEO_EMAILS,
            campaignSteps.EMAIL_QA,
            campaignSteps.EMAIL_TESTING,
            campaignSteps.EMAIL_SEQUENCE,
            campaignSteps.RESPONSE_HANDLING,
            campaignSteps.LAUNCH_CAMPAIGN,
        ],
        ABM: [
            campaignSteps.CAMPAIGN_NAME,
            campaignSteps.CAMPAIGN_OFFER,
            campaignSteps.LEAD_SEARCH,
            campaignSteps.SENDER_PERSONAS,
            campaignSteps.VIDEO_EMAILS,
            campaignSteps.EMAIL_QA,
            campaignSteps.EMAIL_TESTING,
            campaignSteps.EMAIL_SEQUENCE,
            campaignSteps.RESPONSE_HANDLING,
            campaignSteps.LAUNCH_CAMPAIGN,
        ],
        Demo: [
            campaignSteps.CAMPAIGN_NAME,
            campaignSteps.CAMPAIGN_OFFER,
            campaignSteps.ACCOUNT_SEARCH_ANALYSIS,
            campaignSteps.LEAD_SEARCH,
            campaignSteps.SENDER_PERSONAS,
            campaignSteps.VIDEO_EMAILS,
            campaignSteps.EMAIL_QA,
            campaignSteps.EMAIL_TESTING,
            campaignSteps.EMAIL_SEQUENCE,
            campaignSteps.RESPONSE_HANDLING,
            campaignSteps.LAUNCH_CAMPAIGN,
        ],
        Product: [
            campaignSteps.CAMPAIGN_NAME,
            campaignSteps.CAMPAIGN_OFFER,
            campaignSteps.ACCOUNT_SEARCH_ANALYSIS,
            campaignSteps.LEAD_SEARCH,
            campaignSteps.SENDER_PERSONAS,
            campaignSteps.VIDEO_EMAILS,
            campaignSteps.EMAIL_QA,
            campaignSteps.EMAIL_TESTING,
            campaignSteps.EMAIL_SEQUENCE,
            campaignSteps.RESPONSE_HANDLING,
            campaignSteps.LAUNCH_CAMPAIGN,
        ],
        "LinkedIn Basic Search": [
            campaignSteps.CAMPAIGN_NAME,
            campaignSteps.CAMPAIGN_OFFER,
            campaignSteps.SENDER_PERSONAS,
            campaignSteps.AB_TESTING,
            campaignSteps.RESPONSE_HANDLING,
            campaignSteps.LINKEDIN_SEQUENCE,
            campaignSteps.LAUNCH_CAMPAIGN,
        ],
        "LinkedIn Sales Navigator": [
            campaignSteps.CAMPAIGN_NAME,
            campaignSteps.CAMPAIGN_OFFER,
            campaignSteps.SENDER_PERSONAS,
            campaignSteps.AB_TESTING,
            campaignSteps.RESPONSE_HANDLING,
            campaignSteps.LINKEDIN_SEQUENCE,
            campaignSteps.LAUNCH_CAMPAIGN,
        ],
        "LinkedIn CSV Upload": [
            campaignSteps.CAMPAIGN_NAME,
            campaignSteps.CAMPAIGN_OFFER,
            campaignSteps.SENDER_PERSONAS,
            campaignSteps.AB_TESTING,
            campaignSteps.RESPONSE_HANDLING,
            campaignSteps.LINKEDIN_SEQUENCE,
            campaignSteps.LAUNCH_CAMPAIGN,
        ],
        "LinkedIn Post Engagement": [
            campaignSteps.CAMPAIGN_NAME,
            campaignSteps.CAMPAIGN_OFFER,
            campaignSteps.SENDER_PERSONAS,
            campaignSteps.AB_TESTING,
            campaignSteps.RESPONSE_HANDLING,
            campaignSteps.LINKEDIN_SEQUENCE,
            campaignSteps.LAUNCH_CAMPAIGN,
        ],
        LINKEDIN_INTENT_SEARCH: [
            campaignSteps.CAMPAIGN_NAME,
            campaignSteps.SENDER_PERSONAS,
            campaignSteps.LAUNCH_CAMPAIGN,
        ],
        "Trigger-Based": [
            campaignSteps.CAMPAIGN_NAME,
            campaignSteps.CAMPAIGN_OFFER,
            campaignSteps.SENDER_PERSONAS,
            campaignSteps.EMAIL_QA,
            campaignSteps.EMAIL_TESTING,
            campaignSteps.EMAIL_SEQUENCE,
            campaignSteps.LAUNCH_CAMPAIGN,
        ],
    };

    const steps = baseConfigs[campaignType] || baseConfigs["One click"];

    // For freeform campaigns, keep the campaign offer step but skip other steps that are handled in the first step
    if (isFreeform) {
        return steps.filter(
            (step) =>
                step.href !== "lead-search" &&
                step.href !== "account-search-analysis",
        );
    }

    return steps;
};

export const campaignTypeConfigs: Record<
    CampaignType,
    (typeof campaignSteps)[keyof typeof campaignSteps][]
> = {
    "One click": [
        campaignSteps.CAMPAIGN_NAME,
        campaignSteps.CAMPAIGN_OFFER,
        campaignSteps.ACCOUNT_SEARCH_ANALYSIS,
        campaignSteps.LEAD_SEARCH,
        campaignSteps.SENDER_PERSONAS,
        campaignSteps.VIDEO_EMAILS,
        campaignSteps.EMAIL_QA,
        campaignSteps.EMAIL_TESTING,
        campaignSteps.EMAIL_SEQUENCE,
        campaignSteps.RESPONSE_HANDLING,
        campaignSteps.LAUNCH_CAMPAIGN,
    ],
    "Trigger-Based": [
        campaignSteps.CAMPAIGN_NAME,
        campaignSteps.CAMPAIGN_OFFER,
        campaignSteps.SENDER_PERSONAS,
        campaignSteps.EMAIL_QA,
        campaignSteps.EMAIL_TESTING,
        campaignSteps.EMAIL_SEQUENCE,
        campaignSteps.LAUNCH_CAMPAIGN,
    ],
    "Existing leads": [
        campaignSteps.CAMPAIGN_NAME,
        campaignSteps.CAMPAIGN_OFFER,
        campaignSteps.SENDER_PERSONAS,
        campaignSteps.VIDEO_EMAILS,
        campaignSteps.EMAIL_QA,
        campaignSteps.EMAIL_TESTING,
        campaignSteps.EMAIL_SEQUENCE,
        campaignSteps.RESPONSE_HANDLING,
        campaignSteps.LAUNCH_CAMPAIGN,
    ],
    LinkedIn: [
        campaignSteps.CAMPAIGN_NAME,
        campaignSteps.CAMPAIGN_OFFER,
        campaignSteps.LEAD_SEARCH,
        campaignSteps.SENDER_PERSONAS,
        campaignSteps.AB_TESTING,
        campaignSteps.RESPONSE_HANDLING,
        campaignSteps.LINKEDIN_SEQUENCE,
        campaignSteps.LAUNCH_CAMPAIGN,
    ],
    Event: [
        campaignSteps.CAMPAIGN_NAME,
        campaignSteps.CAMPAIGN_OFFER,
        campaignSteps.SENDER_PERSONAS,
        campaignSteps.VIDEO_EMAILS,
        campaignSteps.EMAIL_QA,
        campaignSteps.EMAIL_TESTING,
        campaignSteps.EMAIL_SEQUENCE,
        campaignSteps.RESPONSE_HANDLING,
        campaignSteps.LAUNCH_CAMPAIGN,
    ],
    ABM: [
        campaignSteps.CAMPAIGN_NAME,
        campaignSteps.CAMPAIGN_OFFER,
        campaignSteps.LEAD_SEARCH,
        campaignSteps.SENDER_PERSONAS,
        campaignSteps.VIDEO_EMAILS,
        campaignSteps.EMAIL_QA,
        campaignSteps.EMAIL_TESTING,
        campaignSteps.EMAIL_SEQUENCE,
        campaignSteps.RESPONSE_HANDLING,
        campaignSteps.LAUNCH_CAMPAIGN,
    ],
    Demo: [
        campaignSteps.CAMPAIGN_NAME,
        campaignSteps.CAMPAIGN_OFFER,
        campaignSteps.ACCOUNT_SEARCH_ANALYSIS,
        campaignSteps.LEAD_SEARCH,
        campaignSteps.SENDER_PERSONAS,
        campaignSteps.VIDEO_EMAILS,
        campaignSteps.EMAIL_QA,
        campaignSteps.EMAIL_TESTING,
        campaignSteps.EMAIL_SEQUENCE,
        campaignSteps.RESPONSE_HANDLING,
        campaignSteps.LAUNCH_CAMPAIGN,
    ],
    Product: [
        campaignSteps.CAMPAIGN_NAME,
        campaignSteps.CAMPAIGN_OFFER,
        campaignSteps.ACCOUNT_SEARCH_ANALYSIS,
        campaignSteps.LEAD_SEARCH,
        campaignSteps.SENDER_PERSONAS,
        campaignSteps.VIDEO_EMAILS,
        campaignSteps.EMAIL_QA,
        campaignSteps.EMAIL_TESTING,
        campaignSteps.EMAIL_SEQUENCE,
        campaignSteps.RESPONSE_HANDLING,
        campaignSteps.LAUNCH_CAMPAIGN,
    ],

    "LinkedIn Basic Search": [
        campaignSteps.CAMPAIGN_NAME,
        campaignSteps.CAMPAIGN_OFFER,

        campaignSteps.SENDER_PERSONAS,
        campaignSteps.AB_TESTING,
        campaignSteps.RESPONSE_HANDLING,
        campaignSteps.LINKEDIN_SEQUENCE,
        campaignSteps.LAUNCH_CAMPAIGN,
    ],

    "LinkedIn Sales Navigator": [
        campaignSteps.CAMPAIGN_NAME,
        campaignSteps.CAMPAIGN_OFFER,
        campaignSteps.SENDER_PERSONAS,
        campaignSteps.AB_TESTING,
        campaignSteps.RESPONSE_HANDLING,
        campaignSteps.LINKEDIN_SEQUENCE,
        campaignSteps.LAUNCH_CAMPAIGN,
    ],
    "LinkedIn CSV Upload": [
        campaignSteps.CAMPAIGN_NAME,
        campaignSteps.CAMPAIGN_OFFER,
        campaignSteps.SENDER_PERSONAS,
        campaignSteps.AB_TESTING,
        campaignSteps.RESPONSE_HANDLING,
        campaignSteps.LINKEDIN_SEQUENCE,
        campaignSteps.LAUNCH_CAMPAIGN,
    ],
    "LinkedIn Post Engagement": [
        campaignSteps.CAMPAIGN_NAME,
        campaignSteps.CAMPAIGN_OFFER,
        campaignSteps.SENDER_PERSONAS,
        campaignSteps.AB_TESTING,
        campaignSteps.RESPONSE_HANDLING,
        campaignSteps.LINKEDIN_SEQUENCE,
        campaignSteps.LAUNCH_CAMPAIGN,
    ],
    LINKEDIN_INTENT_SEARCH: [
        campaignSteps.CAMPAIGN_NAME,
        campaignSteps.SENDER_PERSONAS,
        campaignSteps.LAUNCH_CAMPAIGN,
    ],
};
