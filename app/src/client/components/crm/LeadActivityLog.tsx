"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Calendar,
  Clock,
  Mail,
  ExternalLink,
  MousePointer,
  Activity,
  Eye,
  Reply,
  UserX,
  AlertCircle,
  Send,
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  Edit3,
} from "lucide-react";
import { format } from "date-fns";
import apiClient from "@/client/services/api";
import { Spinner } from "../ui/spinner";

interface LeadActivityEvent {
  id: string;
  email_id: string | null;
  type: string;
  timestamp: string | null;
  payload: Record<string, unknown>;
  created_at: string | null;
}

interface LeadActivityEmail {
  id: string;
  subject: string | null;
  body_text: string | null;
  body_html: string | null;
  from_email: string;
  to_email: string[] | null;
  sent_at: string | null;
  received_at: string | null;
  status: string;
  sequence_number: number | null;
  campaign_id: string | null;
  campaign_name: string | null;
  message_id: string | null;
  parent_email_id: string | null;
  direction: "sent" | "received";
  activities: LeadActivityEvent[];
}

interface LeadCrmActivity {
  id: string;
  activity_type: string;
  subject: string;
  description: string | null;
  activity_date: string | null;
  due_date: string | null;
  completed: boolean | null;
  owner_id: string | null;
  created_at: string | null;
  updated_at: string | null;
}

interface LeadActivitySummary {
  lead_id: string;
  lead_name: string | null;
  lead_email: string;
  lead_linkedin_url: string | null;
  lead_status: string | null;
  lead_score: number | null;
  last_contact_date: string | null;
  next_followup_date: string | null;
  total_emails_sent: number;
  total_emails_received: number;
  total_opens: number;
  total_clicks: number;
  total_replies: number;
  total_unsubscribes: number;
  total_bounces: number;
  emails: LeadActivityEmail[];
  crm_activities: LeadCrmActivity[];
  campaigns: string[];
}

interface LeadActivityLogProps {
  leadIdentifier: string;
  isLinkedInUrl?: boolean;
  onClose?: () => void;
}

const leadActivityApi = {
  getActivity: (leadId: string, isLinkedInUrl: boolean = false) => ({
    queryKey: ["lead-activity", leadId, isLinkedInUrl],
    queryFn: async (): Promise<LeadActivitySummary> => {
      const params = new URLSearchParams({
        ...(isLinkedInUrl && { type: "linkedin" }),
      });
      return apiClient.get(`/crm/lead-activity/${leadId}?${params}`);
    },
  }),
};

const ActivityIcon = ({ type }: { type: string }) => {
  switch (type) {
    case "Open":
      return <Eye className="h-4 w-4 text-blue-400" />;
    case "LinkClick":
      return <MousePointer className="h-4 w-4 text-purple-400" />;
    case "Reply":
      return <Reply className="h-4 w-4 text-green-400" />;
    case "Unsubscribe":
      return <UserX className="h-4 w-4 text-red-400" />;
    case "Bounced":
      return <AlertCircle className="h-4 w-4 text-yellow-400" />;
    case "Send":
      return <Send className="h-4 w-4 text-emerald-400" />;
    case "Schedule":
      return <Calendar className="h-4 w-4 text-blue-400" />;
    case "VideoClick":
      return <MousePointer className="h-4 w-4 text-pink-400" />;
    case "VideoWatch":
      return <Eye className="h-4 w-4 text-pink-400" />;
    case "note":
      return <Activity className="h-4 w-4 text-amber-400" />;
    case "note_updated":
      return <Edit3 className="h-4 w-4 text-amber-400" />;
    default:
      return <Activity className="h-4 w-4 text-gray-400" />;
  }
};

const getActivityColor = (type: string) => {
  switch (type) {
    case "Open":
      return "text-blue-400";
    case "LinkClick":
      return "text-purple-400";
    case "Reply":
      return "text-green-400";
    case "Unsubscribe":
      return "text-red-400";
    case "Bounced":
      return "text-yellow-400";
    case "Send":
      return "text-emerald-400";
    case "Schedule":
      return "text-blue-400";
    case "VideoClick":
    case "VideoWatch":
      return "text-pink-400";
    case "note":
      return "text-amber-400";
    case "note_updated":
      return "text-amber-400";
    default:
      return "text-gray-400";
  }
};

const formatActivityType = (type: string) => {
  switch (type) {
    case "Open":
      return "Email Opened";
    case "LinkClick":
      return "Link Clicked";
    case "Reply":
      return "Email Replied";
    case "Unsubscribe":
      return "Unsubscribed";
    case "Bounced":
      return "Email Bounced";
    case "Send":
      return "Email Sent";
    case "Schedule":
      return "Email Scheduled";
    case "VideoClick":
      return "Video Clicked";
    case "VideoWatch":
      return "Video Watched";
    case "note":
      return "Note Added";
    case "note_updated":
      return "Note Updated";
    default:
      return type;
  }
};

export const LeadActivityLog: React.FC<LeadActivityLogProps> = ({
  leadIdentifier,
  isLinkedInUrl = false,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<
    "timeline" | "emails" | "activities" | "summary"
  >("timeline");
  const [_expandedEmail, _setExpandedEmail] = useState<string | null>(null);

  const {
    data: activity,
    isLoading,
    error,
  } = useQuery(leadActivityApi.getActivity(leadIdentifier, isLinkedInUrl));


  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error || !activity) {
    return (
      <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-6 text-center">
        <p className="text-red-400">
          Failed to load lead activity. Please try again.
        </p>
      </div>
    );
  }

  // Create a unified timeline combining emails and activities
  const timelineItems = [
    ...activity.emails.map((email) => {
      // Combine duplicate activities of the same type for this email
      const combinedActivities = email.activities.reduce((acc, activity) => {
        const key = `${activity.type}-${activity.email_id}`;
        if (!acc[key]) {
          acc[key] = {
            ...activity,
            count: 1,
            timestamps: [activity.timestamp].filter(Boolean),
          };
        } else {
          acc[key].count += 1;
          if (activity.timestamp) {
            acc[key].timestamps.push(activity.timestamp);
          }
        }
        return acc;
      }, {} as Record<string, LeadActivityEvent & { count: number; timestamps: (string | null)[] }>);

      // Convert back to array and sort by most recent timestamp
      const processedActivities = Object.values(combinedActivities).map((act: LeadActivityEvent & { count: number; timestamps: (string | null)[] }) => ({
        ...act,
        timestamp: act.timestamps
          .filter((timestamp): timestamp is string => timestamp !== null)
          .sort((a: string, b: string) => 
            new Date(b).getTime() - new Date(a).getTime()
          )[0], // Use the most recent timestamp
      }));

      return {
        id: email.id,
        type: "email" as const,
        timestamp: email.sent_at || email.received_at,
        data: {
          ...email,
          activities: processedActivities,
        },
      };
    }),
    ...activity.crm_activities.map((act) => ({
      id: act.id,
      type: "crm_activity" as const,
      timestamp: act.activity_date || act.created_at,
      data: act,
    })),
  ]
    .filter((item) => item.timestamp)
    .sort(
      (a, b) =>
        new Date(b.timestamp!).getTime() - new Date(a.timestamp!).getTime(),
    );


  return (
    <div className="min-h-screen bg-[#050507] text-white">
      {/* Header */}
      <div className="border-b border-zinc-700 bg-zinc-800 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            {onClose && (
              <button
                onClick={onClose}
                className="flex items-center gap-2 text-zinc-400 hover:text-white">
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>
            )}
            <div>
              <h1 className="text-xl font-bold">
                {activity.lead_name || activity.lead_email}
              </h1>
              <p className="text-sm text-zinc-400">{activity.lead_email}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {activity.lead_linkedin_url && (
              <a
                href={activity.lead_linkedin_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white hover:bg-zinc-700">
                <ExternalLink className="h-4 w-4" />
                LinkedIn
              </a>
            )}
            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                activity.lead_status === "new"
                  ? "bg-blue-500/20 text-blue-400"
                  : activity.lead_status === "contacted"
                    ? "bg-yellow-500/20 text-yellow-400"
                    : activity.lead_status === "qualified"
                      ? "bg-green-500/20 text-green-400"
                      : "bg-zinc-500/20 text-zinc-400"
              }`}>
              {activity.lead_status || "Unknown"}
            </span>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-4 px-6 py-4 sm:grid-cols-4 lg:grid-cols-7">
        <div className="rounded-lg border border-zinc-700 bg-zinc-800 p-3">
          <div className="mb-1 flex items-center gap-2">
            <Send className="h-4 w-4 text-emerald-400" />
            <span className="text-xs text-zinc-400">Sent</span>
          </div>
          <div className="text-lg font-bold">{activity.total_emails_sent}</div>
        </div>
        <div className="rounded-lg border border-zinc-700 bg-zinc-800 p-3">
          <div className="mb-1 flex items-center gap-2">
            <Reply className="h-4 w-4 text-green-400" />
            <span className="text-xs text-zinc-400">Replies</span>
          </div>
          <div className="text-lg font-bold">{activity.total_replies}</div>
        </div>
        <div className="rounded-lg border border-zinc-700 bg-zinc-800 p-3">
          <div className="mb-1 flex items-center gap-2">
            <Eye className="h-4 w-4 text-blue-400" />
            <span className="text-xs text-zinc-400">Opens</span>
          </div>
          <div className="text-lg font-bold">{activity.total_opens}</div>
        </div>
        <div className="rounded-lg border border-zinc-700 bg-zinc-800 p-3">
          <div className="mb-1 flex items-center gap-2">
            <MousePointer className="h-4 w-4 text-purple-400" />
            <span className="text-xs text-zinc-400">Clicks</span>
          </div>
          <div className="text-lg font-bold">{activity.total_clicks}</div>
        </div>
        <div className="rounded-lg border border-zinc-700 bg-zinc-800 p-3">
          <div className="mb-1 flex items-center gap-2">
            <UserX className="h-4 w-4 text-red-400" />
            <span className="text-xs text-zinc-400">Unsubscribes</span>
          </div>
          <div className="text-lg font-bold">{activity.total_unsubscribes}</div>
        </div>
        <div className="rounded-lg border border-zinc-700 bg-zinc-800 p-3">
          <div className="mb-1 flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-yellow-400" />
            <span className="text-xs text-zinc-400">Bounces</span>
          </div>
          <div className="text-lg font-bold">{activity.total_bounces}</div>
        </div>
        <div className="rounded-lg border border-zinc-700 bg-zinc-800 p-3">
          <div className="mb-1 flex items-center gap-2">
            <Activity className="h-4 w-4 text-emerald-400" />
            <span className="text-xs text-zinc-400">Score</span>
          </div>
          <div className="text-lg font-bold">{activity.lead_score || 0}</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-zinc-700 px-6">
        <div className="flex space-x-8">
          {[
            { id: "timeline", label: "Timeline", icon: Clock },
            { id: "emails", label: "Emails", icon: Mail },
            { id: "activities", label: "Activities", icon: Activity },
            { id: "summary", label: "Summary", icon: CheckCircle },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() =>
                setActiveTab(
                  tab.id as "timeline" | "emails" | "activities" | "summary",
                )
              }
              className={`flex items-center gap-2 border-b-2 py-4 text-sm font-medium ${
                activeTab === tab.id
                  ? "border-emerald-500 text-emerald-500"
                  : "border-transparent text-zinc-400 hover:text-zinc-300"
              }`}>
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="px-6 py-6">
        {activeTab === "timeline" && (
          <div className="space-y-4">
            {timelineItems.length === 0 ? (
              <div className="py-8 text-center text-zinc-400">
                <Clock className="mx-auto mb-4 h-12 w-12 text-zinc-500" />
                <p>No activity found for this lead</p>
              </div>
            ) : (
              timelineItems.map((item) => (
                <div
                  key={`${item.type}-${item.id}`}
                  className="rounded-lg border border-zinc-700 bg-zinc-800 p-4">
                  {item.type === "email" && (
                    <div>
                      <div className="mb-2 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-8 w-8 items-center justify-center rounded-full ${
                              item.data.direction === "sent"
                                ? "bg-emerald-500/20"
                                : "bg-blue-500/20"
                            }`}>
                            {item.data.direction === "sent" ? (
                              <ArrowRight className="h-4 w-4 text-emerald-400" />
                            ) : (
                              <ArrowLeft className="h-4 w-4 text-blue-400" />
                            )}
                          </div>
                          <div>
                            <p className="font-medium">
                              {item.data.direction === "sent"
                                ? "Sent Email"
                                : "Received Email"}
                            </p>
                            <p className="text-sm text-zinc-400">
                              {item.data.subject || "No subject"}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-zinc-400">
                            {format(new Date(item.timestamp!), "MMM d, yyyy")}
                          </p>
                          <p className="text-xs text-zinc-500">
                            {format(new Date(item.timestamp!), "h:mm a")}
                          </p>
                        </div>
                      </div>

                      {/* Email Activities */}
                      {item.data.activities.length > 0 && (
                        <div className="mb-3">
                          <div className="flex flex-wrap gap-2">
                            {item.data.activities.map((act) => (
                              <div
                                key={act.id}
                                className="flex items-center gap-2 rounded-full bg-zinc-700 px-3 py-1 text-xs">
                                <ActivityIcon type={act.type} />
                                <span className={getActivityColor(act.type)}>
                                  {formatActivityType(act.type)}
                                  {act.count > 1 && (
                                    <span className="ml-1 text-zinc-300">
                                      ({act.count})
                                    </span>
                                  )}
                                </span>
                                {act.timestamp && (
                                  <span className="text-zinc-400">
                                    {format(
                                      new Date(act.timestamp),
                                      "MMM d, h:mm a",
                                    )}
                                  </span>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Campaign Info */}
                      {item.data.campaign_name && (
                        <div className="mb-3">
                          <span className="inline-flex items-center rounded-full bg-emerald-500/20 px-2 py-1 text-xs text-emerald-400">
                            Campaign: {item.data.campaign_name}
                          </span>
                        </div>
                      )}

                      {/* Email Body - Always Visible */}
                      {item.data.body_text && (
                        <div className="mt-3">
                          <div className="rounded-lg bg-zinc-900 p-4 text-sm">
                            <pre className="whitespace-pre-wrap text-zinc-300">
                              {item.data.body_text}
                            </pre>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {item.type === "crm_activity" && (
                    <div>
                      <div className="mb-2 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-500/20">
                            <Activity className="h-4 w-4 text-blue-400" />
                          </div>
                          <div>
                            <p className="font-medium">
                              {item.data.activity_type}
                            </p>
                            <p className="text-sm text-zinc-400">
                              {item.data.subject}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-zinc-400">
                            {format(new Date(item.timestamp!), "MMM d, yyyy")}
                          </p>
                          <p className="text-xs text-zinc-500">
                            {format(new Date(item.timestamp!), "h:mm a")}
                          </p>
                        </div>
                      </div>
                      {item.data.description && (
                        <div className="ml-11 text-sm text-zinc-300">
                          {item.data.description}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === "emails" && (
          <div className="space-y-4">
            {activity.emails.length === 0 ? (
              <div className="py-8 text-center text-zinc-400">
                <Mail className="mx-auto mb-4 h-12 w-12 text-zinc-500" />
                <p>No emails found for this lead</p>
              </div>
            ) : (
              activity.emails.map((email) => (
                <div
                  key={email.id}
                  className="rounded-lg border border-zinc-700 bg-zinc-800 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-full ${
                          email.direction === "sent"
                            ? "bg-emerald-500/20"
                            : "bg-blue-500/20"
                        }`}>
                        {email.direction === "sent" ? (
                          <ArrowRight className="h-4 w-4 text-emerald-400" />
                        ) : (
                          <ArrowLeft className="h-4 w-4 text-blue-400" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium">
                          {email.subject || "No subject"}
                        </p>
                        <p className="text-sm text-zinc-400">
                          {email.direction === "sent" ? "To:" : "From:"}{" "}
                          {email.direction === "sent"
                            ? email.to_email?.[0]
                            : email.from_email}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-zinc-400">
                        {format(
                          new Date(email.sent_at || email.received_at || ""),
                          "MMM d, yyyy",
                        )}
                      </p>
                      <p className="text-xs text-zinc-500">
                        {format(
                          new Date(email.sent_at || email.received_at || ""),
                          "h:mm a",
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Email Activities */}
                  {email.activities.length > 0 && (
                    <div className="mb-3">
                      <div className="flex flex-wrap gap-2">
                        {email.activities.map((act) => (
                          <div
                            key={act.id}
                            className="flex items-center gap-2 rounded-full bg-zinc-700 px-3 py-1 text-xs">
                            <ActivityIcon type={act.type} />
                            <span className={getActivityColor(act.type)}>
                              {formatActivityType(act.type)}
                            </span>
                            {act.timestamp && (
                              <span className="text-zinc-400">
                                {format(
                                  new Date(act.timestamp),
                                  "MMM d, h:mm a",
                                )}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Campaign Info */}
                  {email.campaign_name && (
                    <div className="mb-3">
                      <span className="inline-flex items-center rounded-full bg-emerald-500/20 px-2 py-1 text-xs text-emerald-400">
                        Campaign: {email.campaign_name}
                      </span>
                    </div>
                  )}

                  {/* Email Body - Always Visible */}
                  {email.body_text && (
                    <div className="mt-3">
                      <div className="rounded-lg bg-zinc-900 p-4 text-sm">
                        <pre className="whitespace-pre-wrap text-zinc-300">
                          {email.body_text}
                        </pre>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === "activities" && (
          <div className="space-y-4">
            {activity.crm_activities.length === 0 ? (
              <div className="py-8 text-center text-zinc-400">
                <Activity className="mx-auto mb-4 h-12 w-12 text-zinc-500" />
                <p>No CRM activities found for this lead</p>
              </div>
            ) : (
              activity.crm_activities.map((act) => (
                <div
                  key={act.id}
                  className="rounded-lg border border-zinc-700 bg-zinc-800 p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-500/20">
                        <Activity className="h-4 w-4 text-blue-400" />
                      </div>
                      <div>
                        <p className="font-medium">{act.activity_type}</p>
                        <p className="text-sm text-zinc-400">{act.subject}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-zinc-400">
                        {format(
                          new Date(act.activity_date || act.created_at || ""),
                          "MMM d, yyyy",
                        )}
                      </p>
                      <p className="text-xs text-zinc-500">
                        {format(
                          new Date(act.activity_date || act.created_at || ""),
                          "h:mm a",
                        )}
                      </p>
                    </div>
                  </div>
                  {act.description && (
                    <div className="ml-11 text-sm text-zinc-300">
                      {act.description}
                    </div>
                  )}
                  {act.due_date && (
                    <div className="ml-11 mt-2 text-xs text-zinc-400">
                      Due: {format(new Date(act.due_date), "MMM d, yyyy")}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === "summary" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="rounded-lg border border-zinc-700 bg-zinc-800 p-4">
                <h3 className="mb-3 font-medium">Lead Information</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Name:</span>
                    <span>{activity.lead_name || "Not provided"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Email:</span>
                    <span>{activity.lead_email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Status:</span>
                    <span className="capitalize">
                      {activity.lead_status || "Unknown"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Score:</span>
                    <span>{activity.lead_score || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Last Contact:</span>
                    <span>
                      {activity.last_contact_date
                        ? format(
                            new Date(activity.last_contact_date),
                            "MMM d, yyyy",
                          )
                        : "Never"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-zinc-700 bg-zinc-800 p-4">
                <h3 className="mb-3 font-medium">Engagement Summary</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Emails Sent:</span>
                    <span>{activity.total_emails_sent}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Emails Received:</span>
                    <span>{activity.total_emails_received}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Open Rate:</span>
                    <span>
                      {activity.total_emails_sent > 0
                        ? `${((activity.total_opens / activity.total_emails_sent) * 100).toFixed(1)}%`
                        : "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Click Rate:</span>
                    <span>
                      {activity.total_emails_sent > 0
                        ? `${((activity.total_clicks / activity.total_emails_sent) * 100).toFixed(1)}%`
                        : "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Reply Rate:</span>
                    <span>
                      {activity.total_emails_sent > 0
                        ? `${((activity.total_replies / activity.total_emails_sent) * 100).toFixed(1)}%`
                        : "N/A"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {activity.campaigns.length > 0 && (
              <div className="rounded-lg border border-zinc-700 bg-zinc-800 p-4">
                <h3 className="mb-3 font-medium">Campaigns</h3>
                <div className="flex flex-wrap gap-2">
                  {activity.campaigns.map((campaign, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center rounded-full bg-emerald-500/20 px-3 py-1 text-sm text-emerald-400">
                      {campaign}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
