"use client";

import { useQuery } from "@tanstack/react-query";
import {
  ForwardRefExoticComponent,
  RefAttributes,
  startTransition,
  SVGProps,
  useEffect,
  useState,
  useRef,
  useMemo,
  useCallback,
} from "react";
import { EmailList } from "@/client/components/unibox/EmailListColumn";
import { EmailView } from "@/client/components/unibox/EmailView";
import { InboxIcon, RocketLaunchIcon } from "@heroicons/react/24/solid";
import { ChevronDownIcon, FunnelIcon } from "@heroicons/react/24/outline";
import { campaignApi } from "@/client/api/query-keys/campaign";
import { mailboxApi } from "@/client/api/query-keys/mailbox";
import apiClient from "@/client/services/api";
import { isLinkedInCampaignType } from "@reachpilot-ai/db";
import { IconType } from "react-icons";
import emailListStyles from "./emailList.module.css";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Pagination from "../salesforce/Pagination";
import { EmailsWithCount } from "@/common/models/api/emails/relationships";
import liApiClient from "@/client/services/api/linkedinAPIClient";
import {
  Prospect,
  LinkedInCampaign,
  AllLinkedinMessages,
} from "@/types/linkedin";
import { LinkedInMessageList } from "./LinkedInMessageList";
import { useUser } from "@/client/hooks/useUser";
import UniboxList from "./UniboxList";
import { Spinner } from "../ui/spinner";
import { cn } from "@/client/utils/cn";
import { Input } from "../ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "../ui/select";

type Icon =
  | ForwardRefExoticComponent<
      Omit<SVGProps<SVGSVGElement>, "ref"> & {
        title?: string;
        titleId?: string;
      } & RefAttributes<SVGSVGElement>
    >
  | IconType;

type Section = {
  title: string;
  filters: Filter[];
  dbKey: string;
  icon: Icon;
  isLoading: boolean;
};

type Filter = {
  id: string;
  label: string;
  type?: string;
  status?: string;
};

type EmailSentimentSelectOption = {
  value: string;
  label: string;
  dotColor: string;
};

type LinkedInSentimentSelectOption = {
  value: string;
  label: string;
  dotColor: string;
};

export const emailSentimentSelectOptions: EmailSentimentSelectOption[] = [
  { value: "Sent", label: "Sent", dotColor: "#5B8BD0" },
  { value: "Replied", label: "Replied", dotColor: "#60a5fa" },
  { value: "Opened", label: "Opened", dotColor: "#7F5AD5" },
  { value: "Clicked", label: "Clicked", dotColor: "#3b82f6" },
  {
    value: "Out of office",
    label: "Out of office",
    dotColor: "#9F7AEA",
  },
  { value: "Unsubscribed", label: "Unsubscribed", dotColor: "#F56565" },
  { value: "Scheduled", label: "Scheduled", dotColor: "#A78BFA" },
  { value: "Positive", label: "Positive", dotColor: "#60a5fa" },
  { value: "Question", label: "Question", dotColor: "#7F5AD5" },
  { value: "Neutral", label: "Neutral", dotColor: "#8B8290" },
  { value: "Negative", label: "Negative", dotColor: "#F687B3" },
  {
    value: "Bounced",
    label: "Bounced",
    dotColor: "#ED8936",
  },
  {
    value: "Video clicked",
    label: "Video clicked",
    dotColor: "#ECC94B",
  },
  {
    value: "Video watched",
    label: "Video watched",
    dotColor: "#0BC5EA",
  },
];

export const linkedInSentimentSelectOptions: LinkedInSentimentSelectOption[] = [
  { value: "All", label: "All", dotColor: "#A0AEC0" },
  { value: "Sent", label: "Sent", dotColor: "#5B8BD0" },
  { value: "Waiting", label: "Waiting", dotColor: "#F6AD55" },
  // { value: "Connect-sent", label: "Connect-sent", dotColor: "#7F5AD5" },
  { value: "1st-follow-up", label: "1st Follow-up", dotColor: "#3b82f6" },
  { value: "2nd-follow-up", label: "2nd Follow-up", dotColor: "#A78BFA" },
  { value: "3rd-follow-up", label: "3rd Follow-up", dotColor: "#F56565" },
  { value: "4th-follow-up", label: "4th Follow-up", dotColor: "#60a5fa" },
  // { value: "Open-profile", label: "Open-profile", dotColor: "#5B8BD0" },
  // { value: "InMail-sent", label: "InMail-sent", dotColor: "#5B8BD0" },
  // { value: "Connected", label: "Connected", dotColor: "#60a5fa" },
  { value: "Replied", label: "Replied", dotColor: "#60a5fa" },
  // {
  //   value: "Connect-w/o Message",
  //   label: "Connect-w/o Message",
  //   dotColor: "#93c5fd",
  // },
  { value: "Positive", label: "Positive", dotColor: "#60a5fa" },
  { value: "Negative", label: "Negative", dotColor: "#F687B3" },
  { value: "Neutral", label: "Neutral", dotColor: "#8B8290" },
  { value: "Not-replied", label: "Not-replied", dotColor: "#F56565" },
  { value: "Skipped", label: "Skipped", dotColor: "#F56565" },
];
function getUniqueOptions(
  options: { value: string; label: string; dotColor: string }[],
) {
  const seen = new Set<string>();
  return options.filter((option) => {
    if (seen.has(option.value)) {
      return false;
    }
    seen.add(option.value);
    return true;
  });
}

export const emailSentimentSelectOptionsWithAll: EmailSentimentSelectOption[] =
  getUniqueOptions([
    { value: "All", label: "All", dotColor: "#A0AEC0" },
    ...emailSentimentSelectOptions,
  ]);

// Combined sentiment options for "All Campaigns" view
export const allSentimentSelectOptions: EmailSentimentSelectOption[] =
  getUniqueOptions([
    { value: "All", label: "All", dotColor: "#A0AEC0" },
    ...emailSentimentSelectOptions,
    ...linkedInSentimentSelectOptions.slice(1), // Remove the duplicate "All" from LinkedIn options
  ]);

const seenValues = new Set<string>();

export const groupedSentimentSelectOptions = [
  {
    label: "General",
    options: [{ value: "All", label: "All", dotColor: "#A0AEC0" }],
  },
  {
    label: "Email Filters",
    options: emailSentimentSelectOptions.filter((option) => {
      if (seenValues.has(option.value)) {
        return false;
      }
      seenValues.add(option.value);
      return true;
    }),
  },
  {
    label: "LinkedIn Filters",
    options: linkedInSentimentSelectOptions
      .filter((opt) => opt.value !== "All")
      .filter((option) => {
        if (seenValues.has(option.value)) {
          return false;
        }
        seenValues.add(option.value);
        return true;
      }),
  },
];

export const Unibox = () => {
  const leftContainer = useRef<HTMLDivElement | null>(null);

  const [selectedEmailId, setSelectedEmailId] = useState<string | null>(null);
  const [selectedFilters, _] = useState<Record<string, string | null>>({
    id: "1",
    label: "All Campaigns",
  });
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState<string>("");
  const [selectedSentiments, setSelectedSentiments] = useState<
    EmailSentimentSelectOption[]
  >([emailSentimentSelectOptionsWithAll[0]]);

  // Date filter states
  const [dateFilter, setDateFilter] = useState<{
    sentFrom?: string;
    sentTo?: string;
    receivedFrom?: string;
    receivedTo?: string;
  }>({});
  const [isDateFilterExpanded, setIsDateFilterExpanded] = useState(false);

  const [leftColumnWidth, setLeftColumnWidth] = useState<number>(335);
  const [middleColumnWidth, setMiddleColumnWidth] = useState<number>(384);
  const [isLeftResizing, setIsLeftResizing] = useState<boolean>(false);
  const [isMiddleResizing, setIsMiddleResizing] = useState<boolean>(false);
  const [startWidth, setStartWidth] = useState<number>(0);
  const [startX, setStartX] = useState<number>(0);
  const [selectedCampaign, setSelectedCampaign] = useState<string>("");
  const [campaignTypeFilter, setCampaignTypeFilter] = useState<
    "all" | "email" | "linkedin"
  >("all");

  const { data: campaigns, isLoading: isCampaignLoading } = useQuery(
    campaignApi.all({ excludeDrafts: true, lightweight: true }),
  );

  const { data: mailboxes, isLoading: isMailboxLoading } = useQuery({
    ...mailboxApi.all._ctx.allForFilters,
  });

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const user = useUser();

  const url = useMemo(
    () =>
      typeof window !== "undefined" ? new URL(window.location.href) : null,
    [],
  );

  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 20,
    totalPages: 1,
  });

  const type = searchParams?.get("type") ?? "campaign";
  const id = searchParams?.get("id") ?? "1";
  const urlEmailId = searchParams?.get("emailId") as string;
  const urlSearchQuery = searchParams?.get("search") ?? "";
  const emailStep = searchParams?.get("sequence") as string;

  // Get specific campaign details to determine actual campaign type
  const { data: currentCampaign } = useQuery({
    ...campaignApi.single(id),
    enabled: type === "campaign" && id !== "1" && !!id,
  });
  const linkedinCampaignType = searchParams?.get("campaign_type") as string;
  const messageStep = searchParams?.get("message_step") as string;
  const _campaignName = searchParams?.get("campaign_name") as string;
  const urlSentiments = searchParams?.get("sentiments") as string;
  const promptId = searchParams?.get("prompt_id") as string;

  // Helper function to determine if campaign is actually a LinkedIn campaign
  const isActuallyLinkedInCampaign = useMemo(() => {
    // First check if we have campaign data from database
    if (currentCampaign) {
      return isLinkedInCampaignType(currentCampaign.type);
    }

    // Fallback to URL parameter if campaign data is not loaded yet
    if (linkedinCampaignType) {
      return linkedinCampaignType.toLowerCase() === "linkedin";
    }

    return false;
  }, [currentCampaign, linkedinCampaignType]);

  // Flag to prevent automatic sentiment reset when navigating from campaign details
  const [isNavigatingFromCampaign, setIsNavigatingFromCampaign] =
    useState(false);

  // Immediate URL update function
  const updateUrlWithEmailId = useCallback((emailId: string | null) => {
    const currentUrl = new URL(window.location.href);
    if (emailId) {
      currentUrl.searchParams.set("emailId", emailId);
    } else {
      currentUrl.searchParams.delete("emailId");
    }
    // Use replace for instant, non-blocking URL updates
    window.history.replaceState(null, "", currentUrl.toString());
  }, []);

  // Initialize selectedEmailId from URL parameter
  useEffect(() => {
    if (urlEmailId && urlEmailId !== selectedEmailId) {
      setSelectedEmailId(urlEmailId);
      // Clear LinkedIn state when selecting email from URL
      setSelectedLinkedInProspect(null);
      setSelectedLinkedInCampaign(null);
    }
  }, [urlEmailId, selectedEmailId]);

  // Set the correct sentiment filter based on message step or URL sentiments
  useEffect(() => {
    // Immediately set the flag if we have sentiment parameters
    if ((urlSentiments || messageStep) && type === "campaign" && id !== "1") {
      setIsNavigatingFromCampaign(true);

      // Auto-set the campaign type filter based on the campaign type
      if (isActuallyLinkedInCampaign) {
        setCampaignTypeFilter("linkedin");
      } else {
        setCampaignTypeFilter("email");
      }
    }

    if (messageStep && type === "campaign" && id !== "1") {
      let sentimentValue = "All";
      switch (messageStep) {
        case "1":
          sentimentValue = "1st-follow-up";
          break;
        case "2":
          sentimentValue = "2nd-follow-up";
          break;
        case "3":
          sentimentValue = "3rd-follow-up";
          break;
        case "4":
          sentimentValue = "4th-follow-up";
          break;
        default:
          sentimentValue = "All";
      }

      // Use LinkedIn sentiment options for LinkedIn campaigns, email options for email campaigns
      const sentimentOptions = isActuallyLinkedInCampaign
        ? linkedInSentimentSelectOptions
        : emailSentimentSelectOptionsWithAll;

      const sentimentOption = sentimentOptions.find(
        (option) => option.value === sentimentValue,
      );

      if (sentimentOption) {
        setSelectedSentiments([sentimentOption]);
      }
    } else if (urlSentiments && type === "campaign" && id !== "1") {
      // Use LinkedIn sentiment options for LinkedIn campaigns, email options for email campaigns
      const sentimentOptions = isActuallyLinkedInCampaign
        ? linkedInSentimentSelectOptions
        : emailSentimentSelectOptionsWithAll;

      const sentimentOption = sentimentOptions.find(
        (option) => option.value === urlSentiments,
      );

      if (sentimentOption) {
        setSelectedSentiments([sentimentOption]);
      }
    } else if (!urlSentiments && !messageStep) {
      setIsNavigatingFromCampaign(false);
    }
  }, [messageStep, urlSentiments, type, id, isActuallyLinkedInCampaign]);

  // Immediate sentiment setting on mount
  useEffect(() => {
    if (urlSentiments && type === "campaign" && id !== "1") {
      const sentimentOptions = isActuallyLinkedInCampaign
        ? linkedInSentimentSelectOptions
        : emailSentimentSelectOptionsWithAll;

      const sentimentOption = sentimentOptions.find(
        (option) => option.value === urlSentiments,
      );

      if (
        sentimentOption &&
        selectedSentiments[0]?.value !== sentimentOption.value
      ) {
        setSelectedSentiments([sentimentOption]);
      }
    }
  }, [urlSentiments, type, id, isActuallyLinkedInCampaign, selectedSentiments]);

  // Additional effect to ensure sentiment is set when isActuallyLinkedInCampaign changes
  useEffect(() => {
    if (
      urlSentiments &&
      type === "campaign" &&
      id !== "1" &&
      isActuallyLinkedInCampaign
    ) {
      const sentimentOption = linkedInSentimentSelectOptions.find(
        (option) => option.value === urlSentiments,
      );

      if (
        sentimentOption &&
        selectedSentiments[0]?.value !== sentimentOption.value
      ) {
        setSelectedSentiments([sentimentOption]);
      }
    }
  }, [isActuallyLinkedInCampaign, urlSentiments, type, id, selectedSentiments]);

  // Prevent URL update when navigating from campaign details
  useEffect(() => {
    // Don't update URL if we have sentiment parameters or are navigating from campaign
    if (
      url instanceof URL &&
      type &&
      !isNavigatingFromCampaign &&
      !urlSentiments &&
      !messageStep
    ) {
      url.pathname = pathname ?? "";
      const urlSearchParams = new URLSearchParams(url.search);
      const newSearchParams: Record<string, string> = {
        type: type,
        id: id,
      };
      if (linkedinCampaignType) {
        newSearchParams.campaign_type = linkedinCampaignType;
      }
      if (promptId) {
        newSearchParams.prompt_id = promptId;
      }
      if (urlEmailId) {
        newSearchParams.emailId = urlEmailId;
      }
      Object.entries(newSearchParams).forEach(([key, value]) => {
        urlSearchParams.set(key, value as string);
      });
      router.push(`${url.pathname}?${urlSearchParams.toString()}`);
    }
  }, [
    url,
    type,
    id,
    pathname,
    router,
    linkedinCampaignType,
    isActuallyLinkedInCampaign,
    isNavigatingFromCampaign,
    urlSentiments,
    messageStep,
    promptId,
    urlEmailId,
  ]);

  // Ensure sentiment filter persists when navigating from campaign details
  useEffect(() => {
    // Only run this effect if we're navigating from campaign and have no sentiments set
    if (isNavigatingFromCampaign && selectedSentiments.length === 0) {
      // Use LinkedIn sentiment options for LinkedIn campaigns, email options for email campaigns
      const sentimentOptions = isActuallyLinkedInCampaign
        ? linkedInSentimentSelectOptions
        : emailSentimentSelectOptionsWithAll;

      // If we're navigating from campaign but no sentiment is set, set it based on URL
      if (urlSentiments) {
        const sentimentOption = sentimentOptions.find(
          (option) => option.value === urlSentiments,
        );
        if (sentimentOption) {
          setSelectedSentiments([sentimentOption]);
        }
      } else if (messageStep) {
        let sentimentValue = "All";
        switch (messageStep) {
          case "1":
            sentimentValue = "1st-follow-up";
            break;
          case "2":
            sentimentValue = "2nd-follow-up";
            break;
          case "3":
            sentimentValue = "3rd-follow-up";
            break;
          case "4":
            sentimentValue = "4th-follow-up";
            break;
          default:
            sentimentValue = "All";
        }
        const sentimentOption = sentimentOptions.find(
          (option) => option.value === sentimentValue,
        );
        if (sentimentOption) {
          setSelectedSentiments([sentimentOption]);
        }
      }
    }
  }, [
    isNavigatingFromCampaign,
    selectedSentiments.length,
    urlSentiments,
    messageStep,
    isActuallyLinkedInCampaign,
  ]);

  const campaignFilters = useMemo(() => {
    const filters: Filter[] = [{ id: "1", label: "All Campaigns" }];

    if (!isCampaignLoading && campaigns) {
      campaigns.forEach((campaign) => {
        filters.push({
          id: campaign.id,
          label: campaign.name,
          type: campaign.type,
          status: campaign.status,
        });
      });
    }

    return filters;
  }, [campaigns, isCampaignLoading]);

  const mailboxFilters = useMemo(() => {
    const filters: Filter[] = [{ id: "1", label: "All Inboxes" }];

    if (!isMailboxLoading && mailboxes && Array.isArray(mailboxes)) {
      mailboxes.forEach((mailbox) => {
        filters.push({ id: mailbox.id, label: mailbox.email });
      });
    }

    return filters;
  }, [mailboxes, isMailboxLoading]);

  const sentmailboxFilters = useMemo(() => {
    const filters: Filter[] = [{ id: "1", label: "All Sent" }];

    if (!isMailboxLoading && mailboxes && Array.isArray(mailboxes)) {
      mailboxes.forEach((mailbox) => {
        filters.push({ id: mailbox.id, label: mailbox.email });
      });
    }

    return filters;
  }, [mailboxes, isMailboxLoading]);

  const sections = useMemo<Section[]>(
    () => [
      {
        title: "Campaigns",
        filters: campaignFilters,
        dbKey: "campaign",
        icon: RocketLaunchIcon,
        isLoading: isCampaignLoading,
      },
      {
        title: "Inboxes",
        filters: mailboxFilters,
        dbKey: "inbox",
        icon: InboxIcon,
        isLoading: isMailboxLoading,
      },
      {
        title: "Sent",
        filters: sentmailboxFilters,
        dbKey: "sent",
        icon: InboxIcon,
        isLoading: isMailboxLoading,
      },
    ],
    [
      campaignFilters,
      mailboxFilters,
      sentmailboxFilters,
      isCampaignLoading,
      isMailboxLoading,
    ],
  );

  const [selectedSection, setSelectedSection] = useState<Section | null>(null);
  const [selectedLinkedInProspect, setSelectedLinkedInProspect] =
    useState<Prospect | null>(null);
  const [selectedLinkedInCampaign, setSelectedLinkedInCampaign] =
    useState<LinkedInCampaign | null>(null);

  useEffect(() => {
    if (sections.length > 0 && !selectedSection) {
      setSelectedSection(sections[0]);
    }
  }, [sections, selectedSection]);

  // Initialize search query from URL parameter
  useEffect(() => {
    if (urlSearchQuery && urlSearchQuery !== searchQuery) {
      setSearchQuery(urlSearchQuery);
    }
  }, [urlSearchQuery, searchQuery]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    setPagination({
      pageIndex: 0,
      pageSize: pagination.pageSize,
      totalPages: 1,
    });
  }, [debouncedSearchQuery, selectedSentiments, pagination.pageSize]);

  const handleItemClick = (dbKey: string, val: Filter) => {
    const current = new URLSearchParams();
    current.set("id", val.id);
    current.set("type", dbKey);
    if (val.type) {
      current.set("campaign_type", val.type);
    }

    const search = current.toString();

    const query = search
      ? `?${search}&page=${pagination.pageIndex}&page_size=${pagination.pageSize}`
      : "";

    // Only reset sentiments if we're not navigating from campaign details and don't have sentiment parameters
    if (!isNavigatingFromCampaign && !urlSentiments && !messageStep) {
      startTransition(() => {
        // Use LinkedIn sentiment options for LinkedIn campaigns, email options for email campaigns
        const sentimentOptions = linkedinCampaignType
          ?.toLowerCase()
          .includes("linkedin")
          ? linkedInSentimentSelectOptions
          : emailSentimentSelectOptionsWithAll;

        setSelectedSentiments([sentimentOptions[0]]);
        // Clear search query when switching campaigns
        setSearchQuery("");
        setDebouncedSearchQuery("");
        setSelectedEmailId(null);
        setSelectedLinkedInProspect(null);
        setSelectedLinkedInCampaign(null);

        // Clear emailId from URL when changing campaigns
        updateUrlWithEmailId(null);
      });
    }
    router.push(`${pathname}${query}`);
  };

  useEffect(() => {
    if (type === "campaign") {
      const campaign = campaignFilters.find((data) => data.id === id);
      setSelectedCampaign(campaign ? campaign.label : "");
    }
    if (type === "inbox") {
      const mail = mailboxFilters.find((data) => data.id === id);
      setSelectedCampaign(mail ? mail.label : "");
    }
    if (type === "sent") {
      const sent = sentmailboxFilters.find((data) => data.id === id);
      setSelectedCampaign(sent ? sent.label : "");
    }
  }, [id, type, campaignFilters, mailboxFilters, sentmailboxFilters]);

  useEffect(() => {
    function handleMouseMove(e: MouseEvent) {
      if (isLeftResizing) {
        const newWidth = startWidth + (e.clientX - startX);
        setLeftColumnWidth(newWidth > 307 ? newWidth : 307);
      }
      if (isMiddleResizing) {
        const newWidth = startWidth + (e.clientX - startX);

        setMiddleColumnWidth(newWidth > 384 ? newWidth : 384);
      }
    }

    function handleMouseUp() {
      setIsLeftResizing(false);
      setIsMiddleResizing(false);
    }

    if (isLeftResizing || isMiddleResizing) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    }

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isLeftResizing, isMiddleResizing, startX, startWidth]);

  useEffect(() => {
    // Only auto-select section if we don't have sentiment parameters and aren't navigating from campaign
    if (
      selectedSection &&
      !isNavigatingFromCampaign &&
      !urlSentiments &&
      !messageStep &&
      !isActuallyLinkedInCampaign &&
      campaignTypeFilter !== "all"
    ) {
      handleItemClick(selectedSection.dbKey, {
        id: "1",
        label: selectedFilters.label != null ? selectedFilters.label : "",
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    selectedFilters.label,
    selectedSection,
    isNavigatingFromCampaign,
    urlSentiments,
    messageStep,
    isActuallyLinkedInCampaign,
  ]);

  const handleSectionSelected = (section: Section) => {
    setSelectedSection(section);
    setSelectedEmailId(null);
    setSelectedLinkedInProspect(null);
    setSelectedLinkedInCampaign(null);

    // Clear emailId from URL when changing sections
    updateUrlWithEmailId(null);

    // Only reset if we're not navigating from campaign details and don't have sentiment parameters
    if (!isNavigatingFromCampaign && !urlSentiments && !messageStep) {
      handleItemClick(section.dbKey, {
        id: "1",
        label: section.filters[0].label != null ? section.filters[0].label : "",
      });
    }
  };

  // Query for email campaigns
  const {
    data: emailOfAllCampaigns,
    isLoading: isEmailOfAllCampaignsLoading,
    isFetching: isEmailOfAllCampaignsFetching,
  } = useQuery({
    queryKey: [
      "emailOfAllCampaigns",
      id,
      type,
      pagination.pageIndex,
      selectedSentiments,
      campaignTypeFilter,
      promptId,
      emailStep,
      dateFilter,
      debouncedSearchQuery,
    ],
    queryFn: () =>
      apiClient.get<EmailsWithCount>("/unibox/emails/campaign", {
        params: {
          "sentiments[]": selectedSentiments.map((s) => s.value),
          page: pagination.pageIndex,
          page_size: pagination.pageSize,
          ...(promptId && { prompt_id: promptId }),
          ...(emailStep && { sequence: emailStep }),
          ...(dateFilter.sentFrom && { sent_from: dateFilter.sentFrom }),
          ...(dateFilter.sentTo && { sent_to: dateFilter.sentTo }),
          ...(dateFilter.receivedFrom && {
            received_from: dateFilter.receivedFrom,
          }),
          ...(dateFilter.receivedTo && {
            received_to: dateFilter.receivedTo,
          }),
          ...(debouncedSearchQuery && { search: debouncedSearchQuery }),
        },
      }),
    enabled:
      type === "campaign" &&
      id === "1" &&
      selectedSentiments.length > 0 &&
      (campaignTypeFilter === "email" || campaignTypeFilter === "all"),
    staleTime: 0,
    placeholderData: (previousData) => previousData,
  });

  // Query for single email campaign
  const {
    data: campaignEmails,
    isLoading: areCampaignEmailsLoading,
    isFetching: isCampaignEmailsFetching,
  } = useQuery({
    queryKey: [
      "campaginEmails",
      id,
      type,
      pagination.pageIndex,
      selectedSentiments[0]?.value,
      messageStep,
      urlSentiments,
      promptId,
      emailStep,
      dateFilter,
      debouncedSearchQuery,
    ],
    queryFn: () =>
      apiClient.get<EmailsWithCount>(`/unibox/emails/campaign/${id}`, {
        params: {
          "sentiments[]": urlSentiments ? [urlSentiments] : ["All"],
          page: pagination.pageIndex,
          page_size: pagination.pageSize,
          ...(messageStep && { message_step: messageStep }),
          ...(promptId && { prompt_id: promptId }),
          ...(emailStep && { sequence: emailStep }),
          ...(dateFilter.sentFrom && { sent_from: dateFilter.sentFrom }),
          ...(dateFilter.sentTo && { sent_to: dateFilter.sentTo }),
          ...(dateFilter.receivedFrom && {
            received_from: dateFilter.receivedFrom,
          }),
          ...(dateFilter.receivedTo && {
            received_to: dateFilter.receivedTo,
          }),
          ...(debouncedSearchQuery && { search: debouncedSearchQuery }),
        },
      }),
    staleTime: 0,
    enabled:
      type === "campaign" &&
      id !== "1" &&
      selectedSentiments.length > 0 &&
      !isActuallyLinkedInCampaign &&
      (campaignTypeFilter === "email" || campaignTypeFilter === "all"),
    placeholderData: (previousData) => previousData,
  });

  // Query for LinkedIn campaigns
  const {
    data: linkedinCampaignEmails,
    isLoading: areLinkedInCampaignEmailsLoading,
    isFetching: isLinkedInCampaignEmailsFetching,
  } = useQuery({
    queryKey: [
      "linkedinCampaignEmails",
      id,
      type,
      pagination.pageIndex,
      selectedSentiments[0].value,
      linkedinCampaignType,
      campaignTypeFilter,
      promptId,
      debouncedSearchQuery,
    ],
    queryFn: () => {
      const sentimentMapping: Record<string, string> = {
        Sent: "Sent",
        Waiting: "Waiting",
        "Connect-sent": "Connect-sent",
        "Initial sent": "initial_sent",
        "1st-follow-up": "1st-follow-up",
        "2nd-follow-up": "2nd-follow-up",
        "3rd-follow-up": "3rd-follow-up",
        "4th-follow-up": "4th-follow-up",
        "Open-profile": "Open-profile",
        "InMail-sent": "in-mail",
        Connected: "connected",
        Replied: "Replied",
        "Connect-w/o Message": "connect_without_message",
        Positive: "Positive",
        Negative: "Negative",
        Neutral: "Neutral",
        "Not-replied": "Not-replied",
        Skipped: "Skipped",
      };

      const linkedinStatus =
        selectedSentiments[0]?.value && selectedSentiments[0].value !== "All"
          ? sentimentMapping[selectedSentiments[0].value]
          : undefined;

      return liApiClient.get<AllLinkedinMessages>(`v1/prospects/all`, {
        params: {
          page: pagination.pageIndex + 1,
          currentWorkspaceId: user?.user?.app_metadata?.current_workspace_id,
          pageSize: pagination.pageSize,
          ...(id !== "1" && { campaignId: id }),
          ...(promptId && { promptId: promptId }),
          ...(linkedinStatus && { status: linkedinStatus }),
          ...(debouncedSearchQuery && { search: debouncedSearchQuery }),
        },
      });
    },
    enabled:
      type === "campaign" &&
      selectedSentiments.length > 0 &&
      !!user?.user?.id &&
      !!user?.user?.app_metadata?.current_workspace_id &&
      (campaignTypeFilter === "linkedin" ||
        (campaignTypeFilter === "all" &&
          (id === "1" || isActuallyLinkedInCampaign)) ||
        (id !== "1" && isActuallyLinkedInCampaign)),
    staleTime: 0,
    refetchOnWindowFocus: false,
    placeholderData: (previousData) => previousData,
  });

  // Use linkedinCampaignEmails for both all and single LinkedIn campaign views
  const allLinkedInMessages = id === "1" ? linkedinCampaignEmails : undefined;
  const isAllLinkedInMessagesLoading =
    id === "1" ? areLinkedInCampaignEmailsLoading : false;

  const {
    data: allSentEmails,
    isLoading: allSentEmailsIsLoading,
    isFetching: isAllSentEmailsFetching,
  } = useQuery({
    queryKey: [
      "allSentEmails",
      id,
      type,
      pagination.pageIndex,
      selectedSentiments,
      dateFilter,
      debouncedSearchQuery,
    ],
    queryFn: async () =>
      apiClient.get<EmailsWithCount>("/unibox/emails", {
        params: {
          "sentiments[]": selectedSentiments.map((s) => s.value),
          page: pagination.pageIndex,
          page_size: pagination.pageSize,
          status: type === "sent" ? "Sent" : "Received",
          ...(dateFilter.sentFrom && { sent_from: dateFilter.sentFrom }),
          ...(dateFilter.sentTo && { sent_to: dateFilter.sentTo }),
          ...(dateFilter.receivedFrom && {
            received_from: dateFilter.receivedFrom,
          }),
          ...(dateFilter.receivedTo && { received_to: dateFilter.receivedTo }),
          ...(debouncedSearchQuery && { search: debouncedSearchQuery }),
        },
      }),
    enabled:
      (type === "sent" || type === "inbox") &&
      id === "1" &&
      selectedSentiments.length > 0,
    staleTime: 0,
    refetchOnWindowFocus: true,
    placeholderData: (previousData) => previousData,
  });

  // emails of selected mailbox
  const {
    data: otherEmails,
    isLoading: areOtherEmailsLoading,
    isFetching: isOtherEmailsFetching,
  } = useQuery({
    queryKey: [
      "mailboxEmails",
      id,
      type,
      pagination.pageIndex,
      selectedSentiments,
      dateFilter,
      debouncedSearchQuery,
    ],
    queryFn: () =>
      apiClient.get<EmailsWithCount>(`/unibox/emails/mailbox/${id}`, {
        params: {
          "sentiments[]": selectedSentiments.map((s) => s.value),
          page: pagination.pageIndex,
          page_size: pagination.pageSize,
          status: type === "sent" ? "Sent" : "Received",
          ...(dateFilter.sentFrom && { sent_from: dateFilter.sentFrom }),
          ...(dateFilter.sentTo && { sent_to: dateFilter.sentTo }),
          ...(dateFilter.receivedFrom && {
            received_from: dateFilter.receivedFrom,
          }),
          ...(dateFilter.receivedTo && { received_to: dateFilter.receivedTo }),
          ...(debouncedSearchQuery && { search: debouncedSearchQuery }),
        },
      }),
    enabled:
      (type === "sent" || type === "inbox") &&
      id !== "1" &&
      selectedSentiments.length > 0,
    staleTime: 0,
    placeholderData: (previousData) => previousData,
  });

  const leftResizingStatus = (e: React.MouseEvent<HTMLDivElement>) => {
    setIsLeftResizing(true);
    setStartX(e.clientX);
    setStartWidth(leftColumnWidth);
  };
  const middleResizingStatus = (e: React.MouseEvent<HTMLDivElement>) => {
    setIsMiddleResizing(true);
    setStartX(e.clientX);
    setStartWidth(middleColumnWidth);
  };

  useEffect(() => {
    setPagination({
      pageIndex: 0,
      pageSize: 20,
      totalPages: 1,
    });
  }, [type]);

  useEffect(() => {
    let pages = 0;

    if (type === "campaign" && isActuallyLinkedInCampaign) {
      pages = Math.ceil(
        (linkedinCampaignEmails?.totalCount || 0) / pagination.pageSize,
      );
    } else if (type === "campaign" && id !== "1") {
      pages = Math.ceil(
        (campaignEmails?.count as number) / pagination.pageSize,
      );
    } else if (type === "campaign" && id === "1") {
      // For "All Campaigns", calculate pages based on campaign type filter
      let totalCount = 0;
      if (campaignTypeFilter === "email") {
        totalCount = emailOfAllCampaigns?.count ?? 0;
      } else if (campaignTypeFilter === "linkedin") {
        totalCount = allLinkedInMessages?.totalCount ?? 0;
      } else {
        totalCount =
          (emailOfAllCampaigns?.count ?? 0) +
          (allLinkedInMessages?.totalCount ?? 0);
      }
      pages = Math.ceil(totalCount / pagination.pageSize);
    } else if (
      (type === "sent" && id === "1") ||
      (type === "inbox" && id === "1")
    ) {
      pages = Math.ceil((allSentEmails?.count as number) / pagination.pageSize);
    } else if (
      (type === "sent" && id !== "1") ||
      (type === "inbox" && id !== "1")
    ) {
      pages = Math.ceil((otherEmails?.count as number) / pagination.pageSize);
    }

    setPagination((prev) => ({
      ...prev,
      totalPages: pages <= 0 ? 1 : pages,
    }));
  }, [
    allSentEmailsIsLoading,
    areOtherEmailsLoading,
    campaignEmails,
    emailOfAllCampaigns,
    linkedinCampaignEmails,
    isActuallyLinkedInCampaign,
    type,
    id,
    pagination.pageSize,
    allLinkedInMessages?.totalCount,
    campaignTypeFilter,
    allSentEmails?.count,
    otherEmails?.count,
  ]);

  useEffect(() => {
    // Reset states when campaign type changes
    if (type === "campaign") {
      if (isActuallyLinkedInCampaign || campaignTypeFilter === "linkedin") {
        // If it's a LinkedIn campaign, clear email related states
        setSelectedEmailId(null);

        // Clear emailId from URL when switching to LinkedIn campaign
        updateUrlWithEmailId(null);
      } else {
        // If it's an email campaign, clear LinkedIn related states
        setSelectedLinkedInProspect(null);
        setSelectedLinkedInCampaign(null);
      }
    }
  }, [
    type,
    isActuallyLinkedInCampaign,
    campaignTypeFilter,
    updateUrlWithEmailId,
  ]);

  // Clear selected campaign when switching tabs if it's incompatible
  useEffect(() => {
    if (type === "campaign" && id !== "1") {
      // If we have a specific campaign selected (not "All Campaigns")
      const isCurrentCampaignLinkedIn = isActuallyLinkedInCampaign;

      if (campaignTypeFilter === "email" && isCurrentCampaignLinkedIn) {
        // Switching to email tab but current campaign is LinkedIn - clear selection
        const current = new URLSearchParams();
        current.set("id", "1");
        current.set("type", "campaign");
        if (promptId) {
          current.set("prompt_id", promptId);
        }
        const query = `?${current.toString()}&page=${pagination.pageIndex}&page_size=${pagination.pageSize}`;
        router.push(`${pathname}${query}`);
      } else if (
        campaignTypeFilter === "linkedin" &&
        !isCurrentCampaignLinkedIn
      ) {
        // Switching to LinkedIn tab but current campaign is email - clear selection
        const current = new URLSearchParams();
        current.set("id", "1");
        current.set("type", "campaign");
        if (promptId) {
          current.set("prompt_id", promptId);
        }
        const query = `?${current.toString()}&page=${pagination.pageIndex}&page_size=${pagination.pageSize}`;
        router.push(`${pathname}${query}`);
      }
    }
  }, [
    campaignTypeFilter,
    type,
    id,
    isActuallyLinkedInCampaign,
    router,
    pathname,
    pagination.pageIndex,
    pagination.pageSize,
    promptId,
  ]);

  const handleEmailClick = (emailId: string) => {
    // Update state and URL simultaneously for instant response
    setSelectedEmailId(emailId);
    setSelectedLinkedInProspect(null);
    setSelectedLinkedInCampaign(null);
    updateUrlWithEmailId(emailId);
  };

  const _clearSelectedEmail = () => {
    setSelectedEmailId(null);

    // Remove emailId from URL
    updateUrlWithEmailId(null);
  };

  const handleProspectClick = (prospect: Prospect) => {
    if (
      type === "campaign" &&
      (isActuallyLinkedInCampaign ||
        campaignTypeFilter === "linkedin" ||
        campaignTypeFilter === "all")
    ) {
      // Clear email state when clicking LinkedIn prospect
      setSelectedEmailId(null);
      setSelectedLinkedInProspect(prospect);

      // Clear emailId from URL when selecting LinkedIn prospect
      updateUrlWithEmailId(null);

      const findAndSetCampaign = (campaigns: LinkedInCampaign[]) => {
        const campaign = campaigns.find((c) => c._id === prospect.campaignId);
        if (campaign) {
          setSelectedLinkedInCampaign(campaign);
        }
      };

      if (linkedinCampaignEmails?.campaigns) {
        findAndSetCampaign(linkedinCampaignEmails.campaigns);
      } else if (allLinkedInMessages?.campaigns) {
        findAndSetCampaign(allLinkedInMessages.campaigns);
      }
    }
  };

  const getEmailCount = () => {
    if (type === "campaign") {
      if (id === "1") {
        // For "All Campaigns", filter counts based on campaign type filter
        if (campaignTypeFilter === "email") {
          return emailOfAllCampaigns?.count || 0;
        } else if (campaignTypeFilter === "linkedin") {
          return allLinkedInMessages?.totalCount || 0;
        } else {
          // For "all", combine email and LinkedIn counts
          return (
            (emailOfAllCampaigns?.count || 0) +
            (allLinkedInMessages?.totalCount || 0)
          );
        }
      } else if (isActuallyLinkedInCampaign) {
        return linkedinCampaignEmails?.totalCount || 0;
      } else {
        return campaignEmails?.count || 0;
      }
    } else if ((type === "sent" || type === "inbox") && id === "1") {
      return allSentEmails?.count || 0;
    } else if ((type === "sent" || type === "inbox") && id !== "1") {
      return otherEmails?.count || 0;
    }
    return 0;
  };

  const getTotalEmailCount = () => {
    if (type === "campaign") {
      if (id === "1") {
        // For "All Campaigns", filter counts based on campaign type filter
        if (campaignTypeFilter === "email") {
          return (
            emailOfAllCampaigns?.totalCount || emailOfAllCampaigns?.count || 0
          );
        } else if (campaignTypeFilter === "linkedin") {
          return allLinkedInMessages?.totalCount || 0;
        } else {
          // For "all", combine email and LinkedIn counts
          return (
            (emailOfAllCampaigns?.totalCount ||
              emailOfAllCampaigns?.count ||
              0) + (allLinkedInMessages?.totalCount || 0)
          );
        }
      } else if (isActuallyLinkedInCampaign) {
        return linkedinCampaignEmails?.prospects?.length || 0;
      } else {
        return campaignEmails?.totalCount || campaignEmails?.count || 0;
      }
    } else if ((type === "sent" || type === "inbox") && id === "1") {
      return allSentEmails?.totalCount || allSentEmails?.count || 0;
    } else if ((type === "sent" || type === "inbox") && id !== "1") {
      return otherEmails?.totalCount || otherEmails?.count || 0;
    }
    return 0;
  };

  const getFilteredEmailCount = () => {
    // Since we're now doing server-side search, the count from the API already reflects the filtered results
    return getEmailCount();
  };

  // Combined fetching state to show loading overlay during pagination
  const isFetchingEmails =
    isEmailOfAllCampaignsFetching ||
    isCampaignEmailsFetching ||
    isLinkedInCampaignEmailsFetching ||
    isAllSentEmailsFetching ||
    isOtherEmailsFetching;

  const renderEmailsList = () => {
    if (type === "campaign") {
      if (
        areCampaignEmailsLoading ||
        isEmailOfAllCampaignsLoading ||
        areLinkedInCampaignEmailsLoading ||
        isAllLinkedInMessagesLoading
      ) {
        return (
          <div className="mt-10 flex items-center justify-center">
            <Spinner />
          </div>
        );
      }

      // Handle all campaigns view
      if (id === "1") {
        const hasLinkedInMessages =
          allLinkedInMessages &&
          allLinkedInMessages.prospects &&
          allLinkedInMessages.prospects.length > 0;
        const hasEmails =
          emailOfAllCampaigns?.emails && emailOfAllCampaigns.emails.length > 0;

        return (
          <div>
            {(campaignTypeFilter === "all" ||
              campaignTypeFilter === "linkedin") &&
              hasLinkedInMessages && (
                <div className="mb-4">
                  {allLinkedInMessages.campaigns.map((campaign) => {
                    const campaignProspects =
                      allLinkedInMessages.prospects.filter(
                        (prospect) => prospect.campaignId === campaign._id,
                      );

                    if (campaignProspects.length === 0) {
                      return null;
                    }

                    return (
                      <LinkedInMessageList
                        key={`linkedin-all-${campaign._id}-${selectedLinkedInProspect?._id || "none"}`}
                        prospects={campaignProspects}
                        onProspectClick={handleProspectClick}
                        campaign={campaign}
                        showCampaignName
                        selectedProspectId={selectedLinkedInProspect?._id}
                      />
                    );
                  })}
                </div>
              )}

            {(campaignTypeFilter === "all" || campaignTypeFilter === "email") &&
              hasEmails && (
                <EmailList
                  emails={emailOfAllCampaigns?.emails || []}
                  onClickEmail={handleEmailClick}
                  selectedEmailId={selectedEmailId}
                />
              )}

            {((campaignTypeFilter === "linkedin" && !hasLinkedInMessages) ||
              (campaignTypeFilter === "email" && !hasEmails) ||
              (campaignTypeFilter === "all" &&
                !hasLinkedInMessages &&
                !hasEmails)) && (
              <div className="mt-10 flex items-center justify-center">
                <h1>No campaigns found</h1>
              </div>
            )}
          </div>
        );
      }

      // Handle single campaign view
      if (isActuallyLinkedInCampaign) {
        // Handle LinkedIn campaign
        if (!linkedinCampaignEmails?.prospects) {
          return (
            <div className="mt-10 flex items-center justify-center">
              <h1>No prospects found</h1>
            </div>
          );
        }

        if (linkedinCampaignEmails.prospects.length === 0) {
          return (
            <div className="mt-10 flex items-center justify-center">
              <h1>No prospects found</h1>
            </div>
          );
        }

        return (
          <LinkedInMessageList
            key={`linkedin-${id}-${selectedLinkedInProspect?._id || "none"}`}
            prospects={linkedinCampaignEmails.prospects}
            onProspectClick={handleProspectClick}
            campaign={linkedinCampaignEmails.campaigns?.find(
              (c) => c.reachPilotCampaignId === id,
            )}
            selectedProspectId={selectedLinkedInProspect?._id}
          />
        );
      } else {
        // Handle email campaign
        if (!campaignEmails?.emails || campaignEmails.emails.length === 0) {
          return (
            <div className="mt-10 flex items-center justify-center">
              <h1>No emails found</h1>
            </div>
          );
        }

        return (
          <EmailList
            emails={campaignEmails.emails}
            onClickEmail={handleEmailClick}
            selectedEmailId={selectedEmailId}
          />
        );
      }
    }

    // Handle inbox and sent views
    if (type === "inbox" || type === "sent") {
      if (allSentEmailsIsLoading || areOtherEmailsLoading) {
        return (
          <div className="mt-10 flex items-center justify-center">
            <Spinner />
          </div>
        );
      }

      const emails = id === "1" ? allSentEmails?.emails : otherEmails?.emails;

      if (!emails || emails.length === 0) {
        return (
          <div className="mt-10 flex items-center justify-center">
            <h1>No emails found</h1>
          </div>
        );
      }

      return (
        <EmailList
          emails={emails || []}
          onClickEmail={handleEmailClick}
          selectedEmailId={selectedEmailId}
        />
      );
    }
  };

  useEffect(() => {
    if (urlSentiments) {
      const sentimentOptions = isActuallyLinkedInCampaign
        ? linkedInSentimentSelectOptions
        : emailSentimentSelectOptionsWithAll;

      const sentimentOption = sentimentOptions.find(
        (option) => option.value === urlSentiments,
      );

      if (sentimentOption) {
        setSelectedSentiments([sentimentOption]);
      }
    }
  }, [isActuallyLinkedInCampaign, urlSentiments]);

  useEffect(() => {
    if (!urlSentiments) {
      return;
    }

    const sentimentOptions =
      campaignTypeFilter === "all"
        ? allSentimentSelectOptions
        : isActuallyLinkedInCampaign
          ? linkedInSentimentSelectOptions
          : allSentimentSelectOptions;

    const sentimentOption = sentimentOptions.find(
      (option) => option.value === urlSentiments,
    );

    if (
      sentimentOption &&
      selectedSentiments[0]?.value !== sentimentOption.value
    ) {
      setSelectedSentiments([sentimentOption]);
    }
  }, [
    urlSentiments,
    isActuallyLinkedInCampaign,
    campaignTypeFilter,
    selectedSentiments,
  ]);

  const handleSentimentChange = (value: string) => {
    const selectedOption = allSentimentSelectOptions.find(
      (option) => option.value === value,
    );
    if (!selectedOption) {
      return;
    }
    // Update URL and remove prompt_id when user manually changes filter
    const url = new URL(window.location.href);
    url.searchParams.set("sentiments", selectedOption.value);
    // Remove prompt_id when user manually changes the filter
    url.searchParams.delete("prompt_id");
    window.history.replaceState({}, "", url.toString());
    // That's it. Let useEffect below handle syncing state from URL.
  };

  return (
    <div className="flex w-full justify-between overflow-x-hidden">
      {/* Sidebar */}
      <div
        style={{ width: `${leftColumnWidth}px` }}
        ref={leftContainer}
        className="border-r">
        <div className="border-b border-zinc-800 p-4">
          <h1 className="text-xl font-bold text-white">Unibox</h1>
          <p className="text-xs text-zinc-400">
            All your campaign communication in one place.
          </p>
        </div>

        <UniboxList
          sections={sections}
          onItemClick={handleItemClick}
          handleSectionSelected={handleSectionSelected}
          onCampaignTypeFilterChange={setCampaignTypeFilter}
        />
      </div>

      <div
        className="h-screen w-1 cursor-col-resize bg-zinc-900 hover:bg-blue-500 active:bg-blue-600"
        onMouseDown={leftResizingStatus}></div>

      {/* Main Email List with Top Bar and Pagination */}
      <div
        style={{ width: `${middleColumnWidth}px` }}
        className="flex h-screen flex-col border-r">
        {/* Top Search Bar - Fixed at the top */}
        <div className="sticky top-0 z-10 px-0 pb-2">
          <div className="mx-3 my-4 flex items-center justify-between gap-2">
            <div className="w-[calc(100%-9rem)]">
              <h1 className="w-[90%] truncate text-xl font-bold text-white">
                {selectedCampaign}
              </h1>
              <p className="text-xs text-zinc-400">
                {searchQuery
                  ? `${getFilteredEmailCount()} of ${getTotalEmailCount()} messages`
                  : `${getEmailCount()} messages`}
              </p>
            </div>

            {type === "campaign" &&
            id === "1" &&
            campaignTypeFilter === "all" ? (
              // All Campaigns view with "All" tab - show combined sentiment options
              <Select
                value={selectedSentiments[0]?.value}
                onValueChange={handleSentimentChange}>
                <SelectTrigger className="border-foreground/20 h-8 w-36">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  {groupedSentimentSelectOptions?.map((group) => (
                    <SelectGroup key={group?.label}>
                      <SelectLabel>{group?.label}</SelectLabel>
                      {group?.options?.map((option) => (
                        <SelectItem
                          key={option?.value}
                          value={option?.value}
                          onClick={() => setSelectedSentiments([option])}>
                          <div className="flex items-center gap-2">
                            <div
                              className="h-2.5 w-2.5 shrink-0 rounded-full"
                              style={{ backgroundColor: option.dotColor }}
                            />
                            {option?.label}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  ))}
                </SelectContent>
              </Select>
            ) : type === "campaign" &&
              id === "1" &&
              campaignTypeFilter === "email" ? (
              // All Campaigns view with "Email" tab - show only email sentiment options
              <Select
                value={selectedSentiments[0]?.value}
                onValueChange={handleSentimentChange}>
                <SelectTrigger className="border-foreground/20 h-8 w-36">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  {emailSentimentSelectOptionsWithAll.map((option) => {
                    return (
                      <SelectItem
                        key={option.value}
                        value={option.value}
                        onClick={() => setSelectedSentiments([option])}>
                        <div className="flex items-center gap-2">
                          <div
                            className={cn("h-2.5 w-2.5 shrink-0 rounded-full")}
                            style={{ backgroundColor: option.dotColor }}
                          />
                          {option.label}
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            ) : type === "campaign" &&
              id === "1" &&
              campaignTypeFilter === "linkedin" ? (
              // All Campaigns view with "LinkedIn" tab - show only LinkedIn sentiment options
              <Select
                value={selectedSentiments[0]?.value}
                onValueChange={handleSentimentChange}>
                <SelectTrigger className="border-foreground/20 h-8 w-36">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  {linkedInSentimentSelectOptions.map((option) => {
                    return (
                      <SelectItem
                        key={option.value}
                        value={option.value}
                        onClick={() => setSelectedSentiments([option])}>
                        <div className="flex items-center gap-2">
                          <div
                            className={cn("h-2.5 w-2.5 shrink-0 rounded-full")}
                            style={{ backgroundColor: option.dotColor }}
                          />
                          {option.label}
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            ) : type === "campaign" && isActuallyLinkedInCampaign ? (
              // LinkedIn campaign view - show LinkedIn sentiment options
              <Select
                value={selectedSentiments[0]?.value}
                onValueChange={handleSentimentChange}>
                <SelectTrigger className="border-foreground/20 h-8 w-36">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  {linkedInSentimentSelectOptions.map((option) => {
                    return (
                      <SelectItem
                        key={option.value}
                        value={option.value}
                        onClick={() => setSelectedSentiments([option])}>
                        <div className="flex items-center gap-2">
                          <div
                            className={cn("h-2.5 w-2.5 shrink-0 rounded-full")}
                            style={{ backgroundColor: option.dotColor }}
                          />
                          {option.label}
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            ) : (
              // Email campaign view - show email sentiment options
              <Select
                value={selectedSentiments[0]?.value}
                onValueChange={handleSentimentChange}>
                <SelectTrigger className="border-foreground/20 h-8 w-36">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  {emailSentimentSelectOptionsWithAll.map((option) => {
                    return (
                      <SelectItem
                        key={option.value}
                        value={option.value}
                        onClick={() => setSelectedSentiments([option])}>
                        <div className="flex items-center gap-2">
                          <div
                            className={cn("h-2.5 w-2.5 shrink-0 rounded-full")}
                            style={{ backgroundColor: option.dotColor }}
                          />
                          {option.label}
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            )}
          </div>

          <div className="w-100 border-t border-zinc-800 px-2 pt-3">
            <div className="relative">
              <Input
                className="bg-muted h-8 border-none px-3 pr-8 text-sm"
                value={searchQuery}
                placeholder={
                  isActuallyLinkedInCampaign
                    ? "Search LinkedIn messages"
                    : "Search email"
                }
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                  type="button">
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Date Filter Section */}
          <div className="px-3 py-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <button
                  onClick={() => setIsDateFilterExpanded(!isDateFilterExpanded)}
                  className="flex items-center gap-2 text-sm font-medium text-zinc-300 transition-colors hover:text-white"
                  type="button">
                  <ChevronDownIcon
                    className={`h-4 w-4 transition-transform duration-200 ${
                      isDateFilterExpanded ? "rotate-180" : ""
                    }`}
                  />
                  <FunnelIcon className="h-4 w-4" />
                  Date Filters
                </button>
                {isDateFilterExpanded && (
                  <button
                    onClick={() => setDateFilter({})}
                    className="rounded-md border border-red-600 bg-red-800 px-3 py-1.5 text-xs font-medium text-red-200 transition-colors hover:border-red-500 hover:bg-red-700 hover:text-white"
                    type="button">
                    Reset All
                  </button>
                )}
              </div>

              {isDateFilterExpanded && (
                <div className="space-y-4">
                  {/* Sent Date Filters */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium text-zinc-300">
                        Sent Date
                      </label>
                      <button
                        onClick={() =>
                          setDateFilter((prev) => ({
                            ...prev,
                            sentFrom: "",
                            sentTo: "",
                          }))
                        }
                        className="rounded-md border border-zinc-600 bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-zinc-500 hover:bg-zinc-700 hover:text-white"
                        type="button">
                        Reset
                      </button>
                    </div>
                    <div className="flex gap-3">
                      <div className="space-y-1">
                        <label className="text-xs text-zinc-500">From</label>
                        <Input
                          type="date"
                          value={dateFilter.sentFrom || ""}
                          onChange={(e) =>
                            setDateFilter((prev) => ({
                              ...prev,
                              sentFrom: e.target.value,
                            }))
                          }
                          className="h-8 w-[140px] border-zinc-700 bg-zinc-900 px-2 text-xs text-zinc-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 [&::-webkit-calendar-picker-indicator]:ml-auto [&::-webkit-calendar-picker-indicator]:cursor-pointer"
                          style={{ colorScheme: "dark" }}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs text-zinc-500">To</label>
                        <Input
                          type="date"
                          value={dateFilter.sentTo || ""}
                          onChange={(e) =>
                            setDateFilter((prev) => ({
                              ...prev,
                              sentTo: e.target.value,
                            }))
                          }
                          className="h-8 w-[140px] border-zinc-700 bg-zinc-900 px-2 text-xs text-zinc-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 [&::-webkit-calendar-picker-indicator]:ml-auto [&::-webkit-calendar-picker-indicator]:cursor-pointer"
                          style={{ colorScheme: "dark" }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Received Date Filters */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium text-zinc-300">
                        Received Date
                      </label>
                      <button
                        onClick={() =>
                          setDateFilter((prev) => ({
                            ...prev,
                            receivedFrom: "",
                            receivedTo: "",
                          }))
                        }
                        className="rounded-md border border-zinc-600 bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-zinc-500 hover:bg-zinc-700 hover:text-white"
                        type="button">
                        Reset
                      </button>
                    </div>
                    <div className="flex gap-3">
                      <div className="space-y-1">
                        <label className="text-xs text-zinc-500">From</label>
                        <Input
                          type="date"
                          value={dateFilter.receivedFrom || ""}
                          onChange={(e) =>
                            setDateFilter((prev) => ({
                              ...prev,
                              receivedFrom: e.target.value,
                            }))
                          }
                          className="h-8 w-[140px] border-zinc-700 bg-zinc-900 px-2 text-xs text-zinc-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 [&::-webkit-calendar-picker-indicator]:ml-auto [&::-webkit-calendar-picker-indicator]:cursor-pointer"
                          style={{ colorScheme: "dark" }}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs text-zinc-500">To</label>
                        <Input
                          type="date"
                          value={dateFilter.receivedTo || ""}
                          onChange={(e) =>
                            setDateFilter((prev) => ({
                              ...prev,
                              receivedTo: e.target.value,
                            }))
                          }
                          className="h-8 w-[140px] border-zinc-700 bg-zinc-900 px-2 text-xs text-zinc-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 [&::-webkit-calendar-picker-indicator]:ml-auto [&::-webkit-calendar-picker-indicator]:cursor-pointer"
                          style={{ colorScheme: "dark" }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Scrollable Email List */}
        <div className="relative flex-1 overflow-hidden">
          <div
            className={`h-full overflow-y-auto ${emailListStyles.no_scrollbar}`}>
            {renderEmailsList()}{" "}
            {/* Function that renders the list of emails */}
          </div>

          {/* Loading overlay during pagination */}
          {isFetchingEmails &&
            !areCampaignEmailsLoading &&
            !isEmailOfAllCampaignsLoading &&
            !areLinkedInCampaignEmailsLoading &&
            !allSentEmailsIsLoading &&
            !areOtherEmailsLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-zinc-950/60 backdrop-blur-[2px]">
                <Spinner />
              </div>
            )}
        </div>

        {/* Pagination - Fixed at the bottom */}
        <div className="sticky bottom-0 z-10">
          <Pagination
            currentPage={pagination.pageIndex + 1}
            totalPages={pagination.totalPages}
            onPageChange={(pageNumber) => {
              setPagination((prev) => {
                return {
                  ...prev,
                  pageIndex: pageNumber - 1,
                };
              });
            }}
            pageSize={pagination.pageSize}
            totalRecords={getEmailCount()}
          />
        </div>
      </div>

      <div
        className="h-screen w-1 cursor-col-resize hover:bg-blue-500 active:bg-blue-600"
        onMouseDown={middleResizingStatus}></div>
      <div className="flex-1 overflow-hidden bg-zinc-950">
        {type === "campaign" &&
        (isActuallyLinkedInCampaign ||
          ((campaignTypeFilter == "linkedin" || campaignTypeFilter === "all") &&
            selectedLinkedInProspect)) ? (
          // Show LinkedIn details for LinkedIn campaigns
          <EmailView
            emailId={null}
            linkedinProspect={selectedLinkedInProspect}
            linkedinCampaign={selectedLinkedInCampaign}
            isLinkedIn={true}
            currentCampaignId={id}
            currentCampaignType={linkedinCampaignType || "linkedin"}
          />
        ) : (
          // Show Email details for email campaigns
          <EmailView
            emailId={selectedEmailId}
            linkedinProspect={null}
            linkedinCampaign={null}
            isLinkedIn={false}
            currentCampaignId={id}
            currentCampaignType={linkedinCampaignType || "email"}
          />
        )}
      </div>
    </div>
  );
};
