import { createSupabaseServiceClient } from "@/server/services/supabase";
import log from "@/server/utils/log";
import { Database } from "@reachpilot-ai/db";

// Database result types based on actual schema
type EmailActivityEventRow =
    Database["public"]["Tables"]["email_activity_events"]["Row"];

// Types for specific query results - matching actual queries
interface SentEmailQueryResult {
    id: string;
    subject: string | null;
    body_text: string | null;
    body_html: string | null;
    sent_at: string | null;
    from_email: string;
    to_email: string[] | null;
    cc_email: string[] | null;
    bcc_email: string[] | null;
    campaign_id: string | null;
    campaigns: {
        name: string;
        type: string;
    } | null;
}

interface ReceivedEmailQueryResult {
    id: string;
    subject: string | null;
    body_text: string | null;
    body_html: string | null;
    received_at: string | null;
    from_email: string;
    to_email: string[] | null;
    cc_email: string[] | null;
    bcc_email: string[] | null;
}

interface EmailForStatsResult {
    id: string;
    sent_at: string | null;
    received_at: string | null;
}

interface CrmActivityForStatsResult {
    activity_date: string | null;
}

export interface LeadActivityEmail {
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

export interface LeadActivityEvent {
    id: string;
    email_id: string | null;
    type: string;
    timestamp: string | null;
    payload: Record<string, unknown>;
    created_at: string | null;
}

export interface LeadCrmActivity {
    id: string;
    activity_type: string;
    subject: string;
    description: string | null;
    activity_date: string | null;
    due_date: string | null;
    completed: boolean | null;
    owner: string | null;
    created_at: string | null;
    updated_at: string | null;
}

export interface LeadActivitySummary {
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

export class LeadActivityService {
    /**
     * Create Supabase client lazily in methods to avoid build-time execution
     */
    private getSupabaseClient() {
        return createSupabaseServiceClient();
    }

    /**
     * Check if a string is a valid UUID
     */
    private isUUID(str: string): boolean {
        const uuidRegex =
            /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        return uuidRegex.test(str);
    }

    /**
     * Get comprehensive lead activity including emails and CRM activities
     */
    async getLeadActivity(
        workspaceId: string,
        leadIdentifier: string,
        isLinkedInUrl: boolean = false,
    ): Promise<LeadActivitySummary | null> {
        try {
            log.info("Fetching lead activity", {
                workspaceId,
                leadIdentifier,
                isLinkedInUrl,
            });

            // First, get the lead information
            const leadQuery = this.getSupabaseClient()
                .from("crm_leads")
                .select("*")
                .eq("workspace_id", workspaceId);

            // Determine the lookup type based on the identifier
            if (this.isUUID(leadIdentifier)) {
                // If it's a UUID, look up by ID
                leadQuery.eq("id", leadIdentifier);
            } else if (isLinkedInUrl) {
                // If it's a LinkedIn URL, look up by LinkedIn URL
                leadQuery.eq("linkedin_url", leadIdentifier);
            } else {
                // Treat as email
                leadQuery.eq("email", leadIdentifier);
            }

            const { data: lead, error: leadError } = await leadQuery.single();

            if (leadError || !lead) {
                log.info("Lead not found", {
                    workspaceId,
                    leadIdentifier,
                    isLinkedInUrl,
                    error: leadError,
                });
                return null;
            }

            log.info("Found lead, fetching activity", {
                leadId: lead.id,
                leadEmail: lead.email,
            });

            // Get email activity for this lead (only if lead has an email)
            let emails: LeadActivityEmail[] = [];
            let emailActivities: Record<string, LeadActivityEvent[]> = {};

            if (lead?.email) {
                emails = await this.getEmailsForLead(workspaceId, lead.email);

                // Get email activity events
                emailActivities = await this.getEmailActivitiesForLead(
                    emails.map((e) => e.id),
                );
            }

            // Get CRM activities
            const crmActivities = await this.getCrmActivitiesForLead(
                workspaceId,
                lead.id,
            );

            // Merge email activities with emails
            const emailsWithActivities = emails.map((email) => ({
                ...email,
                activities: emailActivities[email.id] || [],
            }));

            // Calculate statistics
            const stats = this.calculateActivityStats(emailsWithActivities);

            const hasLinkedInCampaign =
                lead?.custom_fields &&
                typeof lead.custom_fields === "object" &&
                lead.custom_fields !== null &&
                !Array.isArray(lead.custom_fields) &&
                "campaignType" in lead.custom_fields &&
                lead.custom_fields.campaignType === "LinkedIn";

            const result: LeadActivitySummary = {
                lead_id: lead.id,
                lead_name: lead.full_name,
                lead_email: lead.email || "",
                lead_linkedin_url: lead.linkedin_url,
                lead_status: lead.lead_status,
                lead_score: lead.lead_score,
                last_contact_date: lead.last_contact_date,
                next_followup_date: lead.next_followup_date,
                total_emails_sent: stats.sent,
                total_emails_received: stats.received,
                total_opens: stats.opens,
                total_clicks: stats.clicks,
                total_replies: stats.replies,
                total_unsubscribes: stats.unsubscribes,
                total_bounces: stats.bounces,
                emails: hasLinkedInCampaign ? [] : emailsWithActivities,
                crm_activities: crmActivities,
                campaigns: [
                    ...new Set(
                        emailsWithActivities
                            .map((e) => e.campaign_name)
                            .filter(Boolean),
                    ),
                ] as string[],
            };

            log.info("Successfully fetched lead activity", {
                leadId: lead.id,
                emailCount: emailsWithActivities.length,
                crmActivityCount: crmActivities.length,
                stats,
            });

            return result;
        } catch (error) {
            log.error("Error fetching lead activity", {
                workspaceId,
                leadIdentifier,
                isLinkedInUrl,
                error,
            });
            throw error;
        }
    }

    /**
     * Get emails for a specific lead (both sent and received)
     */
    private async getEmailsForLead(
        workspaceId: string,
        email: string,
    ): Promise<LeadActivityEmail[]> {
        const sentQuery = this.getSupabaseClient()
            .from("emails")
            .select(
                `
                id,
                subject,
                body_text,
                body_html,
                sent_at,
                from_email,
                to_email,
                cc_email,
                bcc_email,
                campaign_id,
                campaigns (name, type)
            `,
            )
            .eq("workspace_id", workspaceId)
            .contains("to_email", [email])
            .order("sent_at", { ascending: false })
            .limit(10);

        const receivedQuery = this.getSupabaseClient()
            .from("emails")
            .select(
                `
                id,
                subject,
                body_text,
                body_html,
                received_at,
                from_email,
                to_email,
                cc_email,
                bcc_email
            `,
            )
            .eq("workspace_id", workspaceId)
            .eq("from_email", email)
            .order("received_at", { ascending: false })
            .limit(10);

        const [sentResult, receivedResult] = await Promise.all([
            sentQuery,
            receivedQuery,
        ]);

        const sentEmails = (sentResult.data || []).map(
            (e: SentEmailQueryResult) => ({
                ...e,
                direction: "sent" as const,
                timestamp: e.sent_at,
                campaign_name: e.campaigns?.name || null,
                campaign_type: e.campaigns?.type || null,
                // Add missing fields from LeadActivityEmail interface
                received_at: null,
                status: "sent" as const,
                sequence_number: null,
                message_id: null,
                parent_email_id: null,
                activities: [] as LeadActivityEvent[],
            }),
        );

        const receivedEmails = (receivedResult.data || []).map(
            (e: ReceivedEmailQueryResult) => ({
                ...e,
                direction: "received" as const,
                timestamp: e.received_at,
                campaign_name: null,
                campaign_type: null,
                // Add missing fields from LeadActivityEmail interface
                sent_at: null,
                campaign_id: null,
                status: "received" as const,
                sequence_number: null,
                message_id: null,
                parent_email_id: null,
                activities: [] as LeadActivityEvent[],
            }),
        );

        const allEmails = [...sentEmails, ...receivedEmails];

        // Sort all emails by timestamp
        allEmails.sort((a, b) => {
            const timeA = a.timestamp ? new Date(a.timestamp).getTime() : 0;
            const timeB = b.timestamp ? new Date(b.timestamp).getTime() : 0;
            return timeB - timeA;
        });

        return allEmails;
    }

    /**
     * Get email activity events for specific emails
     */
    private async getEmailActivitiesForLead(
        emailIds: string[],
    ): Promise<Record<string, LeadActivityEvent[]>> {
        if (emailIds.length === 0) {
            return {};
        }

        const { data: activities, error } = await this.getSupabaseClient()
            .from("email_activity_events")
            .select("*")
            .in("email_id", emailIds)
            .order("timestamp", { ascending: false });

        if (error) {
            log.error("Error fetching email activities", { error });
            throw error;
        }

        // Group activities by email_id
        const groupedActivities: Record<string, LeadActivityEvent[]> = {};

        (activities || []).forEach((activity: EmailActivityEventRow) => {
            if (!groupedActivities[activity.email_id]) {
                groupedActivities[activity.email_id] = [];
            }

            groupedActivities[activity.email_id].push({
                id: activity.id,
                email_id: activity.email_id,
                type: activity.type,
                timestamp: activity.timestamp,
                payload: (activity.payload as Record<string, unknown>) || {},
                created_at: activity.created_at,
            });
        });

        return groupedActivities;
    }

    /**
     * Get CRM activities for a specific lead
     */
    private async getCrmActivitiesForLead(
        workspaceId: string,
        leadId: string,
    ): Promise<LeadCrmActivity[]> {
        const { data: activities, error } = await this.getSupabaseClient()
            .from("crm_activities")
            .select("*")
            .eq("workspace_id", workspaceId)
            .eq("crm_lead_id", leadId)
            .order("activity_date", { ascending: false })
            .limit(10);

        if (error) {
            log.error("Error fetching CRM activities", { error });
            throw error;
        }

        return activities || [];
    }

    /**
     * Calculate activity statistics
     */
    private calculateActivityStats(emails: LeadActivityEmail[]) {
        const stats = {
            sent: 0,
            received: 0,
            opens: 0,
            clicks: 0,
            replies: 0,
            unsubscribes: 0,
            bounces: 0,
        };

        emails.forEach((email) => {
            if (email.direction === "sent") {
                stats.sent++;
            } else {
                stats.received++;
                // Only count as reply if it's not a bounce
                if (
                    !email.activities.some(
                        (activity) => activity.type === "Bounced",
                    )
                ) {
                    stats.replies++;
                }
            }

            // Count activities
            email.activities.forEach((activity) => {
                switch (activity.type) {
                    case "Open":
                        stats.opens++;
                        break;
                    case "LinkClick":
                        stats.clicks++;
                        break;
                    case "Unsubscribe":
                        stats.unsubscribes++;
                        break;
                    case "Bounced":
                        stats.bounces++;
                        break;
                }
            });
        });

        return stats;
    }

    /**
     * Get recent activity for multiple leads (for list view)
     */
    async getRecentActivityForLeads(
        workspaceId: string,
        leadIds: string[],
        limit: number = 5,
    ): Promise<
        Record<string, { lastActivity: string | null; activityCount: number }>
    > {
        try {
            if (leadIds.length === 0) {
                return {};
            }

            // Get leads with their emails
            const { data: leads, error: leadsError } =
                await this.getSupabaseClient()
                    .from("crm_leads")
                    .select("id, email")
                    .eq("workspace_id", workspaceId)
                    .in("id", leadIds);

            if (leadsError) {
                log.error("Error fetching leads for activity", { leadsError });
                throw leadsError;
            }

            const result: Record<
                string,
                { lastActivity: string | null; activityCount: number }
            > = {};

            // For each lead, get their recent activity
            for (const lead of leads || []) {
                let emails: EmailForStatsResult[] = [];

                // Get recent emails (only if lead has an email)
                if (lead.email) {
                    const { data: emailData, error: emailsError } =
                        await this.getSupabaseClient()
                            .from("emails")
                            .select("id, sent_at, received_at")
                            .eq("workspace_id", workspaceId)
                            .or(
                                `to_email.cs.["${lead.email}"],from_email.eq.${lead.email}`,
                            )
                            .order("sent_at", { ascending: false })
                            .limit(limit);

                    if (emailsError) {
                        log.error("Error fetching emails for lead activity", {
                            emailsError,
                        });
                        continue;
                    }

                    emails = emailData || [];
                }

                // Get recent CRM activities
                const { data: crmActivities, error: crmError } =
                    await this.getSupabaseClient()
                        .from("crm_activities")
                        .select("activity_date")
                        .eq("workspace_id", workspaceId)
                        .eq("crm_lead_id", lead.id)
                        .order("activity_date", { ascending: false })
                        .limit(limit);

                if (crmError) {
                    log.error("Error fetching CRM activities for lead", {
                        crmError,
                    });
                }

                // Combine all activities
                const allActivities = [
                    ...(emails || []).map((e: EmailForStatsResult) => ({
                        timestamp: e.sent_at || e.received_at,
                    })),
                    ...(crmActivities || []).map(
                        (a: CrmActivityForStatsResult) => ({
                            timestamp: a.activity_date,
                        }),
                    ),
                ].sort((a, b) => {
                    const timeA = a.timestamp
                        ? new Date(a.timestamp).getTime()
                        : 0;
                    const timeB = b.timestamp
                        ? new Date(b.timestamp).getTime()
                        : 0;
                    return timeB - timeA;
                });

                result[lead.id] = {
                    lastActivity:
                        allActivities.length > 0
                            ? allActivities[0].timestamp
                            : null,
                    activityCount: allActivities.length,
                };
            }

            return result;
        } catch (error) {
            log.error("Error fetching recent activity for leads", {
                workspaceId,
                leadIds,
                error,
            });
            throw error;
        }
    }
}

// Singleton instance
export const leadActivityService = new LeadActivityService();
