import { cn } from "@/client/utils/cn";
import { FiLinkedin } from "react-icons/fi";
import React from "react";

interface LinkedInAccount {
  id: string;
  email: string;
  linkedin_url: string;
  linkedin_account_type: "basic" | "sales_navigator";
  linkedin_connect_used: number;
  linkedin_follow_used: number;
  linkedin_interact_used: number;
  linkedin_leadsearch_used: number;
  linkedin_message_used: number;
  usage_reset_date: string;
}

interface LinkedInCreditsData {
  campaigns: {
    allocated: number;
    used: number;
    remaining: number;
  };
  seats: {
    allocated: number;
    used: number;
    remaining: number;
  };
  connects_per_day: {
    allocated: number;
    used: number;
    remaining: number;
  };
  messages_per_day: {
    allocated: number;
    used: number;
    remaining: number;
  };
  interacts_per_day: {
    allocated: number;
    used: number;
    remaining: number;
  };
  follows_per_day: {
    allocated: number;
    used: number;
    remaining: number;
  };
  leadsearch_per_day: {
    allocated: number;
    used: number;
    remaining: number;
  };
  lead_credits: {
    allocated: number;
    used: number;
    remaining: number;
  };
}

interface LinkedInCreditsOverviewProps {
  linkedinAccounts: LinkedInAccount[];
  linkedinCredits?: LinkedInCreditsData;
}

const getAccountTypeLabel = (type: string) => {
  return type === "sales_navigator" ? "Sales Navigator" : "Basic";
};

const getUsagePercentage = (used: number, allocated: number) => {
  if (allocated === 0) {
    return 0;
  }
  return Math.min((used / allocated) * 100, 100);
};

export const LinkedInCreditsOverview: React.FC<
  LinkedInCreditsOverviewProps
> = ({ linkedinAccounts, linkedinCredits }) => {
  if (!linkedinAccounts || linkedinAccounts.length === 0) {
    return null;
  }

  return (
    <div className="mb-6 mt-8">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-2xl font-semibold">
            <FiLinkedin className="h-6 w-6 text-blue-500" />
            LinkedIn Account Credits
          </h2>
          <p className="text-sm text-zinc-400">
            LinkedIn account-specific credit usage and limits
          </p>
        </div>
      </div>

      {/* Account Overview Cards */}
      <div className="mb-6">
        <h3 className="mb-3 text-lg font-medium text-zinc-300">
          LinkedIn Accounts
        </h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {linkedinAccounts.map((account) => {
            // Get subscription limits from linkedinCredits
            const connectsLimit =
              linkedinCredits?.connects_per_day?.allocated || 0;
            const messagesLimit =
              linkedinCredits?.messages_per_day?.allocated || 0;
            const interactsLimit =
              linkedinCredits?.interacts_per_day?.allocated || 0;
            const followsLimit =
              linkedinCredits?.follows_per_day?.allocated || 0;
            const leadsearchLimit =
              linkedinCredits?.leadsearch_per_day?.allocated || 0;
            const leadCreditsLimit =
              linkedinCredits?.lead_credits?.allocated || 0;

            // Calculate usage percentages
            const connectsPercent = getUsagePercentage(
              account.linkedin_connect_used,
              connectsLimit,
            );
            const messagesPercent = getUsagePercentage(
              account.linkedin_message_used,
              messagesLimit,
            );
            const interactsPercent = getUsagePercentage(
              account.linkedin_interact_used,
              interactsLimit,
            );
            const followsPercent = getUsagePercentage(
              account.linkedin_follow_used,
              followsLimit,
            );
            const leadsearchPercent = getUsagePercentage(
              account.linkedin_leadsearch_used,
              leadsearchLimit,
            );
            // For lead credits, usage is not per account, so just show the allocated value if needed

            return (
              <div
                key={account.id}
                className="rounded-lg border border-zinc-800/40 bg-zinc-800/95 p-4 transition-all duration-300 hover:border-zinc-700/50">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FiLinkedin className="h-4 w-4 text-blue-500" />
                    <span className="text-sm font-medium text-white">
                      {account.email}
                    </span>
                  </div>
                  <span className="rounded-full bg-blue-900/30 px-2 py-1 text-xs font-medium text-blue-400">
                    {getAccountTypeLabel(account.linkedin_account_type)}
                  </span>
                </div>

                <div className="space-y-3">
                  {/* Connects */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-zinc-400">Connects:</span>
                      <span className="text-white">
                        {account.linkedin_connect_used} / {connectsLimit}
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-zinc-700/50">
                      <div
                        className={cn(
                          "h-full transition-all duration-500 ease-out",
                          {
                            "bg-red-500": connectsPercent >= 100,
                            "bg-yellow-500":
                              connectsPercent > 80 && connectsPercent < 100,
                            "bg-green-500": connectsPercent <= 80,
                          },
                        )}
                        style={{
                          width: `${connectsPercent}%`,
                        }}
                      />
                    </div>
                  </div>

                  {/* Messages */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-zinc-400">Messages:</span>
                      <span className="text-white">
                        {account.linkedin_message_used} / {messagesLimit}
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-zinc-700/50">
                      <div
                        className={cn(
                          "h-full transition-all duration-500 ease-out",
                          {
                            "bg-red-500": messagesPercent >= 100,
                            "bg-yellow-500":
                              messagesPercent > 80 && messagesPercent < 100,
                            "bg-green-500": messagesPercent <= 80,
                          },
                        )}
                        style={{
                          width: `${messagesPercent}%`,
                        }}
                      />
                    </div>
                  </div>

                  {/* Interactions */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-zinc-400">Interactions:</span>
                      <span className="text-white">
                        {account.linkedin_interact_used} / {interactsLimit}
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-zinc-700/50">
                      <div
                        className={cn(
                          "h-full transition-all duration-500 ease-out",
                          {
                            "bg-red-500": interactsPercent >= 100,
                            "bg-yellow-500":
                              interactsPercent > 80 && interactsPercent < 100,
                            "bg-green-500": interactsPercent <= 80,
                          },
                        )}
                        style={{
                          width: `${interactsPercent}%`,
                        }}
                      />
                    </div>
                  </div>

                  {/* Follows */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-zinc-400">Follows:</span>
                      <span className="text-white">
                        {account.linkedin_follow_used} / {followsLimit}
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-zinc-700/50">
                      <div
                        className={cn(
                          "h-full transition-all duration-500 ease-out",
                          {
                            "bg-red-500": followsPercent >= 100,
                            "bg-yellow-500":
                              followsPercent > 80 && followsPercent < 100,
                            "bg-green-500": followsPercent <= 80,
                          },
                        )}
                        style={{
                          width: `${followsPercent}%`,
                        }}
                      />
                    </div>
                  </div>

                  {/* Lead Search */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-zinc-400">Lead Search:</span>
                      <span className="text-white">
                        {account.linkedin_leadsearch_used} / {leadsearchLimit}
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-zinc-700/50">
                      <div
                        className={cn(
                          "h-full transition-all duration-500 ease-out",
                          {
                            "bg-red-500": leadsearchPercent >= 100,
                            "bg-yellow-500":
                              leadsearchPercent > 80 && leadsearchPercent < 100,
                            "bg-green-500": leadsearchPercent <= 80,
                          },
                        )}
                        style={{
                          width: `${leadsearchPercent}%`,
                        }}
                      />
                    </div>
                  </div>
                  {/* Lead Credits (display as a static value, not a bar, since usage is not per account) */}
                  {leadCreditsLimit > 0 && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-zinc-400">Lead Credits:</span>
                        <span className="text-white">{leadCreditsLimit}</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-3 border-t border-zinc-700/50 pt-3">
                  <div className="text-xs text-zinc-400">
                    Daily Reset:{" "}
                    {new Date(account.usage_reset_date).toLocaleDateString()}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default LinkedInCreditsOverview;
