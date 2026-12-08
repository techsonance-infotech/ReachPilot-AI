"use client";

import React, {
  ComponentPropsWithoutRef,
  ElementType,
  useEffect,
  useState,
} from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useAccountInfoMissingModal } from "@/client/components/modals/account-info-missing/hooks/useAccountInfoMissingModal";
import { companyDetailApi } from "@/client/api/query-keys/companyDetail";
import { sellerPersonaApi } from "@/client/api/query-keys/sellerPersona";
import { mailboxApi } from "@/client/api/query-keys/mailbox";
import { featureCheckApi } from "@/client/api/query-keys/featureCheck";
import { FeatureCheckResponse } from "@/server/components/feature-check/database";
import { useUser } from "@/client/hooks/useUser";
import { linkedinApi } from "@/client/api/query-keys/linkedin";
import {
  ArrowRightIcon,
  Calendar,
  Loader2,
  Mail,
  User,
  Shield,
  Play,
} from "lucide-react";
import { campaignType } from "@reachpilot-ai/db";
import { useViewerCampaignRestrictionModal } from "@/client/components/modals/not-allowed/ViewerCampaignRestrictionModal";
import { useCreditCheckModal } from "../../modals/credit-check/hooks/useCreditCheckModal";
import {
  CampaignTypeFilterSwitches,
  CampaignTypeFilterType,
} from "./CampaignTypeFilterSwitches";
import { CampaignVideoModal } from "./CampaignVideoModal";
import { CampaignSpecificVideoModal } from "./CampaignSpecificVideoModal";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/client/components/ui/alert-dialog";

type CampaignTypeItem = {
  id: number;
  title: string;
  href?: string;
  onClick?: () => void;
  bgColor: string;
  titleColor: string;
  subTitle: string;
  isComingSoon?: boolean;
  icon: React.ElementType;
  useCases: string[];
  hidden?: boolean;
  skipCheckingAccountInfo?: boolean;
  type?: string;
  example?: string;
  description?: string;
  videoUrl?: string;
  wistiaMediaId?: string;
  disabled?: boolean;
};

export default function CampaignTypeList() {
  const user = useUser();

  // feature check data for both campaign types on component mount
  const { data: featureCheckData, isLoading: isFeatureCheckLoading } = useQuery(
    featureCheckApi.check(["campaign", "linkedinCampaigns"]),
  );

  const getFeatureDataForType = (
    campaignType: string,
  ): FeatureCheckResponse | null => {
    const linkedInTypes = [
      "linkedin-oneclick",
      "linkedin-csv-upload",
      "linkedin-sales-navigator",
      "linkedin-basic-search",
    ];

    if (!featureCheckData) {
      return null;
    }

    const featureId = linkedInTypes.includes(campaignType)
      ? "linkedinCampaigns"
      : "campaign";

    if (
      typeof featureCheckData === "object" &&
      "campaign" in featureCheckData &&
      "linkedinCampaigns" in featureCheckData
    ) {
      const selectedData =
        featureCheckData[featureId as keyof typeof featureCheckData];
      return selectedData as FeatureCheckResponse;
    }

    if (typeof featureCheckData === "object" && "allowed" in featureCheckData) {
      return featureCheckData as FeatureCheckResponse;
    }

    return null;
  };

  const convertFeatureData = (data: FeatureCheckResponse | null) => {
    if (!data) {
      return null;
    }

    return {
      allowed: data.allowed,
      feature: {
        name: data.feature.name,
        description: data.feature.description,
      },
      user: {
        id: data.user?.id || "",
        name: data.user?.name || "",
      },
      plan: {
        current: data.plan.current,
        next: data.upgrade?.requiredPlan || null,
      },
      credits: data.credits
        ? {
            limit: data.credits.limit,
            used: data.credits.used,
            available: data.credits.available,
            unlimited: data.credits.unlimited || false,
          }
        : null,
      reason: data.reason,
      upgrade: data.upgrade
        ? {
            requiredPlan: data.upgrade.requiredPlan,
            currentPlan: data.upgrade.currentPlan,
            limitText: data.upgrade.limitText,
          }
        : undefined,
      addonCost: data.addonCost,
      addon: data.addon
        ? {
            costText: data.addon.costText,
          }
        : null,
    };
  };

  const [isCheckingFeature, setIsCheckingFeature] = useState(false);
  const [currentFeatureCheckData, setCurrentFeatureCheckData] = useState<{
    allowed: boolean;
    feature: { name: string; description?: string };
    user: { id: string; name: string };
    plan: { current: string; next: string | null };
    credits?: {
      limit: number;
      used: number;
      available: number;
      unlimited: boolean;
    } | null;
    reason?: string;
    upgrade?: {
      requiredPlan: string;
      currentPlan: string;
      limitText?: string;
    };
    addonCost?: number;
    addon?: { costText: string } | null;
  } | null>(null);

  const { open: openModal } = useCreditCheckModal({});

  const { data: companyDetail, isLoading: isCompanyDetailLoading } = useQuery({
    ...companyDetailApi.single,
    staleTime: 60000, // 1 minute stale time
    refetchInterval: false, // Disable automatic refetching
  });
  const { data: sellerPersonas, isLoading: areSellerPersonasLoading } =
    useQuery({
      ...sellerPersonaApi.all,
      staleTime: 60000, // 1 minute stale time
      refetchInterval: false, // Disable automatic refetching
    });
  const { data: mailboxes, isLoading: areMailboxesLoading } = useQuery({
    ...mailboxApi.all,
    staleTime: 60000, // 1 minute stale time
    refetchInterval: false, // Disable automatic refetching
  });

  const { open: openViewerRestrictionModal, ViewerCampaignRestrictionModal } =
    useViewerCampaignRestrictionModal();

  const { data: LinkedInAccounts, isLoading: areLinkedInAccountLoading } =
    useQuery({
      ...linkedinApi.getUser(
        user?.user?.id,
        user?.user?.app_metadata?.current_workspace_id,
      ),
      enabled: false, // Disable by default - only fetch when user explicitly wants LinkedIn functionality
    });

  const openCreditPopupModel = !currentFeatureCheckData?.allowed;

  // Update isMissingAccountInfo to accept featureCheckData
  const isMissingAccountInfo = (
    campaignType: string = "",
    featureCheckData = currentFeatureCheckData,
  ) => {
    const openCreditPopupModel = !featureCheckData?.allowed;
    if (campaignType === "LinkedIn") {
      return (
        !companyDetail ||
        !sellerPersonas ||
        sellerPersonas.length === 0 ||
        sellerPersonas.every(
          (sellerPersona) =>
            (sellerPersona.linkedin_accounts || []).length === 0,
        ) ||
        openCreditPopupModel
      );
    }
    return (
      !companyDetail ||
      !sellerPersonas ||
      sellerPersonas.length === 0 ||
      !mailboxes ||
      mailboxes.length === 0 ||
      sellerPersonas.every(
        (sellerPersona) => sellerPersona.mailboxes.length === 0,
      ) ||
      openCreditPopupModel
    );
  };

  const isAccountInfoLoading =
    isCompanyDetailLoading || areSellerPersonasLoading || isFeatureCheckLoading;

  const router = useRouter();

  const [lastClickedIndex, setLastClickedIndex] = useState<number | null>(null);
  const [isLinkedinCampaign, setIsLinkedinAccount] = useState<boolean>(false);
  const [selectedFilter, setSelectedFilter] =
    useState<CampaignTypeFilterType>("all");
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [isCreditsAlertOpen, setIsCreditsAlertOpen] = useState(false);
  const [campaignVideoModal, setCampaignVideoModal] = useState<{
    isOpen: boolean;
    campaignType: CampaignTypeItem | null;
  }>({
    isOpen: false,
    campaignType: null,
  });

  // Helper function to open campaign video modal
  const openCampaignVideoModal = (campaignType: CampaignTypeItem) => {
    setCampaignVideoModal({
      isOpen: true,
      campaignType,
    });
  };

  // Helper function to close campaign video modal
  const closeCampaignVideoModal = () => {
    setCampaignVideoModal({
      isOpen: false,
      campaignType: null,
    });
  };

  // Helper function to get video description based on campaign type
  const getVideoDescription = (campaignType: CampaignTypeItem): string => {
    switch (campaignType.type) {
      case "oneclick":
        return "See how to create and launch an email campaign in just one click using our AI-powered system";
      case "lookalike":
        return "Learn how to find similar companies to your ideal customers and target their decision-makers automatically";
      case "abm-domain":
        return "Learn how to target specific companies by domain and reach the right decision-makers within those organizations";
      default:
        return `Learn how to use ${campaignType.title} to grow your business`;
    }
  };

  // Simple function to check if a campaign type should be shown based on filter
  const shouldShowCampaignType = (campaignType: CampaignTypeItem): boolean => {
    if (campaignType.isComingSoon) {
      return false;
    }

    if (selectedFilter === "all") {
      return true;
    }

    if (selectedFilter === "linkedin") {
      return campaignType.type?.includes("linkedin") || false;
    }

    if (selectedFilter === "email") {
      return !campaignType.type?.includes("linkedin");
    }

    if (selectedFilter === "we-provide-leads") {
      // Campaign types where we provide leads
      const weProvideTypes = [
        "oneclick",
        "lookalike",
        "abm-domain",
        "linkedin-oneclick",
        "event-our-leads",
        "drip-product-trial",
        "drip-product-marketing",
      ];
      return weProvideTypes.includes(campaignType.type || "");
    }

    if (selectedFilter === "you-provide-leads") {
      // Campaign types where you provide leads
      const youProvideTypes = [
        "csv-upload",
        "salesforce-integration",
        "hubspot-integration",
        "linkedin-csv-upload",
        "linkedin-basic-search",
        "linkedin-sales-navigator",
        "event-your-leads",
        "product-trial-your-leads",
        "product-drip-your-leads",
      ];
      return youProvideTypes.includes(campaignType.type || "");
    }

    if (selectedFilter === "trigger") {
      // Trigger campaign types
      return campaignType.type === "trigger";
    }

    return true;
  };

  const { open: openAccountInfoMissingModal } = useAccountInfoMissingModal({
    hasCompanyInfo: !!companyDetail,
    hasSellerPersonaInfo: !!sellerPersonas && sellerPersonas.length > 0,
    hasMailboxInfo: !!mailboxes && mailboxes.length > 0,
    hasLinkedinInfo: (LinkedInAccounts?.user?.linkedIns?.length ?? 0) > 0,
    hasLinkedinAccount: !!LinkedInAccounts?.user?.linkedIns?.length,
    isLinkedinCampaign: isLinkedinCampaign,
    hasConnectedMailboxes:
      !!sellerPersonas &&
      sellerPersonas.length > 0 &&
      sellerPersonas.some((p) => p.mailboxes.length > 0),
    hasConnectedLinkedIn:
      !!sellerPersonas &&
      sellerPersonas.length > 0 &&
      sellerPersonas.some((p) => (p.linkedin_accounts ?? []).length > 0),
    hasSalesNavigatorLinkedIn:
      !!sellerPersonas &&
      sellerPersonas.some(
        (p) =>
          (p.linkedin_accounts ?? [])[0]?.linkedin_account_type ===
          "sales_navigator",
      ),
  });

  const isOneClickLinkdin = campaignType?.Values?.LinkedIn;

  // Helper function to handle feature check and campaign navigation
  const handleCampaignClick = async (campaignTypeItem: CampaignTypeItem) => {
    if (campaignTypeItem.disabled) {
      setIsCreditsAlertOpen(true);
      return;
    }

    if (!user.role || isAccountInfoLoading || campaignTypeItem.isComingSoon) {
      return;
    }

    const rawFeatureData = getFeatureDataForType(
      campaignTypeItem.type || "campaign",
    );
    const featureData = convertFeatureData(rawFeatureData);

    if (!featureData) {
      return;
    }

    setCurrentFeatureCheckData(featureData);

    if (!featureData?.allowed) {
      setIsCheckingFeature(false);
      openModal(featureData);
      return;
    }

    if (!user.canEdit) {
      openViewerRestrictionModal();
      return;
    }

    if (campaignTypeItem.href === `/campaigns/new?type=${isOneClickLinkdin}`) {
      setIsLinkedinAccount(true);
    } else {
      setIsLinkedinAccount(false);
    }

    if (
      !campaignTypeItem.skipCheckingAccountInfo &&
      (isMissingAccountInfo(
        campaignTypeItem.type?.toLowerCase()?.includes("linkedin")
          ? "LinkedIn"
          : "",
        featureData,
      ) ||
        (campaignTypeItem.href === `/campaigns/new?type=${isOneClickLinkdin}` &&
          !LinkedInAccounts?.user?.linkedIns?.length))
    ) {
      openAccountInfoMissingModal(campaignTypeItem.type);
      return;
    }

    if (campaignTypeItem.skipCheckingAccountInfo) {
      campaignTypeItem.onClick?.();
      return;
    }

    if (isAccountInfoLoading) {
      return;
    }

    if (campaignTypeItem.href) {
      router.push(campaignTypeItem.href);
    } else if (campaignTypeItem.onClick) {
      campaignTypeItem.onClick();
    }
  };

  const campaignTypeList: CampaignTypeItem[] = [
    // Sales Campaigns - We Find Leads
    {
      id: 1,
      title: "1-Click Email Campaign",
      bgColor: "#FF6B01",
      titleColor: "#FF6B01",
      href: "/campaigns/new",
      subTitle: "AI finds leads automatically from our 750M+ database",
      icon: Mail,
      useCases: [
        "Cold outbound",
        "Lead generation",
        "Demand gen instead of Ads",
      ],
      type: "oneclick",
      example:
        "Target software startups in the U.S. and launch an email campaign instantly.",
      description:
        "Our AI agents automatically select ideal prospects from our 750M+ lead database and create a complete email campaign with just one click.",
      wistiaMediaId: "5ow4lg3yzb",
      disabled: true,
    },
    {
      id: 2,
      title: "Look-Alike Account Campaign",
      bgColor: "#60a5fa",
      titleColor: "#60a5fa",
      href: "/campaigns/new",
      subTitle: "Give us example companies, we find similar ones + contacts",
      icon: (props: React.SVGProps<SVGSVGElement>) => (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          {...props}>
          <path d="M21.721 12.752a9.711 9.711 0 00-.945-5.003 12.754 12.754 0 01-4.339 2.708 18.991 18.991 0 01-.214 4.772 17.165 17.165 0 005.498-2.477zM14.634 15.55a17.324 17.324 0 00.332-4.647c-.952.227-1.945.347-2.966.347-1.021 0-2.014-.12-2.966-.347a17.515 17.515 0 00.332 4.647 17.385 17.385 0 005.268 0zM9.772 17.119a18.963 18.963 0 004.456 0A17.182 17.182 0 0112 21.724a17.18 17.18 0 01-2.228-4.605zM7.777 15.23a18.87 18.87 0 01-.214-4.774 12.753 12.753 0 01-4.34-2.708 9.711 9.711 0 00-.944 5.004 17.165 17.165 0 005.498 2.477zM21.356 14.752a9.765 9.765 0 01-7.478 6.817 18.64 18.64 0 001.988-4.718 18.627 18.627 0 005.49-2.098zM2.644 14.752c1.682.971 3.53 1.688 5.49 2.099a18.64 18.64 0 001.988 4.718 9.765 9.765 0 01-7.478-6.816zM13.878 2.43a9.755 9.755 0 016.116 3.986 11.267 11.267 0 01-3.746 2.504 18.63 18.63 0 00-2.37-6.49zM12 2.276a17.152 17.152 0 012.805 7.121c-.897.23-1.837.353-2.805.353-.968 0-1.908-.122-2.805-.353A17.151 17.151 0 0112 2.276zM10.122 2.43a18.629 18.629 0 00-2.37 6.49 11.266 11.266 0 01-3.746-2.504 9.754 9.754 0 016.116-3.985z" />
        </svg>
      ),
      useCases: [
        "Account-based marketing",
        "Competitor analysis",
        "Market expansion",
      ],
      type: "lookalike",
      description:
        "Provide example companies, our AI finds similar companies and targets their key decision-makers automatically.",
      example:
        'Upload "microsoft.com" and we\'ll find similar companies and their decision-makers.',
      wistiaMediaId: "wk9rftsz0c",
      disabled: true,
    },
    {
      id: 3,
      title: "ABM Domain Campaign",
      bgColor: "#8B5CF6",
      titleColor: "#8B5CF6",
      href: `/campaigns/new?type=${campaignType.Values.ABM}`,
      subTitle: "Target specific companies by domain",
      icon: (props: React.SVGProps<SVGSVGElement>) => (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          {...props}>
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      ),
      useCases: [
        "Account-based marketing",
        "Enterprise targeting",
        "Strategic accounts",
      ],
      type: "abm-domain",
      description:
        "Provide company domains, and we'll find the right people within those companies to target.",
      example: 'Target employees at specific companies like "salesforce.com".',
      videoUrl: "/videos/abm-domain-campaign",
      wistiaMediaId: "jzzh88e95j",
      disabled: true,
    },

    // Sales Campaigns - You Provide Leads
    {
      id: 4,
      title: "CSV Upload Campaign",
      bgColor: "#00A3FF",
      titleColor: "#00A3FF",
      href: `/campaigns/new?type=${campaignType.Values["Existing leads"]}`,
      subTitle: "Upload your contact list (CSV/Excel)",
      icon: User,
      useCases: [
        "Existing prospect outreach",
        "Customer re-engagement",
        "Lead nurturing",
      ],
      type: "csv-upload",
      description:
        "Upload CSV files with your existing leads and create personalized email campaigns.",
      example:
        "Upload your prospect list and create personalized outreach campaigns.",
      videoUrl: "/videos/csv-upload-campaign",
      wistiaMediaId: "2q23ppzbky",
    },
    {
      id: 5,
      title: "Salesforce Integration Campaign",
      bgColor: "#0070F3",
      titleColor: "#0070F3",
      href: `/campaigns/new?type=${campaignType.Values["Existing leads"]}&source=salesforce`,
      subTitle: "Sync with your Salesforce CRM",
      icon: (props: React.SVGProps<SVGSVGElement>) => (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          {...props}>
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
        </svg>
      ),
      useCases: [
        "CRM lead outreach",
        "Sales follow-up",
        "Pipeline acceleration",
      ],
      type: "salesforce-integration",
      description:
        "Connect to Salesforce and create campaigns targeting your existing leads and contacts.",
      example: "Target your Salesforce leads with automated email sequences.",
      videoUrl: "/videos/salesforce-integration-campaign",
      wistiaMediaId: "n23vk3gtji",
    },
    {
      id: 6,
      title: "HubSpot Integration Campaign",
      bgColor: "#FF7A59",
      titleColor: "#FF7A59",
      href: `/campaigns/new?type=${campaignType.Values["Existing leads"]}&source=hubspot`,
      subTitle: "Sync with your HubSpot contacts",
      icon: (props: React.SVGProps<SVGSVGElement>) => (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          {...props}>
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
        </svg>
      ),
      useCases: [
        "Marketing automation",
        "Contact nurturing",
        "List-based campaigns",
      ],
      type: "hubspot-integration",
      description:
        "Connect to HubSpot and create campaigns targeting your existing contacts and lists.",
      example:
        "Campaign to your HubSpot contact lists with personalized emails.",
      videoUrl: "/videos/hubspot-integration-campaign",
      wistiaMediaId: "dwclgeigio",
    },

    // Marketing Campaigns - We Find Leads
    {
      id: 7,
      title: "Events & Webinars Campaign (Our Database)",
      bgColor: "#FF6B00",
      icon: Calendar,
      titleColor: "#FF6B00",
      href: `/campaigns/new?type=${campaignType.Values.Event}`,
      subTitle: "Promote events to new audiences from our database",
      isComingSoon: true,
      useCases: ["Event promotion", "Webinar marketing", "Audience expansion"],
      type: "event-our-leads",
      description:
        "Automatically promote your events or webinars to new audiences using our leads database.",
      example:
        "Increase attendance at your marketing webinar by reaching fresh prospects.",
      videoUrl: "/videos/events-webinars-campaign",
      wistiaMediaId: "0eq86eyk1v",
    },
    {
      id: 8,
      title: "Product Trial Campaign (Our Database)",
      bgColor: "#FFA800",
      href: `/campaigns/new?type=${campaignType.Values.Product}`,
      titleColor: "#FFA800",
      subTitle: "Drive trial signups with targeted campaigns",
      icon: (props: React.SVGProps<SVGSVGElement>) => (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          {...props}>
          <path d="M9.315 7.584C12.195 3.883 16.695 1.5 21.75 1.5a.75.75 0 01.75.75c0 5.056-2.383 9.555-6.084 12.436A6.75 6.75 0 019.75 22.5a.75.75 0 01-.75-.75v-4.131A15.838 15.838 0 016.382 15H2.25a.75.75 0 01-.75-.75 6.75 6.75 0 017.815-6.666zM15 6.75a2.25 2.25 0 100 4.5 2.25 2.25 0 000-4.5z" />
          <path d="M5.26 17.242a.75.75 0 10-.897-1.203 5.243 5.243 0 00-2.05 5.022.75.75 0 00.625.627 5.243 5.243 0 005.022-2.051.75.75 0 10-1.202-.897 3.744 3.744 0 01-3.008 1.51c0-1.23.592-2.323 1.51-3.008z" />
        </svg>
      ),
      isComingSoon: true,
      useCases: [
        "Product trials",
        "Feature showcasing",
        "Conversion campaigns",
      ],
      type: "drip-product-trial",
      description:
        "Generate interest among new prospects by highlighting product features and encouraging trials.",
      example:
        "Send weekly emails showcasing unique features, motivating leads to sign up for trials.",
    },
    {
      id: 9,
      title: "Product Drip Campaign (Our Database)",
      bgColor: "#3b82f6",
      href: `/campaigns/new?type=${campaignType.Values.Product}`,
      titleColor: "#3b82f6",
      subTitle: "Nurture prospects with product education",
      icon: (props: React.SVGProps<SVGSVGElement>) => (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          {...props}>
          <path d="M9.315 7.584C12.195 3.883 16.695 1.5 21.75 1.5a.75.75 0 01.75.75c0 5.056-2.383 9.555-6.084 12.436A6.75 6.75 0 019.75 22.5a.75.75 0 01-.75-.75v-4.131A15.838 15.838 0 016.382 15H2.25a.75.75 0 01-.75-.75 6.75 6.75 0 017.815-6.666zM15 6.75a2.25 2.25 0 100 4.5 2.25 2.25 0 000-4.5z" />
          <path d="M5.26 17.242a.75.75 0 10-.897-1.203 5.243 5.243 0 00-2.05 5.022.75.75 0 00.625.627 5.243 5.243 0 005.022-2.051.75.75 0 10-1.202-.897 3.744 3.744 0 01-3.008 1.51c0-1.23.592-2.323 1.51-3.008z" />
        </svg>
      ),
      isComingSoon: true,
      useCases: ["Lead nurturing", "Product education", "Feature adoption"],
      type: "drip-product-marketing",
      description:
        "Educate prospects about your product through a series of emails to build interest and trust.",
      example:
        "Send weekly educational content about your product's key features and benefits.",
    },

    // Marketing Campaigns - You Provide Leads
    {
      id: 10,
      title: "Events & Webinars Campaign (Your Data)",
      bgColor: "#00d9ff",
      href: `/campaigns/new?type=${campaignType.Values.Event}&leadSource=user`,
      icon: Calendar,
      titleColor: "#00d9ff",
      //* This campaign type is no longer needed, as users can now upload campaigns via CSV.
      isComingSoon: true,
      subTitle: "Promote events to your existing contacts",
      useCases: ["Event follow-up", "Subscriber engagement", "Customer events"],
      type: "event-your-leads",
      description:
        "Promote your events or webinars to your existing leads from CSV, Salesforce, or HubSpot.",
      example:
        "Invite your newsletter subscribers to an upcoming product demo webinar.",
      wistiaMediaId: "0eq86eyk1v",
    },
    {
      id: 11,
      title: "Product Trial Campaign (Your Data)",
      bgColor: "#FFB347",
      href: `/campaigns/new?type=${campaignType.Values.Product}&leadSource=user`,
      titleColor: "#FFB347",
      subTitle: "Encourage your contacts to try your product",
      icon: (props: React.SVGProps<SVGSVGElement>) => (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          {...props}>
          <path d="M9.315 7.584C12.195 3.883 16.695 1.5 21.75 1.5a.75.75 0 01.75.75c0 5.056-2.383 9.555-6.084 12.436A6.75 6.75 0 019.75 22.5a.75.75 0 01-.75-.75v-4.131A15.838 15.838 0 016.382 15H2.25a.75.75 0 01-.75-.75 6.75 6.75 0 017.815-6.666zM15 6.75a2.25 2.25 0 100 4.5 2.25 2.25 0 000-4.5z" />
          <path d="M5.26 17.242a.75.75 0 10-.897-1.203 5.243 5.243 0 00-2.05 5.022.75.75 0 00.625.627 5.243 5.243 0 005.022-2.051.75.75 0 10-1.202-.897 3.744 3.744 0 01-3.008 1.51c0-1.23.592-2.323 1.51-3.008z" />
        </svg>
      ),
      isComingSoon: true,
      useCases: ["Customer conversion", "Upselling", "Feature adoption"],
      type: "product-trial-your-leads",
      description:
        "Encourage your existing contacts to try your product with targeted trial campaigns.",
      example: "Send trial invites to your existing prospects and customers.",
    },
    {
      id: 12,
      title: "Product Drip Campaign (Your Data)",
      bgColor: "#93c5fd",
      href: `/campaigns/new?type=${campaignType.Values.Product}&leadSource=user`,
      titleColor: "#93c5fd",
      subTitle: "Engage existing customers with product updates",
      icon: (props: React.SVGProps<SVGSVGElement>) => (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          {...props}>
          <path d="M9.315 7.584C12.195 3.883 16.695 1.5 21.75 1.5a.75.75 0 01.75.75c0 5.056-2.383 9.555-6.084 12.436A6.75 6.75 0 019.75 22.5a.75.75 0 01-.75-.75v-4.131A15.838 15.838 0 016.382 15H2.25a.75.75 0 01-.75-.75 6.75 6.75 0 017.815-6.666zM15 6.75a2.25 2.25 0 100 4.5 2.25 2.25 0 000-4.5z" />
          <path d="M5.26 17.242a.75.75 0 10-.897-1.203 5.243 5.243 0 00-2.05 5.022.75.75 0 00.625.627 5.243 5.243 0 005.022-2.051.75.75 0 10-1.202-.897 3.744 3.744 0 01-3.008 1.51c0-1.23.592-2.323 1.51-3.008z" />
        </svg>
      ),
      isComingSoon: true,
      useCases: ["Customer education", "Feature adoption", "Product marketing"],
      type: "product-drip-your-leads",
      description:
        "Engage your existing leads with drip campaigns designed to increase product interaction.",
      example:
        "Regularly educate current subscribers about new features and product updates.",
    },

    // LinkedIn Campaigns
    {
      id: 13,
      title: "1-Click LinkedIn Campaign",
      bgColor: "#9E00FF",
      href: `/campaigns/new?type=${campaignType.Values.LinkedIn}`,
      icon: (props: React.SVGProps<SVGSVGElement>) => (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          {...props}>
          <path d="M20.5 2h-17A1.5 1.5 0 002 3.5v17A1.5 1.5 0 003.5 22h17a1.5 1.5 0 001.5-1.5v-17A1.5 1.5 0 0020.5 2zM8 19H5v-9h3zM6.5 8.25A1.75 1.75 0 118.3 6.5a1.78 1.78 0 01-1.8 1.75zM19 19h-3v-4.74c0-1.42-.6-1.93-1.38-1.93A1.74 1.74 0 0013 14.19a.66.66 0 00.1.4V19h-3v-9h2.9v1.3a3.11 3.11 0 012.7-1.4c1.55 0 3.36.86 3.36 3.66z"></path>
        </svg>
      ),
      titleColor: "#9E00FF",
      subTitle: "AI finds and engages LinkedIn prospects automatically",
      useCases: [
        "LinkedIn outreach",
        "Professional networking",
        "B2B engagement",
      ],
      type: "linkedin-oneclick",
      description:
        "Instantly identify and engage ideal LinkedIn prospects with automated campaigns generated by our platform.",
      example:
        "Automatically find and connect with tech professionals interested in your SaaS.",
      wistiaMediaId: "up2djo0b6k",
      disabled: true,
    },
    {
      id: 14,
      title: "LinkedIn CSV Upload Campaign",
      bgColor: "#9E00FF",
      href: `/campaigns/new?type=${campaignType.Values["LinkedIn CSV Upload"]}`,
      icon: (props: React.SVGProps<SVGSVGElement>) => (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          {...props}>
          <path d="M20.5 2h-17A1.5 1.5 0 002 3.5v17A1.5 1.5 0 003.5 22h17a1.5 1.5 0 001.5-1.5v-17A1.5 1.5 0 0020.5 2zM8 19H5v-9h3zM6.5 8.25A1.75 1.75 0 118.3 6.5a1.78 1.78 0 01-1.8 1.75zM19 19h-3v-4.74c0-1.42-.6-1.93-1.38-1.93A1.74 1.74 0 0013 14.19a.66.66 0 00.1.4V19h-3v-9h2.9v1.3a3.11 3.11 0 012.7-1.4c1.55 0 3.36.86 3.36 3.66z"></path>
        </svg>
      ),
      titleColor: "#9E00FF",
      subTitle: "Upload LinkedIn profile URLs from CSV",
      useCases: [
        "Targeted LinkedIn outreach",
        "Custom prospect lists",
        "LinkedIn automation",
      ],
      type: "linkedin-csv-upload",
      description:
        "Upload a CSV containing LinkedIn profile URLs to automatically import and organize leads for outreach.",
      example:
        "Upload a CSV with LinkedIn URLs and create automated connection requests.",
      wistiaMediaId: "up2djo0b6k",
    },
    {
      id: 15,
      title: "LinkedIn Sales Navigator Campaign",
      bgColor: "#9E00FF",
      href: `/campaigns/new?type=${campaignType.Values["LinkedIn Sales Navigator"]}`,
      icon: (props: React.SVGProps<SVGSVGElement>) => (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          {...props}>
          <path d="M20.5 2h-17A1.5 1.5 0 002 3.5v17A1.5 1.5 0 003.5 22h17a1.5 1.5 0 001.5-1.5v-17A1.5 1.5 0 0020.5 2zM8 19H5v-9h3zM6.5 8.25A1.75 1.75 0 118.3 6.5a1.78 1.78 0 01-1.8 1.75zM19 19h-3v-4.74c0-1.42-.6-1.93-1.38-1.93A1.74 1.74 0 0013 14.19a.66.66 0 00.1.4V19h-3v-9h2.9v1.3a3.11 3.11 0 012.7-1.4c1.55 0 3.36.86 3.36 3.66z"></path>
        </svg>
      ),
      titleColor: "#9E00FF",
      subTitle: "Import leads from Sales Navigator search",
      useCases: [
        "Advanced LinkedIn targeting",
        "Premium prospect research",
        "High-value outreach",
      ],
      type: "linkedin-sales-navigator",
      description:
        "Transfer profiles from LinkedIn Sales Navigator search results for advanced targeting.",
      example:
        "Use Sales Navigator filters to find qualified prospects and add them to campaigns.",
      wistiaMediaId: "up2djo0b6k",
    },
    {
      id: 16,
      title: "LinkedIn Basic Search Campaign",
      bgColor: "#9E00FF",
      href: `/campaigns/new?type=${campaignType.Values["LinkedIn Basic Search"]}`,
      icon: (props: React.SVGProps<SVGSVGElement>) => (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          {...props}>
          <path d="M20.5 2h-17A1.5 1.5 0 002 3.5v17A1.5 1.5 0 003.5 22h17a1.5 1.5 0 001.5-1.5v-17A1.5 1.5 0 0020.5 2zM8 19H5v-9h3zM6.5 8.25A1.75 1.75 0 118.3 6.5a1.78 1.78 0 01-1.8 1.75zM19 19h-3v-4.74c0-1.42-.6-1.93-1.38-1.93A1.74 1.74 0 0013 14.19a.66.66 0 00.1.4V19h-3v-9h2.9v1.3a3.11 3.11 0 012.7-1.4c1.55 0 3.36.86 3.36 3.66z"></path>
        </svg>
      ),
      titleColor: "#9E00FF",
      subTitle: "Add profiles from free LinkedIn search",
      useCases: [
        "Basic LinkedIn outreach",
        "Manual prospect selection",
        "Targeted connections",
      ],
      type: "linkedin-basic-search",
      description:
        "Manually add profiles from LinkedIn's free search results to your outreach campaigns.",
      example:
        "Browse LinkedIn search results and select specific profiles for your campaigns.",
      wistiaMediaId: "up2djo0b6k",
    },
    {
      id: 17,
      title: "LinkedIn Post Engagement Campaign",
      bgColor: "#3b82f6",
      href: `/campaigns/new?type=${campaignType.Values["LinkedIn Post Engagement"]}`,
      icon: (props: React.SVGProps<SVGSVGElement>) => (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          {...props}>
          <path d="M20.5 2h-17A1.5 1.5 0 002 3.5v17A1.5 1.5 0 003.5 22h17a1.5 1.5 0 001.5-1.5v-17A1.5 1.5 0 0020.5 2zM8 19H5v-9h3zM6.5 8.25A1.75 1.75 0 118.3 6.5a1.78 1.78 0 01-1.8 1.75zM19 19h-3v-4.74c0-1.42-.6-1.93-1.38-1.93A1.74 1.74 0 0013 14.19a.66.66 0 00.1.4V19h-3v-9h2.9v1.3a3.11 3.11 0 012.7-1.4c1.55 0 3.36.86 3.36 3.66z"></path>
        </svg>
      ),
      titleColor: "#3b82f6",
      subTitle: "Scrape leads from post reactions and comments",
      useCases: [
        "Post engagement outreach",
        "Comment-based prospecting",
        "Reaction-based targeting",
      ],
      type: "linkedin-post-engagement",
      description:
        "Extract leads from LinkedIn posts by targeting users who reacted to or commented on specific content.",
      example:
        "Target users who engaged with industry-relevant posts to build your prospect list.",
    },
    {
      id: 19,
      title: "LinkedIn Intent Search Campaign",
      bgColor: "#0EA5E9",
      href: `/campaigns/new?type=${campaignType.Values.LINKEDIN_INTENT_SEARCH}`,
      icon: (props: React.SVGProps<SVGSVGElement>) => (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          {...props}>
          <path d="M20.5 2h-17A1.5 1.5 0 002 3.5v17A1.5 1.5 0 003.5 22h17a1.5 1.5 0 001.5-1.5v-17A1.5 1.5 0 0020.5 2zM8 19H5v-9h3zM6.5 8.25A1.75 1.75 0 118.3 6.5a1.78 1.78 0 01-1.8 1.75zM19 19h-3v-4.74c0-1.42-.6-1.93-1.38-1.93A1.74 1.74 0 0013 14.19a.66.66 0 00.1.4V19h-3v-9h2.9v1.3a3.11 3.11 0 012.7-1.4c1.55 0 3.36.86 3.36 3.66z"></path>
        </svg>
      ),
      titleColor: "#0EA5E9",
      subTitle: "Find 24h LinkedIn posts showing active buying intent",
      useCases: [
        "24h intent post discovery",
        "AI buyer classification",
        "LinkedIn + email outreach",
      ],
      type: "linkedin-intent-search",
      description:
        "Search LinkedIn posts from the last 24 hours by keyword, filter out hiring and vendor noise, classify buyers with Gemini, and run safe outreach.",
      example:
        "Find startup founders asking for MVP or AI development help today.",
    },
    {
      id: 18,
      title: "Trigger Campaign",
      bgColor: "#FF6B01",
      titleColor: "#FF6B01",
      icon: (props: React.SVGProps<SVGSVGElement>) => (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          {...props}>
          <path d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zM12.75 9a.75.75 0 00-1.5 0v2.25H9a.75.75 0 000 1.5h2.25V15a.75.75 0 001.5 0v-2.25H15a.75.75 0 000-1.5h-2.25V9z" />
        </svg>
      ),
      subTitle: "Set up automated triggers to cap your campaign outreach",
      href: `/campaigns/new?type=${campaignType.Values["Trigger-Based"]}`,
      useCases: [
        "Campaign volume control",
        "Automated pacing",
        "Outreach optimization",
      ],
      type: "trigger",
      description:
        "Automatically control and optimize your campaign outreach by setting up intelligent triggers that cap your messaging based on engagement metrics and response rates.",
      example:
        "Set up triggers to pause outreach when response rates drop below 2% or when daily message limits are reached.",
    },
  ];

  useEffect(() => {
    if (lastClickedIndex === null || isAccountInfoLoading) {
      return;
    }

    const currentCampaign = campaignTypeList[lastClickedIndex];
    if (
      (!currentCampaign.type?.includes("LinkedIn") && isMissingAccountInfo()) ||
      isMissingAccountInfo("LinkedIn")
    ) {
      openAccountInfoMissingModal();
      setLastClickedIndex(null);
      return;
    }

    if (
      currentCampaign.type?.includes("LinkedIn") &&
      !LinkedInAccounts?.user?.linkedIns?.length
    ) {
      setIsLinkedinAccount(true);
      openAccountInfoMissingModal(currentCampaign.type);
      setLastClickedIndex(null);
      return;
    }

    if (currentCampaign.href) {
      router.push(currentCampaign.href);
    } else if (currentCampaign.onClick) {
      currentCampaign.onClick();
    }

    setLastClickedIndex(null);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAccountInfoLoading, lastClickedIndex, openCreditPopupModel]);

  return (
    <div className="pb-10">
      <ViewerCampaignRestrictionModal />
      <CampaignVideoModal
        isOpen={isVideoModalOpen}
        onClose={() => setIsVideoModalOpen(false)}
      />
      {campaignVideoModal.campaignType && (
        <CampaignSpecificVideoModal
          isOpen={campaignVideoModal.isOpen}
          onClose={closeCampaignVideoModal}
          wistiaMediaId={campaignVideoModal.campaignType.wistiaMediaId!}
          title={campaignVideoModal.campaignType.title}
          description={getVideoDescription(campaignVideoModal.campaignType)}
        />
      )}

      <AlertDialog
        open={isCreditsAlertOpen}
        onOpenChange={setIsCreditsAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>No Lead Search Credits</AlertDialogTitle>
            <AlertDialogDescription>
              You've used up all lead search credits as part of your
              subscription.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setIsCreditsAlertOpen(false)}>
              Okay
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {isCheckingFeature && !isAccountInfoLoading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="rounded-lg bg-zinc-900/80 p-6 shadow-xl">
            <Loader2 className="h-10 w-10 animate-spin text-white" />
          </div>
        </div>
      )}

      <div className="flex w-full flex-col px-4 pb-4 pt-2 md:px-8 lg:px-16">
        {/* Filter switches for campaign types */}
        <div className="mb-8">
          <div className="mb-4 flex items-center justify-center gap-3">
            <h2 className="text-xl font-semibold text-white">
              Find the perfect campaign type for your needs
            </h2>
            <button
              onClick={() => setIsVideoModalOpen(true)}
              className="flex items-center gap-1.5 rounded-md border border-blue-500/30 bg-gradient-to-r from-blue-600/20 to-purple-600/20 px-2.5 py-1.5 text-xs font-medium text-blue-300 shadow-md transition-all duration-200 hover:scale-105 hover:border-blue-400/50 hover:from-blue-500/30 hover:to-purple-500/30 hover:text-blue-200 hover:shadow-blue-500/25"
              title="Watch campaign overview video">
              <div className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-blue-500/30">
                <Play className="h-2 w-2 fill-current" />
              </div>
              Watch Video Guide
            </button>
          </div>
          <CampaignTypeFilterSwitches
            selectedFilter={selectedFilter}
            onFilterChange={setSelectedFilter}
          />
        </div>

        {/* All Campaign Types - Flattened Structure */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {campaignTypeList
            .filter(shouldShowCampaignType)
            .map((campaignType) => {
              // Special handling for LinkedIn campaigns
              const hasSalesNavigatorAccount = sellerPersonas?.some(
                (sellerPersona) =>
                  (sellerPersona.linkedin_accounts || []).some(
                    (account) =>
                      account.linkedin_account_type === "sales_navigator",
                  ),
              );

              // Determine href based on campaign type
              let href = undefined;
              if (campaignType.type?.includes("linkedin")) {
                // LinkedIn campaign logic
                href =
                  user.canEdit &&
                  !campaignType.isComingSoon &&
                  (campaignType.skipCheckingAccountInfo ||
                    !isAccountInfoLoading ||
                    (currentFeatureCheckData?.allowed &&
                      !isMissingAccountInfo("LinkedIn") &&
                      !(
                        campaignType.type?.includes("LinkedIn") &&
                        !LinkedInAccounts?.user?.linkedIns?.length
                      ))) &&
                  !openCreditPopupModel &&
                  !(sellerPersonas || []).every(
                    (sellerPersona) =>
                      (sellerPersona.linkedin_accounts || []).length === 0,
                  ) &&
                  !isMissingAccountInfo("LinkedIn") &&
                  !(
                    campaignType.type === "linkedin-sales-navigator" &&
                    !hasSalesNavigatorAccount
                  )
                    ? campaignType.href
                    : undefined;
              } else {
                // Regular campaign logic
                href =
                  user.canEdit &&
                  !campaignType.isComingSoon &&
                  (campaignType.skipCheckingAccountInfo ||
                    (!isAccountInfoLoading &&
                      !isMissingAccountInfo() &&
                      !(
                        campaignType.href ===
                          `/campaigns/new?type=${isOneClickLinkdin}` &&
                        !LinkedInAccounts?.user?.linkedIns?.length
                      )))
                    ? campaignType.href
                    : undefined;
              }

              const isLinkedIn = campaignType?.type?.includes("linkedin");

              return (
                <CampaignTypeItemContainer
                  key={campaignType.id}
                  campaignTypeItem={campaignType}
                  color={campaignType.bgColor}
                  as={campaignType.disabled ? "div" : href ? Link : "div"}
                  href={campaignType.disabled ? undefined : href}
                  onClick={() => handleCampaignClick(campaignType)}
                  isLoading={
                    isAccountInfoLoading ||
                    (isLinkedIn
                      ? areLinkedInAccountLoading
                      : areMailboxesLoading)
                  }
                  disabled={campaignType.disabled}
                  onVideoClick={
                    campaignType.wistiaMediaId &&
                    (campaignType.type === "oneclick" ||
                      campaignType.type === "lookalike" ||
                      campaignType.type === "abm-domain" ||
                      campaignType.type === "csv-upload" ||
                      campaignType.type === "salesforce-integration" ||
                      campaignType.type === "hubspot-integration" ||
                      campaignType.type === "event-our-leads" ||
                      campaignType.type === "event-your-leads" ||
                      campaignType.type === "linkedin-oneclick" ||
                      campaignType.type === "linkedin-csv-upload" ||
                      campaignType.type === "linkedin-sales-navigator" ||
                      campaignType.type === "linkedin-basic-search")
                      ? () => openCampaignVideoModal(campaignType)
                      : undefined
                  }
                />
              );
            })}
        </div>
      </div>
    </div>
  );
}

type CampaignTypeItemContainerProps = {
  campaignTypeItem: CampaignTypeItem;
  isLoading: boolean;
  color?: string;
  href?: string;
  as?: ElementType;
  onVideoClick?: () => void;
  disabled?: boolean;
} & ComponentPropsWithoutRef<"div">;

const CampaignTypeItemContainer = ({
  campaignTypeItem,
  isLoading,
  href,
  as: Component = href ? Link : "div",
  onVideoClick,
  disabled,
  ...props
}: CampaignTypeItemContainerProps) => {
  const { canEdit, role } = useUser();
  const isLinkedIn = campaignTypeItem?.type?.includes("linkedin");
  const isDisabled = disabled || campaignTypeItem.disabled;

  const content = (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-lg bg-[#0d0d0ff2] shadow-[0_8px_20px_rgba(0,0,0,0.6)]">
          {campaignTypeItem.icon && (
            <campaignTypeItem.icon className="h-6 w-6 text-white" />
          )}
        </div>

        <h3 className="mb-3 text-lg font-semibold text-white/95 drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)]">
          {campaignTypeItem.title}
        </h3>

        <p className="mb-5 text-sm text-[rgb(190,190,200)]/70">
          {campaignTypeItem.description}
        </p>

        {campaignTypeItem.example && (
          <div className="mb-5 border-l-2 border-white/[0.07] py-1 pl-3 text-xs text-[rgb(180,180,190)]/60">
            {campaignTypeItem.example}
          </div>
        )}
      </div>

      <div className="mt-auto text-opacity-90">
        {/* Watch Video Button */}
        {(campaignTypeItem.videoUrl || campaignTypeItem.wistiaMediaId) && (
          <div className="mb-3">
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                // Check if this is a campaign with Wistia media ID to show modal
                if (campaignTypeItem.wistiaMediaId && onVideoClick) {
                  onVideoClick();
                } else if (campaignTypeItem.videoUrl) {
                  window.open(campaignTypeItem.videoUrl, "_blank");
                }
              }}
              className="group flex items-center gap-1.5 rounded-md border border-blue-500/30 bg-gradient-to-r from-blue-600/20 to-purple-600/20 px-2 py-1 text-xs font-medium text-blue-300 shadow-md transition-all duration-200 hover:scale-105 hover:border-blue-400/50 hover:from-blue-500/30 hover:to-purple-500/30 hover:text-blue-200 hover:shadow-blue-500/25">
              <div className="flex h-4 w-4 items-center justify-center rounded-full bg-blue-500/30 transition-all duration-200 group-hover:bg-blue-400/40 group-hover:shadow-sm">
                <Play className="h-2.5 w-2.5 fill-current" />
              </div>
              <span>Watch Video Guide</span>
            </button>
          </div>
        )}

        <div className="flex items-center text-sm font-medium text-white/70">
          {isLoading || !role ? (
            <span className="flex items-center">
              <span className="ml-2 h-4 w-4 animate-spin rounded-full border-2 border-white/70 border-t-transparent" />
            </span>
          ) : canEdit ? (
            campaignTypeItem.isComingSoon ? (
              <>
                Coming Soon
                <span className="ml-2 h-1.5 w-1.5 animate-pulse rounded-full bg-yellow-400"></span>
                <ArrowRightIcon className="ml-1 h-3.5 w-3.5" />
              </>
            ) : (
              <>
                Start this campaign
                <ArrowRightIcon className="ml-1 h-3.5 w-3.5" />
              </>
            )
          ) : (
            <>
              <Shield className="mr-1.5 h-3.5 w-3.5 text-amber-500" /> Requires
              Manager role
            </>
          )}
        </div>
      </div>
    </div>
  );

  const sharedClassName = `relative isolate overflow-hidden rounded-2xl border bg-[radial-gradient(circle_at_30%_20%,rgba(25,25,28,0.95),rgba(12,12,14,0.98))] shadow-[0_15px_35px_rgba(0,0,0,0.9)] backdrop-blur-[10px] ${isLinkedIn ? "linkedin" : "email"} campaign-card min-h-[300px] p-6 ${
    isDisabled
      ? "cursor-pointer border-white/[0.03] opacity-50"
      : canEdit
        ? "cursor-pointer border-white/[0.03]"
        : "cursor-default border-red-900/20 opacity-75"
  }`;

  return (
    <Component
      {...(isDisabled ? {} : href ? { href } : {})}
      className={sharedClassName}
      {...props}>
      {content}
    </Component>
  );
};
