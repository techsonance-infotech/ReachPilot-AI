"use client";

import { TitleHeader } from "@/client/components/common/TitleHeader";
import { EntityImport } from "@/client/components/settings/tabs/EntityImport";
import { useParams } from "next/navigation";

export default function CsvImportPage() {
  const params = useParams();
  const type = params?.type;
  const activeTab = (type as string) ?? "contacts";

  const getPageInfo = () => {
    switch (activeTab) {
      case "domains":
        return {
          title: "Import Domains",
          subtext:
            "Upload company domains from CSV files to build your target account list",
        };
      case "linkedin":
        return {
          title: "Import LinkedIn Leads",
          subtext:
            "Upload LinkedIn profiles from CSV files to build your prospect list",
        };
      default:
        return {
          title: "Import Contacts",
          subtext: "Upload contact data from CSV files to build your lead list",
        };
    }
  };

  const pageInfo = getPageInfo();

  return (
    <>
      <TitleHeader title={pageInfo.title} subtext={pageInfo.subtext} />
      <div className="mx-auto max-w-6xl px-12 pb-6">
        <EntityImport />
      </div>
    </>
  );
}
