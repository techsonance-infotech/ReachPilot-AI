"use client";

import React, { memo, useMemo } from "react";
import dynamic from "next/dynamic";
import InfoCard from "./InfoCard";
import {
  Mail,
  Target,
  Users,
  RefreshCw,
  AlertCircle,
  LucideIcon,
} from "lucide-react";
import Loader from "@/client/components/Loader";
import dayjs from "dayjs";
import { linkedinStatsResponse } from "@/types/linkedin";
import { Button } from "../ui/button";

interface LinkedInStatsChartProps {
  filter: string;
  data?: linkedinStatsResponse;
  isLoading?: boolean;
  error?: Error | null;
  onRetry?: () => void;
}

// Type for chart data
interface LinkedInChartData {
  day: string;
  connectionsSent: number;
  messagesSent: number;
  connectionsAccepted: number;
  repliesReceived: number;
}

const Chart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[400px] w-full items-center justify-center">
      <Loader position="relative my-4" size={30} />
    </div>
  ),
});

const LinkedInStatsChart: React.FC<LinkedInStatsChartProps> = ({
  filter,
  data,
  isLoading = false,
  error = null,
  onRetry,
}) => {
  // All hooks must be called before any early returns
  // Provide a default if data is undefined
  const safeData: linkedinStatsResponse = React.useMemo(
    () =>
      data ?? {
        message: "No linkedin campaign data",
        granularStats: [],
      },
    [data],
  );

  // Reusable info cards data structure
  const createInfoCardsData = (values: {
    connectionsSent: string;
    connectionsAccepted: string;
    messagesSent: string;
    repliesReceived: string;
  }) => [
    {
      label: "Connections Sent",
      value: values.connectionsSent,
      color: "text-blue-500",
      icon: Users,
    },
    {
      label: "Connections Accepted",
      value: values.connectionsAccepted,
      color: "text-green-500",
      icon: Users,
    },
    {
      label: "Messages Sent",
      value: values.messagesSent,
      color: "text-yellow-500",
      icon: Mail,
    },
    {
      label: "Replies Received",
      value: values.repliesReceived,
      color: "text-purple-500",
      icon: Target,
    },
  ];

  // Helper to build chart data directly from API response
  const chartData: LinkedInChartData[] = React.useMemo(() => {
    if (!safeData.granularStats || safeData.granularStats.length === 0) {
      return [];
    }

    return safeData.granularStats.map((stat) => {
      // Handle both daily and monthly data
      const dayLabel =
        "date" in stat
          ? stat.date
          : "month" in stat
            ? dayjs(stat.month, "YYYY-MM").format("MMMM YYYY")
            : "";

      return {
        day: dayLabel,
        connectionsSent: stat.connectionsSent,
        messagesSent: stat.messagesSent,
        connectionsAccepted: stat.connectionsAccepted,
        repliesReceived: stat.repliesReceived,
      };
    });
  }, [safeData]);

  const labels = chartData.map((item) => item.day);
  const connectionsSent = chartData.map((item) => item.connectionsSent);
  const messagesSent = chartData.map((item) => item.messagesSent);
  const connectionsAccepted = chartData.map((item) => item.connectionsAccepted);
  const repliesReceived = chartData.map((item) => item.repliesReceived);

  // Info cards (totals for filtered range) - calculate from granularStats
  const totalConnectionsSent = React.useMemo(() => {
    return safeData.granularStats.reduce(
      (total, stat) => total + stat.connectionsSent,
      0,
    );
  }, [safeData.granularStats]);

  const totalMessagesSent = React.useMemo(() => {
    return safeData.granularStats.reduce(
      (total, stat) => total + stat.messagesSent,
      0,
    );
  }, [safeData.granularStats]);

  const totalConnectionsAccepted = React.useMemo(() => {
    return safeData.granularStats.reduce(
      (total, stat) => total + stat.connectionsAccepted,
      0,
    );
  }, [safeData.granularStats]);

  const totalRepliesReceived = React.useMemo(() => {
    return safeData.granularStats.reduce(
      (total, stat) => total + stat.repliesReceived,
      0,
    );
  }, [safeData.granularStats]);

  const infoCardsData = [
    {
      label: "Connections Sent",
      value: totalConnectionsSent.toString(),
      color: "text-blue-500",
      icon: Users,
    },
    {
      label: "Connections Accepted",
      value: totalConnectionsAccepted.toString(),
      color: "text-green-500",
      icon: Users,
    },
    {
      label: "Messages Sent",
      value: totalMessagesSent.toString(),
      color: "text-yellow-500",
      icon: Mail,
    },
    {
      label: "Replies Received",
      value: totalRepliesReceived.toString(),
      color: "text-purple-500",
      icon: Target,
    },
  ];

  // Chart series
  const chartSeries = [
    { name: "Connections Sent", data: connectionsSent, color: "#3b82f6" },
    {
      name: "Connections Accepted",
      data: connectionsAccepted,
      color: "#22c55e",
    },
    { name: "Messages Sent", data: messagesSent, color: "#eab308" },
    { name: "Replies Received", data: repliesReceived, color: "#a855f7" },
  ];
  const chartOptions = useMemo(
    () => ({
      chart: {
        type: "area" as const,
        height: 500,
        stacked: true,
        toolbar: { show: false },
      },
      dataLabels: { enabled: false },
      stroke: {
        curve: "smooth" as const,
        width: 3,
      },
      fill: { type: "solid", opacity: 1 },
      xaxis: {
        categories: labels,
        labels: {
          rotate: -45,
          style: { colors: "white" },
          formatter: (value: string) => value,
        },
      },
      yaxis: {
        labels: { style: { colors: "white" } },
      },
      tooltip: {
        theme: "dark",
        style: { fontSize: "14px" },
        marker: { show: true },
        followCursor: true,
      },
      legend: {
        position: "top" as const,
        horizontalAlign: "right" as const,
        labels: { colors: "#a1a1aa" },
        markers: { strokeWidth: 0, offsetX: -3 },
        itemMargin: { horizontal: 12 },
      },
      grid: {
        borderColor: "#27272a",
        strokeDashArray: 3,
        xaxis: { lines: { show: true } },
        yaxis: { lines: { show: true } },
      },
    }),
    [labels],
  );

  // Type for info cards data
  type InfoCardData = {
    label: string;
    value: string;
    color: string;
    icon: LucideIcon;
  };

  // Reusable state container component
  const StateContainer: React.FC<{
    infoCardsData: InfoCardData[];
    children: React.ReactNode;
  }> = ({ infoCardsData, children }) => (
    <div className="w-full">
      <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        <InfoCard infoCardsData={infoCardsData} filter={filter} />
      </div>
      {children}
    </div>
  );

  // Chart area state component
  const ChartAreaState: React.FC<{
    icon: LucideIcon;
    iconColor: string;
    title: string;
    description: string;
    showButton?: boolean;
  }> = ({ icon: Icon, iconColor, title, description, showButton = false }) => (
    <div className="flex h-[400px] w-full flex-col items-center justify-center space-y-4 rounded-xl border border-zinc-900 bg-[radial-gradient(circle_at_20%_30%,rgba(25,25,28,0.85),rgba(12,12,14,0.98))] p-8">
      <Icon className={`h-12 w-12 ${iconColor}`} />
      <div className="text-center">
        <h3 className="mb-2 text-lg font-medium text-white">{title}</h3>
        <p className={`text-sm text-zinc-400 ${showButton ? "mb-4" : ""}`}>
          {description}
        </p>
        {showButton && onRetry && (
          <Button
            onClick={onRetry}
            variant="outline"
            className="border-zinc-700 bg-zinc-800 text-white hover:bg-zinc-700">
            <RefreshCw className="mr-2 h-4 w-4" />
            Try Again
          </Button>
        )}
      </div>
    </div>
  );

  // Handle error state
  if (error) {
    return (
      <StateContainer
        infoCardsData={createInfoCardsData({
          connectionsSent: "--",
          connectionsAccepted: "--",
          messagesSent: "--",
          repliesReceived: "--",
        })}>
        <ChartAreaState
          icon={AlertCircle}
          iconColor="text-red-400"
          title="Something went wrong"
          description="Unable to load LinkedIn analytics data. Please try again."
          showButton={true}
        />
      </StateContainer>
    );
  }

  // Handle loading state
  if (isLoading) {
    return (
      <StateContainer
        infoCardsData={createInfoCardsData({
          connectionsSent: "--",
          connectionsAccepted: "--",
          messagesSent: "--",
          repliesReceived: "--",
        })}>
        <div className="flex h-[400px] w-full items-center justify-center rounded-xl border border-zinc-900 bg-[radial-gradient(circle_at_20%_30%,rgba(25,25,28,0.85),rgba(12,12,14,0.98))]">
          <div className="flex flex-col items-center space-y-4">
            <Loader position="relative my-4" size={30} />
            <p className="text-sm text-zinc-400">
              Loading LinkedIn analytics...
            </p>
          </div>
        </div>
      </StateContainer>
    );
  }

  // Handle no data state (after successful API call but empty results)
  if (chartData.length === 0) {
    return (
      <StateContainer
        infoCardsData={createInfoCardsData({
          connectionsSent: "0",
          connectionsAccepted: "0",
          messagesSent: "0",
          repliesReceived: "0",
        })}>
        <ChartAreaState
          icon={Target}
          iconColor="text-zinc-500"
          title="No data available"
          description="No LinkedIn campaign activity found for the selected time period."
          showButton={false}
        />
      </StateContainer>
    );
  }

  return (
    <StateContainer infoCardsData={infoCardsData}>
      <div className="relative mb-8 mt-8 h-full rounded-xl border border-zinc-900 bg-[radial-gradient(circle_at_20%_30%,rgba(25,25,28,0.85),rgba(12,12,14,0.98))] p-4">
        <h3 className="absolute left-4 top-[18px] text-base font-medium text-white">
          LinkedIn Campaign Performance
        </h3>
        <Chart
          options={chartOptions}
          series={chartSeries}
          type="area"
          height={400}
        />
      </div>
    </StateContainer>
  );
};

export default memo(LinkedInStatsChart);
