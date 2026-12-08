"use client";

import React, { useState, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { campaignApi } from "@/client/api/query-keys/campaign";
import { TitleHeader } from "@/client/components/common/TitleHeader";
import { Button } from "@/client/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { CampaignDetailedStats } from "@/client/components/campaigns/campaign-detailed-stats/CampaignDetailedStats";
import { cn } from "@/client/utils/cn";
import { PromptPerformance } from "@/client/components/campaigns/campaign-detailed-stats/PromptPerformance";
import dayjs from "@/common/utils/dayjs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/client/components/ui/dropdown-menu";
import { Calendar, ChevronDown, Mail } from "lucide-react";
import apiClient from "@/client/services/api";
import dynamic from "next/dynamic";
import InfoCard from "@/client/components/analytics/InfoCard";

const Chart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[400px] w-full items-center justify-center">
      <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-zinc-300 border-t-white"></div>
    </div>
  ),
});

interface CampaignDetailedStatsPageProps {
  params: Promise<{
    campaignId: string;
  }>;
}

interface ActivityCountData {
  day: string;
  open_count: number;
  link_click_count: number;
  reply_count: number;
  schedule_count: number;
  send_count: number;
}

interface EmailPromptAnalyticsData {
  summary: {
    totalMessagesSent: number;
    totalReplies: number;
    totalPositiveReplies: number;
    totalNegativeReplies: number;
    overallReplyRate: string;
  };
  promptAnalytics: Array<{
    promptId: string;
    promptName: string;
    TotalMessageSent: string;
    totalreplied: string;
    positiveReplies: string;
    negativeReplies: string;
    neutralReplies: string;
    prospectsCount: string;
  }>;
}

export default function CampaignDetailedStatsPage({
  params,
}: CampaignDetailedStatsPageProps) {
  const { campaignId } = React.use(params);

  // State to manage active tab
  const [activeTab, setActiveTab] = useState<"details" | "ab-test">("details");

  // State for email stats filter
  const [filter, setFilter] = useState<string>("last7days");
  const [filterLabel, setFilterLabel] = useState<string>("Last 7 Days");

  const getDateRange = useCallback((filter: string) => {
    const currentDate = dayjs().utc();
    switch (filter) {
      case "last7days":
        return {
          startDate: currentDate.subtract(7, "days").toISOString(),
          endDate: currentDate.toISOString(),
        };
      case "last30days":
        return {
          startDate: currentDate.subtract(30, "days").toISOString(),
          endDate: currentDate.toISOString(),
        };
      case "last3months":
        return {
          startDate: currentDate.subtract(3, "months").toISOString(),
          endDate: currentDate.toISOString(),
        };
      case "last6months":
        return {
          startDate: currentDate.subtract(6, "months").toISOString(),
          endDate: currentDate.toISOString(),
        };
      case "thisyear":
      default:
        return {
          startDate: currentDate.startOf("year").toISOString(),
          endDate: currentDate.toISOString(),
        };
    }
  }, []);

  const applyFilter = useCallback((filter: string, label: string) => {
    setFilter(filter);
    setFilterLabel(label);
  }, []);

  const {
    data: campaign,
    isLoading: campaignLoading,
    error: campaignError,
  } = useQuery(campaignApi.single(campaignId));
  const { data: ecs, isLoading: ecsLoading } = useQuery(
    campaignApi.enhancedStatsSingle(campaignId),
  );

  // Get email prompt analytics data
  const {
    data: promptAnalyticsData,
    isLoading: promptAnalyticsLoading,
    error: promptAnalyticsError,
  } = useQuery<EmailPromptAnalyticsData>({
    queryKey: ["email-prompt-analytics", campaignId],
    queryFn: async () => {
      const response = await apiClient.get(
        `/campaigns/${campaignId}/email-prompt-analytics`,
      );
      // Ensure we always return a valid object structure
      const data =
        (response as { data?: EmailPromptAnalyticsData })?.data || response;
      return data as EmailPromptAnalyticsData;
    },
    enabled: !!campaignId && activeTab === "ab-test",
  });

  // Get activity count data for the chart
  const {
    data: activityCountData,
    isLoading: activityCountLoading,
    error: activityCountError,
    refetch: _refetchActivityCount,
  } = useQuery<ActivityCountData[]>({
    queryKey: ["activityCount", campaignId, filter],
    queryFn: async () => {
      try {
        const { startDate, endDate } = getDateRange(filter);
        const response = await apiClient.post(
          `/campaigns/${campaignId}/activityCount`,
          { startDate, endDate },
        );

        // Handle different response structures
        if (Array.isArray(response)) {
          return response as ActivityCountData[];
        } else if (
          response &&
          typeof response === "object" &&
          "data" in response
        ) {
          return (response as { data: ActivityCountData[] }).data;
        } else {
          return [];
        }
      } catch (error) {
        throw error;
      }
    },
    enabled: !!campaignId,
  });

  // Aggregate data by month for longer periods (same as dashboard)
  const aggregateDataByMonth = React.useCallback(
    (data: ActivityCountData[]) => {
      const aggregated: { [key: string]: ActivityCountData } = {};
      data.forEach((item) => {
        const date = new Date(item.day);
        const month = date.toLocaleString("default", {
          month: "long",
          year: "numeric",
        });
        if (!aggregated[month]) {
          aggregated[month] = {
            day: month,
            schedule_count: 0,
            send_count: 0,
            open_count: 0,
            link_click_count: 0,
            reply_count: 0,
          };
        }
        aggregated[month].schedule_count += item.schedule_count;
        aggregated[month].send_count += item.send_count;
        aggregated[month].open_count += item.open_count;
        aggregated[month].link_click_count += item.link_click_count;
        aggregated[month].reply_count += item.reply_count;
      });

      return Object.values(aggregated);
    },
    [],
  );

  // Process data for chart (same as dashboard)
  const processedData = React.useMemo(() => {
    const data = activityCountData || [];

    const result =
      filter === "thisyear" ||
      filter === "last6months" ||
      filter === "last3months"
        ? aggregateDataByMonth(data)
        : data;

    return result;
  }, [activityCountData, filter, aggregateDataByMonth]);

  // Chart options and data preparation
  const chartOptions = React.useMemo(
    () => ({
      chart: {
        type: "area" as const,
        stacked: true,
        height: 400,
        toolbar: {
          show: false,
        },
      },
      dataLabels: {
        enabled: false,
      },
      stroke: {
        curve: "smooth" as const,
        width: 2,
      },
      fill: {
        type: "solid" as const,
        opacity: 1,
      },
      xaxis: {
        categories: processedData.map((item) => item.day),
        labels: {
          rotate: -45,
          style: {
            colors: "white",
          },
          formatter: (value: string) => value,
        },
      },
      yaxis: {
        labels: {
          style: {
            colors: "white",
          },
        },
      },
      tooltip: {
        theme: "dark" as const,
        style: {
          fontSize: "14px",
        },
        marker: {
          show: true,
        },
        followCursor: true,
      },
      legend: {
        position: "top" as const,
        horizontalAlign: "right" as const,
        labels: {
          colors: "#a1a1aa",
        },
        markers: {
          strokeWidth: 0,
          offsetX: -3,
        },
        itemMargin: {
          horizontal: 8,
        },
      },
      grid: {
        borderColor: "#2a2a2c",
        strokeDashArray: 4,
      },
      colors: ["#3b82f6", "#eab308", "#3b82f6", "#a855f7"],
    }),
    [processedData],
  );

  const chartSeries = React.useMemo(() => {
    const sent = processedData.map((item) => item.send_count);
    const opened = processedData.map((item) => item.open_count);
    const clicked = processedData.map((item) => item.link_click_count);
    const replied = processedData.map((item) => item.reply_count);

    return [
      { name: "Sent", data: sent, color: "#3b82f6" },
      { name: "Opened", data: opened, color: "#eab308" },
      { name: "Clicked", data: clicked, color: "#3b82f6" },
      { name: "Replied", data: replied, color: "#a855f7" },
    ];
  }, [processedData]);

  // Show loading spinner while data is being fetched
  if (campaignLoading || ecsLoading) {
    return (
      <div className="mx-auto pb-24">
        <div className="mx-auto w-[80%] max-w-7xl px-5">
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-zinc-300 border-t-white"></div>
              <p className="text-zinc-400">Loading campaign details...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Show error state only after loading is complete and no campaign was found
  if (!campaign || campaignError) {
    return (
      <div className="mx-auto pb-24">
        <div className="mx-auto w-[80%] max-w-7xl px-5">
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <h2 className="mb-4 text-2xl font-semibold text-white">
                Campaign not found
              </h2>
              <p className="mb-6 text-zinc-400">
                The campaign you're looking for doesn't exist.
              </p>
              <Link href="/">
                <Button>
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Dashboard
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto pb-24">
      <div className="mx-auto max-w-7xl px-5">
        <TitleHeader
          title={`Campaign Analytics: ${campaign.name}`}
          subtext="Detailed campaign performance and workflow statistics"
          className="!bg-opacity-10 backdrop-blur-sm"
          isLine={false}
          titleClassName="text-gradient-up"
          subtextClassName="text-white"
        />
      </div>

      {/* Email Performance Analytics Section */}
      <div className="mx-auto w-[90%] max-w-7xl px-5">
        <div className="mb-8 p-6">
          <div className="mb-6">
            <div className="mb-4 flex items-start justify-between">
              <div>
                <h2 className="mb-2 text-xl font-semibold text-white">
                  Email Campaign Performance Analytics
                </h2>
                <p className="max-w-2xl text-sm text-zinc-400">
                  Track your email campaign performance over time.
                </p>
              </div>
              <div className="flex items-center space-x-3">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
                      className="flex h-auto min-w-36 items-center justify-between gap-0 rounded-full border border-zinc-800 bg-zinc-900 px-4 py-1.5 text-xs text-white hover:bg-zinc-900 hover:text-white focus-visible:shadow-none">
                      <Calendar className="mr-2 h-3.5 w-3.5 text-zinc-400" />
                      {filterLabel}
                      <ChevronDown className="ml-2 h-3.5 w-3.5 text-zinc-400" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="z-50 mt-1 w-full min-w-36 rounded-lg border border-zinc-800 bg-zinc-900 px-0 shadow-lg">
                    {[
                      { id: "last7days", label: "Last 7 Days" },
                      { id: "last30days", label: "Last 30 Days" },
                      { id: "last3months", label: "Last 3 Months" },
                      { id: "last6months", label: "Last 6 Months" },
                      { id: "thisyear", label: "This Year" },
                    ].map(({ id, label }) => (
                      <DropdownMenuItem
                        className={`w-full cursor-pointer rounded-none px-4 py-2 text-left text-xs text-zinc-400 hover:!bg-zinc-800 hover:!text-zinc-400 ${
                          filter === id
                            ? "!bg-zinc-800 !text-white hover:!text-white"
                            : ""
                        }`}
                        key={id}
                        onClick={() => applyFilter(id, label)}>
                        {label}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </div>

          {/* Email Performance Summary Cards */}
          {activityCountLoading ? (
            <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
              <InfoCard
                infoCardsData={[
                  {
                    label: "Total Sent",
                    value: "--",
                    color: "text-blue-500",
                    icon: Mail,
                  },
                  {
                    label: "Open Rate",
                    value: "--",
                    color: "text-yellow-500",
                    icon: Mail,
                  },
                  {
                    label: "Click Rate",
                    value: "--",
                    color: "text-[#3b82f6]",
                    icon: Mail,
                  },
                  {
                    label: "Reply Rate",
                    value: "--",
                    color: "text-purple-500",
                    icon: Mail,
                  },
                ]}
                filter={filter}
              />
            </div>
          ) : (
            <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
              <InfoCard
                infoCardsData={(() => {
                  // Calculate totals from all days
                  const totals = activityCountData?.reduce(
                    (acc, day) => ({
                      sent: acc.sent + day.send_count,
                      opened: acc.opened + day.open_count,
                      replied: acc.replied + day.reply_count,
                      clicked: acc.clicked + day.link_click_count,
                    }),
                    { sent: 0, opened: 0, replied: 0, clicked: 0 },
                  ) || { sent: 0, opened: 0, replied: 0, clicked: 0 };

                  // Calculate rates
                  const openRate =
                    totals.sent > 0 ? (totals.opened / totals.sent) * 100 : 0;
                  const clickRate =
                    totals.sent > 0 ? (totals.clicked / totals.sent) * 100 : 0;
                  const replyRate =
                    totals.sent > 0 ? (totals.replied / totals.sent) * 100 : 0;

                  return [
                    {
                      label: "Total Sent",
                      value: totals.sent.toString(),
                      color: "text-blue-500",
                      icon: Mail,
                      count: totals.sent,
                    },
                    {
                      label: "Opens",
                      value: `${openRate}%`,
                      color: "text-yellow-500",
                      icon: Mail,
                      count: totals.opened,
                      rate: openRate,
                    },
                    {
                      label: "Clicks",
                      value: `${clickRate}%`,
                      color: "text-[#3b82f6]",
                      icon: Mail,
                      count: totals.clicked,
                      rate: clickRate,
                    },
                    {
                      label: "Replies",
                      value: `${replyRate}%`,
                      color: "text-purple-500",
                      icon: Mail,
                      count: totals.replied,
                      rate: replyRate,
                    },
                  ];
                })()}
                filter={filter}
              />
            </div>
          )}

          {/* Email Performance Chart */}
          {activityCountLoading ? (
            <div className="relative mb-8 mt-8 h-full rounded-xl border border-zinc-900 bg-[radial-gradient(circle_at_20%_30%,rgba(25,25,28,0.85),rgba(12,12,14,0.98))] p-4">
              <h3 className="absolute left-4 top-[18px] text-base font-medium text-white">
                Email Campaign Performance
              </h3>
              <div className="flex h-[400px] items-center justify-center">
                <div className="text-center">
                  <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-zinc-300 border-t-white"></div>
                  <p className="text-zinc-400">Loading chart data...</p>
                </div>
              </div>
            </div>
          ) : activityCountError ? (
            <div className="relative mb-8 mt-8 h-full rounded-xl border border-zinc-900 bg-[radial-gradient(circle_at_20%_30%,rgba(25,25,28,0.85),rgba(12,12,14,0.98))] p-4">
              <h3 className="absolute left-4 top-[18px] text-base font-medium text-white">
                Email Campaign Performance
              </h3>
              <div className="flex h-[400px] items-center justify-center">
                <div className="text-center">
                  <p className="text-red-400">Error loading chart data</p>
                  <p className="mt-2 text-sm text-zinc-500">
                    {activityCountError?.message ||
                      "Please try refreshing the page"}
                  </p>
                  <button
                    onClick={() => window.location.reload()}
                    className="mt-4 rounded bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700">
                    Refresh Page
                  </button>
                </div>
              </div>
            </div>
          ) : !processedData || processedData.length === 0 ? (
            <div className="relative mb-8 mt-8 h-full rounded-xl border border-zinc-900 bg-[radial-gradient(circle_at_20%_30%,rgba(25,25,28,0.85),rgba(12,12,14,0.98))] p-4">
              <h3 className="absolute left-4 top-[18px] text-base font-medium text-white">
                Email Campaign Performance
              </h3>
              <div className="flex h-[400px] items-center justify-center">
                <div className="text-center">
                  <p className="text-zinc-400">
                    No data available for the selected period
                  </p>
                  <p className="mt-2 text-sm text-zinc-500">
                    Try selecting a different time range
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="relative mb-8 mt-8 h-full rounded-xl border border-zinc-900 bg-[radial-gradient(circle_at_20%_30%,rgba(25,25,28,0.85),rgba(12,12,14,0.98))] px-4 pb-4 pt-11">
              <h3 className="absolute left-8 top-[7px] text-base font-medium text-white">
                Email Campaign Performance
              </h3>
              <Chart
                options={chartOptions}
                series={chartSeries}
                type="area"
                height={400}
              />
            </div>
          )}
        </div>
      </div>

      {/* Main Content Tabs - More Prominent */}
      <div className="mx-auto w-[90%] max-w-7xl px-5">
        <div className="p-6">
          <div className="mb-6">
            <div className="mb-4">
              <h2 className="mb-2 text-xl font-semibold text-white">
                Campaign Analysis
              </h2>
              <p className="max-w-3xl text-sm text-zinc-400">
                Deep dive into your campaign performance with detailed analytics
                and A/B testing results.
              </p>
            </div>

            {/* Tab Navigation with Better Descriptions */}
            <div className="">
              <nav
                className="inline-flex rounded-xl border border-zinc-600"
                aria-label="Tabs">
                <button
                  onClick={() => setActiveTab("details")}
                  className={cn(
                    "whitespace-nowrap rounded-xl px-8 py-2 text-xs font-medium transition-colors",
                    activeTab === "details"
                      ? "bg-zinc-800 text-blue-400 shadow"
                      : "text-zinc-400 hover:border-zinc-400 hover:text-zinc-200",
                  )}>
                  <div className="flex items-center space-x-2">
                    <span>📊</span>
                    <p className={cn("text-lg")}>Campaign Details</p>
                  </div>
                  <p className="mt-0.5 text-sm text-zinc-500">
                    Workflow stats & performance
                  </p>
                </button>

                <button
                  onClick={() => setActiveTab("ab-test")}
                  className={cn(
                    "whitespace-nowrap rounded-xl px-8 py-2 text-xs font-medium transition-colors",
                    activeTab === "ab-test"
                      ? "bg-zinc-800 text-blue-400 shadow"
                      : "text-zinc-400 hover:border-zinc-400 hover:text-zinc-200",
                  )}>
                  <div className="flex items-center space-x-2">
                    <span>🧪</span>
                    <p className="text-lg">A/B Test Analysis</p>
                  </div>
                  <p className="mt-0.5 text-sm text-zinc-500">
                    Compare & optimize
                  </p>
                </button>
              </nav>
            </div>
          </div>

          {/* Conditional Content Rendering with Fixed Height */}
          <div className="min-h-[600px]">
            {activeTab === "details" && (
              <>
                {campaignLoading || ecsLoading ? (
                  <div className="flex h-[500px] items-center justify-center">
                    <div className="text-center">
                      <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-zinc-300 border-t-white"></div>
                      <p className="text-lg text-zinc-400">
                        Loading Campaign Details...
                      </p>
                      <p className="mt-2 text-sm text-zinc-500">
                        Please wait while we fetch your campaign data
                      </p>
                    </div>
                  </div>
                ) : campaignError ? (
                  <div className="flex h-[500px] items-center justify-center">
                    <div className="text-center">
                      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border-4 border-red-300 border-t-red-500">
                        <span className="text-xl text-red-500">⚠️</span>
                      </div>
                      <p className="text-lg text-red-400">
                        Failed to load campaign details
                      </p>
                      <p className="mt-2 text-sm text-zinc-500">
                        Please try refreshing the page
                      </p>
                    </div>
                  </div>
                ) : (
                  <div>
                    <CampaignDetailedStats
                      enhancedCampaignStats={ecs}
                      campaignId={campaignId}
                      campaignName={campaign.name}
                      campaignType={campaign.type}
                    />
                  </div>
                )}
              </>
            )}

            {activeTab === "ab-test" && (
              <>
                {promptAnalyticsLoading ? (
                  <div className="flex h-[500px] items-center justify-center">
                    <div className="text-center">
                      <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-zinc-300 border-t-white"></div>
                      <p className="text-lg text-zinc-400">
                        Loading A/B Test Analytics...
                      </p>
                      <p className="mt-2 text-sm text-zinc-500">
                        Please wait while we fetch your campaign data
                      </p>
                    </div>
                  </div>
                ) : !campaignId ? (
                  <div className="flex h-[500px] items-center justify-center">
                    <div className="text-center">
                      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border-4 border-amber-300 border-t-amber-500">
                        <span className="text-xl text-amber-500">ℹ️</span>
                      </div>
                      <p className="text-lg text-amber-400">
                        Campaign data not available
                      </p>
                      <p className="mt-2 text-sm text-zinc-500">
                        Please check your campaign configuration
                      </p>
                    </div>
                  </div>
                ) : !promptAnalyticsData?.promptAnalytics ||
                  promptAnalyticsData.promptAnalytics.length === 0 ? (
                  <div className="flex h-[500px] items-center justify-center">
                    <div className="text-center">
                      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border-4 border-zinc-300 border-t-zinc-500">
                        <span className="text-xl">📧</span>
                      </div>
                      <p className="text-lg text-zinc-400">
                        No Messages Sent Yet
                      </p>
                      <p className="mt-2 text-sm text-zinc-500">
                        This campaign hasn't sent any messages yet. <br />
                        A/B test analytics will appear here once messages are
                        sent.
                      </p>
                    </div>
                  </div>
                ) : promptAnalyticsError ? (
                  <div className="flex h-[500px] items-center justify-center">
                    <div className="text-center">
                      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border-4 border-red-300 border-t-red-500">
                        <span className="text-xl text-red-500">⚠️</span>
                      </div>
                      <p className="text-lg text-red-400">
                        Failed to load A/B Test data
                      </p>
                      <p className="mt-2 text-sm text-zinc-500">
                        Please try refreshing the page
                      </p>
                    </div>
                  </div>
                ) : (
                  <PromptPerformance
                    data={promptAnalyticsData}
                    isLoading={promptAnalyticsLoading}
                    error={promptAnalyticsError}
                    campaignId={campaignId}
                  />
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
