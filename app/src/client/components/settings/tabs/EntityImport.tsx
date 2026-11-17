"use client";

import { Tabs, TabsList, TabsTrigger } from "../../ui/tabs";
import { Globe, HelpCircle, Linkedin, Users, Check } from "lucide-react";
import { ContactImport } from "@/client/components/lists/import/ContactImport";
import { DomainImport } from "@/client/components/lists/import/DomainImport";
import { LinkedInImport } from "@/client/components/lists/import/LinkedInImport";
import { useParams, useRouter } from "next/navigation";

type TabType = "contacts" | "domains" | "linkedin";

export function EntityImport() {
  const params = useParams();
  const type = params?.type;
  const router = useRouter();
  const activeTab = (type as TabType) ?? "contacts";

  const getTabStyles = (value: TabType, isActive: boolean) => {
    const baseStyles =
      "relative rounded-lg border-2 px-6 py-4 text-left transition-all duration-200";

    if (value === "contacts") {
      return `${baseStyles} ${
        isActive
          ? "border-blue-400 bg-blue-500/50 text-blue-50 shadow-lg shadow-blue-500/25 ring-2 ring-blue-400/50"
          : "border-blue-800/30 bg-blue-950/30 text-blue-300 hover:border-blue-700/50 hover:bg-blue-900/40"
      }`;
    } else if (value === "domains") {
      return `${baseStyles} ${
        isActive
          ? "border-emerald-400 bg-emerald-500/50 text-emerald-50 shadow-lg shadow-emerald-500/25 ring-2 ring-emerald-400/50"
          : "border-emerald-800/30 bg-emerald-950/30 text-emerald-300 hover:border-emerald-700/50 hover:bg-emerald-900/40"
      }`;
    } else {
      // linkedin
      return `${baseStyles} ${
        isActive
          ? "border-purple-400 bg-purple-500/50 text-purple-50 shadow-lg shadow-purple-500/25 ring-2 ring-purple-400/50"
          : "border-purple-800/30 bg-purple-950/30 text-purple-300 hover:border-purple-700/50 hover:bg-purple-900/40"
      }`;
    }
  };

  const getIconStyles = (value: TabType, isActive: boolean) => {
    if (value === "contacts") {
      return `mt-0.5 rounded-lg p-2 ${
        isActive
          ? "bg-blue-400/40 text-blue-100"
          : "bg-blue-800/20 text-blue-400"
      }`;
    } else if (value === "domains") {
      return `mt-0.5 rounded-lg p-2 ${
        isActive
          ? "bg-emerald-400/40 text-emerald-100"
          : "bg-emerald-800/20 text-emerald-400"
      }`;
    } else {
      // linkedin
      return `mt-0.5 rounded-lg p-2 ${
        isActive
          ? "bg-purple-400/40 text-purple-100"
          : "bg-purple-800/20 text-purple-400"
      }`;
    }
  };

  const TabButton = ({
    value,
    icon: Icon,
    label,
    description,
    isActive,
  }: {
    value: TabType;
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    description: string;
    isActive: boolean;
  }) => (
    <TabsTrigger
      value={value}
      className={getTabStyles(value, isActive)}
      onClick={() => {
        if (activeTab !== value) {
          router.push(`/settings/csv-import/${value}`);
        }
      }}>
      <div className="flex items-start gap-3">
        <div className={getIconStyles(value, isActive)}>
          <Icon className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <div
            className={`font-semibold ${
              isActive ? "text-current" : "text-white"
            }`}>
            {label}
          </div>
          <div
            className={`mt-1 text-xs ${
              isActive ? "text-current opacity-90" : "text-current opacity-70"
            }`}>
            {description}
          </div>
        </div>
        {isActive && (
          <div className="mt-2">
            <Check className="h-5 w-5 text-current" />
          </div>
        )}
      </div>
    </TabsTrigger>
  );

  const tabConfig = {
    contacts: {
      label: "Import Contacts",
      description: "Upload lead contact information",
      helpItems: [
        "Required columns: first_name, last_name, email, linkedin_url, job_title & company_name.",
        "Perfect for building prospect lists and lead databases.",
      ],
    },
    domains: {
      label: "Import Domains",
      description: "Upload company domain names",
      helpItems: [
        "The domain column is required and should be valid domain names (e.g., example.com).",
        "Use this to create account-based marketing (ABM) target lists.",
        "Great for targeting specific companies in your outreach campaigns.",
      ],
    },
    linkedin: {
      label: "Import LinkedIn Leads",
      description: "Upload LinkedIn profile information",
      helpItems: [
        "LinkedIn profile URL and either name or email are required fields.",
        "Perfect for social selling and LinkedIn outreach campaigns.",
        "Helps build targeted prospect lists from LinkedIn searches.",
      ],
    },
  };

  return (
    <div className="w-full">
      <Tabs
        defaultValue="contacts"
        value={activeTab}
        onValueChange={(value) => {
          router.push(`/settings/csv-import/${value}`);
        }}
        className="w-full">
        <div className="mb-8">
          <h3 className="mb-4 text-lg font-semibold text-white">
            Choose Import Type
          </h3>
          <TabsList className="grid h-auto w-full grid-cols-1 gap-4 bg-transparent p-0 md:grid-cols-3">
            <TabButton
              value="contacts"
              icon={Users}
              label={tabConfig.contacts.label}
              description={tabConfig.contacts.description}
              isActive={activeTab === "contacts"}
            />
            <TabButton
              value="domains"
              icon={Globe}
              label={tabConfig.domains.label}
              description={tabConfig.domains.description}
              isActive={activeTab === "domains"}
            />
            <TabButton
              value="linkedin"
              icon={Linkedin}
              label={tabConfig.linkedin.label}
              description={tabConfig.linkedin.description}
              isActive={activeTab === "linkedin"}
            />
          </TabsList>
        </div>
      </Tabs>

      {activeTab === "contacts" && <ContactImport />}
      {activeTab === "domains" && <DomainImport />}
      {activeTab === "linkedin" && <LinkedInImport />}

      <div className="mt-8 rounded-lg border border-zinc-800 bg-zinc-900/50 p-6">
        <h3 className="mb-4 flex items-center text-lg font-medium">
          <HelpCircle className="mr-2 h-5 w-5 text-emerald-500" />
          {tabConfig[activeTab].label} Tips
        </h3>

        <ul className="list-disc space-y-2 pl-5 text-sm text-zinc-300">
          {tabConfig[activeTab].helpItems.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
          <li>
            Large imports may take some time to process. You'll be notified when
            the import is complete.
          </li>
        </ul>
      </div>
    </div>
  );
}
