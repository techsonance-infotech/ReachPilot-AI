export interface PricingTier {
  id: string;
  name: string;
  description: string;
  monthlyPrice: number | null;
  annualPrice: number | null;
  popular?: boolean;
  ctaLabel: string;
  ctaHref: string;
  features: string[];
}

export const PRICING_TIERS: PricingTier[] = [
  {
    id: "free-trial",
    name: "Free Trial",
    description: "Explore ReachPilot AI outreach workflows with starter credits.",
    monthlyPrice: 0,
    annualPrice: 0,
    ctaLabel: "Start Free Trial",
    ctaHref: "/register",
    features: [
      "400 emails / month",
      "100 leads / month",
      "100 lead search credits",
      "2,500 AI research credits",
      "100 video email credits",
      "1 seat & 1 email warmup",
    ],
  },
  {
    id: "starter",
    name: "Starter Tier",
    description: "For growing sales teams launching multi-channel outreach.",
    monthlyPrice: 49,
    annualPrice: 470,
    ctaLabel: "Get Started",
    ctaHref: "/register",
    features: [
      "4,000 emails / month",
      "1,000 leads / month",
      "1,000 lead search & enrichment credits",
      "8,500 AI research credits",
      "1,500 video email credits",
      "2 seats & 2 email warmups",
      "1 LinkedIn integration (50 msgs/day)",
      "Unlimited A/B prompt tests",
    ],
  },
  {
    id: "pro",
    name: "Pro Tier",
    description: "Full-scale email and LinkedIn outbound for high-velocity teams.",
    monthlyPrice: 99,
    annualPrice: 950,
    popular: true,
    ctaLabel: "Get Started",
    ctaHref: "/register",
    features: [
      "8,000 emails / month",
      "2,000 leads / month",
      "2,500 lead search & 2,000 enrichment credits",
      "20,000 AI research credits",
      "2,000 video email credits",
      "10 seats & 4 email warmups",
      "5 LinkedIn integrations (150 msgs/day)",
      "Unlimited campaigns & A/B tests",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description: "Custom credit pools, seats, and dedicated onboarding support.",
    monthlyPrice: null,
    annualPrice: null,
    ctaLabel: "Contact Sales",
    ctaHref: "/contact",
    features: [
      "Custom email & lead volume",
      "Unlimited seats & workspaces",
      "20+ email warmups & LinkedIn seats",
      "40,000+ AI research credits",
      "HubSpot & Salesforce CRM sync",
      "Dedicated onboarding & support",
    ],
  },
];

export interface IntegrationItem {
  name: string;
  category: string;
  description: string;
  status: "Available" | "Built-in";
}

export const VERIFIED_INTEGRATIONS: IntegrationItem[] = [
  {
    name: "Google Workspace / Gmail",
    category: "Email Infrastructure",
    description:
      "Connect Gmail mailboxes with OAuth or app passwords for campaign sending, warmup, and reply tracking.",
    status: "Available",
  },
  {
    name: "Microsoft Outlook",
    category: "Email Infrastructure",
    description:
      "Authenticate Outlook and Office 365 accounts via Microsoft OAuth or SMTP/IMAP for reliable delivery.",
    status: "Available",
  },
  {
    name: "LinkedIn",
    category: "Social Outreach",
    description:
      "Run structured LinkedIn connection requests, profile interactions, and follow-up sequences with daily limits.",
    status: "Available",
  },
  {
    name: "HubSpot",
    category: "CRM Sync",
    description:
      "Import HubSpot contact lists into campaigns and sync leads, replies, and engagement status automatically.",
    status: "Available",
  },
  {
    name: "Salesforce",
    category: "CRM Sync",
    description:
      "Connect Salesforce via OAuth, map standard and custom campaign member fields, and keep pipeline records aligned.",
    status: "Available",
  },
  {
    name: "Calendly",
    category: "Scheduling",
    description:
      "Embed booking links directly into campaign CTAs and personalized video landing pages.",
    status: "Available",
  },
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: "What is ReachPilot AI?",
    answer:
      "ReachPilot AI is a campaign-based Sales Development Representative (SDR) platform for planning, executing, and monitoring outbound email, LinkedIn, and coordinated multi-channel outreach from a single workspace.",
  },
  {
    question: "How does campaign management work?",
    answer:
      "You can launch campaigns from a website URL (One-Click), target domain list (ABM), CSV/existing contact list, or event workflow. Each campaign guides you through audience fit analysis, sequence generation, QA checks, and scheduling.",
  },
  {
    question: "Can I run email campaigns with automated follow-ups?",
    answer:
      "Yes. ReachPilot AI supports multi-step email sequences, A/B prompt testing, personalized copy and video emails, Email QA checks, working-hour schedules, and AI-assisted response handling in the Unibox.",
  },
  {
    question: "Does ReachPilot AI support LinkedIn campaigns?",
    answer:
      "Yes. You can build visual LinkedIn outreach workflows with connection requests, profile interactions, and follow-up messages, governed by configurable daily sending limits.",
  },
  {
    question: "Can I manage multiple campaigns and workspaces?",
    answer:
      "Yes. Teams can organize outreach across workspaces, assign campaign owners, manage multiple connected mailboxes, and monitor all active campaigns from the dashboard.",
  },
  {
    question: "Which integrations are supported?",
    answer:
      "ReachPilot AI integrates with Google/Gmail, Microsoft Outlook, any SMTP/IMAP mailbox, LinkedIn, HubSpot, Salesforce, Calendly, and Stripe for billing.",
  },
  {
    question: "Is there a free trial?",
    answer:
      "Yes. Every new account can start on the Free Trial plan ($0/month), which includes 400 emails/month, 100 leads/month, 2,500 AI research credits, and 100 video credits.",
  },
  {
    question: "How do I get started or book a demo?",
    answer:
      "Click Get Started to create your account immediately, or visit the Contact / Book a Demo page to send your requirements directly to our team.",
  },
];
