"use client";

import AnalyticsPage from "@/client/components/analytics/AnalyticsPage";
import { CampaignList } from "@/client/components/campaigns/campaign-list/CampaignList";
import { CampaignListHeader } from "@/client/components/campaigns/campaign-list/CampaignListHeader";
import { TitleHeader } from "@/client/components/common/TitleHeader";
import React, { useState } from "react";

export default function Dashboard() {
  const [selectedTab, setSelectedTab] = useState("email");
  return (
    <div className="mx-auto pb-24">
      <TitleHeader
        title="Dashboard"
        subtext="The future of sales outreach is here. Let's check your campaign performance."
        className="!bg-opacity-10 backdrop-blur-sm"
        isLine={false}
        titleClassName="text-gradient-up"
        subtextClassName="text-white"
      />
      <div className="mx-auto w-[80%] max-w-7xl">
        <AnalyticsPage
          className="px-5"
          selectedTab={selectedTab}
          setSelectedTab={setSelectedTab}
        />

        <div className="mt-10 flex flex-col px-5">
          <CampaignListHeader />

          <CampaignList
            selectedTab={selectedTab}
            onChangeTab={() => {}}
            showFilter={false}
          />
        </div>
      </div>
    </div>
  );
}
