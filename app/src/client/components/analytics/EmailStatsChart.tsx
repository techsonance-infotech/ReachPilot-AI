"use client";

import React, { useMemo } from "react";
import dynamic from "next/dynamic";
import InfoCard from "./InfoCard";
import { ApexOptions } from "apexcharts";
import { numberOrZero } from "@/common/utils/assert";
import { EventAggregationsInDay } from "@/common/models/api/emailMetrics/emailMetrics";
import { Mail, Target, Users } from "lucide-react";
import Loader from "@/client/components/Loader";
// import config from "@/config";

type EmailStatsChartProps = {
  data: EventAggregationsInDay[];
  filter: string;
  currentType: string;
  isLoading?: boolean;
};

const Chart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[400px] w-full items-center justify-center">
      <Loader position="relative my-4" size={30} />
    </div>
  ),
});

const aggregateDataByMonth = (data: EventAggregationsInDay[]) => {
  const aggregated: { [key: string]: EventAggregationsInDay } = {};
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
        bounced_count: 0,
      };
    }
    aggregated[month].schedule_count += item.schedule_count;
    aggregated[month].send_count += item.send_count;
    aggregated[month].open_count += item.open_count;
    aggregated[month].link_click_count += item.link_click_count;
    aggregated[month].reply_count += item.reply_count;
    aggregated[month].bounced_count += item.bounced_count;
  });

  return Object.values(aggregated);
};

const EmailStatsChart: React.FC<EmailStatsChartProps> = ({
  data,
  filter,
  currentType,
  isLoading = false,
}) => {
  const aggregatedData =
    filter === "thisyear" ||
    filter === "last6months" ||
    filter === "last3months"
      ? aggregateDataByMonth(data)
      : data;

  const labels = aggregatedData.map((item) => item.day);
  //const scheduled = aggregatedData.map((item) => item.schedule_count);
  const sent = aggregatedData.map((item) => item.send_count);
  const opened = aggregatedData.map((item) => item.open_count);
  const clicked = aggregatedData.map((item) => item.link_click_count);
  const responded = aggregatedData.map((item) => item.reply_count);

  const chartOptions: ApexOptions = useMemo(
    () => ({
      chart: {
        type: "area",
        stacked: true,
        height: 500,
        toolbar: {
          show: false,
        },
      },
      dataLabels: {
        enabled: false,
      },
      stroke: {
        curve: "smooth",
        width: 2,
      },
      fill: {
        type: "solid",
        opacity: 1,
      },
      xaxis: {
        categories: labels,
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
        theme: "dark",
        style: {
          fontSize: "14px",
        },
        marker: {
          show: true,
        },
        followCursor: true,
      },
      legend: {
        position: "top",
        horizontalAlign: "right",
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
        xaxis: {
          lines: { show: true },
        },
        yaxis: {
          lines: { show: true },
        },
      },
    }),
    [labels],
  );

  const chartSeries = useMemo(
    () =>
      [
        { name: "Sent", data: sent, color: "#3b82f6" },
        { name: "Opened", data: opened, color: "#eab308" },
        {
          name: "Clicked",
          data: clicked,
          color: "#3b82f6",
        },
        {
          name: "Responded",
          data: responded,
          color: "#a855f7",
        },
      ] satisfies ApexAxisChartSeries,
    [sent, opened, clicked, responded],
  );

  const totalSent = useMemo(() => sent.reduce((a, b) => a + b, 0), [sent]);
  const totalOpened = useMemo(
    () => opened.reduce((a, b) => a + b, 0),
    [opened],
  );
  const totalClicked = useMemo(
    () => clicked.reduce((a, b) => a + b, 0),
    [clicked],
  );
  const totalReplied = useMemo(
    () => responded.reduce((a, b) => a + b, 0),
    [responded],
  );

  const openRate = useMemo(
    () => numberOrZero(totalOpened / totalSent) * 100,
    [totalOpened, totalSent],
  );
  const clickRate = useMemo(
    () => numberOrZero(totalClicked / totalSent) * 100,
    [totalClicked, totalSent],
  );
  const replyRate = useMemo(
    () => numberOrZero(totalReplied / totalSent) * 100,
    [totalReplied, totalSent],
  );

  const infoCardsData = [
    {
      label: "Total Sent",
      value: totalSent.toString(),
      color: "text-blue-500",
      icon: Mail,
      count: totalSent,
    },
    {
      label: "Total Opens",
      value: `${Math.ceil(openRate)}%`,
      color: "text-yellow-500",
      icon: Mail,
      count: totalOpened,
      rate: openRate,
    },
    {
      label: "Total Clicks",
      value: `${Math.ceil(clickRate)}%`,
      color: "text-[#3b82f6]",
      icon: Mail,
      count: totalClicked,
      rate: clickRate,
    },
    {
      label: "Total Replies",
      value: `${Math.ceil(replyRate)}%`,
      color: "text-purple-500",
      icon: Mail,
      count: totalReplied,
      rate: replyRate,
    },
  ];

  /* We have to manage data dynamically for linkedInInfoCardsData and linkedInChartSeries */

  const linkedInInfoCardsData = [
    {
      label: "Connections",
      value: "0",
      color: "text-blue-500",
      icon: Users,
    },
    {
      label: "Message Rate",
      value: "0",
      color: "text-yellow-500",
      icon: Mail,
    },
    {
      label: "Response Rate",
      value: "0",
      color: "text-[#3b82f6]",
      icon: Mail,
    },
    {
      label: "Conversion",
      value: "0",
      color: "text-purple-500",
      icon: Target,
    },
  ];

  const linkedInChartSeries = useMemo(
    () =>
      [
        { name: "Connections", data: sent, color: "#3b82f6" },
        { name: "Message Rate", data: opened, color: "#eab308" },
        {
          name: "Response Rate",
          data: clicked,
          color: "#3b82f6",
        },
        {
          name: "Conversion",
          data: responded,
          color: "#a855f7",
        },
      ] satisfies ApexAxisChartSeries,
    [sent, opened, clicked, responded],
  );

  // Handle loading state
  if (isLoading) {
    return (
      <div className="w-full">
        <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          <InfoCard
            infoCardsData={[
              {
                label: "Total Sent",
                value: "--",
                color: "text-blue-500",
                icon: Mail,
                count: 0,
              },
              {
                label: "Opens",
                value: "--",
                color: "text-yellow-500",
                icon: Mail,
                count: 0,
                rate: 0,
              },
              {
                label: "Clicks",
                value: "--",
                color: "text-[#3b82f6]",
                icon: Mail,
                count: 0,
                rate: 0,
              },
              {
                label: "Replies",
                value: "--",
                color: "text-purple-500",
                icon: Mail,
                count: 0,
                rate: 0,
              },
            ]}
            filter={filter}
          />
        </div>
        <div className="relative mb-8 mt-8 h-full rounded-xl border border-zinc-900 bg-[radial-gradient(circle_at_20%_30%,rgba(25,25,28,0.85),rgba(12,12,14,0.98))] p-4">
          <h3 className="absolute left-4 top-[18px] text-base font-medium text-white">
            {currentType === "email"
              ? "Email Campaign Performance"
              : "LinkedIn Campaign Performance"}
          </h3>
          <div className="flex h-[400px] w-full items-center justify-center">
            <div className="flex flex-col items-center space-y-4">
              <Loader position="relative my-4" size={30} />
              <p className="text-sm text-zinc-400">Loading chart data...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* <SimpleGrid columns={{ sm: 2, md: 3, lg: 4 }} spacing={4}> */}
      <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        <InfoCard
          infoCardsData={
            currentType === "email" ? infoCardsData : linkedInInfoCardsData
          }
          filter={filter}
        />
      </div>
      {/* </SimpleGrid> */}

      <div className="relative mb-8 mt-8 h-full rounded-xl border border-zinc-900 bg-[radial-gradient(circle_at_20%_30%,rgba(25,25,28,0.85),rgba(12,12,14,0.98))] p-4">
        <h3 className="absolute left-4 top-[18px] text-base font-medium text-white">
          {currentType === "email"
            ? "Email Campaign Performance"
            : "LinkedIn Campaign Performance"}
        </h3>
        <Chart
          options={chartOptions}
          series={currentType === "email" ? chartSeries : linkedInChartSeries}
          type="area"
          height={400}
        />
      </div>
    </div>
  );
};

export default EmailStatsChart;
