"use client";

import { useQuery } from "@tanstack/react-query";
import { listApi } from "@/client/api/query-keys/list";
import { campaignApi } from "@/client/api/query-keys/campaign";
import { salesforceApi } from "@/client/api/query-keys/salesforce";
import { hubspotApi } from "@/client/api/query-keys/hubspot";
import CollapsibleFilter, {
  Section,
} from "@/client/components/unibox/CollapsibleFilter";
import {
  Rocket,
  Globe,
  Briefcase,
  PlayCircle,
  Cloud,
  Linkedin,
  Users,
} from "lucide-react";

export default function ContactList() {
  const { data: campaigns, isLoading: isCampaignLoading } = useQuery(
    campaignApi.all({ lightweight: true }),
  );

  const { data: contactLists, isLoading: isLeadsListLoading } = useQuery(
    listApi.all("", "CONTACT"),
  );

  const { data: domainsLists, isLoading: isDomainListLoading } = useQuery(
    listApi.all("", "DOMAIN"),
  );

  const { data: linkedinLists, isLoading: isLinkedinListLoading } = useQuery(
    listApi.all("", "LINKEDIN"),
  );

  const { data: visitorLists, isLoading: isVisitorListLoading } = useQuery(
    listApi.all("", "VISITOR"),
  );

  const { data: hubspotConnection, isLoading: isHubspotConnectionLoading } =
    useQuery(hubspotApi.auth);
  const {
    data: isSalesforceConnected,
    isLoading: isSalesforceConnectedLoading,
  } = useQuery(salesforceApi.auth);
  const { data: salesforceCampaigns, isLoading: isSalesforceCampaignsLoading } =
    useQuery(salesforceApi.campaigns);
  const { data: hubspotContactLists, isLoading: ishubspotContactListLoading } =
    useQuery(hubspotApi.contactLists);

  const sections = [
    {
      title: "Lead Lists from CSV",
      noLists: "No lists found",
      addListButton: "Upload leads list",
      addListHref: "/settings/csv-import",
      filters:
        contactLists?.map((contact) => ({
          id: contact.id,
          label: contact.name,
        })) ?? [],
      dbKey: "CONTACT",
      icon: <Rocket />,
      isLoading: isLeadsListLoading,
    },
    {
      title: "LinkedIn Lead Lists from CSV",
      noLists: "No lists found",
      addListButton: "Upload LinkedIn leads",
      addListHref: "/settings/csv-import/linkedin",
      filters:
        linkedinLists?.map((linkedin) => ({
          id: linkedin.id,
          label: linkedin.name,
        })) ?? [],
      dbKey: "LINKEDIN",
      icon: <Linkedin />,
      isLoading: isLinkedinListLoading,
    },
    {
      title: "Domain Lists from CSV",
      noLists: "No lists found",
      addListButton: "Upload domains list",
      addListHref: "/settings/csv-import/domains",
      filters:
        domainsLists?.map((domain) => ({
          id: domain.id,
          label: domain.name,
        })) ?? [],
      dbKey: "DOMAIN",
      icon: <Globe />,
      isLoading: isDomainListLoading,
    },
    {
      title: "Visitor Lists",
      noLists: "No visitor lists found",
      addListButton: "Set up visitor tracking",
      addListHref: "/settings/visitor-tracking",
      filters:
        visitorLists?.map((visitor) => ({
          id: visitor.id,
          label: visitor.name,
        })) ?? [],
      dbKey: "VISITOR",
      icon: <Users />,
      isLoading: isVisitorListLoading,
    },
    {
      title: "Salesforce Campaigns",
      noLists: "No campaigns found",
      addListButton: "Connect Salesforce",
      addListHref: "/settings/salesforce",
      hideAddListButton:
        !!isSalesforceConnected && !isSalesforceConnectedLoading,
      filters:
        salesforceCampaigns?.map((campaign) => ({
          id: campaign.campaign_id,
          label: campaign.name,
        })) ?? [],
      dbKey: "SALESFORCE",
      icon: <Cloud />,
      isLoading: isSalesforceCampaignsLoading,
    },
    {
      title: "Hubspot Lists",
      noLists: "No lists found",
      addListButton: "Connect Hubspot",
      addListHref: "/settings/hubspot",
      hideAddListButton: !!hubspotConnection && !isHubspotConnectionLoading,
      filters:
        hubspotContactLists?.map((contact) => ({
          id: contact.list_id.toString(),
          label: contact.name,
        })) ?? [],
      dbKey: "HUBSPOT",
      icon: <Briefcase />,
      isLoading: ishubspotContactListLoading,
    },
    {
      title: "Campaigns",
      noLists: "No campaigns found",
      addListButton: "Create campaign",
      addListHref: "/campaigns",
      filters:
        campaigns?.map((campaign) => ({
          id: campaign.id,
          label: campaign.name,
          type: campaign.type,
        })) ?? [],
      dbKey: "CAMPAIGN",
      icon: <PlayCircle />,
      isLoading: isCampaignLoading,
    },
  ] satisfies Section[];

  return (
    <div className="sticky top-0 max-h-screen !min-w-[16rem] overflow-auto border-r border-gray-800">
      <div className="chakra-ui-dark sticky top-0 z-10 w-full border-b bg-[#09090b] px-6 py-5">
        <h2 className="text-xl font-semibold text-white">Lists</h2>
        <p className="mt-1 text-xs text-zinc-500">Manage your contact lists</p>
      </div>

      <CollapsibleFilter sections={sections} />
    </div>
  );
}
