import { route } from "@/server/utils/routes";
import { createSupabaseServiceClient } from "@/server/services/supabase";
import { ApiError } from "@/common/models/api/ApiError";
import { emailMetricsBody } from "@/common/models/api/emailMetrics/emailMetrics";
import { EventAggregationsInDay } from "@/common/models/api/emailMetrics/emailMetrics";
import config from "@/server/config";
import log from "@/server/utils/log";
import dayjs from "@/common/utils/dayjs";
import { emailStatus } from "@reachpilot-ai/db";

export const POST = route<typeof emailMetricsBody, "id">(
    {
        auth: "required",
        body: emailMetricsBody,
    },
    async function ({ params, workspace, body }) {
        const { id: campaignId } = params;
        const { startDate, endDate } = body;

        try {
            const supabase = createSupabaseServiceClient();

            // Verify campaign exists and belongs to workspace
            const { data: campaign, error: campaignError } = await supabase
                .from("campaigns")
                .select("id, name")
                .eq("id", campaignId)
                .eq("workspace_id", workspace.id)
                .single();

            if (campaignError || !campaign) {
                throw new ApiError({
                    status: 404,
                    message: "Campaign not found",
                });
            }

            // Use the same logic as the main API but filter for specific campaign
            // Note: We don't use the main API data directly, we recalculate for the specific campaign

            // Get campaign-specific emails with proper filtering (matching dashboard logic)
            const { data: campaignEmails, error: campaignEmailsError } =
                await supabase
                    .from("emails")
                    .select(
                        "id, sent_at, sentiments, status, campaigns!inner(id, status)",
                    )
                    .eq("campaign_id", campaignId)
                    .eq("workspace_id", workspace.id)
                    .not("from_email", "eq", config.mailgun.CONTACT_EMAIL)
                    .in("status", [
                        emailStatus.Values.Sent,
                        emailStatus.Values.Bounced,
                    ])
                    .gte("sent_at", startDate)
                    .lte("sent_at", endDate)
                    .in("campaigns.status", ["Running", "Paused", "Completed"]); // Only active campaigns

            if (campaignEmailsError) {
                log.error("Error fetching campaign emails", {
                    error: campaignEmailsError,
                    campaignId,
                    workspaceId: workspace.id,
                });
            }

            const campaignEmailIds = new Set(
                campaignEmails?.map((email) => email.id) || [],
            );

            // Get emails that have "Replied" in sentiments
            const { data: campaignRepliesRaw, error: campaignRepliesError } =
                await supabase
                    .from("emails")
                    .select("id, received_at, sentiments")
                    .eq("workspace_id", workspace.id)
                    .eq("status", "Received")
                    .contains("sentiments", ["Replied"])
                    .gte("received_at", startDate)
                    .lte("received_at", endDate);

            if (campaignRepliesError) {
                log.error("Error fetching campaign replies", {
                    error: campaignRepliesError,
                    campaignId,
                    workspaceId: workspace.id,
                });
            }

            // Filter out emails that also have "Bounced" in sentiments
            const campaignReplies =
                campaignRepliesRaw?.filter(
                    (email) => !email.sentiments?.includes("Bounced"),
                ) || [];

            // Get campaign-specific activity events with proper filtering (matching dashboard logic)
            const { data: campaignEvents, error: campaignEventsError } =
                await supabase
                    .from("email_activity_events")
                    .select(
                        `timestamp,
                     email_id,
                     type,
                     emails!inner(workspace_id, campaign_id, campaigns!inner(id, status), status, sent_at)`,
                    )
                    .eq("emails.workspace_id", workspace.id)
                    .eq("emails.campaign_id", campaignId)
                    .not(
                        "emails.from_email",
                        "eq",
                        config.mailgun.CONTACT_EMAIL,
                    )
                    .not("type", "in", "(Schedule)")
                    .gte("timestamp", startDate)
                    .lte("timestamp", endDate)
                    .in("emails.status", [
                        emailStatus.Values.Sent,
                        emailStatus.Values.Bounced,
                    ]) // Only count events from emails that were actually sent or bounced
                    .gte("emails.sent_at", startDate) // Only emails sent within the date range
                    .lte("emails.sent_at", endDate)
                    .in("emails.campaigns.status", [
                        "Running",
                        "Paused",
                        "Completed",
                    ]) // Only active campaigns
                    .order("timestamp", { ascending: true });

            if (campaignEventsError) {
                log.error("Error fetching campaign events", {
                    error: campaignEventsError,
                    campaignId,
                    workspaceId: workspace.id,
                });
            }

            // Filter events to only include those from emails sent within the date range (matching dashboard logic)
            const filteredCampaignEvents =
                campaignEvents?.filter((event) =>
                    campaignEmailIds.has(event.email_id),
                ) || [];

            // Recalculate the metrics for this specific campaign
            const aggregatedCounts: Record<string, EventAggregationsInDay> = {};

            // Global map to track unique event types per email across all time (matching main API logic)
            const globalUniqueEvents = new Map<string, Set<string>>();

            // Generate daily statistics for the date range
            for (
                let start = dayjs(startDate);
                start <= dayjs(endDate);
                start = start.add(1, "day")
            ) {
                const day = start.format("YYYY-MM-DD");

                if (!aggregatedCounts[day]) {
                    aggregatedCounts[day] = {
                        day,
                        open_count: 0,
                        link_click_count: 0,
                        reply_count: 0,
                        schedule_count: 0,
                        send_count: 0,
                        bounced_count: 0,
                    };
                }

                // Count sent emails for this day for this campaign
                const sentEmailsForDay =
                    campaignEmails?.filter((email) => {
                        const sentAt = email.sent_at
                            ? dayjs(email.sent_at).format("YYYY-MM-DD")
                            : null;
                        return sentAt === day;
                    }) || [];
                aggregatedCounts[day].send_count = sentEmailsForDay.length;

                // Count bounced emails for this day for this campaign
                const bouncedEmailsForDay =
                    campaignEmails?.filter((email) => {
                        const sentAt = email.sent_at
                            ? dayjs(email.sent_at).format("YYYY-MM-DD")
                            : null;
                        return (
                            sentAt === day &&
                            email.sentiments?.includes("Bounced")
                        );
                    }) || [];
                aggregatedCounts[day].bounced_count =
                    bouncedEmailsForDay.length;

                // Count replies for this campaign
                const repliedEmailsForDay =
                    campaignReplies?.filter(
                        (email: { received_at: string | null }) => {
                            const receivedAt = email.received_at
                                ? dayjs(email.received_at).format("YYYY-MM-DD")
                                : null;
                            return receivedAt === day;
                        },
                    ) || [];

                aggregatedCounts[day].reply_count = repliedEmailsForDay.length;

                // Count other events for this campaign (using filtered events)
                const eventsForDay =
                    filteredCampaignEvents?.filter(
                        (event) =>
                            dayjs(event.timestamp).format("YYYY-MM-DD") === day,
                    ) || [];

                eventsForDay.forEach((event) => {
                    // Skip Send events since we're counting them directly from sent emails
                    if (event.type === "Send") {
                        return;
                    }

                    // For all other events (Open, Click), apply de-duplication across all time
                    if (!globalUniqueEvents.has(event.email_id)) {
                        globalUniqueEvents.set(event.email_id, new Set());
                    }

                    const uniqueEventTypes = globalUniqueEvents.get(
                        event.email_id,
                    )!;

                    // Only count each engagement event type once per email across all time (matching main API logic)
                    if (uniqueEventTypes.has(event.type)) {
                        return;
                    }
                    uniqueEventTypes.add(event.type);

                    switch (event.type) {
                        case "Open":
                            aggregatedCounts[day].open_count += 1;
                            break;
                        case "LinkClick":
                            aggregatedCounts[day].link_click_count += 1;
                            break;
                        case "Schedule":
                            aggregatedCounts[day].schedule_count += 1;
                            break;
                        default:
                            break;
                    }
                });
            }

            const result = Object.values(aggregatedCounts).sort(
                (a, b) => new Date(a.day).getTime() - new Date(b.day).getTime(),
            );

            // Log debug information
            log.info("Campaign activity count result", {
                campaignId,
                workspaceId: workspace.id,
                startDate,
                endDate,
                resultLength: result.length,
                campaignEmailsCount: campaignEmails?.length || 0,
                campaignRepliesCount: campaignReplies?.length || 0,
                campaignEventsCount: campaignEvents?.length || 0,
                filteredEventsCount: filteredCampaignEvents?.length || 0,
            });

            return result;
        } catch (error) {
            log.error({
                message: "Error in campaign activityCount API",
                error,
                campaignId,
            });
            throw new ApiError({
                status: 500,
                message: "Internal server error",
            });
        }
    },
);
