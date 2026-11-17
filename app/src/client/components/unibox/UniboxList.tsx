import React, {
  ForwardRefExoticComponent,
  RefAttributes,
  SVGProps,
  useState,
  useEffect,
} from "react";
import { Badge } from "../ui/badge";
import { cn } from "@/client/utils/cn";
import {
  Search,
  Inbox,
  Mail,
  SendIcon,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { IconType } from "react-icons";
import { useSearchParams } from "next/navigation";
import { Spinner } from "../ui/spinner";

type Icon =
  | ForwardRefExoticComponent<
      Omit<SVGProps<SVGSVGElement>, "ref"> & {
        title?: string;
        titleId?: string;
      } & RefAttributes<SVGSVGElement>
    >
  | IconType;
type Filter = {
  id: string;
  label: string;
  type?: string;
  status?: string;
};

type Section = {
  title: string;
  filters: Filter[];
  dbKey: string;
  icon: Icon;
  isLoading: boolean;
};

type UniboxListProps = {
  sections: Section[];
  onItemClick: (dbKey: string, value: Filter) => void;
  handleSectionSelected?: (section: Section) => void;
  onCampaignTypeFilterChange?: (filter: "all" | "email" | "linkedin") => void;
};

const UniboxList: React.FC<UniboxListProps> = ({
  sections,
  onItemClick,
  handleSectionSelected: _handleSectionSelected,
  onCampaignTypeFilterChange,
}) => {
  const searchParams = useSearchParams();

  const id = searchParams?.get("id");
  const type = searchParams?.get("type");

  const [searchQueries, setSearchQueries] = useState<Record<string, string>>(
    {},
  );
  const [expandedSections, setExpandedSections] = useState<
    Record<string, boolean>
  >({
    Campaigns: true,
    Inboxes: false,
    Sent: false,
  });
  const [campaignTypeFilter, setCampaignTypeFilter] = useState<
    "all" | "email" | "linkedin"
  >("all");
  const [selectedFilters, setSelectedFilters] = useState<
    Record<string, string>
  >({});

  // Campaign type filter
  const campaignTypeFilters = [
    {
      key: "all" as const,
      label: "All",
      bgColor:
        "bg-[radial-gradient(circle_at_30%_20%,rgba(25,25,28,0.95),rgba(12,12,14,0.98))] shadow-[0_6px_12px_rgba(0,0,0,0.5)] backdrop-blur-[8px]",
      activeBgColor:
        "bg-[radial-gradient(circle_at_30%_20%,rgba(50,50,55,0.95),rgba(35,35,40,0.98))] shadow-[0_8px_16px_rgba(0,0,0,0.7)] backdrop-blur-[10px]",
      hoverColor: "hover:shadow-[0_8px_14px_rgba(0,0,0,0.6)]",
    },
    {
      key: "email" as const,
      label: "Email",
      bgColor:
        "bg-[radial-gradient(circle_at_30%_20%,rgba(25,25,28,0.95),rgba(12,12,14,0.98))] shadow-[0_6px_12px_rgba(0,0,0,0.5)] backdrop-blur-[8px]",
      activeBgColor:
        "bg-[radial-gradient(circle_at_30%_20%,rgba(50,50,55,0.95),rgba(35,35,40,0.98))] shadow-[0_8px_16px_rgba(0,0,0,0.7)] backdrop-blur-[10px]",
      hoverColor: "hover:shadow-[0_8px_14px_rgba(0,0,0,0.6)]",
    },
    {
      key: "linkedin" as const,
      label: "LinkedIn",
      bgColor:
        "bg-[radial-gradient(circle_at_30%_20%,rgba(25,25,28,0.95),rgba(12,12,14,0.98))] shadow-[0_6px_12px_rgba(0,0,0,0.5)] backdrop-blur-[8px]",
      activeBgColor:
        "bg-[radial-gradient(circle_at_30%_20%,rgba(50,50,55,0.95),rgba(35,35,40,0.98))] shadow-[0_8px_16px_rgba(0,0,0,0.7)] backdrop-blur-[10px]",
      hoverColor: "hover:shadow-[0_8px_14px_rgba(0,0,0,0.6)]",
      type: "linkedin",
    },
  ];

  // Reset campaign type filter when switching away from campaigns
  useEffect(() => {
    if (type !== "campaign") {
      setCampaignTypeFilter("all");
    }
  }, [type]);

  // Notify parent component about campaign type filter changes
  useEffect(() => {
    if (onCampaignTypeFilterChange) {
      onCampaignTypeFilterChange(campaignTypeFilter);
    }
  }, [campaignTypeFilter, onCampaignTypeFilterChange]);

  // Update selectedFilters based on URL parameters
  useEffect(() => {
    if (type && id) {
      setSelectedFilters((prev) => ({
        ...prev,
        [type]: id,
      }));
    }
  }, [type, id]);

  const handleItemClick = (dbKey: string, value: Filter) => {
    onItemClick(dbKey, value);
    setSelectedFilters(() => {
      return {
        [dbKey]: value.id,
      };
    });
  };

  const toggleSection = (sectionTitle: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [sectionTitle]: !prev[sectionTitle],
    }));
  };

  const getCampaignTypeLabel = (campaignType?: string) => {
    if (campaignType?.toLocaleLowerCase()?.includes("linkedin")) {
      return "LinkedIn";
    } else if (campaignType === "Email") {
      return "Email";
    }
    return "Email";
  };

  const getCampaignTypeBadgeColor = (campaignType?: string) => {
    if (campaignType === "LinkedIn") {
      return "purple";
    }
    return "black";
  };

  const filterCampaignsByType = (filters: Filter[]) => {
    if (campaignTypeFilter === "all") {
      return filters;
    }

    return filters.filter((filter) => {
      if (filter.id === "1") {
        return true;
      }

      if (campaignTypeFilter === "email") {
        return (
          !filter.type ||
          filter.type === "Email" ||
          !filter.type.toLowerCase().includes("linkedin")
        );
      } else if (campaignTypeFilter === "linkedin") {
        return filter.type
          ? filter.type.toLowerCase().includes("linkedin")
          : null;
      }

      return true;
    });
  };

  const getSectionIcon = (dbKey: string) => {
    switch (dbKey) {
      case "campaign":
        return "🚀";
      case "inbox":
        return "📥";
      case "sent":
        return "📤";
      default:
        return "📁";
    }
  };

  const badgeColor = getCampaignTypeBadgeColor(campaignTypeFilter);

  return (
    <div className="h-[calc(100svh-80px)] w-full basis-1/6 overflow-y-auto px-4 py-3">
      {sections.map((section) => {
        const searchFilteredItems = section.filters.filter((filter) =>
          filter.label
            .toLowerCase()
            .includes(searchQueries[section.title]?.toLowerCase() || ""),
        );

        const filteredItems =
          section.dbKey === "campaign"
            ? filterCampaignsByType(searchFilteredItems)
            : searchFilteredItems;

        const isExpanded = expandedSections[section.title];

        return (
          <div key={section.title} className="mb-6">
            {/* Section Header */}
            <div
              className="flex w-full cursor-pointer items-center justify-between rounded-lg bg-zinc-800/50 p-3 transition-all hover:bg-zinc-800/70"
              onClick={() => toggleSection(section.title)}>
              <div className="flex items-center gap-3">
                <span className="text-lg">{getSectionIcon(section.dbKey)}</span>
                <h2 className="text-base font-semibold text-white">
                  {section.title}
                </h2>
                <span className="rounded-full bg-zinc-700 px-2 py-0.5 text-xs text-zinc-300">
                  {filteredItems.length}
                </span>
              </div>
              {isExpanded ? (
                <ChevronDown className="h-4 w-4 text-zinc-400" />
              ) : (
                <ChevronRight className="h-4 w-4 text-zinc-400" />
              )}
            </div>

            {/* Section Content */}
            {isExpanded && (
              <div className="mt-3 space-y-3">
                {section.isLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Spinner size="md" className="text-zinc-400" />
                  </div>
                ) : (
                  <>
                    {/* Search Input */}
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                      <input
                        type="text"
                        value={searchQueries[section.title] || ""}
                        className="w-full rounded-lg border border-zinc-700 bg-zinc-900/80 py-2.5 pl-10 pr-4 text-sm text-zinc-200 placeholder:text-zinc-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/20"
                        placeholder={
                          section.dbKey === "campaign"
                            ? "Search campaigns..."
                            : `Search ${section.title.toLowerCase()}...`
                        }
                        onChange={(e) =>
                          setSearchQueries({
                            ...searchQueries,
                            [section.title]: e.target.value,
                          })
                        }
                      />
                    </div>

                    {/* Campaign Type Filter */}
                    {section.dbKey === "campaign" && (
                      <div className="mb-6 flex gap-2">
                        {campaignTypeFilters.map((filter) => (
                          <button
                            key={filter.key}
                            onClick={() => setCampaignTypeFilter(filter.key)}
                            className={`flex-1 rounded-lg border px-3 py-2 text-xs font-medium transition-all duration-300 ${
                              campaignTypeFilter === filter.key
                                ? `${filter.activeBgColor} border-white/[0.12] text-white/95`
                                : `${filter.bgColor} text-white/70 ${filter.hoverColor} border-white/[0.03] hover:border-white/[0.06] hover:text-white/90`
                            }`}>
                            {filter.label}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Items List */}
                    <div className="space-y-2">
                      {(() => {
                        // For campaigns, check if there are any actual campaigns (excluding "All Campaigns")
                        const hasActualCampaigns =
                          section.dbKey === "campaign"
                            ? filteredItems.some((item) => item.id !== "1")
                            : filteredItems.length > 0;

                        if (!hasActualCampaigns) {
                          return (
                            <div className="py-6 text-center text-sm text-zinc-500">
                              {section.dbKey === "campaign" &&
                              campaignTypeFilter !== "all" ? (
                                <div className="space-y-1">
                                  <p>No {campaignTypeFilter} campaigns found</p>
                                  <p className="text-xs text-zinc-600">
                                    Try switching to "All" or check other
                                    campaign types
                                  </p>
                                </div>
                              ) : (
                                `No ${section.title.toLowerCase()} found`
                              )}
                            </div>
                          );
                        }

                        return filteredItems.map((item) => {
                          const isSelected =
                            selectedFilters[section.dbKey] === item.id ||
                            (id === item.id && section.dbKey === type);

                          return (
                            <div
                              key={`${section.title}-${item.label}`}
                              className={`group cursor-pointer rounded-xl border transition-all duration-300 ${
                                isSelected
                                  ? "border-white/[0.12] bg-[radial-gradient(circle_at_30%_20%,rgba(50,50,55,0.95),rgba(35,35,40,0.98))] shadow-[0_12px_25px_rgba(0,0,0,0.8)] backdrop-blur-[10px]"
                                  : "border-white/[0.03] bg-[radial-gradient(circle_at_30%_20%,rgba(25,25,28,0.95),rgba(12,12,14,0.98))] shadow-[0_8px_15px_rgba(0,0,0,0.6)] backdrop-blur-[8px] hover:border-white/[0.06] hover:shadow-[0_10px_20px_rgba(0,0,0,0.7)]"
                              }`}
                              onClick={() =>
                                handleItemClick(section.dbKey, item)
                              }>
                              <div className="flex items-center gap-3 p-4">
                                {/* Icon */}
                                <div
                                  className={`flex h-10 w-10 items-center justify-center rounded-lg shadow-[0_6px_15px_rgba(0,0,0,0.5)] transition-all duration-300 ${
                                    isSelected
                                      ? "bg-[#1a1a1ff2] shadow-[0_8px_20px_rgba(0,0,0,0.7)]"
                                      : "bg-[#0d0d0ff2] shadow-[0_6px_15px_rgba(0,0,0,0.5)] group-hover:shadow-[0_8px_18px_rgba(0,0,0,0.6)]"
                                  }`}>
                                  {section.dbKey === "inbox" &&
                                    item.id === "1" && (
                                      <Inbox className="h-5 w-5 text-white" />
                                    )}
                                  {section.dbKey === "inbox" &&
                                    item.id !== "1" && (
                                      <Mail className="h-5 w-5 text-white" />
                                    )}
                                  {section.dbKey === "sent" && (
                                    <SendIcon className="h-5 w-5 text-white" />
                                  )}
                                  {section.dbKey === "campaign" && (
                                    <div className="h-5 w-5 rounded-full bg-gradient-to-br from-white/30 to-white/10" />
                                  )}
                                </div>

                                {/* Content */}
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center justify-between gap-2">
                                    <h4 className="break-all text-sm font-semibold text-white/95 drop-shadow-[0_1px_2px_rgba(0,0,0,0.3)]">
                                      {item.label}
                                    </h4>
                                    {section.dbKey === "campaign" &&
                                      item.id !== "1" &&
                                      campaignTypeFilter === "all" && (
                                        <Badge
                                          className={cn(
                                            "rounded-full bg-black px-2 text-[10px] uppercase text-white hover:bg-black",
                                            {
                                              "bg-purple-800 hover:bg-purple-800":
                                                badgeColor === "purple",
                                            },
                                          )}>
                                          {getCampaignTypeLabel(item.type)}
                                        </Badge>
                                      )}
                                  </div>
                                </div>

                                {/* Selection Indicator */}
                                {isSelected && (
                                  <div className="h-2.5 w-2.5 rounded-full bg-white/70 shadow-[0_2px_4px_rgba(0,0,0,0.3)]" />
                                )}
                              </div>
                            </div>
                          );
                        });
                      })()}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default UniboxList;
