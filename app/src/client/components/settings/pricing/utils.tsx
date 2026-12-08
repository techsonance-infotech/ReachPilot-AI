import {
  Zap,
  Star,
  Shield,
  Package,
  Megaphone,
  Target,
  Mail,
  Search,
  Linkedin,
  Users,
  Video,
  LayoutGrid,
  UserPlus,
  BarChart2,
  TrendingUp,
  Mailbox,
  PlaneIcon,
  Server,
} from "lucide-react";
import {
  AddOnProductListType,
  CreditProductType,
  Feature,
  PricingPlanComponentDataTypes,
  SubscriptionCreditsType,
  UsageType,
} from "./type";
import { getAllSubscriptionCreditProducts } from "@/server/components/subscription-credit-products/database";
import { SubscriptionApiResponse } from "@/client/api/query-keys/subscription";
import { Database } from "@reachpilot-ai/db";
import { UNLIMITED_PLAN_CREDITS } from "@/common/constants";

export const getPlanCTA = (
  index: number,
  currentPlanIndex: number,
  subscriptionStatus?: string,
) => {
  if (index === currentPlanIndex) {
    // If subscription is cancelled, show cancelled status instead of current plan
    if (subscriptionStatus === "cancelled") {
      return { cta: "Plan Cancelled", action: "cancelled" };
    }
    return { cta: "Current Plan", action: null };
  }
  if (index < currentPlanIndex) {
    return { cta: "Downgrade", action: "downgrade", accentColor: "" };
  }
  if (index > currentPlanIndex) {
    return { cta: "Upgrade", action: "upgrade" };
  }

  return { cta: "Select", action: "select" };
};

const planCardDescriptions = (planIndex: number): string => {
  switch (planIndex) {
    case 0:
      return "Perfect for trying out our platform";
    case 1:
      return "For growing teams ready to scale";
    case 2:
      return "Advanced features for professional teams";
    default:
      return "";
  }
};

const calculateEngagements = (
  uploaded_contacts_per_month: number,
  linkedin_messages_per_day: number,
): number => {
  return uploaded_contacts_per_month * 4 + linkedin_messages_per_day * 30;
};

function formatNumber(number: number, decimalPlaces = 2): string {
  return number.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimalPlaces,
  });
}

const handleCreditSize = (
  credit: number,
): { [key: string]: string | number } => {
  if (credit >= UNLIMITED_PLAN_CREDITS) {
    return { credit: "Unlimited", tooltipCredit: "unlimited" };
  }
  return { credit: formatNumber(credit), tooltipCredit: formatNumber(credit) };
};

const getKeyFeatures = (
  data: Database["public"]["Tables"]["pricing_plans"]["Row"],
): Feature[] => {
  const engagements = calculateEngagements(
    data.uploaded_contacts_per_month,
    data.linkedin_messages_per_day ?? 0,
  );

  return [
    {
      id: 1,
      text: `Up to ${handleCreditSize(engagements).credit} Messages/mo`,
      included: engagements > 0,
      tooltip: `Total messages per month: (${data.uploaded_contacts_per_month} email leads × 4 messages) + (${data.linkedin_messages_per_day ?? 0} LinkedIn messages/day × 30 days) = up to ${engagements} messages/mo`,
    },
    {
      id: 2,
      text: `${handleCreditSize(data.campaign_credits).credit} Email Campaigns`,
      included: data.campaign_credits > 0,
      tooltip: `Create and run up to ${handleCreditSize(data.campaign_credits).tooltipCredit} active email campaigns.`,
    },
    {
      id: 3,
      text: `${handleCreditSize(data.linkedin_messages_per_day || 0).credit} LinkedIn Messages/day`,
      included: (data.linkedin_messages_per_day || 0) > 0,
      tooltip: `Send up to ${handleCreditSize(data.linkedin_messages_per_day || 0).tooltipCredit} LinkedIn messages per day.`,
    },
    {
      id: 4,
      text: `Built-in CRM`,
      included: true, // Always included in all plans
      tooltip: `Manage your leads and contacts with our built-in CRM system.`,
    },
    {
      id: 5,
      text: `Workflows`,
      included: true, // Always included in all plans
      tooltip: `Automate your outreach with powerful workflow automation.`,
    },
    {
      id: 6,
      text: `CRM Integrations`,
      included: data.hubspot_integration || data.salesforce_integration,
      tooltip: `Integrate with popular CRM systems like HubSpot and Salesforce.`,
    },
    {
      id: 7,
      text: `${handleCreditSize(data.seat_credits).credit} Team Members`,
      included: data.seat_credits > 0,
      tooltip: `Add up to ${handleCreditSize(data.seat_credits).tooltipCredit} team members to your account.`,
    },
    {
      id: 8,
      text: `Advanced Analytics`,
      included: data.advanced_analytics,
      tooltip: `Unlock deeper insights into your campaign performance with advanced analytics and reporting.`,
    },
  ];
};

const getFeatures = (
  data: Database["public"]["Tables"]["pricing_plans"]["Row"],
): Feature[] => {
  const engagements = calculateEngagements(
    data.uploaded_contacts_per_month,
    data.linkedin_messages_per_day ?? 0,
  );

  const features = [
    {
      id: 1,
      text: `Up to ${handleCreditSize(engagements).credit} Messages/mo`,
      included: engagements > 0,
      tooltip: `Total messages per month: (${data.uploaded_contacts_per_month} email leads × 4 messages) + (${data.linkedin_messages_per_day ?? 0} LinkedIn messages/day × 30 days) = up to ${engagements} messages/mo`,
    },
    {
      id: 2,
      text: `${handleCreditSize(data.lead_enrichment_credits).credit} ReachPilot-AI leads/mo`,
      included: data.lead_enrichment_credits > 0,
      tooltip: `Get up to ${handleCreditSize(data.lead_enrichment_credits).tooltipCredit} ReachPilot-AI leads each month.`,
    },
    {
      id: 3,
      text: `${handleCreditSize(data.linkedin_lead_credits ?? 0).credit} LinkedIn Leads/mo`,
      included: (data.linkedin_lead_credits ?? 0) > 0,
      tooltip: `LinkedIn lead credits: ${handleCreditSize(data.linkedin_lead_credits ?? 0).tooltipCredit} leads per month.`,
    },
    {
      id: 4,
      text: `${handleCreditSize(data.uploaded_contacts_per_month).credit} Uploaded Contacts/mo`,
      included: data.uploaded_contacts_per_month > 0,
      tooltip: `Upload up to ${handleCreditSize(data.uploaded_contacts_per_month).tooltipCredit} contacts per month.`,
    },
    {
      id: 5,
      text: `${handleCreditSize(data?.ai_research_credits ?? 0).credit} AI Research credits/mo`,
      included: (data?.ai_research_credits ?? 0) > 0,
      tooltip: `AI-powered research and analysis using ${handleCreditSize(data?.ai_research_credits ?? 0).tooltipCredit} monthly credits.`,
    },
    {
      id: 6,
      text: `${handleCreditSize(data.lead_search_credits).credit} Lead search credits/mo`,
      included: data.lead_search_credits > 0,
      tooltip: `Search for leads using ${handleCreditSize(data.lead_search_credits).tooltipCredit} monthly credits.`,
    },
    {
      id: 7,
      text: `${handleCreditSize(data.video_credits).credit} Video emails/mo`,
      included: data.video_credits > 0,
      tooltip: `Send personalized videos with ${handleCreditSize(data.video_credits).tooltipCredit} credits.`,
    },
    {
      id: 8,
      text: `${handleCreditSize(data.seat_credits).credit} Team members`,
      included: data.seat_credits > 0,
      tooltip: `Add up to ${handleCreditSize(data.seat_credits).tooltipCredit} team members to your account.`,
    },
    {
      id: 9,
      text: `${handleCreditSize(data.campaign_credits).credit} Campaigns`,
      included: data.campaign_credits > 0,
      tooltip: `Create and run up to ${handleCreditSize(data.campaign_credits).tooltipCredit} active campaigns.`,
    },
    {
      id: 10,
      text: `${handleCreditSize(data.ab_tests).credit} A/B tests`,
      included: data.ab_tests > 0,
      tooltip: `Run up to ${handleCreditSize(data.ab_tests).tooltipCredit} A/B tests.`,
    },
    {
      id: 11,
      text: `Chat Support`,
      included: data.chat_support,
      tooltip: `Access live chat support.`,
    },
    {
      id: 12,
      text: `Export capabilities`,
      included: data.export_capabilities,
      tooltip: `Export your data for reports, analysis, or backups.`,
    },
    {
      id: 13,
      text: `Advanced Analytics`,
      included: data.advanced_analytics,
      tooltip: `Unlock deeper insights into your campaign performance.`,
    },
    {
      id: 14,
      text: `${handleCreditSize(data.workspace_credits).credit} Workspace`,
      included: data.workspace_credits > 0,
      tooltip: `Create and manage ${handleCreditSize(data.workspace_credits).tooltipCredit} workspaces.`,
    },
    {
      id: 15,
      text: `Hubspot Integration`,
      included: data.hubspot_integration,
      tooltip: `Integrate with Hubspot CRM.`,
    },
    {
      id: 16,
      text: `Salesforce Integration`,
      included: data.salesforce_integration,
      tooltip: `Integrate with Salesforce CRM.`,
    },
  ];

  // LinkedIn-specific features
  const linkedInFeatures = [
    {
      id: 17,
      text: `${handleCreditSize(data.linkedin_campaigns || 0).credit} LinkedIn Campaigns`,
      included: (data.linkedin_campaigns || 0) > 0,
      tooltip: `Create and manage up to ${handleCreditSize(data.linkedin_campaigns || 0).tooltipCredit} LinkedIn campaigns.`,
    },
    {
      id: 18,
      text: `${handleCreditSize(data.linkedin_seats || 0).credit} LinkedIn Seats`,
      included: (data.linkedin_seats || 0) > 0,
      tooltip: `Add up to ${handleCreditSize(data.linkedin_seats || 0).tooltipCredit} team members to LinkedIn campaigns.`,
    },
    {
      id: 19,
      text: `${handleCreditSize(data.linkedin_connects_per_day || 0).credit} LinkedIn Connects/day`,
      included: (data.linkedin_connects_per_day || 0) > 0,
      tooltip: `Send up to ${handleCreditSize(data.linkedin_connects_per_day || 0).tooltipCredit} LinkedIn connection requests per day.`,
    },
    {
      id: 20,
      text: `${handleCreditSize(data.linkedin_messages_per_day || 0).credit} LinkedIn Messages/day`,
      included: (data.linkedin_messages_per_day || 0) > 0,
      tooltip: `Send up to ${handleCreditSize(data.linkedin_messages_per_day || 0).tooltipCredit} LinkedIn messages per day.`,
    },
    {
      id: 21,
      text: `${handleCreditSize(data.linkedin_interacts_per_day || 0).credit} LinkedIn Interactions/day`,
      included: (data.linkedin_interacts_per_day || 0) > 0,
      tooltip: `Perform up to ${handleCreditSize(data.linkedin_interacts_per_day || 0).tooltipCredit} LinkedIn interactions per day.`,
    },
    {
      id: 22,
      text: `${handleCreditSize(data.linkedin_follows_per_day || 0).credit} LinkedIn Follows/day`,
      included: (data.linkedin_follows_per_day || 0) > 0,
      tooltip: `Perform up to ${handleCreditSize(data.linkedin_follows_per_day || 0).tooltipCredit} LinkedIn follows per day.`,
    },
    {
      id: 23,
      text: `${handleCreditSize(data.linkedin_leadsearch_per_day || 0).credit} LinkedIn Lead Search/day`,
      included: (data.linkedin_leadsearch_per_day || 0) > 0,
      tooltip: `Perform up to ${handleCreditSize(data.linkedin_leadsearch_per_day || 0).tooltipCredit} LinkedIn lead searches per day.`,
    },
    {
      id: 24,
      text: `${handleCreditSize(data.linkedin_lead_credits || 0).credit} LinkedIn Lead Credits`,
      included: (data.linkedin_lead_credits || 0) > 0,
      tooltip: `Access up to ${handleCreditSize(data.linkedin_lead_credits || 0).tooltipCredit} LinkedIn lead credits for lead generation and enrichment.`,
    },
  ];

  // Add LinkedIn features if any LinkedIn credits are available
  if (data.linkedin_credits > 0 || (data.linkedin_campaigns || 0) > 0) {
    return [...features, ...linkedInFeatures];
  }
  return features;
};

export { getFeatures };

export const transformPlanCardData = (
  data: Database["public"]["Tables"]["pricing_plans"]["Row"],
  index: number,
  billingCycle: string,
  currentPlanIndex: number,
  subscriptionStatus?: string,
): PricingPlanComponentDataTypes => {
  const basePrice =
    billingCycle.toLowerCase() === "monthly"
      ? data.monthly_price
      : data.annual_price;

  const discountPercent =
    billingCycle.toLowerCase() === "monthly" ? 0 : data.discount_annually || 0;

  const most_popular =
    (data.is_most_popular && index !== currentPlanIndex) || false;

  const price = basePrice;

  let icon;
  let accentColor;
  switch (index) {
    case 0:
      icon = Zap;
      accentColor = "gray";
      break;
    case 1:
      icon = Star;
      accentColor = "blue";
      break;
    case 2:
      icon = Shield;
      accentColor = "purple";
      break;

    default:
      accentColor = "purple";
      icon = PlaneIcon;
  }

  const planCTA = getPlanCTA(index, currentPlanIndex, subscriptionStatus);

  return {
    id: data.id as string,
    name: data.plan_name,
    mostPopular: most_popular,
    discount: discountPercent,
    price: price,
    description: data.description || planCardDescriptions(index),
    features: getKeyFeatures(data),
    icon,
    cta: planCTA.cta,
    ctaAction: planCTA?.action,
    accentColor,
    planLevel: data.plan_level ?? 0,
    whatOthersCharge: data.what_others_typically_charge,
  };
};

export function getCreditMeta(type: string) {
  switch (type) {
    case "bundle_credits":
      return {
        description:
          "Universal credits that can be used for AI Research, Lead Search, Video Emails and Lead Enrichment. Purchase in increments of $50.",
        icon: Package,
        color: "green",
        unit: "credit",
      };

    case "campaign_credits":
      return {
        description:
          "Credits used for launching and managing outreach campaigns across channels.",
        icon: Megaphone,
        color: "orange",
        unit: "credit",
      };

    case "customer_fit_credits":
      return {
        description:
          "Used to evaluate how closely a lead or account matches your ideal customer profile.",
        icon: Target,
        color: "blue",
        unit: "analysis",
      };

    case "email_credits":
      return {
        description:
          "Credits consumed when sending emails through your campaigns or outreach tools.",
        icon: Mail,
        color: "cyan",
        unit: "credit",
      };

    case "email_warmup_credits":
      return {
        description:
          "Automated email warmup using thousands of company accounts to send, open, and respond—gradually scaling volume to ensure high deliverability.",
        icon: Mail,
        color: "cyan",
        unit: "mailbox",
      };

    case "lead_enrichment_credits":
      return {
        description:
          "Generate high-quality leads using our AI-powered lead generation system. Each credit represents one lead.",
        icon: UserPlus,
        color: "emerald",
        unit: "lead",
      };

    case "lead_search_credits":
      return {
        description:
          "Search for leads across various data sources to find the best leads for your campaigns.",
        icon: Search,
        color: "blue",
        unit: "search",
      };

    case "linkedin_credits":
      return {
        description:
          "Connect your LinkedIn account to automate outreach, sync contacts, and track engagement directly from LinkedIn.",
        icon: Linkedin,
        color: "blue",
        unit: "account",
      };

    case "seat_credits":
      return {
        description:
          "Add more team members to your account. Each seat includes full access to all features and analytics.",
        icon: Users,
        color: "indigo",
        unit: "credit",
      };

    case "video_credits":
      return {
        description:
          "Create and send personalized video messages to your prospects. Boost engagement with face-to-face communication.",
        icon: Video,
        color: "purple",
        unit: "video",
      };

    case "workspace_credits":
      return {
        description:
          "Create additional workspaces to organize your campaigns and teams.",
        icon: LayoutGrid,
        color: "green",
        unit: "credit",
      };

    case "account_fit_analysis": // UPDATE THIS
    case "ai_research_credits":
      return {
        description:
          "AI-powered research and analysis for comprehensive business intelligence and market insights.",
        icon: BarChart2,
        color: "amber",
        unit: "credit",
      };

    case "lead_fit_credits":
    case "customer_fit_credits":
      return {
        description:
          "AI-powered analysis of leads to identify high-intent prospects and recommend best engagement strategies.",
        icon: TrendingUp,
        color: "rose",
        unit: "analysis",
      };

    case "mailboxes":
      return {
        description:
          "Professional one-time setup of mailboxes and domains. Includes 10 mailboxes ($4.50/month × 12 months = $540), 5 domains ($12/year × 5 = $60), premium warmup ($5/mailbox × 10 = $50), and setup fee ($199). We'll configure DMARC, DKIM, SPF, redirection, and custom domain. Total: $799.",
        icon: Mail,
        color: "orange",
        unit: "credit",
      };
    case "one_time_setup_fee":
    case "one_time_setup_credits":
      return {
        description:
          "Professional one-time setup of mailboxes and domains. Includes 10 mailboxes ($4.50/month × 12 months = $540), 5 domains ($12/year × 5 = $60), premium warmup ($5/mailbox × 10 = $50), and setup fee ($199). We'll configure DMARC, DKIM, SPF, redirection, and custom domain. Total: $799.",
        icon: Mailbox,
        color: "orange",
        unit: "mailboxes",
      };

    case "uploaded_contacts_per_month":
      return {
        description: "Number of contacts you can upload per month.",
        icon: Users,
        color: "gray",
        unit: "contact",
      };

    case "linkedin_campaigns":
      return {
        description: "Number of LinkedIn campaigns you can run per month.",
        icon: Linkedin,
        color: "blue",
        unit: "campaign",
      };

    case "dedicated_ip_credits":
      return {
        description: "Number of dedicated IPs you can use per month.",
        icon: Server,
        color: "blue",
        unit: "ip",
      };

    case "ab_tests":
      return {
        description: "Number of A/B tests you can create.",
        icon: BarChart2,
        color: "amber",
        unit: "test",
      };

    case "linkedin_seats":
      return {
        description: "Number of LinkedIn seats you can add to your account.",
        icon: Users,
        color: "indigo",
        unit: "seat",
      };

    default:
      return {
        description: "Universal credits for various platform features.",
        icon: Package,
        color: "gray",
        unit: "credit",
      };
  }
}

function getCustomDescription(type: string) {
  if (type != "bundle_credits") {
    return null;
  }
  return (
    <>
      <p className="addon-description">
        Universal credits that can be used for AI Research, Lead Search, Video
        Emails, and Lead Enrichment. Purchase in increments of $50.
      </p>
      <div className="mt-2 rounded-md border border-blue-700/30 bg-blue-900/20 p-2">
        <p className="text-xs text-blue-300">
          <span className="font-semibold">Save 20%:</span> These universal
          credits are automatically used when you run out of specific credit
          types. More cost-effective than purchasing individual credits!
        </p>
      </div>
    </>
  );
}

export const tranformAddOnCredits = (
  isAnnual: boolean,
  subscription: SubscriptionApiResponse,
  creditProduct: Awaited<
    ReturnType<typeof getAllSubscriptionCreditProducts>
  >[number],
  key: keyof SubscriptionCreditsType & keyof UsageType,
): AddOnProductListType => {
  const price = creditProduct.price_per_unit / creditProduct.unit_amount;
  const annualPrice = price;
  const isOneTime = creditProduct.internal_name.includes("one_time");
  const name =
    creditProduct.name === "Account fit Analysis" // UPDATE THIS
      ? "AI Research"
      : creditProduct.name;

  return {
    id: creditProduct.id,
    allocated: subscription.credits[key] || 0,
    used: subscription.usage[key] || 0,
    oneTime: isOneTime,
    price:
      isAnnual && !isOneTime
        ? Number(annualPrice.toFixed(2))
        : Number(price.toFixed(2)),
    name,
    ...getCreditMeta(creditProduct.internal_name),
    unit_amount: creditProduct.unit_amount,
    minPurchase: creditProduct.unit_amount,
    isNew: false,
    customDescription: getCustomDescription(creditProduct.internal_name),
    minimumRequiredPlan:
      typeof creditProduct.minimum_required_plan === "object"
        ? creditProduct.minimum_required_plan
        : undefined,
    currentPlan: subscription.pricing_plan,
  };
};

export function sortAddons(
  creditProduct: CreditProductType[],
): CreditProductType[] {
  const order = [
    "one_time_setup_credits",
    "bundle_credits",
    "lead_search_credits",
    "video_credits",
    "lead_enrichment_credits",
    "account_fit_analysis",
    "customer_fit_credits",
    "seat_credits",
    "email_warmup_credits",
    "linkedin_credits",
    "dedicated_ip_credits",
  ];

  const reorderedArray: CreditProductType[] = order
    .map((internalName) =>
      creditProduct.find((product) => product.internal_name === internalName),
    )
    .filter((product): product is CreditProductType => product !== undefined);

  return reorderedArray;
}
