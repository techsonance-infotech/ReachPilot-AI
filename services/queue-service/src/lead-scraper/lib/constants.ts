export const CLASSIFIER_PROMPT_VERSION = "v1.0.0";

export const PRODUCT_HUNT_ICP_TOPICS = new Set([
    "ai",
    "artificial intelligence",
    "saas",
    "developer tools",
    "fintech",
    "health tech",
    "healthcare",
    "productivity",
    "no-code",
    "nocode",
    "automation",
    "software engineering",
    "analytics",
    "b2b",
]);

export const TECHCRUNCH_FEEDS = [
    {
        category: "startups",
        url: "https://techcrunch.com/category/startups/feed/",
    },
    {
        category: "venture",
        url: "https://techcrunch.com/category/venture/feed/",
    },
    {
        category: "ai",
        url: "https://techcrunch.com/category/artificial-intelligence/feed/",
    },
] as const;

export const TECHCRUNCH_INCLUDE_TITLE_TERMS = [
    "raises",
    "raised",
    "seed",
    "pre-seed",
    "preseed",
    "series a",
    "secures",
    "funding",
    "nabs",
    "closes",
    "lands",
];

export const TECHCRUNCH_EXCLUDE_TITLE_TERMS = [
    "series c",
    "series d",
    "series e",
    "series f",
    "ipo",
    "acquires",
    "acquisition",
    "to buy",
    "merger",
    "layoffs",
];

export const FREE_EMAIL_DOMAINS = new Set([
    "gmail.com",
    "googlemail.com",
    "yahoo.com",
    "hotmail.com",
    "outlook.com",
    "live.com",
    "icloud.com",
    "me.com",
    "aol.com",
    "proton.me",
    "protonmail.com",
    "pm.me",
    "hey.com",
    "fastmail.com",
    "gmx.com",
    "yandex.com",
]);

export const BLOCKED_SCRAPE_HOSTS = new Set([
    "linkedin.com",
    "www.linkedin.com",
    "lnkd.in",
    "facebook.com",
    "www.facebook.com",
    "instagram.com",
    "www.instagram.com",
    "twitter.com",
    "x.com",
]);

export const NON_COMPANY_DOMAINS = new Set([
    "github.com",
    "gist.github.com",
    "gitlab.com",
    "youtube.com",
    "youtu.be",
    "medium.com",
    "substack.com",
    "notion.site",
    "notion.so",
    "producthunt.com",
    "techcrunch.com",
    "news.ycombinator.com",
    "t.co",
    "bit.ly",
    "tinyurl.com",
    "forms.gle",
    "docs.google.com",
    "drive.google.com",
    "calendly.com",
    "typeform.com",
    "airtable.com",
    "loom.com",
    "figma.com",
    "vercel.app",
    "netlify.app",
    "herokuapp.com",
    "apple.com",
    "play.google.com",
    "apps.apple.com",
    ...FREE_EMAIL_DOMAINS,
    ...BLOCKED_SCRAPE_HOSTS,
]);

export const ENTERPRISE_DOMAIN_BLOCKLIST = new Set([
    "google.com",
    "microsoft.com",
    "amazon.com",
    "meta.com",
    "apple.com",
    "openai.com",
    "anthropic.com",
    "salesforce.com",
    "oracle.com",
    "ibm.com",
    "adobe.com",
    "netflix.com",
    "uber.com",
    "stripe.com",
    "shopify.com",
    "atlassian.com",
]);

export const SCORING_POINTS = {
    EXPLICIT_FREELANCER_NEED: 40,
    RECENT_EARLY_FUNDING: 30,
    FUNDING_SWEET_SPOT: 10,
    NEW_PRODUCT_SMALL_TEAM: 20,
    HIRING_FIRST_ENGINEER: 25,
    SMALL_COMPANY_CONCRETE_NEED: 15,
    VERIFIED_EMAIL: 10,
    NON_TECH_SOLO_FOUNDER: 10,
    PENALTY_LARGE_TEAM: -30,
    PENALTY_UNCLEAR_NEED: -20,
    PENALTY_STALE_SIGNAL: -15,
} as const;

export const TIER_CUTOFFS = {
    TIER_A_MIN: 70,
    TIER_B_MIN: 45,
    MIN_PERSIST_SCORE: 35,
} as const;

export const EMAIL_REGEX =
    /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
export const URL_REGEX = /https?:\/\/[^\s"'<>)\]]+/gi;
