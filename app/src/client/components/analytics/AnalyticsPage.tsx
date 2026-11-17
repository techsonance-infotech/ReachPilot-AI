"use client";

import React, { useState, useCallback } from "react";
import EmailStatsChart from "./EmailStatsChart";
import LinkedInStatsChart from "./LinkedInStatsChart";
import { useUser } from "@/client/hooks/useUser";
import dayjs from "dayjs";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchActivityCounts } from "@/client/api/mutations/mailbox/stats/emailActivityCount";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { Calendar, ChevronDown, Linkedin, Mail } from "lucide-react";
import { Button } from "../ui/button";
import { linkedinApi } from "@/client/api/query-keys/linkedin";

type AnalyticsPageProps = {
  className?: string;
  selectedTab: string;
  setSelectedTab: (tab: string) => void;
};
const AnalyticsPage: React.FC<AnalyticsPageProps> = ({
  className,
  selectedTab,
  setSelectedTab,
}) => {
  const user = useUser();
  const queryClient = useQueryClient();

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

  const initialFilterParams = getDateRange("last7days");

  const [filter, setFilter] = useState<string>("last7days");
  const [filterLabel, setFilterLabel] = useState<string>("Last 7 Days");
  const [filterParams, setFilterParams] = useState<{
    startDate: string;
    endDate: string;
  }>(initialFilterParams);

  const applyFilter = useCallback(
    (filter: string, label: string) => {
      setFilter(filter);
      setFilterLabel(label);

      const { startDate, endDate } = getDateRange(filter);
      setFilterParams({ startDate, endDate });
    },
    [getDateRange],
  );

  // FIXME: Move to query key factory
  const { data: dataForChart, isLoading: isEmailLoading } = useQuery({
    queryKey: ["activityCounts", filterParams.startDate, filterParams.endDate],
    queryFn: fetchActivityCounts,
    enabled: !!user.user,
  });

  const {
    data: dataForLinkedinChart,
    isLoading: isLinkedinLoading,
    error: linkedinError,
    refetch: refetchLinkedinData,
  } = useQuery({
    ...linkedinApi.getLinkedinStats(
      user.user?.id,
      user.user?.app_metadata.current_workspace_id,
      filter,
    ),
    enabled:
      !!user?.user?.id && !!user?.user?.app_metadata?.current_workspace_id,
    refetchInterval: 30000000,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: false,
    gcTime: 0, // Don't cache the data
  });

  const handleFilterClick = (filter: string, label: string) => {
    applyFilter(filter, label);
    queryClient.invalidateQueries({
      queryKey: [
        "activityCounts",
        user.user?.id,
        filterParams?.startDate,
        filterParams?.endDate,
      ],
    });
  };

  const filterOptions = [
    { id: "last7days", label: "Last 7 Days" },
    { id: "last30days", label: "Last 30 Days" },
    { id: "last3months", label: "Last 3 Months" },
    { id: "last6months", label: "Last 6 Months" },
    { id: "thisyear", label: "This Year" },
  ];

  return (
    <>
      <div className={`mt-10 ${className}`}>
        <Tabs
          value={selectedTab}
          onValueChange={setSelectedTab}
          className="w-full">
          <div className="mb-4 flex w-full items-center justify-between">
            <TabsList className="h-auto rounded-full border border-zinc-800 !bg-zinc-900 p-0.5 shadow-sm">
              <TabsTrigger
                value="email"
                className="rounded-full px-4 py-1.5 text-xs font-medium text-zinc-400 data-[state=active]:bg-zinc-800 data-[state=active]:text-white">
                <Mail className="mr-1.5 h-3.5 w-3.5" />
                Email Stats
              </TabsTrigger>
              <TabsTrigger
                value="linkedin"
                className="rounded-full px-4 py-1.5 text-xs font-medium text-zinc-400 data-[state=active]:bg-zinc-800 data-[state=active]:text-white">
                <Linkedin className="mr-1.5 h-3.5 w-3.5" />
                Linkedin Stats
              </TabsTrigger>
            </TabsList>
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
              <DropdownMenuContent className="z-10 mt-1 w-full min-w-36 rounded-lg border border-zinc-800 bg-zinc-900 px-0 shadow-lg">
                {filterOptions.map(({ id, label }) => (
                  <DropdownMenuItem
                    className={`w-full rounded-none px-4 py-2 text-left text-xs text-zinc-400 hover:!bg-zinc-800 hover:!text-zinc-400 ${filter === id ? "!bg-zinc-800 !text-white hover:!text-white" : ""}`}
                    key={id}
                    onClick={() => handleFilterClick(id, label)}>
                    {label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <TabsContent value="email">
            <EmailStatsChart
              data={dataForChart ?? []}
              filter={filter}
              currentType="email"
              isLoading={isEmailLoading}
            />
          </TabsContent>
          <TabsContent value="linkedin">
            <LinkedInStatsChart
              filter={filter}
              data={dataForLinkedinChart}
              isLoading={isLinkedinLoading}
              error={linkedinError}
              onRetry={refetchLinkedinData}
            />
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
};

export default AnalyticsPage;
