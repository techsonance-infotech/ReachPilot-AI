"use client";

import ButtonAccount from "@/client/components/ButtonAccount";
import {
  SidebarItem,
  SidebarItemType,
} from "@/client/components/sidebar/SidebarItem";
import config from "@/config";
import { Button } from "../ui/button";
import Link from "next/link";
import Image from "next/image";
import { ElementType, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { HiOutlineDotsCircleHorizontal } from "react-icons/hi";
import {
  Building2,
  ChevronDown,
  ChevronRight,
  Home,
  Key,
  LayoutDashboard,
  LineChart,
  Mail,
  Settings,
  Target,
  Users,
  UserCheck,
  Shield,
  GraduationCap,
  Coins,
  BadgePercent,
  Radar,
  Server,
} from "lucide-react";
import { WorkspaceMenu } from "../workspaces/WorkspaceMenu";
import { useUser } from "@/client/hooks/useUser";
import SuperAdminWorkspacePicker from "../super-admin/SuperAdminWorkspacePicker";
import { useSuperAdmin } from "@/client/hooks/useSuperAdmin";

export const sidebarItems: SidebarItemType[] = [
  {
    icon: <Home className="h-5 w-5" />,
    title: "Dashboard",
    href: "/dashboard",
  },
  {
    icon: <LayoutDashboard className="h-5 w-5" />,
    title: "Campaigns",
    href: "/campaigns",
    aliases: ["/campaigns/(.*)"],
  },
  {
    icon: <Target className="h-5 w-5" />,
    title: "Campaign Workflows",
    href: "/workflows",
    aliases: ["/workflows/(.*)"],
  },
  {
    icon: <Mail className="h-5 w-5" />,
    title: "Unibox",
    href: "/unibox",
    aliases: ["/unibox/(.*)"],
  },
  {
    icon: <Users className="h-5 w-5" />,
    title: "Lists",
    href: "/lists",
    aliases: ["/lists/(.*)"],
  },
  {
    icon: <Radar className="h-5 w-5" />,
    title: "Scraper Leads",
    href: "/scraper-leads",
    aliases: ["/scraper-leads/(.*)"],
  },
  {
    icon: <LineChart className="h-5 w-5" />,
    title: "Mailboxes",
    href: "/mailboxes",
    aliases: ["/mailboxes/(.*)"],
  },
  {
    icon: <Server className="h-5 w-5" />,
    title: "Queue Monitor",
    href: "/queue",
    aliases: ["/queue/(.*)"],
  },
];

interface ClassNamesProps {
  className?: string;
}
interface SettingItemsPops {
  icon: ElementType;
  title: string;
  href?: string;
  aliases: string[];
  superAdminOnly?: boolean;
}

const WorkspaceIcon = ({ className }: ClassNamesProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}>
    <rect x="4" y="4" width="16" height="16" rx="1" />
    <line x1="4" y1="9" x2="20" y2="9" />
  </svg>
);

const PersonaIcon = ({ className }: ClassNamesProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}>
    <circle cx="12" cy="8" r="4" />
    <path d="M18 21v-2a4 4 0 0 0-4-4H10a4 4 0 0 0-4 4v2" />
  </svg>
);

const VideoIcon = ({ className }: ClassNamesProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}>
    <rect x="4" y="6" width="16" height="12" rx="1" />
    <path d="M10 11l4 2-4 2v-4z" />
  </svg>
);

const CompanyIcon = ({ className }: ClassNamesProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}>
    <rect x="6" y="6" width="12" height="12" rx="1" />
    <rect x="9" y="9" width="2" height="2" />
    <rect x="13" y="9" width="2" height="2" />
    <rect x="9" y="13" width="2" height="2" />
    <rect x="13" y="13" width="2" height="2" />
  </svg>
);

const SalesforceIcon = ({ className }: ClassNamesProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}>
    <circle cx="12" cy="12" r="4" />
    <path d="M16 12a4 4 0 0 1-8 0" />
    <circle cx="16" cy="9" r="1" />
  </svg>
);

const HubspotIcon = ({ className }: ClassNamesProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}>
    <circle cx="9" cy="9" r="1" />
    <circle cx="15" cy="9" r="1" />
    <circle cx="9" cy="15" r="1" />
    <circle cx="15" cy="15" r="1" />
    <circle cx="12" cy="12" r="1" />
  </svg>
);

const LinkedInIcon = ({ className }: ClassNamesProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}>
    <rect x="4" y="4" width="16" height="16" rx="2" />
    <path d="M9 11v5" />
    <path d="M9 8v.01" />
    <path d="M12 16v-5" />
    <path d="M16 16v-3a2 2 0 0 0-4 0" />
  </svg>
);

const CSVIcon = ({ className }: ClassNamesProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}>
    <path d="M14 3v4a1 1 0 0 0 1 1h4" />
    <path d="M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2z" />
  </svg>
);

const BillingIcon = ({ className }: ClassNamesProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}>
    <rect x="3" y="8" width="18" height="8" rx="1" />
    <line x1="3" y1="12" x2="21" y2="12" />
  </svg>
);

const InvoiceIcon = ({ className }: ClassNamesProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <path d="M14 2v6h6" />
    <line x1="16" y1="13" x2="8" y2="13" />
    <line x1="16" y1="17" x2="8" y2="17" />
    <line x1="10" y1="9" x2="8" y2="9" />
  </svg>
);

const SuppressionListIcon = ({ className }: ClassNamesProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}>
    <path d="M10.5 3h-7a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-9.5" />
    <circle cx="16" cy="3" r="3" />
    <line x1="13" y1="7" x2="19" y2="1" />
    <line x1="9" y1="11" x2="4" y2="11" />
    <line x1="9" y1="15" x2="4" y2="15" />
    <line x1="9" y1="19" x2="4" y2="19" />
  </svg>
);

const settingsItems: SettingItemsPops[] = [
  {
    icon: BillingIcon,
    title: "Pricing",
    href: "/settings/pricing",
    aliases: ["/pricing"],
  },
  {
    icon: WorkspaceIcon,
    title: "Workspace",
    href: "/settings/workspace",
    aliases: ["/workspace"],
  },
  {
    icon: CompanyIcon,
    title: "Company",
    href: "/settings/company",
    aliases: ["/company"],
  },
  {
    icon: SalesforceIcon,
    title: "Salesforce",
    href: "/settings/salesforce",
    aliases: ["/salesforce"],
  },
  {
    icon: HubspotIcon,
    title: "Hubspot",
    href: "/settings/hubspot",
    aliases: ["/hubspot"],
  },
  {
    icon: LinkedInIcon,
    title: "LinkedIn",
    href: "/settings/linkedin",
    aliases: ["/linkedin"],
  },
  {
    icon: CSVIcon,
    title: "CSV Import",
    href: "/settings/csv-import",
    aliases: ["/csv-import"],
  },
  {
    icon: PersonaIcon,
    title: "Sender Persona",
    href: "/settings/sender-persona",
    aliases: ["/sender-persona"],
  },
  {
    icon: VideoIcon,
    title: "Video landing page",
    href: "/settings/video-landing-page",
    aliases: ["/video-landing-page"],
  },
  {
    icon: InvoiceIcon,
    title: "Invoices",
    href: "/settings/invoices",
    aliases: ["/invoices"],
  },
  {
    icon: Key,
    title: "API",
    href: "/settings/api",
    aliases: ["/api"],
  },
  {
    icon: SuppressionListIcon,
    title: "Suppression Lists",
    href: "/settings/suppression-lists",
    aliases: ["/suppression-lists"],
  },
  {
    icon: WorkspaceIcon,
    title: "Custom Domains",
    href: "/settings/custom-domains",
    aliases: ["/custom-domains"],
  },
  {
    icon: Target,
    title: "Visitor Tracking",
    href: "/settings/visitor-tracking",
    aliases: ["/visitor-tracking"],
  },
  {
    icon: Shield,
    title: "Bypass Email Verification",
    href: "/settings/bypass-email-verification",
    aliases: ["/bypass-email-verification"],
    superAdminOnly: true,
  },
  {
    icon: Coins,
    title: "Subscription Credits",
    href: "/settings/subscription-credits",
    aliases: ["/subscription-credits"],
    superAdminOnly: true,
  },
  {
    icon: BadgePercent,
    title: "Coupons",
    href: "/settings/coupons",
    aliases: ["/coupons"],
    superAdminOnly: true,
  },
];

const crmItems: SettingItemsPops[] = [
  {
    icon: Building2,
    title: "Accounts",
    href: "/crm/accounts",
    aliases: ["/accounts"],
  },
  {
    icon: UserCheck,
    title: "Leads",
    href: "/crm/leads",
    aliases: ["/leads"],
  },
  {
    icon: Users,
    title: "Users",
    href: "/crm/users",
    aliases: ["/users"],
  },
  {
    icon: Target,
    title: "Opportunities",
    href: "/crm/opportunities",
    aliases: ["/opportunities"],
  },
];

export const Sidebar = () => {
  const [isMore, setIsMore] = useState(false);
  const pathname = usePathname();
  const { canEdit } = useUser();
  const { isSuperAdmin } = useSuperAdmin();

  const isCampaigns = pathname?.includes("campaigns");
  const isEditCampaigns = pathname?.includes("edit");
  const isViewCampaigns = pathname?.includes("view");
  const isAddCampaigns = pathname?.includes("new");

  const isCampaignSidebar =
    isCampaigns && (isEditCampaigns || isViewCampaigns || isAddCampaigns);
  const isSettings = pathname?.includes("settings");
  const isCRM = pathname?.includes("crm");

  const [settingsOpenState, setSettingsOpenState] = useState(false);
  const [crmOpenState, setCrmOpenState] = useState(false);

  const toggleSettings = () => {
    setSettingsOpenState((prevState) => !prevState);
  };

  const toggleCRM = () => {
    setCrmOpenState((prevState) => !prevState);
  };

  useEffect(() => {
    if (isSettings) {
      setSettingsOpenState(true);
    }
    if (isCRM) {
      setCrmOpenState(true);
    }
  }, [isSettings, isCRM]);

  // Filter settings items based on super admin status
  const filteredSettingsItems = settingsItems.filter((item) => {
    if (item.superAdminOnly) {
      return isSuperAdmin;
    }
    return true;
  });

  // SubItem component
  const SubItem = ({
    icon: Icon,
    label,
    active,
    href = "#",
  }: {
    icon: ElementType;
    label: string;
    active?: boolean;
    href?: string;
  }) => {
    return (
      <Link
        href={href}
        className={`group flex items-center space-x-2 rounded-[4px] px-2 py-1.5 text-[14px] ${active ? "bg-[#23232880] !text-white" : "hover:bg-[#23232880]"}`}>
        <div
          className={`${active ? "opacity-100" : "opacity-60 group-hover:opacity-100"}`}>
          <Icon className="h-4 w-4" />
        </div>
        <span className="text-white">{label}</span>
      </Link>
    );
  };

  return (
    <aside
      className={`fixed top-0 h-screen overflow-y-auto overflow-x-hidden bg-gradient-to-r from-black via-[#101010] to-[#181818ab] shadow-md ${isSettings ? "z-[49]" : "w-[255px]"}`}>
      <div className="relative flex h-full flex-col items-center justify-between">
        <div className="w-full">
          <div className="pb-2 pl-6 pt-4">
            <Link href="/dashboard">
              <Image
                src="/logo.png"
                alt={config.appName || "ReachPilot-AI"}
                width={185}
                height={37}
                className="h-auto w-[185px] object-contain"
                priority
              />
              <div className="mt-2 h-[2px] w-[60px] rounded-sm bg-gradient-to-r from-white/70 to-white/10"></div>
            </Link>
          </div>

          {isCampaignSidebar && !isMore ? (
            <div className="px-3">
              <Button
                variant="secondary"
                className="w-full font-semibold"
                onClick={() => setIsMore(true)}>
                <HiOutlineDotsCircleHorizontal className="h-6 w-6" />
                More
              </Button>
            </div>
          ) : null}

          <WorkspaceMenu />

          <SuperAdminWorkspacePicker />

          {(isCampaignSidebar && isMore) || !isCampaignSidebar ? (
            <>
              <div className="align-center flex flex-col gap-1 px-3 pt-4">
                {sidebarItems.map((item) => (
                  <SidebarItem key={`sidebar-item-${item.title}`} item={item} />
                ))}

                {/* CRM Section */}
                <div
                  onClick={toggleCRM}
                  className={`hover:text-[#dcdce6f2 group mt-6 flex cursor-pointer items-center gap-3 rounded-[6px] px-4 py-3 leading-[21px] text-[#b4b4bee6] duration-200 ease-in-out ${crmOpenState ? "bg-[#23232880] !text-white hover:bg-[#23232880]" : ""}`}>
                  <Target className="h-5 w-5" />
                  <p
                    className={`text-center text-sm transition-opacity duration-300`}>
                    CRM
                  </p>
                  <div className="ml-auto">
                    {crmOpenState ? (
                      <ChevronDown className="h-4 w-4" />
                    ) : (
                      <ChevronRight className="h-4 w-4" />
                    )}
                  </div>
                </div>
                {crmOpenState && (
                  <div className="space-y-1 py-1 pl-8">
                    {crmItems?.map((item) => (
                      <SubItem
                        key={`crm-item-${item.title}`}
                        icon={item.icon}
                        label={item.title}
                        href={item?.href}
                        active={pathname?.includes(item.aliases[0])}
                      />
                    ))}
                  </div>
                )}

                {canEdit && (
                  <>
                    <div
                      onClick={toggleSettings}
                      className={`hover:text-[#dcdce6f2 group mt-6 flex cursor-pointer items-center gap-3 rounded-[6px] px-4 py-3 leading-[21px] text-[#b4b4bee6] duration-200 ease-in-out ${settingsOpenState ? "bg-[#23232880] !text-white hover:bg-[#23232880]" : ""}`}>
                      <Settings className="h-5 w-5" />
                      <p
                        className={`text-center text-sm transition-opacity duration-300`}>
                        Settings
                      </p>
                      <div className="ml-auto">
                        {settingsOpenState ? (
                          <ChevronDown className="h-4 w-4" />
                        ) : (
                          <ChevronRight className="h-4 w-4" />
                        )}
                      </div>
                    </div>
                    {settingsOpenState && (
                      <div className="space-y-1 py-1 pl-8">
                        {filteredSettingsItems?.map((item) => (
                          <SubItem
                            key={`settings-item-${item.title}`}
                            icon={item.icon}
                            label={item.title}
                            href={item?.href}
                            active={pathname?.includes(item.aliases[0])}
                          />
                        ))}
                      </div>
                    )}
                  </>
                )}

                {/* Onboarding Section */}
                <div
                  onClick={() => {
                    // This will trigger showing the onboarding bar in expanded form
                    // We need to communicate with the onboarding context
                    window.dispatchEvent(new CustomEvent("show-onboarding"));
                  }}
                  className="hover:text-[#dcdce6f2 group mt-6 flex cursor-pointer items-center gap-3 rounded-[6px] px-4 py-3 leading-[21px] text-[#b4b4bee6] duration-200 ease-in-out hover:bg-[#23232880]">
                  <GraduationCap className="h-5 w-5" />
                  <p className="text-center text-sm transition-opacity duration-300">
                    Setup Guide
                  </p>
                </div>
              </div>
              {isMore && isCampaignSidebar ? (
                <div className="px-3">
                  <Button
                    variant="secondary"
                    className="w-full font-semibold"
                    onClick={() => setIsMore(false)}>
                    <HiOutlineDotsCircleHorizontal className="h-6 w-6" />
                    Less
                  </Button>
                </div>
              ) : null}
            </>
          ) : null}
        </div>

        {!isCampaignSidebar ? (
          <div className="sticky bottom-0 mt-auto w-full cursor-pointer border-t border-t-[#232328b3] bg-gradient-to-r from-black via-[#101010] to-[#181818] p-4">
            <ButtonAccount />
          </div>
        ) : null}
      </div>
    </aside>
  );
};
