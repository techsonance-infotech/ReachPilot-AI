"use client";

import { CampaignList } from "@/client/components/campaigns/campaign-list/CampaignList";
import CampaignTypeList from "@/client/components/campaigns/campaign-list/CampaignTypeList";
import { useState } from "react";

export const dynamic = "force-dynamic";

export default function Campaigns() {
  const [selectedTab, setSelectedTab] = useState("email");
  return (
    <div className="mx-auto flex max-w-6xl flex-col px-8 pb-10">
      <CampaignTypeList />
      <CampaignList selectedTab={selectedTab} onChangeTab={setSelectedTab} />
    </div>
  );
}
