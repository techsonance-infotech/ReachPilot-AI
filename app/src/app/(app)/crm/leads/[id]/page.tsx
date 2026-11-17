"use client";

import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { CrmHeader } from "@/client/components/common/CrmHeader";
import {
  ArrowLeft,
  Phone,
  Building2,
  User,
  Calendar,
  Activity,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Loader,
  Edit3,
  Trash2,
  Save,
  X,
  MessageSquarePlus,
  Eye,
  Mouse,
  MessageCircle,
  UserX,
  AlertTriangle,
  UserPlus,
  Link,
  ThumbsUp,
  FileText,
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import apiClient from "@/client/services/api";
import { Spinner } from "@/client/components/ui/spinner";
import { linkedinApi } from "@/client/api/query-keys/linkedin";
import { Prospect, MessageSent } from "@/types/linkedin";

interface CrmUser {
  id: string;
  display_name: string;
  email: string | null;
  job_title: string | null;
  is_active: boolean;
}

interface Lead {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  full_name: string | null;
  job_title: string | null;
  department: string | null;
  phone_number: string | null;
  mobile_number: string | null;
  linkedin_url: string | null;
  twitter_handle: string | null;
  lead_status: string;
  lead_score: number | null;
  lead_source: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  timezone: string | null;
  tags: string[];
  sources: string[];
  custom_fields: Record<string, unknown>;
  is_from_campaign: boolean;
  campaign_names: string[];
  owner: string | null;
  created_at: string;
  updated_at: string;
  account?: {
    id: string;
    name: string;
    domain: string;
    industry: string;
    company_size: string;
    city: string;
    state: string;
    country: string;
  } | null;
}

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

// Timeline data type definitions
interface EmailTimelineData {
  id: string;
  direction: string;
  subject: string | null;
  from_email: string;
  to_email: string[];
  body_text: string | null;
  campaign_name: string | null;
  activities: LeadActivityEvent[];
}

interface EmailActivityTimelineData {
  id: string;
  type: string;
  timestamp: string | null;
  payload: Record<string, unknown>;
  email: LeadActivityEmail;
  count?: number;
}

interface CrmActivityTimelineData {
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
  [key: string]: unknown;
}

interface Note {
  id: string;
  lead_id: string;
  workspace_id: string;
  crm_user_id: string;
  content: string;
  created_at: string;
  updated_at: string;
  created_by?: {
    display_name: string;
  };
}

interface NoteTimelineData {
  id: string;
  content: string;
  created_at: string;
  updated_at: string;
  crm_user_id: string;
  created_by?: {
    display_name: string;
  };
}

interface LinkedInActivityData {
  _id: string;
  time: string;
  message?: string;
  action: string;
  campaignId?: string;
}

// Discriminated union for timeline items
interface BaseTimelineItem {
  id: string;
  timestamp: string;
}

interface EmailTimelineItem extends BaseTimelineItem {
  type: "email";
  data: EmailTimelineData;
}

interface EmailActivityTimelineItem extends BaseTimelineItem {
  type: "email_activity";
  data: EmailActivityTimelineData;
}

interface CrmActivityTimelineItem extends BaseTimelineItem {
  type: "crm_activity";
  data: CrmActivityTimelineData;
}

interface NoteTimelineItem extends BaseTimelineItem {
  type: "note";
  data: NoteTimelineData;
}

interface LinkedInActivityTimelineItem extends BaseTimelineItem {
  type: "linkedin_activity";
  data: LinkedInActivityData;
}

type TimelineItem =
  | EmailTimelineItem
  | EmailActivityTimelineItem
  | CrmActivityTimelineItem
  | NoteTimelineItem
  | LinkedInActivityTimelineItem;

// Type guards for safe property access
const isEmailItem = (item: TimelineItem): item is EmailTimelineItem => {
  return item.type === "email";
};

const isEmailActivityItem = (
  item: TimelineItem,
): item is EmailActivityTimelineItem => {
  return item.type === "email_activity";
};

const isCrmActivityItem = (
  item: TimelineItem,
): item is CrmActivityTimelineItem => {
  return item.type === "crm_activity";
};

const isNoteItem = (item: TimelineItem): item is NoteTimelineItem => {
  return item.type === "note";
};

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

// Notes API
const notesApi = {
  createNote: () => ({
    mutationFn: ({ leadId, content }: { leadId: string; content: string }) =>
      apiClient.post(`/crm/lead-notes/${leadId}`, { content }),
  }),

  updateNote: () => ({
    mutationFn: ({
      noteId,
      leadId,
      content,
    }: {
      noteId: string;
      leadId: string;
      content: string;
    }) => apiClient.put(`/crm/note/${noteId}?leadId=${leadId}`, { content }),
  }),

  deleteNote: () => ({
    mutationFn: ({ noteId, leadId }: { noteId: string; leadId: string }) =>
      apiClient.delete(`/crm/note/${noteId}?leadId=${leadId}`),
  }),
};

const getLinkedInActivityIcon = (
  action: string,
  className: string = "h-5 w-5",
) => {
  // Check if this is a message action
  const isMessageAction =
    action.includes("message-1") ||
    action.includes("message-2") ||
    action.includes("message-3") ||
    action.includes("message-4") ||
    action.includes("In-message-1") ||
    action.includes("In-message-2") ||
    action.includes("In-message-3") ||
    action.includes("In-message-4");

  if (isMessageAction) {
    return <MessageSquarePlus className={`${className} text-blue-400`} />;
  } else if (action.includes("reply") || action.includes("response")) {
    return <MessageCircle className={`${className} text-green-400`} />;
  } else if (action.includes("follow")) {
    return <UserPlus className={`${className} text-purple-400`} />;
  } else if (action.includes("connect")) {
    return <Link className={`${className} text-cyan-400`} />;
  } else if (action.includes("profile")) {
    return <User className={`${className} text-indigo-400`} />;
  } else if (action.includes("company")) {
    return <Building2 className={`${className} text-orange-400`} />;
  } else {
    return <Activity className={`${className} text-blue-400`} />;
  }
};

// Comprehensive function that returns both icon and color information for LinkedIn actions
const getLinkedInActionInfo = (
  action: string,
  className: string = "h-5 w-5",
) => {
  const isMessageAction =
    action.includes("message-1") ||
    action.includes("message-2") ||
    action.includes("message-3") ||
    action.includes("message-4") ||
    action.includes("In-message-1") ||
    action.includes("In-message-2") ||
    action.includes("In-message-3") ||
    action.includes("In-message-4");

  if (isMessageAction) {
    // Extract message number for badge
    let messageNumber = "";
    if (action.includes("message-1")) {
      messageNumber = "Message 1";
    } else if (action.includes("message-2")) {
      messageNumber = "Message 2";
    } else if (action.includes("message-3")) {
      messageNumber = "Message 3";
    } else if (action.includes("message-4")) {
      messageNumber = "Message 4";
    } else if (action.includes("In-message-1")) {
      messageNumber = "In-Message 1";
    } else if (action.includes("In-message-2")) {
      messageNumber = "In-Message 2";
    } else if (action.includes("In-message-3")) {
      messageNumber = "In-Message 3";
    } else if (action.includes("In-message-4")) {
      messageNumber = "In-Message 4";
    }

    return {
      icon: <MessageSquarePlus className={`${className} text-blue-400`} />,
      iconColor: "text-blue-400",
      borderColor: "border-blue-500/20",
      bgColor: "bg-blue-500/10",
      badgeBorderColor: "border-blue-500/30",
      badgeBgColor: "bg-blue-500/20",
      badgeTextColor: "text-blue-400",
      badgeText: messageNumber,
      titleText: `${messageNumber} Sent`,
    };
  } else if (action.includes("reply") || action.includes("response")) {
    return {
      icon: <MessageCircle className={`${className} text-green-400`} />,
      iconColor: "text-green-400",
      borderColor: "border-green-500/20",
      bgColor: "bg-green-500/10",
      badgeBorderColor: "border-green-500/30",
      badgeBgColor: "bg-green-500/20",
      badgeTextColor: "text-green-400",
      badgeText: "Reply",
      titleText: "Reply Received",
    };
  } else if (action.includes("follow")) {
    return {
      icon: <UserPlus className={`${className} text-purple-400`} />,
      iconColor: "text-purple-400",
      borderColor: "border-purple-500/20",
      bgColor: "bg-purple-500/10",
      badgeBorderColor: "border-purple-500/30",
      badgeBgColor: "bg-purple-500/20",
      badgeTextColor: "text-purple-400",
      badgeText: "Follow",
      titleText: "Profile Followed",
    };
  } else if (action.includes("connect")) {
    return {
      icon: <Link className={`${className} text-cyan-400`} />,
      iconColor: "text-cyan-400",
      borderColor: "border-cyan-500/20",
      bgColor: "bg-cyan-500/10",
      badgeBorderColor: "border-cyan-500/30",
      badgeBgColor: "bg-cyan-500/20",
      badgeTextColor: "text-cyan-400",
      badgeText: "Connect",
      titleText: "Connection Request Sent",
    };
  } else if (action.includes("interact")) {
    return {
      icon: <ThumbsUp className={`${className} text-pink-400`} />,
      iconColor: "text-pink-400",
      borderColor: "border-pink-500/20",
      bgColor: "bg-pink-500/10",
      badgeBorderColor: "border-pink-500/30",
      badgeBgColor: "bg-pink-500/20",
      badgeTextColor: "text-pink-400",
      badgeText: "Interact",
      titleText: "Like and Comment on that post",
    };
  } else {
    return {
      icon: <Activity className={`${className} text-blue-400`} />,
      iconColor: "text-blue-400",
      borderColor: "border-blue-500/20",
      bgColor: "bg-blue-500/10",
      badgeBorderColor: "border-blue-500/30",
      badgeBgColor: "bg-blue-500/20",
      badgeTextColor: "text-blue-400",
      badgeText: "Activity",
      titleText: "Activity Performed",
    };
  }
};

const ActivityIcon = ({
  type,
  className = "h-5 w-5",
}: {
  type: string;
  className?: string;
}) => {
  switch (type) {
    case "Open":
      return <Activity className={`${className} text-blue-400`} />;
    case "LinkClick":
      return <Activity className={`${className} text-purple-400`} />;
    case "Reply":
      return <Activity className={`${className} text-green-400`} />;
    case "Unsubscribe":
      return <Activity className={`${className} text-red-400`} />;
    case "Bounced":
      return <Activity className={`${className} text-yellow-400`} />;
    case "Send":
      return <Activity className={`${className} text-emerald-400`} />;
    case "Schedule":
      return <Calendar className={`${className} text-blue-400`} />;
    case "VideoClick":
      return <Activity className={`${className} text-pink-400`} />;
    case "VideoWatch":
      return <Activity className={`${className} text-pink-400`} />;
    case "call":
      return <Phone className={`${className} text-indigo-400`} />;
    case "meeting":
      return <Calendar className={`${className} text-cyan-400`} />;
    case "note":
      return <Activity className={`${className} text-amber-400`} />;
    case "note_updated":
      return <Edit3 className={`${className} text-amber-400`} />;
    case "task":
      return <Activity className={`${className} text-teal-400`} />;
    case "follow":
      return <User className={`${className} text-blue-400`} />;
    case "interact":
      return <Activity className={`${className} text-purple-400`} />;
    case "inMail-message-1":
    case "inMail-message-2":
    case "inMail-message-3":
      return <MessageSquarePlus className={`${className} text-green-400`} />;
    case "linkedin_activity":
      return <MessageSquarePlus className={`${className} text-blue-400`} />;
    default:
      return <Activity className={`${className} text-gray-400`} />;
  }
};

const getActivityColor = (type: string) => {
  switch (type) {
    case "Open":
      return "border-blue-400 bg-blue-400/10";
    case "LinkClick":
      return "border-purple-400 bg-purple-400/10";
    case "Reply":
      return "border-green-400 bg-green-400/10";
    case "Unsubscribe":
      return "border-red-400 bg-red-400/10";
    case "Bounced":
      return "border-yellow-400 bg-yellow-400/10";
    case "Send":
      return "border-emerald-400 bg-emerald-400/10";
    case "Schedule":
      return "border-blue-400 bg-blue-400/10";
    case "VideoClick":
    case "VideoWatch":
      return "border-pink-400 bg-pink-400/10";
    case "call":
      return "border-indigo-400 bg-indigo-400/10";
    case "meeting":
      return "border-cyan-400 bg-cyan-400/10";
    case "note":
      return "border-amber-400 bg-amber-400/10";
    case "note_updated":
      return "border-amber-400 bg-amber-400/10";
    case "task":
      return "border-teal-400 bg-teal-400/10";
    case "follow":
      return "border-blue-400 bg-blue-400/10";
    case "interact":
      return "border-purple-400 bg-purple-400/10";
    case "inMail-message-1":
    case "inMail-message-2":
    case "inMail-message-3":
      return "border-green-400 bg-green-400/10";
    default:
      return "border-gray-400 bg-gray-400/10";
  }
};

const formatActivityType = (type: string) => {
  // Handle LinkedIn specific actions with more descriptive text
  if (type.includes("message-1")) {
    return "Message 1 Sent";
  }
  if (type.includes("message-2")) {
    return "Message 2 Sent";
  }
  if (type.includes("message-3")) {
    return "Message 3 Sent";
  }
  if (type.includes("message-4")) {
    return "Message 4 Sent";
  }
  if (type.includes("In-message-1")) {
    return "InMail Message 1";
  }
  if (type.includes("In-message-2")) {
    return "InMail Message 2";
  }
  if (type.includes("In-message-3")) {
    return "InMail Message 3";
  }
  if (type.includes("In-message-4")) {
    return "InMail Message 4";
  }
  if (type.includes("reply") || type.includes("response")) {
    return "Reply Received";
  }
  if (type.includes("follow")) {
    return "Profile Followed";
  }
  if (type.includes("connect")) {
    return "Connection Request";
  }
  if (type.includes("interact")) {
    return "Like and Comment on tha post";
  }
  if (type.includes("endorse")) {
    return "Endorsed skill";
  }

  // Handle other activity types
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
    case "call":
      return "Phone Call";
    case "meeting":
      return "Meeting";
    case "note":
      return "Note Added";
    case "note_updated":
      return "Note Updated";
    case "note_deleted":
      return "Note Deleted";
    case "linkedin_activity":
      return "LinkedIn Activity";
    case "task":
      return "Task Completed";
    default:
      return type;
  }
};


export default function LeadDetailsPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id ?? "";
  const router = useRouter();
  const queryClient = useQueryClient();
  const [expandedEmails, setExpandedEmails] = useState<Set<string>>(new Set());
  const [expandedCrmActivities, setExpandedCrmActivities] = useState<
    Set<string>
  >(new Set());
  const [expandedEngagements, setExpandedEngagements] = useState<
    Set<string>
  >(new Set());
  const [activityFilter, setActivityFilter] = useState<string>("all");
  const [isEditMode, setIsEditMode] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [newNoteContent, setNewNoteContent] = useState("");
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editNoteContent, setEditNoteContent] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(25);
  const [linkedInCurrentPage, setLinkedInCurrentPage] = useState(1);
  const [noteToDelete, setNoteToDelete] = useState<{
    id: string;
    content: string;
  } | null>(null);


  // Form state for editing
  const [editForm, setEditForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    job_title: "",
    department: "",
    phone_number: "",
    linkedin_url: "",
    lead_status: "",
    lead_score: 0,
    lead_source: "",
    city: "",
    country: "",
    owner: "",
  });

  // Fetch lead details
  const {
    data: lead,
    isLoading: isLoadingLead,
    error: leadError,
  } = useQuery({
    queryKey: ["lead", id],
    queryFn: async (): Promise<Lead> => {
      const response = await apiClient.get(`/crm/lead/${id}`);
      return response as Lead;
    },
  });

  // Fetch lead activity
  const {
    data: activity,
    isLoading: isLoadingActivity,
    error: activityError,
  } = useQuery(
    leadActivityApi.getActivity(id, id.includes("linkedin.com")),
  );

  // Fetch lead notes
  const { data: notes = [], isLoading: isLoadingNotes } = useQuery({
    queryKey: ["lead-notes", id],
    queryFn: async (): Promise<Note[]> => {
      return apiClient.get(`/crm/lead-notes/${id}`);
    },
  });

  // Fetch LinkedIn campaign data if campaignId exists
  const { data: linkedInCampaign, isLoading: isLinkedInCampaignLoading } =
    useQuery({
      ...linkedinApi.getCampaignById(lead?.custom_fields?.campaignId as string),
      enabled: !!lead?.custom_fields?.campaignId,
    });

  // Fetch CRM users for owner dropdown
  const { data: crmUsers } = useQuery({
    queryKey: ["crm-users"],
    queryFn: async (): Promise<CrmUser[]> => {
      return apiClient.get("/crm/crm-users");
    },
  });

  // Initialize all emails as expanded by default
  useEffect(() => {
    if (activity?.emails) {
      const allEmailIds = new Set(activity.emails.map(email => email.id));
      setExpandedEmails(allEmailIds);
    }
  }, [activity?.emails]);

  // Reset LinkedIn pagination when switching between campaign types
  React.useEffect(() => {
    if (lead?.custom_fields?.campaignType !== "LinkedIn") {
      setLinkedInCurrentPage(1);
    }
  }, [lead?.custom_fields?.campaignType]);



  // Update lead mutation
  const updateLeadMutation = useMutation({
    mutationFn: async (updatedLead: Partial<Lead>) => {
      return apiClient.put(`/crm/lead/${id}`, updatedLead);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lead", id] });
      setIsEditMode(false);
    },
  });

  // Delete lead mutation
  const deleteLeadMutation = useMutation({
    mutationFn: async () => {
      return apiClient.delete(`/crm/lead/${id}`);
    },
    onSuccess: () => {
      router.push("/crm/leads");
    },
  });

  // Note mutations
  const createNoteMutation = useMutation({
    ...notesApi.createNote(),
    onSuccess: () => {
      // Invalidate both notes and lead activity queries to refresh the timeline
      queryClient.invalidateQueries({ queryKey: ["lead-notes", id] });
      queryClient.invalidateQueries({
        queryKey: [
          "lead-activity",
          id,
          id.includes("linkedin.com"),
        ],
      });

      setNewNoteContent("");
      setIsAddingNote(false);
    },
  });

  const updateNoteMutation = useMutation({
    ...notesApi.updateNote(),
    onSuccess: () => {
      // Invalidate both notes and lead activity queries to refresh the timeline
      queryClient.invalidateQueries({ queryKey: ["lead-notes", id] });
      queryClient.invalidateQueries({
        queryKey: [
          "lead-activity",
          id,
          id.includes("linkedin.com"),
        ],
      });

      setEditingNoteId(null);
      setEditNoteContent("");
    },
  });

  const deleteNoteMutation = useMutation({
    ...notesApi.deleteNote(),
    onSuccess: () => {
      // Invalidate both notes and lead activity queries to refresh the timeline
      queryClient.invalidateQueries({ queryKey: ["lead-notes", id] });
      queryClient.invalidateQueries({
        queryKey: [
          "lead-activity",
          id,
          id.includes("linkedin.com"),
        ],
      });
    },
  });

  const isLoading =
    isLoadingLead ||
    isLoadingActivity ||
    isLoadingNotes ||
    isLinkedInCampaignLoading;
  const error = leadError || activityError;

  // Initialize form when entering edit mode
  const handleEditClick = () => {
    if (lead) {
      setEditForm({
        first_name: lead.first_name || "",
        last_name: lead.last_name || "",
        email: lead.email || "",
        job_title: lead.job_title || "",
        department: lead.department || "",
        phone_number: lead.phone_number || "",
        linkedin_url: lead.linkedin_url || "",
        lead_status: lead.lead_status || "",
        lead_score: lead.lead_score || 0,
        lead_source: lead.lead_source || "",
        city: lead.city || "",
        country: lead.country || "",
        owner: lead.owner || "",
      });
    }
    setIsEditMode(true);
  };

  // Handle form submission
  const handleSaveEdit = () => {
    // Filter out empty strings and only send fields with actual values
    const payload = {
      first_name: editForm.first_name || undefined,
      last_name: editForm.last_name || undefined,
      email: editForm.email || undefined,
      job_title: editForm.job_title || undefined,
      department: editForm.department || undefined,
      phone_number: editForm.phone_number || undefined,
      linkedin_url: editForm.linkedin_url || undefined,
      lead_status: editForm.lead_status || undefined,
      lead_score: editForm.lead_score || undefined,
      lead_source: editForm.lead_source || undefined,
      city: editForm.city || undefined,
      country: editForm.country || undefined,
      owner: editForm.owner || undefined,
    };

    // Remove undefined values
    const cleanPayload = Object.fromEntries(
      Object.entries(payload).filter(([_, value]) => value !== undefined),
    );

    updateLeadMutation.mutate(cleanPayload);
  };

  // Handle delete confirmation
  const handleDeleteConfirm = () => {
    deleteLeadMutation.mutate();
  };

  const toggleEmailExpansion = (emailId: string) => {
    const newExpanded = new Set(expandedEmails);
    if (newExpanded.has(emailId)) {
      newExpanded.delete(emailId);
    } else {
      newExpanded.add(emailId);
    }
    setExpandedEmails(newExpanded);
  };

  const toggleCrmActivityExpansion = (activityId: string) => {
    const newExpanded = new Set(expandedCrmActivities);
    if (newExpanded.has(activityId)) {
      newExpanded.delete(activityId);
    } else {
      newExpanded.add(activityId);
    }
    setExpandedCrmActivities(newExpanded);
  };

  const toggleEngagementExpansion = (emailId: string) => {
    const newExpanded = new Set(expandedEngagements);
    if (newExpanded.has(emailId)) {
      newExpanded.delete(emailId);
    } else {
      newExpanded.add(emailId);
    }
    setExpandedEngagements(newExpanded);
  };

  // Note handlers
  const handleAddNote = () => {
    if (newNoteContent.trim()) {
      createNoteMutation.mutate({
        leadId: id,
        content: newNoteContent.trim(),
      });
    }
  };

  const handleCancelAddNote = () => {
    setIsAddingNote(false);
    setNewNoteContent("");
  };

  const handleEditNote = (noteId: string, currentContent: string) => {
    setEditingNoteId(noteId);
    setEditNoteContent(currentContent);
  };

  const handleUpdateNote = (noteId: string) => {
    if (editNoteContent.trim()) {
      updateNoteMutation.mutate({
        noteId,
        leadId: id,
        content: editNoteContent.trim(),
      });
    }
  };

  const handleCancelEdit = () => {
    setEditingNoteId(null);
    setEditNoteContent("");
  };

  const handleDeleteNote = (noteId: string, noteContent: string) => {
    setNoteToDelete({ id: noteId, content: noteContent });
  };

  const handleDeleteNoteConfirm = () => {
    if (noteToDelete) {
      deleteNoteMutation.mutate(
        { noteId: noteToDelete.id, leadId: id },
        {
          onSuccess: () => {
            setNoteToDelete(null);
          },
        },
      );
    }
  };

  // Create a unified timeline from emails and CRM activities
  const createUnifiedTimeline = (): TimelineItem[] => {
    if (!activity) {
      return [];
    }

    const timeline: TimelineItem[] = [];

    // Add emails
    activity.emails.forEach((email) => {
      timeline.push({
        id: email.id,
        type: "email",
        timestamp: email.sent_at || email.received_at || "",
        data: email as EmailTimelineData,
      });

      // Combine duplicate activities of the same type for this email
      const combinedActivities = email.activities.reduce((acc, activity) => {
        // Use just the activity type as the key to combine all activities of the same type for this email
        const key = activity.type;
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

      // Add combined email activities
      Object.values(combinedActivities).forEach((combinedActivity: LeadActivityEvent & { count: number; timestamps: (string | null)[] }) => {
        const mostRecentTimestamp = combinedActivity.timestamps
          .filter((timestamp): timestamp is string => timestamp !== null)
          .sort((a: string, b: string) => 
            new Date(b).getTime() - new Date(a).getTime()
          )[0];
        
        timeline.push({
          id: `${email.id}-${combinedActivity.type}`,
          type: "email_activity",
          timestamp: mostRecentTimestamp || combinedActivity.created_at || "",
          data: { 
            ...combinedActivity, 
            email,
            timestamp: mostRecentTimestamp,
            count: combinedActivity.count 
          } as EmailActivityTimelineData,
        });
      });
    });

    // Add CRM activities
    activity.crm_activities.forEach((crmActivity) => {
      timeline.push({
        id: crmActivity.id,
        type: "crm_activity",
        timestamp: crmActivity.activity_date || crmActivity.created_at || "",
        data: crmActivity as unknown as CrmActivityTimelineData,
      });
    });

    // Add notes
    notes.forEach((note) => {
      timeline.push({
        id: note.id,
        type: "note",
        timestamp: note.created_at,
        data: {
          id: note.id,
          content: note.content,
          created_at: note.created_at,
          updated_at: note.updated_at,
          crm_user_id: note.crm_user_id,
          created_by: note.created_by,
        } as NoteTimelineData,
      });
    });

    // Sort by timestamp (newest first)
    return timeline
      .filter((item) => item.timestamp)
      .sort(
        (a, b) =>
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
      );
  };

  const filterTimeline = (timeline: TimelineItem[]): TimelineItem[] => {
    if (activityFilter === "all") {
      return timeline;
    }

    return timeline.filter((item) => {
      switch (activityFilter) {
        case "emails":
          return isEmailItem(item);
        case "opened":
          return isEmailActivityItem(item) && item.data.type === "Open";
        case "clicked":
          return isEmailActivityItem(item) && item.data.type === "LinkClick";
        case "replied":
          return isEmailActivityItem(item) && item.data.type === "Reply";
        case "bounced":
          return isEmailActivityItem(item) && item.data.type === "Bounce";
        case "unsubscribed":
          return isEmailActivityItem(item) && item.data.type === "Unsubscribe";
        case "complained":
          return isEmailActivityItem(item) && item.data.type === "Complaint";
        case "delivered":
          return isEmailActivityItem(item) && item.data.type === "Delivered";
        case "calls":
          return isCrmActivityItem(item) && item.data.activity_type === "call";
        case "meetings":
          return (
            isCrmActivityItem(item) && item.data.activity_type === "meeting"
          );
        case "notes":
          return isNoteItem(item);
        case "tasks":
          return isCrmActivityItem(item) && item.data.activity_type === "task";
        default:
          return true;
      }
    });
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#050507]">
        <div className="text-center">
          <Spinner size="xl" className="mx-auto" />
          <p className="mt-4 text-zinc-400">Loading lead details...</p>
        </div>
      </div>
    );
  }

  if (error || !activity) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#050507]">
        <div className="text-center">
          <Activity className="mx-auto mb-4 h-12 w-12 text-red-400" />
          <h2 className="mb-2 text-xl font-semibold text-white">
            Lead not found
          </h2>
          <p className="mb-6 text-zinc-400">
            The lead you're looking for doesn't exist or you don't have access
            to it.
          </p>
          <button
            onClick={() => router.push("/crm/leads")}
            className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-white transition-colors hover:bg-emerald-700">
            <ArrowLeft className="h-4 w-4" />
            Back to Leads
          </button>
        </div>
      </div>
    );
  }

  const allTimelineItems = filterTimeline(createUnifiedTimeline());

  // Apply pagination to the unified timeline
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const timeline = allTimelineItems.slice(startIndex, endIndex);
  const hasNextPage = endIndex < allTimelineItems.length;
  const hasPrevPage = currentPage > 1;
  const totalPages = Math.ceil(allTimelineItems.length / pageSize);

  const leadName =
    lead?.full_name || (lead?.first_name && lead?.last_name)
      ? `${lead.first_name} ${lead.last_name}`
      : activity?.lead_name || "Unknown Lead";
  const leadEmail = lead?.email || activity?.lead_email || "";
  const initials =
    leadName
      .split(" ")
      .map((n: string) => n[0])
      .join("")
      .toUpperCase() ||
    leadEmail[0]?.toUpperCase() ||
    "L";

  return (
    <div className="min-h-screen bg-[#050507]">
      <CrmHeader
        title={leadName}
        className="px-8 pt-6"
        subtext={`Complete activity timeline for ${activity.lead_email}`}
      />

      <div className="container mx-auto max-w-5xl px-16 py-10">
        {/* Back Button and Actions */}
        <div className="mb-8 flex items-center justify-between">
          <button
            onClick={() => router.push("/crm/leads")}
            className="flex items-center gap-2 text-zinc-400 transition-colors hover:text-white">
            <ArrowLeft className="h-4 w-4" />
            Back to Leads
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handleEditClick}
              disabled={updateLeadMutation.isPending}
              className="flex items-center gap-1.5 rounded-md border border-zinc-600/50 bg-zinc-700/50 px-3 py-1.5 text-sm text-zinc-300 transition-all duration-200 hover:border-zinc-500/50 hover:bg-zinc-600/50 hover:text-white disabled:cursor-not-allowed disabled:opacity-50">
              <Edit3 className="h-3.5 w-3.5" />
              Edit
            </button>
            <button
              onClick={() => setIsDeleteDialogOpen(true)}
              disabled={deleteLeadMutation.isPending}
              className="flex items-center gap-1.5 rounded-md border border-zinc-600/50 bg-zinc-700/50 px-3 py-1.5 text-sm text-zinc-300 transition-all duration-200 hover:border-red-500/50 hover:bg-red-600/20 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-50">
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          </div>
        </div>

        {/* Vertical Stack Layout */}
        <div className="space-y-10 mx-8">
          {/* Top Section - Lead Information (Full Width) */}
          <div className="w-full">
            {/* Simplified Lead Header */}
            <div className="mb-8">
              <div className="flex items-center gap-4 mb-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 via-blue-400 to-purple-400 text-xl font-bold text-white">
                  {initials}
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-white mb-1">
                    {leadName}
                  </h1>
                  <a
                    href={`mailto:${leadEmail}`}
                    className="text-zinc-300 hover:text-emerald-400 transition-colors">
                    {leadEmail}
                  </a>
                </div>
              </div>

              {/* Simple Contact Information */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-sm">
                {lead?.job_title && (
                  <div>
                    <div className="text-zinc-400 mb-1">Job Title</div>
                    <div className="text-white font-medium">{lead.job_title}</div>
                  </div>
                )}

                {lead?.department && (
                  <div>
                    <div className="text-zinc-400 mb-1">Department</div>
                    <div className="text-white font-medium">{lead.department}</div>
                  </div>
                )}

                {lead?.account && (
                  <div>
                    <div className="text-zinc-400 mb-1">Company</div>
                    <button
                      onClick={() =>
                        router.push(`/crm/accounts/${lead.account?.id}`)
                      }
                      className="text-white font-medium hover:text-emerald-400 transition-colors">
                      {lead.account.name}
                    </button>
                  </div>
                )}

                {lead?.phone_number && (
                  <div>
                    <div className="text-zinc-400 mb-1">Phone</div>
                    <div className="text-white font-medium">{lead.phone_number}</div>
                  </div>
                )}

                {(lead?.city || lead?.state || lead?.country) && (
                  <div>
                    <div className="text-zinc-400 mb-1">Location</div>
                    <div className="text-white font-medium">
                      {[lead?.city, lead?.state, lead?.country]
                        .filter(Boolean)
                        .join(", ")}
                    </div>
                  </div>
                )}

                {(lead?.linkedin_url || activity?.lead_linkedin_url) && (
                  <div>
                    <div className="text-zinc-400 mb-1">LinkedIn</div>
                    <a
                      href={
                        lead?.linkedin_url ||
                        activity?.lead_linkedin_url ||
                        ""
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-white font-medium hover:text-blue-400 transition-colors">
                      View Profile
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Email Engagement Stats */}
            <div className="bg-zinc-900/40 rounded-lg p-8">
              <h3 className="text-lg font-semibold text-white mb-4">
                {lead?.custom_fields?.campaignType === "LinkedIn"
                  ? "LinkedIn Engagement"
                  : "Email Engagement"}
              </h3>

              {lead?.custom_fields?.campaignType === "LinkedIn"
                ? // LinkedIn Engagement Stats
                  (() => {
                    const linkedInProspect =
                      linkedInCampaign?.campaign?.prospects?.find(
                        (p: Prospect) => p.linkedInUrl === lead?.linkedin_url,
                      );
                    const messages =
                      linkedInProspect?.messagesSentFromInstaSDR || [];

                    const linkedInStats = [
                      {
                        icon: MessageSquarePlus,
                        label: "Message 1",
                        value: messages.filter((m: MessageSent) =>
                          m.action.includes("message-1"),
                        ).length,
                        color: "blue",
                        size: "text-2xl",
                      },
                      {
                        icon: MessageSquarePlus,
                        label: "Message 2",
                        value: messages.filter((m: MessageSent) =>
                          m.action.includes("message-2"),
                        ).length,
                        color: "purple",
                        size: "text-2xl",
                      },
                      {
                        icon: MessageSquarePlus,
                        label: "Message 3",
                        value: messages.filter((m: MessageSent) =>
                          m.action.includes("message-3"),
                        ).length,
                        color: "cyan",
                        size: "text-2xl",
                      },
                      {
                        icon: MessageSquarePlus,
                        label: "Message 4",
                        value: messages.filter((m: MessageSent) =>
                          m.action.includes("message-4"),
                        ).length,
                        color: "amber",
                        size: "text-2xl",
                      },
                      {
                        icon: MessageCircle,
                        label: "Replies",
                        value: messages.filter(
                          (m: MessageSent) =>
                            m.action.includes("reply") ||
                            m.action.includes("response"),
                        ).length,
                        color: "green",
                        size: "text-2xl",
                      },
                    ];

                    return (
                      <div className="grid grid-cols-2 gap-3">
                        {linkedInStats.map((stat, index) => (
                          <div
                            key={index}
                            className={`rounded-xl border border-${stat.color}-500/20 bg-${stat.color}-500/10 p-4`}>
                            <div className="mb-2 flex items-center gap-2">
                              <stat.icon
                                className={`h-4 w-4 text-${stat.color}-400`}
                              />
                              <span
                                className={`text-sm font-medium text-${stat.color}-400`}>
                                {stat.label}
                              </span>
                            </div>
                            <div
                              className={`font-bold text-white ${stat.size}`}>
                              {stat.value}
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })()
                : // Email Engagement Stats
                  <div className="grid grid-cols-3 md:grid-cols-6 gap-6">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-emerald-400">{activity.total_emails_sent}</div>
                      <div className="text-sm text-zinc-400">Sent</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-400">{activity.total_opens}</div>
                      <div className="text-sm text-zinc-400">Opens</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-400">{activity.total_clicks}</div>
                      <div className="text-sm text-zinc-400">Clicks</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-400">{activity.total_replies}</div>
                      <div className="text-sm text-zinc-400">Replies</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-red-400">{activity.total_unsubscribes}</div>
                      <div className="text-sm text-zinc-400">Unsubscribes</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-yellow-400">{activity.total_bounces}</div>
                      <div className="text-sm text-zinc-400">Bounces</div>
                    </div>
                  </div>}
            </div>
          </div>

          {/* Bottom Section - Activity Timeline (Full Width) */}
          <div className="w-full">
            {/* Activity Timeline */}
            <div className="space-y-6 rounded-lg border border-zinc-700/50 bg-zinc-900/20 p-6">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <Activity className="h-5 w-5 text-emerald-400" />
                  <h2 className="text-xl font-semibold text-white">
                    Activity Timeline
                  </h2>
                </div>
                <div className="h-px flex-1 bg-gradient-to-r from-emerald-500/30 to-transparent"></div>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setIsAddingNote(true)}
                    disabled={isAddingNote}
                    className="flex items-center gap-2 rounded-md border border-amber-500/30 bg-amber-600/20 px-3 py-1.5 text-sm text-amber-400 transition-all duration-200 hover:border-amber-500/50 hover:bg-amber-600/30 hover:text-amber-300 disabled:cursor-not-allowed disabled:opacity-50">
                    <MessageSquarePlus className="h-4 w-4" />
                    Add Note
                  </button>
                  <div className="relative">
                    <Activity className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform text-zinc-400" />
                    <select
                      value={activityFilter}
                      onChange={(e) => {
                        setActivityFilter(e.target.value);
                        setCurrentPage(1); // Reset to first page when filter changes
                      }}
                      className="cursor-pointer appearance-none rounded-lg border border-zinc-600 bg-zinc-800 py-2 pl-10 pr-4 text-sm text-white focus:border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500">
                      {lead?.custom_fields?.campaignType === "LinkedIn" ? (
                        <>
                          <option value="all">All Activities</option>
                          <option value="follow">👥 Follow</option>
                          <option value="interact">👍 Interact</option>
                          <option value="connect">🔗 Connect</option>
                          <option value="send">📤 Send</option>
                          <option value="endorse">⭐ Endorse</option>
                          <option value="message-1">💬 Message 1</option>
                          <option value="message-2">💬 Message 2</option>
                          <option value="message-3">💬 Message 3</option>
                          <option value="message-4">💬 Message 4</option>
                          <option value="connect-withdrawal">
                            ❌ Connect Withdrawal
                          </option>
                          <option value="replied">💬 Replied</option>
                          <option value="notes">📝 Notes</option>
                          <option value="crm_activities">
                            📊 CRM Activities
                          </option>
                        </>
                      ) : (
                        <>
                          <option value="all">All Activities</option>
                          <option value="emails">📧 Emails</option>
                          <option value="opened">👁️ Opened</option>
                          <option value="clicked">🖱️ Clicked</option>
                          <option value="replied">💬 Replied</option>
                          <option value="bounced">⚠️ Bounced</option>
                          <option value="unsubscribed">🚫 Unsubscribed</option>
                          <option value="delivered">✅ Delivered</option>
                          <option value="calls">📞 Calls</option>
                          <option value="meetings">📅 Meetings</option>
                          <option value="notes">📝 Notes</option>
                          <option value="tasks">✅ Tasks</option>
                        </>
                      )}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 transform text-zinc-400" />
                  </div>
                  <div className="text-sm text-zinc-400">
                    {(() => {
                      if (lead?.custom_fields?.campaignType === "LinkedIn") {
                        // For LinkedIn campaigns, count notes and CRM activities
                        const notesCount = notes?.length || 0;
                        const crmActivitiesCount =
                          activity?.crm_activities?.length || 0;
                        const linkedInActivitiesCount =
                          linkedInCampaign?.campaign?.prospects?.reduce(
                            (total, prospect) => {
                              return (
                                total +
                                (prospect.messagesSentFromInstaSDR?.length || 0)
                              );
                            },
                            0,
                          ) || 0;

                        const totalCount =
                          notesCount +
                          crmActivitiesCount +
                          linkedInActivitiesCount;
                        return `${totalCount} activities`;
                      } else {
                        return `${timeline.length} activities`;
                      }
                    })()}
                  </div>
                </div>
              </div>

              {/* Add Note Form */}
              {isAddingNote && (
                <div className="relative">
                  <div className="flex gap-4">
                    {/* Note Icon */}
                    <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full border-2 border-amber-500/20 bg-amber-500/10">
                      <MessageSquarePlus className="h-5 w-5 text-amber-400" />
                    </div>

                    {/* Note Form */}
                    <div className="min-w-0 flex-1">
                      <div className="rounded-lg border border-zinc-700 bg-zinc-800/50 p-4">
                        <div className="mb-3 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="rounded bg-amber-500/20 px-2 py-1 text-xs font-medium text-amber-400">
                              📝 Adding Note
                            </div>
                          </div>
                          <div className="text-sm text-zinc-400">
                            {format(new Date(), "MMM d, yyyy • h:mm a")}
                          </div>
                        </div>
                        <textarea
                          value={newNoteContent}
                          onChange={(e) => setNewNoteContent(e.target.value)}
                          placeholder="Add a note about this prospect..."
                          className="w-full resize-none rounded-lg border border-zinc-600 bg-zinc-900/50 p-3 text-white placeholder-zinc-400 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-amber-500"
                          rows={3}
                          autoFocus
                        />
                        <div className="mt-3 flex items-center gap-2">
                          <button
                            onClick={handleAddNote}
                            disabled={
                              !newNoteContent.trim() ||
                              createNoteMutation.isPending
                            }
                            className="flex items-center gap-1.5 rounded-md bg-amber-600 px-3 py-1.5 text-sm text-white transition-colors hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-50">
                            <Save className="h-3.5 w-3.5" />
                            {createNoteMutation.isPending
                              ? "Saving..."
                              : "Save Note"}
                          </button>
                          <button
                            onClick={handleCancelAddNote}
                            disabled={createNoteMutation.isPending}
                            className="flex items-center gap-1.5 rounded-md bg-zinc-700 px-3 py-1.5 text-sm text-zinc-300 transition-colors hover:bg-zinc-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-50">
                            <X className="h-3.5 w-3.5" />
                            Cancel
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                  {/* Timeline line to next item */}
                  {timeline.length > 0 && (
                    <div className="absolute left-6 top-16 h-12 w-0.5 bg-gradient-to-b from-zinc-600 to-zinc-800"></div>
                  )}
                </div>
              )}

              {lead?.custom_fields?.campaignType === "LinkedIn" &&
              linkedInCampaign ? (
                <>
                  {/* LinkedIn Activities and Notes */}
                  <div className="space-y-3">
                    {(() => {
                      const campaignProspects =
                        (
                          linkedInCampaign as {
                            campaign?: {
                              prospects?: Array<{
                                linkedInUrl: string;
                                messagesSentFromInstaSDR?: Array<{
                                  _id: string;
                                  time: string;
                                  message?: string;
                                  action: string;
                                }>;
                              }>;
                            };
                          }
                        )?.campaign?.prospects || [];

                      const matchingProspect = campaignProspects.find(
                        (prospect) =>
                          prospect.linkedInUrl === lead?.linkedin_url,
                      );

                      // Create a combined timeline for LinkedIn activities, notes, and CRM activities
                      const linkedInActivities: Array<{
                        id: string;
                        type: "linkedin_activity" | "note" | "crm_activity";
                        timestamp: string;
                        data: LinkedInActivityData | Note | LeadCrmActivity;
                      }> = [];

                      // Add LinkedIn activities
                      if (matchingProspect?.messagesSentFromInstaSDR) {
                        matchingProspect.messagesSentFromInstaSDR.forEach(
                          (activity) => {
                            linkedInActivities.push({
                              id: activity._id,
                              type: "linkedin_activity",
                              timestamp: activity.time,
                              data: {
                                _id: activity._id,
                                time: activity.time,
                                message: activity.message,
                                action: activity.action,
                              } as LinkedInActivityData,
                            });
                          },
                        );
                      }

                      // Add notes
                      notes.forEach((note) => {
                        linkedInActivities.push({
                          id: note.id,
                          type: "note",
                          timestamp: note.created_at,
                          data: note,
                        });
                      });

                      // Add CRM activities
                      if (activity?.crm_activities) {
                        activity.crm_activities.forEach((activity) => {
                          linkedInActivities.push({
                            id: activity.id,
                            type: "crm_activity",
                            timestamp: activity?.created_at || "",
                            data: activity,
                          });
                        });
                      }

                      // Sort by timestamp (newest first)
                      linkedInActivities.sort(
                        (a, b) =>
                          new Date(b.timestamp).getTime() -
                          new Date(a.timestamp).getTime(),
                      );

                      // Filter LinkedIn activities based on selected filter
                      const filteredLinkedInActivities =
                        linkedInActivities.filter((item) => {
                          if (activityFilter === "all") {
                            return true;
                          }

                          if (item.type === "linkedin_activity") {
                            const activity = item.data as LinkedInActivityData;
                            if (activityFilter === "follow") {
                              return activity.action.includes("follow");
                            }
                            if (activityFilter === "interact") {
                              return (
                                activity.action.includes("interact") ||
                                activity.action.includes("like")
                              );
                            }
                            if (activityFilter === "connect") {
                              return activity.action.includes("connect");
                            }
                            if (activityFilter === "send") {
                              return activity.action.includes("send");
                            }
                            if (activityFilter === "endorse") {
                              return activity.action.includes("endorse");
                            }
                            if (activityFilter === "message-1") {
                              return activity.action.includes("message-1");
                            }
                            if (activityFilter === "message-2") {
                              return activity.action.includes("message-2");
                            }
                            if (activityFilter === "message-3") {
                              return activity.action.includes("message-3");
                            }
                            if (activityFilter === "message-4") {
                              return activity.action.includes("message-4");
                            }
                            if (activityFilter === "connect-withdrawal") {
                              return (
                                activity.action.includes("withdrawal") ||
                                activity.action.includes("withdraw")
                              );
                            }
                            if (activityFilter === "replied") {
                              return (
                                activity.action.includes("reply") ||
                                activity.action.includes("response")
                              );
                            }
                          }

                          if (
                            item.type === "note" &&
                            activityFilter === "notes"
                          ) {
                            return true;
                          }
                          if (
                            item.type === "crm_activity" &&
                            activityFilter === "crm_activities"
                          ) {
                            return true;
                          }

                          return false;
                        });

                      if (filteredLinkedInActivities.length > 0) {
                        // LinkedIn pagination logic
                        const linkedInItemsPerPage = 10;
                        const linkedInTotalPages = Math.ceil(
                          filteredLinkedInActivities.length /
                            linkedInItemsPerPage,
                        );
                        const linkedInStartIndex =
                          (linkedInCurrentPage - 1) * linkedInItemsPerPage;
                        const linkedInEndIndex =
                          linkedInStartIndex + linkedInItemsPerPage;
                        const linkedInCurrentItems =
                          filteredLinkedInActivities.slice(
                            linkedInStartIndex,
                            linkedInEndIndex,
                          );
                        const linkedInHasPrevPage = linkedInCurrentPage > 1;
                        const linkedInHasNextPage =
                          linkedInCurrentPage < linkedInTotalPages;

                        return (
                          <>
                            {linkedInCurrentItems.map((item, index) => {
                              if (item.type === "linkedin_activity") {
                                const activity =
                                  item.data as LinkedInActivityData;
                                // Check if this is a message action
                                const isMessageAction =
                                  activity.action.includes("message-1") ||
                                  activity.action.includes("message-2") ||
                                  activity.action.includes("message-3") ||
                                  activity.action.includes("message-4") ||
                                  activity.action.includes("In-message-1") ||
                                  activity.action.includes("In-message-2") ||
                                  activity.action.includes("In-message-3") ||
                                  activity.action.includes("In-message-4");

                                // Use the comprehensive function to get all styling information
                                const actionInfo = getLinkedInActionInfo(
                                  activity.action,
                                  "h-5 w-5",
                                );

                                return (
                                  <div
                                    key={item.id}
                                    className="relative mb-6 last:mb-0">
                                    {/* Timeline line */}
                                    {index !==
                                      linkedInCurrentItems.length - 1 && (
                                      <div className="absolute left-6 top-16 h-12 w-0.5 bg-gradient-to-b from-zinc-600 to-zinc-800"></div>
                                    )}

                                    {/* Timeline item */}
                                    <div className="flex gap-4">
                                      {/* Icon */}
                                      <div
                                        className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full border-2 shadow-lg ${actionInfo.borderColor} ${actionInfo.bgColor}`}>
                                        {actionInfo.icon}
                                      </div>

                                      {/* Content */}
                                      <div className="min-w-0 flex-1">
                                        <div className="rounded-xl border border-zinc-700 bg-zinc-800/50 p-5 transition-all duration-200 hover:border-zinc-600 hover:shadow-lg hover:shadow-zinc-900/20">
                                          <div className="mb-4 flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                              <div
                                                className={`rounded-lg border px-3 py-1.5 text-xs font-medium backdrop-blur-sm ${actionInfo.badgeBorderColor} ${actionInfo.badgeBgColor} ${actionInfo.badgeTextColor}`}>
                                                {actionInfo.badgeText}
                                              </div>
                                            </div>
                                            {activity.time && (
                                              <div className="text-sm text-zinc-400">
                                                {formatDistanceToNow(
                                                  new Date(activity.time),
                                                  { addSuffix: true },
                                                )}
                                              </div>
                                            )}
                                          </div>

                                          <h3 className="mb-4 text-lg font-semibold text-white">
                                            {actionInfo.titleText}
                                          </h3>

                                          {/* Only show message content section for message actions */}
                                          {isMessageAction &&
                                            activity.message && (
                                              <div className="mb-4">
                                                <button
                                                  onClick={() => {
                                                    const newExpanded = new Set(
                                                      expandedEmails,
                                                    );
                                                    if (
                                                      newExpanded.has(
                                                        activity._id,
                                                      )
                                                    ) {
                                                      newExpanded.delete(
                                                        activity._id,
                                                      );
                                                    } else {
                                                      newExpanded.add(
                                                        activity._id,
                                                      );
                                                    }
                                                    setExpandedEmails(
                                                      newExpanded,
                                                    );
                                                  }}
                                                  className="mb-3 flex items-center gap-2 text-sm text-blue-400 transition-colors hover:text-blue-300">
                                                  {expandedEmails.has(
                                                    activity._id,
                                                  ) ? (
                                                    <ChevronDown className="h-4 w-4" />
                                                  ) : (
                                                    <ChevronRight className="h-4 w-4" />
                                                  )}
                                                  {expandedEmails.has(
                                                    activity._id,
                                                  )
                                                    ? "Hide"
                                                    : "View"}{" "}
                                                  message content
                                                </button>

                                                {expandedEmails.has(
                                                  activity._id,
                                                ) && (
                                                  <div className="rounded-lg border border-zinc-600 bg-zinc-900/50 p-4">
                                                    <p className="whitespace-pre-wrap text-sm text-zinc-300">
                                                      {activity.message}
                                                    </p>
                                                  </div>
                                                )}
                                              </div>
                                            )}
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                );
                              } else if (item.type === "note") {
                                const note = item.data as Note;
                                return (
                                  <div
                                    key={item.id}
                                    className="relative mb-6 last:mb-0">
                                    {/* Timeline line */}
                                    {index !==
                                      linkedInCurrentItems.length - 1 && (
                                      <div className="absolute left-6 top-16 h-12 w-0.5 bg-gradient-to-b from-zinc-600 to-zinc-800"></div>
                                    )}

                                    {/* Timeline item */}
                                    <div className="flex gap-4">
                                      {/* Icon */}
                                      <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full border-2 border-amber-500/20 bg-amber-500/10 shadow-lg">
                                        <FileText className="h-5 w-5 text-amber-400" />
                                      </div>

                                      {/* Content */}
                                      <div className="min-w-0 flex-1">
                                        <div className="rounded-xl border border-zinc-700 bg-zinc-800/50 p-5 transition-all duration-200 hover:border-zinc-600 hover:shadow-lg hover:shadow-zinc-900/20">
                                          <div className="mb-4 flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                              <div className="rounded-lg bg-amber-500/20 px-3 py-1.5 text-xs font-medium text-amber-400 backdrop-blur-sm">
                                                📝 Note Added
                                              </div>
                                              {note.created_by && (
                                                <div className="text-xs text-zinc-400">
                                                  by{" "}
                                                  {note.created_by.display_name}
                                                </div>
                                              )}
                                            </div>
                                            <div className="text-sm text-zinc-400">
                                              {format(
                                                new Date(item.timestamp),
                                                "MMM d, yyyy • h:mm a",
                                              )}
                                            </div>
                                          </div>

                                          {/* Note Content - Edit mode or view mode */}
                                          {editingNoteId === note.id ? (
                                            <div className="space-y-3">
                                              <textarea
                                                value={editNoteContent}
                                                onChange={(e) =>
                                                  setEditNoteContent(
                                                    e.target.value,
                                                  )
                                                }
                                                className="w-full resize-none rounded-lg border border-zinc-600 bg-zinc-800 p-3 text-zinc-100 placeholder-zinc-400 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                                rows={3}
                                                placeholder="Edit your note..."
                                              />
                                              <div className="flex items-center gap-2">
                                                <button
                                                  onClick={() =>
                                                    handleUpdateNote(note.id)
                                                  }
                                                  disabled={
                                                    updateNoteMutation.isPending
                                                  }
                                                  className="flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-sm text-white transition-colors hover:bg-emerald-700 disabled:bg-emerald-800">
                                                  {updateNoteMutation.isPending ? (
                                                    <Loader className="h-3 w-3 animate-spin" />
                                                  ) : (
                                                    <Save className="h-3 w-3" />
                                                  )}
                                                  {updateNoteMutation.isPending
                                                    ? "Updating..."
                                                    : "Update Note"}
                                                </button>
                                                <button
                                                  onClick={handleCancelEdit}
                                                  className="flex items-center gap-1 rounded-lg bg-zinc-700 px-3 py-1.5 text-sm text-zinc-300 transition-colors hover:bg-zinc-600">
                                                  <X className="h-3 w-3" />
                                                  Cancel
                                                </button>
                                              </div>
                                            </div>
                                          ) : (
                                            <div>
                                              <div className="mb-4 whitespace-pre-wrap text-sm leading-relaxed text-zinc-300">
                                                {note.content}
                                              </div>
                                              <div className="flex items-center gap-2">
                                                <button
                                                  onClick={() =>
                                                    handleEditNote(
                                                      note.id,
                                                      note.content,
                                                    )
                                                  }
                                                  className="flex items-center gap-1.5 text-xs text-amber-400 transition-colors hover:text-amber-300">
                                                  <Edit3 className="h-3 w-3" />
                                                  Edit
                                                </button>
                                                <button
                                                  onClick={() =>
                                                    handleDeleteNote(
                                                      note.id,
                                                      note.content,
                                                    )
                                                  }
                                                  disabled={
                                                    deleteNoteMutation.isPending
                                                  }
                                                  className="flex items-center gap-1.5 text-xs text-red-400 transition-colors hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-50">
                                                  {deleteNoteMutation.isPending ? (
                                                    <Loader className="h-3 w-3 animate-spin" />
                                                  ) : (
                                                    <Trash2 className="h-3 w-3" />
                                                  )}
                                                  {deleteNoteMutation.isPending
                                                    ? "Deleting..."
                                                    : "Delete"}
                                                </button>
                                              </div>
                                            </div>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                );
                              } else if (item.type === "crm_activity") {
                                const crmActivity =
                                  item.data as LeadCrmActivity;
                                return (
                                  <div
                                    key={item.id}
                                    className="relative mb-8 last:mb-0">
                                    {/* Timeline line */}
                                    {index !==
                                      linkedInCurrentItems?.length - 1 && (
                                      <div className="absolute left-6 top-16 h-12 w-0.5 bg-gradient-to-b from-zinc-600 to-zinc-800"></div>
                                    )}

                                    {/* Timeline item */}
                                    <div className="flex gap-4">
                                      {/* Icon */}
                                      <div
                                        className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full border-2 ${getActivityColor(crmActivity.activity_type)}`}>
                                        <ActivityIcon
                                          type={crmActivity.activity_type}
                                          className="h-5 w-5"
                                        />
                                      </div>

                                      {/* Content */}
                                      <div className="min-w-0 flex-1">
                                        <div className="rounded-xl border border-zinc-700 bg-zinc-800/50 p-5 transition-all duration-200 hover:border-zinc-600 hover:shadow-lg hover:shadow-zinc-900/20">
                                          <div className="mb-4 flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                              <div
                                                className={`rounded-lg border px-3 py-1.5 text-xs font-medium backdrop-blur-sm ${getActivityColor(crmActivity.activity_type)}`}>
                                                {formatActivityType(
                                                  crmActivity.activity_type,
                                                )}
                                              </div>
                                              {crmActivity.completed && (
                                                <div className="rounded-lg bg-green-500/20 px-3 py-1.5 text-xs font-medium text-green-400">
                                                  Completed
                                                </div>
                                              )}
                                            </div>
                                            <div className="text-sm text-zinc-400">
                                              {format(
                                                new Date(item.timestamp),
                                                "MMM d, yyyy • h:mm a",
                                              )}
                                            </div>
                                          </div>
                                          <h3 className="mb-3 text-lg font-semibold text-white">
                                            {crmActivity.subject}
                                          </h3>
                                          {crmActivity.description && (
                                            <div className="mb-4">
                                              <button
                                                onClick={() =>
                                                  toggleCrmActivityExpansion(
                                                    crmActivity.id,
                                                  )
                                                }
                                                className="mb-3 flex items-center gap-2 text-sm text-emerald-400 transition-colors hover:text-emerald-300">
                                                {expandedCrmActivities.has(
                                                  crmActivity.id,
                                                ) ? (
                                                  <ChevronDown className="h-4 w-4" />
                                                ) : (
                                                  <ChevronRight className="h-4 w-4" />
                                                )}
                                                {expandedCrmActivities.has(
                                                  crmActivity.id,
                                                )
                                                  ? "Hide"
                                                  : "Show"}{" "}
                                                details
                                              </button>
                                              {expandedCrmActivities.has(
                                                crmActivity.id,
                                              ) && (
                                                <div className="mb-3 rounded-lg border border-zinc-600 bg-zinc-900/50 p-4">
                                                  <p className="whitespace-pre-wrap text-sm text-zinc-300">
                                                    {crmActivity.description}
                                                  </p>
                                                </div>
                                              )}
                                            </div>
                                          )}
                                          {crmActivity.due_date && (
                                            <div className="mt-3 flex items-center gap-2 text-sm text-zinc-400">
                                              <Calendar className="h-4 w-4" />
                                              Due:{" "}
                                              {format(
                                                new Date(crmActivity.due_date),
                                                "MMM d, yyyy",
                                              )}
                                            </div>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                );
                              }
                              return null;
                            })}

                            {/* LinkedIn Pagination Controls */}
                            {linkedInTotalPages > 1 && (
                              <div className="mt-8 flex items-center justify-between">
                                <div className="text-sm text-zinc-400">
                                  Page {linkedInCurrentPage} of{" "}
                                  {linkedInTotalPages} •{" "}
                                  {linkedInCurrentItems.length} of{" "}
                                  {filteredLinkedInActivities.length} activities
                                  shown
                                  {activityFilter !== "all" && (
                                    <span className="text-zinc-500">
                                      {" "}
                                      (filtered from {
                                        linkedInActivities.length
                                      }{" "}
                                      total)
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={() =>
                                      setLinkedInCurrentPage((prev) => prev - 1)
                                    }
                                    disabled={!linkedInHasPrevPage}
                                    className="flex items-center gap-2 rounded-lg bg-zinc-800 px-4 py-2 text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50">
                                    <ChevronLeft className="h-4 w-4" />
                                    Previous
                                  </button>

                                  <div className="flex items-center gap-2">
                                    {Array.from(
                                      {
                                        length: Math.min(5, linkedInTotalPages),
                                      },
                                      (_, i) => {
                                        const pageNum =
                                          Math.max(1, linkedInCurrentPage - 2) +
                                          i;
                                        if (pageNum > linkedInTotalPages) {
                                          return null;
                                        }
                                        return (
                                          <button
                                            key={pageNum}
                                            onClick={() =>
                                              setLinkedInCurrentPage(pageNum)
                                            }
                                            className={`h-10 w-10 rounded-lg font-medium transition-colors ${
                                              pageNum === linkedInCurrentPage
                                                ? "bg-emerald-600 text-white"
                                                : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                                            }`}>
                                            {pageNum}
                                          </button>
                                        );
                                      },
                                    )}
                                  </div>

                                  <button
                                    onClick={() =>
                                      setLinkedInCurrentPage((prev) => prev + 1)
                                    }
                                    disabled={!linkedInHasNextPage}
                                    className="flex items-center gap-2 rounded-lg bg-zinc-800 px-4 py-2 text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50">
                                    Next
                                    <ChevronRight className="h-4 w-4" />
                                  </button>
                                </div>
                              </div>
                            )}
                          </>
                        );
                      }

                      return (
                        <div className="py-4 text-center">
                          <div className="text-sm text-zinc-400">
                            {activityFilter === "all"
                              ? "No LinkedIn activities, notes, or CRM activities found for this prospect"
                              : `No ${activityFilter} activities found. Try changing the filter or check if there are any activities of this type.`}
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                </>
              ) : (
                <>
                  {timeline.length === 0 ? (
                    <div className="py-12 text-center">
                      <Activity className="mx-auto mb-4 h-12 w-12 text-zinc-500" />
                      <h3 className="mb-2 text-lg font-medium text-white">
                        No activities yet
                      </h3>
                      <p className="text-zinc-400">
                        Activities will appear here as they happen.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {timeline.map((item, index) => (
                        <div key={item.id} className="relative mb-6 last:mb-0">
                          {/* Timeline line */}
                          {index !== timeline.length - 1 && (
                            <div className="absolute left-6 top-16 h-12 w-0.5 bg-gradient-to-b from-zinc-600 to-zinc-800"></div>
                          )}

                          {/* Timeline item */}
                          <div className="flex gap-4">
                            {/* Icon */}
                            <div
                              className={`h-12 w-12 flex-shrink-0 rounded-full border-2 ${getActivityColor(item.type === "email" ? "Send" : item.type === "email_activity" ? (item.data as { type: string }).type : item.type === "note" ? "note" : item.type === "linkedin_activity" ? "linkedin_activity" : (item.data as { activity_type: string }).activity_type)} flex items-center justify-center shadow-lg`}>
                              {item.type === "linkedin_activity" ? (
                                getLinkedInActivityIcon(
                                  (
                                    item.data as LinkedInActivityTimelineItem["data"]
                                  ).action,
                                  "h-5 w-5",
                                )
                              ) : (
                                <ActivityIcon
                                  type={
                                    item.type === "email"
                                      ? "Send"
                                      : item.type === "email_activity"
                                        ? (item.data as { type: string }).type
                                        : item.type === "note"
                                          ? "note"
                                          : (
                                              item.data as {
                                                activity_type: string;
                                              }
                                            ).activity_type
                                  }
                                  className="h-5 w-5"
                                />
                              )}
                            </div>

                            {/* Content */}
                            <div className="min-w-0 flex-1">
                              <div className="rounded-xl border border-zinc-700 bg-zinc-800/50 p-5 transition-all duration-200 hover:border-zinc-600 hover:shadow-lg hover:shadow-zinc-900/20">
                                {/* Email */}
                                {isEmailItem(item) && (
                                  <div>
                                    {/* Email Header */}
                                    <div className="mb-4 flex items-start justify-between">
                                      <div className="flex-1">
                                        <div className="mb-2 flex items-center gap-3">
                                          <div
                                            className={`rounded-md border px-3 py-1 text-xs font-medium backdrop-blur-sm ${
                                              item.data.direction === "sent"
                                                ? "border-white/20 bg-gradient-to-r from-white/5 to-white/10 text-white"
                                                : "border-zinc-600/50 bg-gradient-to-r from-zinc-800/80 to-zinc-700/80 text-zinc-300"
                                            }`}>
                                            {item.data.direction === "sent"
                                              ? "📤 Sent"
                                              : "📥 Received"}
                                          </div>
                                          {item.data.campaign_name && (
                                            <div className="rounded-md border border-zinc-500/30 bg-gradient-to-r from-zinc-700/60 to-zinc-600/60 px-3 py-1 text-xs font-medium text-zinc-300">
                                              📧 {item.data.campaign_name}
                                            </div>
                                          )}
                                        </div>
                                        <h3 className="mb-1 text-lg font-semibold text-white">
                                          {item.data.subject || "No subject"}
                                        </h3>
                                      </div>
                                      <div className="text-right text-sm text-zinc-400">
                                        {format(
                                          new Date(item.timestamp),
                                          "MMM d, yyyy",
                                        )}
                                        <div className="text-xs text-zinc-500">
                                          {format(
                                            new Date(item.timestamp),
                                            "h:mm a",
                                          )}
                                        </div>
                                      </div>
                                    </div>

                                    {/* Email Details */}
                                    <div className="mb-4 rounded-lg border border-zinc-700/50 bg-gradient-to-r from-zinc-800/30 to-zinc-900/30 p-4">
                                      <div className="grid grid-cols-1 gap-2 text-sm">
                                        <div className="flex items-center gap-2">
                                          <span className="min-w-[60px] font-medium text-zinc-500">
                                            From:
                                          </span>
                                          <span className="text-zinc-300">
                                            {item.data.from_email}
                                          </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                          <span className="min-w-[60px] font-medium text-zinc-500">
                                            To:
                                          </span>
                                          <span className="text-zinc-300">
                                            {item.data.to_email?.join(", ") ||
                                              "N/A"}
                                          </span>
                                        </div>
                                      </div>
                                    </div>

                                    {/* Email Body */}
                                    {item.data.body_text && (
                                      <div className="mb-4">
                                        <button
                                          onClick={() =>
                                            toggleEmailExpansion(item.data.id)
                                          }
                                          className="group mb-3 flex items-center gap-2 text-sm text-zinc-400 transition-colors hover:text-white">
                                          {expandedEmails.has(item.data.id) ? (
                                            <ChevronDown className="h-4 w-4 group-hover:text-white" />
                                          ) : (
                                            <ChevronRight className="h-4 w-4 group-hover:text-white" />
                                          )}
                                          {expandedEmails.has(item.data.id)
                                            ? "Hide"
                                            : "View"}{" "}
                                          email content
                                        </button>
                                        {expandedEmails.has(item.data.id) && (
                                          <div className="rounded-lg border border-zinc-700/50 bg-gradient-to-br from-zinc-900/80 to-black/50 p-6 backdrop-blur-sm">
                                            <div className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-300">
                                              {item.data.body_text}
                                            </div>
                                          </div>
                                        )}
                                      </div>
                                    )}

                                    {/* Email Activities */}
                                    {item.data.activities.length > 0 && (
                                      <div className="border-t border-zinc-700/50 pt-4">
                                        <div className="mb-3 flex items-center justify-between">
                                          <div className="text-sm font-medium text-zinc-500">
                                            Engagement ({item.data.activities.length})
                                          </div>
                                          {item.data.activities.length > 4 && (
                                            <button
                                              onClick={() =>
                                                toggleEngagementExpansion(item.data.id)
                                              }
                                              className="flex items-center gap-1 text-xs text-emerald-400 transition-colors hover:text-emerald-300">
                                              {expandedEngagements.has(item.data.id) ? (
                                                <>
                                                  <ChevronDown className="h-3 w-3" />
                                                  Show Less
                                                </>
                                              ) : (
                                                <>
                                                  <ChevronRight className="h-3 w-3" />
                                                  Show All
                                                </>
                                              )}
                                            </button>
                                          )}
                                        </div>
                                        <div className="grid grid-cols-2 gap-2">
                                          {(expandedEngagements.has(item.data.id) 
                                            ? item.data.activities 
                                            : item.data.activities.slice(0, 4)
                                          ).map(
                                            (activity: LeadActivityEvent) => (
                                              <div
                                                key={activity.id}
                                                className="rounded-lg border border-zinc-600/30 bg-gradient-to-r from-zinc-800/40 to-zinc-700/40 p-3">
                                                <div className="flex items-center justify-between">
                                                  <div className="flex items-center gap-2">
                                                    <div className="h-2 w-2 rounded-full bg-gradient-to-r from-white/60 to-white/40"></div>
                                                    <span className="text-xs font-medium text-zinc-300">
                                                      {formatActivityType(
                                                        activity.type,
                                                      )}
                                                    </span>
                                                  </div>
                                                  {activity.timestamp && (
                                                    <span className="text-xs text-zinc-500">
                                                      {formatDistanceToNow(
                                                        new Date(
                                                          activity.timestamp,
                                                        ),
                                                        { addSuffix: true },
                                                      )}
                                                    </span>
                                                  )}
                                                </div>
                                              </div>
                                            ),
                                          )}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                )}

                                {/* Email Activity */}
                                {isEmailActivityItem(item) && (
                                  <div>
                                    {/* Activity Header */}
                                    <div className="mb-4 flex items-start justify-between">
                                      <div className="flex-1">
                                        <div className="mb-2 flex items-center gap-3">
                                          <div className="flex items-center gap-2 rounded-md border border-zinc-600/40 bg-gradient-to-r from-zinc-800/60 to-zinc-700/60 px-4 py-2 text-sm font-medium text-white backdrop-blur-sm">
                                            {item.data.type === "Bounce" && (
                                              <AlertTriangle className="h-4 w-4" />
                                            )}
                                            {item.data.type ===
                                              "Unsubscribe" && (
                                              <UserX className="h-4 w-4" />
                                            )}
                                            {item.data.type === "Open" && (
                                              <Eye className="h-4 w-4" />
                                            )}
                                            {item.data.type === "LinkClick" && (
                                              <Mouse className="h-4 w-4" />
                                            )}
                                            {item.data.type === "Reply" && (
                                              <MessageCircle className="h-4 w-4" />
                                            )}
                                            {formatActivityType(item.data.type)}
                                            {item.data.count && item.data.count > 1 && (
                                              <span className="ml-2 rounded-full bg-zinc-600/50 px-2 py-0.5 text-xs font-medium text-zinc-300">
                                                {item.data.count}x
                                              </span>
                                            )}
                                          </div>
                                          {(item.data.type === "Bounce" ||
                                            item.data.type ===
                                              "Unsubscribe") && (
                                            <div className="rounded-md border border-zinc-400/30 bg-gradient-to-r from-zinc-600/40 to-zinc-500/40 px-3 py-1 text-xs font-medium text-zinc-300">
                                              ⚠️ Action Required
                                            </div>
                                          )}
                                        </div>
                                        <h3 className="mb-1 text-lg font-semibold text-white">
                                          {item.data.email?.subject ||
                                            "No subject"}
                                        </h3>
                                      </div>
                                      <div className="text-right text-sm text-zinc-400">
                                        {format(
                                          new Date(item.timestamp),
                                          "MMM d, yyyy",
                                        )}
                                        <div className="text-xs text-zinc-500">
                                          {format(
                                            new Date(item.timestamp),
                                            "h:mm a",
                                          )}
                                        </div>
                                      </div>
                                    </div>

                                    {/* Activity Details */}
                                    <div className="rounded-lg border border-zinc-700/50 bg-gradient-to-r from-zinc-800/30 to-zinc-900/30 p-4">
                                      {/* Bounce Details */}
                                      {item.data.type === "Bounce" && (
                                        <div className="space-y-3">
                                          <div className="flex items-start gap-3">
                                            <div className="mt-1 flex-shrink-0">
                                              <div className="h-2 w-2 rounded-full bg-gradient-to-r from-red-400/80 to-red-500/80"></div>
                                            </div>
                                            <div className="flex-1">
                                              <h4 className="mb-2 font-medium text-white">
                                                Email Delivery Failed
                                              </h4>
                                              <div className="space-y-1 text-sm text-zinc-300">
                                                <div>
                                                  <span className="text-zinc-500">
                                                    Recipient:
                                                  </span>{" "}
                                                  {item.data.email?.to_email?.join(
                                                    ", ",
                                                  ) || "Unknown"}
                                                </div>
                                                <div className="mt-2 text-xs text-zinc-400">
                                                  The email could not be
                                                  delivered. This may affect
                                                  your sender reputation.
                                                </div>
                                              </div>
                                            </div>
                                          </div>
                                        </div>
                                      )}

                                      {/* Unsubscribe Details */}
                                      {item.data.type === "Unsubscribe" && (
                                        <div className="space-y-3">
                                          <div className="flex items-start gap-3">
                                            <div className="mt-1 flex-shrink-0">
                                              <div className="h-2 w-2 rounded-full bg-gradient-to-r from-orange-400/80 to-red-400/80"></div>
                                            </div>
                                            <div className="flex-1">
                                              <h4 className="mb-2 font-medium text-white">
                                                Contact Unsubscribed
                                              </h4>
                                              <div className="space-y-1 text-sm text-zinc-300">
                                                <div>
                                                  <span className="text-zinc-500">
                                                    Contact:
                                                  </span>{" "}
                                                  {item.data.email?.to_email?.join(
                                                    ", ",
                                                  ) || "Unknown"}
                                                </div>
                                                <div className="mt-2 text-xs text-zinc-400">
                                                  This contact has opted out of
                                                  receiving further emails.
                                                </div>
                                              </div>
                                            </div>
                                          </div>
                                        </div>
                                      )}

                                      {/* Link Click Details */}
                                      {item.data.type === "LinkClick" &&
                                        item.data.payload && (
                                          <div className="space-y-3">
                                            {item.data.payload.url ? (
                                              <div className="flex items-start gap-3">
                                                <div className="mt-1 flex-shrink-0">
                                                  <div className="h-2 w-2 rounded-full bg-gradient-to-r from-blue-400/80 to-cyan-400/80"></div>
                                                </div>
                                                <div className="flex-1">
                                                  <h4 className="mb-2 font-medium text-white">
                                                    Link Clicked
                                                  </h4>
                                                  <div className="text-sm text-zinc-300">
                                                    <span className="text-zinc-500">
                                                      URL:
                                                    </span>
                                                    <a
                                                      href={String(
                                                        item.data.payload.url,
                                                      )}
                                                      target="_blank"
                                                      rel="noopener noreferrer"
                                                      className="ml-2 break-all text-zinc-300 underline hover:text-white">
                                                      {String(
                                                        item.data.payload.url,
                                                      )}
                                                    </a>
                                                  </div>
                                                </div>
                                              </div>
                                            ) : null}
                                          </div>
                                        )}

                                      {/* Email Open Details */}
                                      {item.data.type === "Open" && (
                                        <div className="space-y-3">
                                          <div className="flex items-start gap-3">
                                            <div className="mt-1 flex-shrink-0">
                                              <div className="h-2 w-2 rounded-full bg-gradient-to-r from-green-400/80 to-emerald-400/80"></div>
                                            </div>
                                            <div className="flex-1">
                                              <h4 className="mb-2 font-medium text-white">
                                                Email Opened
                                              </h4>
                                              <div className="text-xs text-zinc-400">
                                                The recipient opened and viewed
                                                this email
                                              </div>
                                            </div>
                                          </div>
                                        </div>
                                      )}

                                      {/* Reply Details */}
                                      {item.data.type === "Reply" && (
                                        <div className="space-y-3">
                                          <div className="flex items-start gap-3">
                                            <div className="mt-1 flex-shrink-0">
                                              <div className="h-2 w-2 rounded-full bg-gradient-to-r from-emerald-400/80 to-green-400/80"></div>
                                            </div>
                                            <div className="flex-1">
                                              <h4 className="mb-2 font-medium text-white">
                                                Email Reply Received
                                              </h4>
                                              <div className="text-xs text-zinc-400">
                                                The recipient responded to this
                                                email
                                              </div>
                                            </div>
                                          </div>
                                        </div>
                                      )}

                                      {/* Email Content - Always Visible */}
                                      {(item.data.email as LeadActivityEmail)?.body_text && (
                                        <div className="mt-4">
                                          <div className="rounded-lg border border-zinc-700/50 bg-gradient-to-br from-zinc-900/80 to-black/50 p-4 backdrop-blur-sm">
                                            <div className="mb-2 text-xs font-medium text-zinc-400">
                                              Email Content:
                                            </div>
                                            <div className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-300">
                                              {(item.data.email as LeadActivityEmail).body_text}
                                            </div>
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                )}

                                {/* CRM Activity */}
                                {isCrmActivityItem(item) && (
                                  <div>
                                    <div className="mb-4 flex items-center justify-between">
                                      <div className="flex items-center gap-2">
                                        <div
                                          className={`rounded-lg px-3 py-1.5 text-xs font-medium backdrop-blur-sm ${getActivityColor(item.data.activity_type).replace("border-", "bg-").replace("bg-", "bg-").replace("/10", "/20")}`}>
                                          {formatActivityType(
                                            item.data.activity_type,
                                          )}
                                        </div>
                                        {item.data.completed && (
                                          <div className="rounded-lg bg-green-500/20 px-3 py-1.5 text-xs font-medium text-green-400">
                                            Completed
                                          </div>
                                        )}
                                      </div>
                                      <div className="text-sm text-zinc-400">
                                        {format(
                                          new Date(item.timestamp),
                                          "MMM d, yyyy • h:mm a",
                                        )}
                                      </div>
                                    </div>
                                    <h3 className="mb-3 text-lg font-semibold text-white">
                                      {item.data.subject}
                                    </h3>
                                    {item.data.description && (
                                      <div className="mb-4">
                                        <button
                                          onClick={() =>
                                            toggleCrmActivityExpansion(
                                              item.data.id,
                                            )
                                          }
                                          className="mb-3 flex items-center gap-2 text-sm text-emerald-400 transition-colors hover:text-emerald-300">
                                          {expandedCrmActivities.has(
                                            item.data.id,
                                          ) ? (
                                            <ChevronDown className="h-4 w-4" />
                                          ) : (
                                            <ChevronRight className="h-4 w-4" />
                                          )}
                                          {expandedCrmActivities.has(
                                            item.data.id,
                                          )
                                            ? "Hide"
                                            : "Show"}{" "}
                                          details
                                        </button>
                                        {expandedCrmActivities.has(
                                          item.data.id,
                                        ) && (
                                          <div className="mb-3 rounded-lg border border-zinc-600 bg-zinc-900/50 p-4">
                                            <p className="whitespace-pre-wrap text-sm text-zinc-300">
                                              {item.data.description}
                                            </p>
                                          </div>
                                        )}
                                      </div>
                                    )}
                                    {item.data.due_date && (
                                      <div className="mt-3 flex items-center gap-2 text-sm text-zinc-400">
                                        <Calendar className="h-4 w-4" />
                                        Due:{" "}
                                        {format(
                                          new Date(item.data.due_date),
                                          "MMM d, yyyy",
                                        )}
                                      </div>
                                    )}

                                    {/* Email Content - Always Visible */}
                                    {(item.data.email as LeadActivityEmail)?.body_text && (
                                      <div className="mt-4">
                                        <div className="rounded-lg border border-zinc-700/50 bg-gradient-to-br from-zinc-900/80 to-black/50 p-4 backdrop-blur-sm">
                                          <div className="mb-2 text-xs font-medium text-zinc-400">
                                            Email Content:
                                          </div>
                                          <div className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-300">
                                            {(item.data.email as LeadActivityEmail).body_text}
                                          </div>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                )}

                                {/* Note */}
                                {isNoteItem(item) && (
                                  <div>
                                    <div className="mb-4 flex items-center justify-between">
                                      <div className="flex items-center gap-2">
                                        <div className="rounded-lg bg-amber-500/20 px-3 py-1.5 text-xs font-medium text-amber-400 backdrop-blur-sm">
                                          📝 Note Added
                                        </div>
                                        {item.data.created_by && (
                                          <div className="text-xs text-zinc-400">
                                            by{" "}
                                            {item.data.created_by.display_name}
                                          </div>
                                        )}
                                      </div>
                                      <div className="text-sm text-zinc-400">
                                        {format(
                                          new Date(item.timestamp),
                                          "MMM d, yyyy • h:mm a",
                                        )}
                                      </div>
                                    </div>

                                    {/* Note Content - Edit mode or view mode */}
                                    {editingNoteId === item.data.id ? (
                                      <div className="space-y-3">
                                        <textarea
                                          value={editNoteContent}
                                          onChange={(e) =>
                                            setEditNoteContent(e.target.value)
                                          }
                                          className="w-full resize-none rounded-lg border border-zinc-600 bg-zinc-800 p-3 text-zinc-100 placeholder-zinc-400 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                          rows={3}
                                          placeholder="Edit your note..."
                                        />
                                        <div className="flex items-center gap-2">
                                          <button
                                            onClick={() =>
                                              handleUpdateNote(item.data.id)
                                            }
                                            disabled={
                                              updateNoteMutation.isPending
                                            }
                                            className="flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-sm text-white transition-colors hover:bg-emerald-700 disabled:bg-emerald-800">
                                            {updateNoteMutation.isPending ? (
                                              <Loader className="h-3 w-3 animate-spin" />
                                            ) : (
                                              <Save className="h-3 w-3" />
                                            )}
                                            {updateNoteMutation.isPending
                                              ? "Updating..."
                                              : "Update Note"}
                                          </button>
                                          <button
                                            onClick={handleCancelEdit}
                                            className="flex items-center gap-1 rounded-lg bg-zinc-700 px-3 py-1.5 text-sm text-zinc-300 transition-colors hover:bg-zinc-600">
                                            <X className="h-3 w-3" />
                                            Cancel
                                          </button>
                                        </div>
                                      </div>
                                    ) : (
                                      <div>
                                        <div className="mb-4 whitespace-pre-wrap text-sm leading-relaxed text-zinc-300">
                                          {item.data.content}
                                        </div>
                                        <div className="flex items-center gap-2">
                                          <button
                                            onClick={() =>
                                              handleEditNote(
                                                item.data.id,
                                                item.data.content,
                                              )
                                            }
                                            className="flex items-center gap-1.5 text-xs text-amber-400 transition-colors hover:text-amber-300">
                                            <Edit3 className="h-3 w-3" />
                                            Edit
                                          </button>
                                          <button
                                            onClick={() =>
                                              handleDeleteNote(
                                                item.data.id,
                                                item.data.content,
                                              )
                                            }
                                            disabled={
                                              deleteNoteMutation.isPending
                                            }
                                            className="flex items-center gap-1.5 text-xs text-red-400 transition-colors hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-50">
                                            {deleteNoteMutation.isPending ? (
                                              <Loader className="h-3 w-3 animate-spin" />
                                            ) : (
                                              <Trash2 className="h-3 w-3" />
                                            )}
                                            {deleteNoteMutation.isPending
                                              ? "Deleting..."
                                              : "Delete"}
                                          </button>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}

                      {/* Pagination Controls */}
                      <div className="mt-8 flex items-center justify-between">
                        <div className="text-sm text-zinc-400">
                          Page {currentPage} of {totalPages} • {timeline.length}{" "}
                          of {allTimelineItems.length} activities shown
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setCurrentPage((prev) => prev - 1)}
                            disabled={!hasPrevPage}
                            className="flex items-center gap-2 rounded-lg bg-zinc-800 px-4 py-2 text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50">
                            <ChevronLeft className="h-4 w-4" />
                            Previous
                          </button>

                          <div className="flex items-center gap-2">
                            {Array.from(
                              { length: Math.min(5, totalPages) },
                              (_, i) => {
                                const pageNum =
                                  Math.max(1, currentPage - 2) + i;
                                if (pageNum > totalPages) {
                                  return null;
                                }
                                return (
                                  <button
                                    key={pageNum}
                                    onClick={() => setCurrentPage(pageNum)}
                                    className={`h-10 w-10 rounded-lg font-medium transition-colors ${
                                      pageNum === currentPage
                                        ? "bg-emerald-600 text-white"
                                        : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                                    }`}>
                                    {pageNum}
                                  </button>
                                );
                              },
                            )}
                          </div>

                          <button
                            onClick={() => setCurrentPage((prev) => prev + 1)}
                            disabled={!hasNextPage}
                            className="flex items-center gap-2 rounded-lg bg-zinc-800 px-4 py-2 text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50">
                            Next
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {/* Edit Form Modal */}
        {isEditMode && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-zinc-700 bg-zinc-800">
              <div className="p-6">
                <div className="mb-6 flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-white">
                    Edit Lead
                  </h2>
                  <button
                    onClick={() => setIsEditMode(false)}
                    className="text-zinc-400 transition-colors hover:text-white">
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSaveEdit();
                  }}
                  className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-medium text-zinc-300">
                        First Name
                      </label>
                      <input
                        type="text"
                        value={editForm.first_name}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            first_name: e.target.value,
                          })
                        }
                        className="w-full rounded-lg border border-zinc-600 bg-zinc-700 px-3 py-2 text-white focus:border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-zinc-300">
                        Last Name
                      </label>
                      <input
                        type="text"
                        value={editForm.last_name}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            last_name: e.target.value,
                          })
                        }
                        className="w-full rounded-lg border border-zinc-600 bg-zinc-700 px-3 py-2 text-white focus:border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-zinc-300">
                      Email
                    </label>
                    <input
                      type="email"
                      value={editForm.email}
                      onChange={(e) =>
                        setEditForm({ ...editForm, email: e.target.value })
                      }
                      className="w-full rounded-lg border border-zinc-600 bg-zinc-700 px-3 py-2 text-white focus:border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-medium text-zinc-300">
                        Job Title
                      </label>
                      <input
                        type="text"
                        value={editForm.job_title}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            job_title: e.target.value,
                          })
                        }
                        className="w-full rounded-lg border border-zinc-600 bg-zinc-700 px-3 py-2 text-white focus:border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-zinc-300">
                        Department
                      </label>
                      <input
                        type="text"
                        value={editForm.department}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            department: e.target.value,
                          })
                        }
                        className="w-full rounded-lg border border-zinc-600 bg-zinc-700 px-3 py-2 text-white focus:border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-zinc-300">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={editForm.phone_number}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          phone_number: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-zinc-600 bg-zinc-700 px-3 py-2 text-white focus:border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-zinc-300">
                      LinkedIn URL
                    </label>
                    <input
                      type="url"
                      value={editForm.linkedin_url}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          linkedin_url: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-zinc-600 bg-zinc-700 px-3 py-2 text-white focus:border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div>
                      <label className="mb-2 block text-sm font-medium text-zinc-300">
                        Lead Status
                      </label>
                      <select
                        value={editForm.lead_status}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            lead_status: e.target.value,
                          })
                        }
                        className="w-full rounded-lg border border-zinc-600 bg-zinc-700 px-3 py-2 text-white focus:border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500">
                        <option value="">Select status</option>
                        <option value="hot">Hot</option>
                        <option value="warm">Warm</option>
                        <option value="cold">Cold</option>
                        <option value="qualified">Qualified</option>
                        <option value="unqualified">Unqualified</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-zinc-300">
                        Lead Score
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={editForm.lead_score}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            lead_score: parseInt(e.target.value) || 0,
                          })
                        }
                        className="w-full rounded-lg border border-zinc-600 bg-zinc-700 px-3 py-2 text-white focus:border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-zinc-300">
                        Lead Source
                      </label>
                      <input
                        type="text"
                        value={editForm.lead_source}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            lead_source: e.target.value,
                          })
                        }
                        className="w-full rounded-lg border border-zinc-600 bg-zinc-700 px-3 py-2 text-white focus:border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-medium text-zinc-300">
                        City
                      </label>
                      <input
                        type="text"
                        value={editForm.city}
                        onChange={(e) =>
                          setEditForm({ ...editForm, city: e.target.value })
                        }
                        className="w-full rounded-lg border border-zinc-600 bg-zinc-700 px-3 py-2 text-white focus:border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-zinc-300">
                        Country
                      </label>
                      <input
                        type="text"
                        value={editForm.country}
                        onChange={(e) =>
                          setEditForm({ ...editForm, country: e.target.value })
                        }
                        className="w-full rounded-lg border border-zinc-600 bg-zinc-700 px-3 py-2 text-white focus:border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-zinc-300">
                      Owner
                    </label>
                    <select
                      value={editForm.owner}
                      onChange={(e) =>
                        setEditForm({ ...editForm, owner: e.target.value })
                      }
                      className="w-full rounded-lg border border-zinc-600 bg-zinc-700 px-3 py-2 text-white focus:border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500">
                      <option value="">Select owner</option>
                      {crmUsers?.map((user) => (
                        <option key={user.id} value={user.id}>
                          {user.display_name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-2 pt-4">
                    <button
                      type="submit"
                      disabled={updateLeadMutation.isPending}
                      className="flex items-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-600/20 px-3 py-2 text-sm text-emerald-400 transition-all duration-200 hover:border-emerald-500/50 hover:bg-emerald-600/30 hover:text-emerald-300 disabled:cursor-not-allowed disabled:opacity-50">
                      {updateLeadMutation.isPending ? (
                        <Loader className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Save className="h-3.5 w-3.5" />
                      )}
                      {updateLeadMutation.isPending
                        ? "Saving..."
                        : "Save Changes"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditMode(false)}
                      className="flex items-center gap-1.5 rounded-md border border-zinc-600/50 bg-zinc-700/50 px-3 py-2 text-sm text-zinc-300 transition-all duration-200 hover:border-zinc-500/50 hover:bg-zinc-600/50 hover:text-white">
                      <X className="h-3.5 w-3.5" />
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Dialog */}
        {isDeleteDialogOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-xl border border-zinc-700 bg-zinc-800">
              <div className="p-6">
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-500/20">
                    <Activity className="h-6 w-6 text-red-400" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-white">
                      Delete Lead
                    </h2>
                    <p className="text-sm text-zinc-400">
                      This action cannot be undone
                    </p>
                  </div>
                </div>

                <p className="mb-6 text-zinc-300">
                  Are you sure you want to delete <strong>{leadName}</strong>?
                  This will permanently remove the lead and all associated data.
                </p>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleDeleteConfirm}
                    disabled={deleteLeadMutation.isPending}
                    className="flex items-center gap-1.5 rounded-md border border-red-500/30 bg-red-600/20 px-3 py-2 text-sm text-red-400 transition-colors hover:border-red-500/50 hover:bg-red-600/30 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-50">
                    {deleteLeadMutation.isPending ? (
                      <Loader className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                    {deleteLeadMutation.isPending
                      ? "Deleting..."
                      : "Delete Lead"}
                  </button>
                  <button
                    onClick={() => setIsDeleteDialogOpen(false)}
                    disabled={deleteLeadMutation.isPending}
                    className="flex items-center gap-1.5 rounded-md border border-zinc-600/50 bg-zinc-700/50 px-3 py-2 text-sm text-zinc-300 transition-colors hover:border-zinc-500/50 hover:bg-zinc-700/50 hover:text-white disabled:cursor-not-allowed disabled:opacity-50">
                    <X className="h-3.5 w-3.5" />
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Delete Note Confirmation Dialog */}
        {noteToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-xl border border-zinc-700 bg-zinc-800">
              <div className="p-6">
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-500/20">
                    <Trash2 className="h-6 w-6 text-red-400" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-white">
                      Delete Note
                    </h2>
                    <p className="text-sm text-zinc-400">
                      This action cannot be undone
                    </p>
                  </div>
                </div>

                <p className="mb-6 text-zinc-300">
                  Are you sure you want to delete this note?
                  <br />
                  <span className="mt-2 block text-sm text-zinc-400">
                    "
                    {noteToDelete.content.length > 100
                      ? noteToDelete.content.substring(0, 100) + "..."
                      : noteToDelete.content}
                    "
                  </span>
                  <br />
                  This will permanently remove the note.
                </p>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleDeleteNoteConfirm}
                    disabled={deleteNoteMutation.isPending}
                    className="flex items-center gap-1.5 rounded-md border border-red-500/30 bg-red-600/20 px-3 py-2 text-sm text-red-400 transition-colors hover:border-red-500/50 hover:bg-red-600/30 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-50">
                    {deleteNoteMutation.isPending ? (
                      <Loader className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                    {deleteNoteMutation.isPending
                      ? "Deleting..."
                      : "Delete Note"}
                  </button>
                  <button
                    onClick={() => setNoteToDelete(null)}
                    disabled={deleteNoteMutation.isPending}
                    className="flex items-center gap-1.5 rounded-md border border-zinc-600/50 bg-zinc-700/50 px-3 py-2 text-sm text-zinc-300 transition-colors hover:border-zinc-500/50 hover:bg-zinc-700/50 hover:text-white disabled:cursor-not-allowed disabled:opacity-50">
                    <X className="h-3.5 w-3.5" />
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
