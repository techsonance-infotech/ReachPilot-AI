"use client";

import React, { useState } from "react";
import { useSearchParams } from "next/navigation";
import DomainCsvView from "@/client/components/CsvView/DomainCsvView";
import LeadCsvView from "@/client/components/CsvView/LeadCsvView";
import VisitorCsvView from "@/client/components/CsvView/VisitorCsvView";
import { SalesforceCampaignMembersList } from "@/client/components/settings/salesforce/SalesforceCampaignMembersList";
import { HubspotContactsList } from "@/client/components/settings/hubspot/HubspotContactsList";
import CampaignCsvView from "@/client/components/CsvView/CampaignCsvView";
import ContactListControls from "@/client/components/contactLists/ContactListControls";
import { ListSectionId } from "@/client/components/unibox/CollapsibleFilter";

function getComponentByType(
  type: ListSectionId,
  searchQuery: string,
  emailStep?: string,
) {
  switch (type) {
    case "CONTACT":
      return <LeadCsvView searchQuery={searchQuery} />;
    case "LINKEDIN":
      return <LeadCsvView searchQuery={searchQuery} />;
    case "DOMAIN":
      return <DomainCsvView searchQuery={searchQuery} />;
    case "SALESFORCE":
      return <SalesforceCampaignMembersList searchQuery={searchQuery} />;
    case "HUBSPOT":
      return <HubspotContactsList searchQuery={searchQuery} />;
    case "CAMPAIGN":
      return (
        <CampaignCsvView searchQuery={searchQuery} emailStep={emailStep} />
      );
    case "VISITOR":
      return <VisitorCsvView searchQuery={searchQuery} />;

    default:
      return <LeadCsvView searchQuery={searchQuery} />;
  }
}

export default function ListItem() {
  const params = useSearchParams();
  const type = params?.get("type") as ListSectionId;
  const emailStep = params?.get("sequence");
  const [searchQuery, getSearchQuery] = useState<string>("");

  return (
    <div className="w-full">
      <ContactListControls
        searchQuery={searchQuery}
        setSearchQuery={getSearchQuery}
      />

      {getComponentByType(type, searchQuery, emailStep || undefined)}
    </div>
  );
}
