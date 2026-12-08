import { route } from "@/server/utils/routes";
import { createSupabaseServiceClient } from "@/server/services/supabase";
import { ApiError } from "@/common/models/api/ApiError";
import log from "@/server/utils/log";

interface EmailData {
    id: string;
    contact_id: string | null;
    status: string;
    sentiments?: string[] | null;
    sequence_number: number | null;
    subject_test_prompt_id: string | null;
    body_test_prompt_id: string | null;
    parent_email_id: string | null;
}

interface _SequenceGroups {
    [key: string]: EmailData[];
}

export const GET = route<never, "id">(
    {
        auth: "required",
    },
    async function ({ params, workspace }) {
        const { id: campaignId } = params;

        try {
            const supabase = createSupabaseServiceClient();

            // Get campaign details
            const { data: campaign, error: campaignError } = await supabase
                .from("campaigns")
                .select("id, name, lead_count, account_quantity")
                .eq("id", campaignId)
                .eq("workspace_id", workspace.id)
                .single();

            if (campaignError || !campaign) {
                throw new ApiError({
                    status: 404,
                    message: "Campaign not found",
                });
            }

            // Get email sequence stats for this campaign (only count relevant statuses)
            const { data: sequenceEmails, error: sequenceError } =
                await supabase
                    .from("emails")
                    .select(
                        `
                    id,
                    contact_id,
                    status,
                    sentiments,
                    sequence_number,
                    subject_test_prompt_id,
                    body_test_prompt_id,
                    parent_email_id
                `,
                    )
                    .eq("campaign_id", campaignId)
                    .eq("workspace_id", workspace.id)
                    .not("from_email", "eq", "hello@reachpilot.ai")
                    .in("status", ["Sent", "Bounced", "Received"]);

            if (sequenceError) {
                log.error({
                    message: "Error fetching sequence emails",
                    error: sequenceError,
                    campaignId,
                });
                throw new ApiError({
                    status: 500,
                    message: "Error fetching sequence emails",
                });
            }

            // Debug logging
            log.info({
                message: "Email prompt analytics - Raw email data",
                campaignId,
                totalEmails: sequenceEmails?.length || 0,
                emailStatuses:
                    sequenceEmails?.reduce(
                        (acc, email) => {
                            acc[email.status] = (acc[email.status] || 0) + 1;
                            return acc;
                        },
                        {} as Record<string, number>,
                    ) || {},
                sequenceNumbers:
                    sequenceEmails
                        ?.map((e) => e.sequence_number)
                        .filter(Boolean) || [],
                sampleEmails:
                    sequenceEmails?.slice(0, 3).map((email) => ({
                        id: email.id,
                        status: email.status,
                        sequence_number: email.sequence_number,
                        sentiments: email.sentiments,
                    })) || [],
            });

            // Get parent email IDs for replies
            const parentEmailIds = new Set<string>();
            sequenceEmails?.forEach((email) => {
                if (email.parent_email_id) {
                    parentEmailIds.add(email.parent_email_id);
                }
            });

            // Fetch parent email data for proper prompt attribution
            const { data: parentEmails, error: parentEmailsError } =
                await supabase
                    .from("emails")
                    .select(
                        "id, body_test_prompt_id, subject_test_prompt_id, sequence_number",
                    )
                    .in("id", Array.from(parentEmailIds));

            if (parentEmailsError) {
                log.error({
                    message: "Error fetching parent emails",
                    error: parentEmailsError,
                    campaignId,
                });
            }

            // Create a map of parent email data for quick lookup
            const parentEmailsMap = new Map<
                string,
                {
                    id: string;
                    body_test_prompt_id: string | null;
                    subject_test_prompt_id: string | null;
                    sequence_number: number | null;
                }
            >();
            parentEmails?.forEach((parentEmail) => {
                parentEmailsMap.set(parentEmail.id, parentEmail);
            });

            // Get unique prompt IDs and fetch prompt details
            const promptIds = new Set<string>();
            sequenceEmails?.forEach((email) => {
                // Always try email's own prompt IDs first
                if (email.body_test_prompt_id) {
                    promptIds.add(email.body_test_prompt_id);
                }
                if (email.subject_test_prompt_id) {
                    promptIds.add(email.subject_test_prompt_id);
                }

                // For emails with NULL prompt IDs, use parent email's prompt IDs
                if (
                    (!email.body_test_prompt_id ||
                        !email.subject_test_prompt_id) &&
                    email.parent_email_id &&
                    parentEmailsMap.has(email.parent_email_id)
                ) {
                    const parentEmail = parentEmailsMap.get(
                        email.parent_email_id,
                    )!;
                    if (parentEmail.body_test_prompt_id) {
                        promptIds.add(parentEmail.body_test_prompt_id);
                    }
                    if (parentEmail.subject_test_prompt_id) {
                        promptIds.add(parentEmail.subject_test_prompt_id);
                    }
                }
            });

            const { data: prompts, error: promptsError } = await supabase
                .from("email_test_prompts")
                .select("id, name, prompt_type")
                .in("id", Array.from(promptIds));

            if (promptsError) {
                log.error({
                    message: "Error fetching prompts",
                    error: promptsError,
                    campaignId,
                });
            }

            const promptMap = new Map<
                string,
                { id: string; name: string; prompt_type: string }
            >();
            prompts?.forEach((prompt) => {
                promptMap.set(prompt.id, prompt);
            });

            // Group by prompt information to create prompt analytics
            const promptGroups: Record<string, EmailData[]> = {};
            sequenceEmails?.forEach((email) => {
                // Create a unique key based on prompt information (use actual prompt ID, not prefixed)
                let promptKey = "unknown";

                // First, try email's own prompt IDs
                const ownPromptId =
                    email.body_test_prompt_id || email.subject_test_prompt_id;
                if (ownPromptId) {
                    promptKey = ownPromptId;
                } else if (
                    // If email has NULL prompt IDs, use parent email's prompt IDs
                    email.parent_email_id &&
                    parentEmailsMap.has(email.parent_email_id)
                ) {
                    const parentEmail = parentEmailsMap.get(
                        email.parent_email_id,
                    )!;
                    const parentPromptId =
                        parentEmail.body_test_prompt_id ||
                        parentEmail.subject_test_prompt_id;
                    if (parentPromptId) {
                        promptKey = parentPromptId;
                    }
                }

                if (!promptGroups[promptKey]) {
                    promptGroups[promptKey] = [];
                }
                promptGroups[promptKey].push(email);
            });

            // Debug logging for grouping
            log.info({
                message: "Email prompt analytics - Prompt grouping",
                campaignId,
                totalPromptIds: promptIds.size,
                promptIdsFound: Array.from(promptIds),
                promptMapSize: promptMap.size,
                parentEmailsMapSize: parentEmailsMap.size,
                promptGroups: Object.keys(promptGroups).map((key) => ({
                    promptKey: key,
                    emailCount: promptGroups[key].length,
                    statuses: promptGroups[key].reduce(
                        (acc, email) => {
                            acc[email.status] = (acc[email.status] || 0) + 1;
                            return acc;
                        },
                        {} as Record<string, number>,
                    ),
                    hasParentEmails: promptGroups[key].filter(
                        (email) => email.parent_email_id,
                    ).length,
                    nullPromptIds: promptGroups[key].filter(
                        (email) =>
                            !email.subject_test_prompt_id &&
                            !email.body_test_prompt_id,
                    ).length,
                    sampleEmail: promptGroups[key][0]
                        ? {
                              id: promptGroups[key][0].id,
                              sequence_number:
                                  promptGroups[key][0].sequence_number,
                              subject_prompt_id:
                                  promptGroups[key][0].subject_test_prompt_id,
                              body_prompt_id:
                                  promptGroups[key][0].body_test_prompt_id,
                              parent_email_id:
                                  promptGroups[key][0].parent_email_id,
                          }
                        : null,
                })),
            });

            const promptAnalytics = Object.entries(promptGroups)
                .map(([promptKey, emails]) => {
                    // Count distinct emails to match campaign stats logic
                    const uniqueEmails = new Set(
                        emails.map((email) => email.id),
                    );
                    const totalSent = Array.from(uniqueEmails).filter(
                        (emailId) => {
                            const email = emails.find((e) => e.id === emailId);
                            return (
                                email &&
                                (email.status === "Sent" ||
                                    email.status === "Bounced" ||
                                    email.status === "Received")
                            );
                        },
                    ).length;
                    // Only count as replies if they have 'Replied' sentiment AND are not bounced
                    const totalReplied = Array.from(uniqueEmails).filter(
                        (emailId) => {
                            const email = emails.find((e) => e.id === emailId);
                            return (
                                email &&
                                email.sentiments?.includes("Replied") &&
                                !email.sentiments?.includes("Bounced")
                            );
                        },
                    ).length;
                    const positiveReplies = Array.from(uniqueEmails).filter(
                        (emailId) => {
                            const email = emails.find((e) => e.id === emailId);
                            return (
                                email &&
                                email.sentiments?.includes("Positive") &&
                                !email.sentiments?.includes("Bounced")
                            );
                        },
                    ).length;
                    const negativeReplies = Array.from(uniqueEmails).filter(
                        (emailId) => {
                            const email = emails.find((e) => e.id === emailId);
                            return (
                                email &&
                                email.sentiments?.includes("Negative") &&
                                !email.sentiments?.includes("Bounced")
                            );
                        },
                    ).length;
                    const neutralReplies = Array.from(uniqueEmails).filter(
                        (emailId) => {
                            const email = emails.find((e) => e.id === emailId);
                            return (
                                email &&
                                !email.sentiments?.includes("Bounced") &&
                                (email.sentiments?.includes("Neutral") ||
                                    (email.sentiments?.includes("Replied") &&
                                        !email.sentiments?.includes(
                                            "Positive",
                                        ) &&
                                        !email.sentiments?.includes(
                                            "Negative",
                                        )))
                            );
                        },
                    ).length;

                    // Get prompt name from the prompt key (which is now the actual prompt ID)
                    let promptName = "Unknown Prompt";
                    let promptId = promptKey;

                    // If promptKey is a valid UUID (not "unknown"), look up the prompt name
                    if (promptKey !== "unknown" && promptMap.has(promptKey)) {
                        const prompt = promptMap.get(promptKey)!;
                        promptName = prompt.name;
                        promptId = prompt.id;
                    }

                    const analytics = {
                        promptId,
                        promptName,
                        TotalMessageSent: totalSent,
                        totalreplied: totalReplied,
                        positiveReplies,
                        negativeReplies,
                        neutralReplies,
                        prospectsCount: totalSent,
                    };

                    // Debug logging for each prompt
                    log.info({
                        message: "Email prompt analytics - Individual prompt",
                        campaignId,
                        promptKey,
                        promptId,
                        promptName,
                        analytics,
                        emailCount: emails.length,
                        emailStatuses: emails.reduce(
                            (acc, email) => {
                                acc[email.status] =
                                    (acc[email.status] || 0) + 1;
                                return acc;
                            },
                            {} as Record<string, number>,
                        ),
                        sentimentBreakdown: emails.reduce(
                            (acc, email) => {
                                email.sentiments?.forEach((sentiment) => {
                                    acc[sentiment] = (acc[sentiment] || 0) + 1;
                                });
                                return acc;
                            },
                            {} as Record<string, number>,
                        ),
                    });

                    return analytics;
                })
                .filter((analytics) => analytics.TotalMessageSent > 0); // Only include prompts with sent messages

            // Calculate summary metrics
            const summary = {
                totalPrompts: promptAnalytics.length,
                totalMessagesSent: promptAnalytics.reduce(
                    (sum, prompt) => sum + prompt.TotalMessageSent,
                    0,
                ),
                totalReplies: promptAnalytics.reduce(
                    (sum, prompt) => sum + prompt.totalreplied,
                    0,
                ),
                totalPositiveReplies: promptAnalytics.reduce(
                    (sum, prompt) => sum + prompt.positiveReplies,
                    0,
                ),
                totalNegativeReplies: promptAnalytics.reduce(
                    (sum, prompt) => sum + prompt.negativeReplies,
                    0,
                ),
                totalNeutralReplies: promptAnalytics.reduce(
                    (sum, prompt) => sum + prompt.neutralReplies,
                    0,
                ),
                averageReplyRate:
                    promptAnalytics.length > 0
                        ? promptAnalytics.reduce((sum, prompt) => {
                              const rate =
                                  prompt.TotalMessageSent > 0
                                      ? (prompt.totalreplied /
                                            prompt.TotalMessageSent) *
                                        100
                                      : 0;
                              return sum + rate;
                          }, 0) / promptAnalytics.length
                        : 0,
            };

            const response = {
                message: "Email prompt analytics retrieved successfully",
                workspaceId: workspace.id,
                campaignId: campaignId,
                campaign: {
                    id: campaign.id,
                    name: campaign.name,
                    reachPilotCampaignId: campaign.id,
                },
                summary,
                promptAnalytics,
            };

            // Final debug logging
            log.info({
                message: "Email prompt analytics - Final response",
                campaignId,
                summary,
                promptAnalyticsCount: promptAnalytics.length,
                promptAnalytics,
            });

            return response;
        } catch (error) {
            log.error({
                message: "Error in email prompt analytics API",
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
