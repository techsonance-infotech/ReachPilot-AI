import { EmailRow, emailRow, emailStatus } from "@reachpilot-ai/db";
import { createSupabaseServiceClient } from "@/server/services/supabase";
import { getPagination } from "@/server/utils/pagination";
import { z } from "zod";
import {
    EmailSentStatusParam,
    emailsWithCount,
} from "@/common/models/api/emails/relationships";
import log from "@/server/utils/log";
import config from "@/server/config";
import { getMailbox } from "@/server/components/mailboxes/database";
import { ApiError, HTTP_CODES } from "@/common/models/api/ApiError";

// Simple search term sanitization
function sanitizeSearchTerm(searchTerm: string): string {
    if (!searchTerm) {
        return "";
    }

    return searchTerm
        .trim()
        .replace(/'/g, "''")
        .replace(/[,;{}()\[\]%_\\]/g, "")
        .replace(/\s+/g, " ");
}

const contactEmail = config.mailgun.CONTACT_EMAIL;

export async function getAllEmails(
    workspaceId: string,
    searchParams: EmailSentStatusParam,
) {
    const supabase = createSupabaseServiceClient();

    const { from, to } = getPagination(
        parseInt(searchParams.page),
        parseInt(searchParams.page_size),
    );

    const queryBuilder = supabase
        .from("emails")
        .select("*", { count: "exact" })
        .eq("workspace_id", workspaceId)
        .not("status", "eq", "Cancelled")
        .not("status", "eq", "Preview")
        .not("from_email", "eq", contactEmail)
        .order("date", { ascending: false })
        .order("received_at", { ascending: false, nullsFirst: false })
        .order("send_at", { ascending: false, nullsFirst: false });

    if (searchParams.status) {
        queryBuilder.eq(
            "status",
            searchParams.status as
                | typeof emailStatus.Values.Sent
                | typeof emailStatus.Values.Bounced
                | typeof emailStatus.Values.Scheduled
                | typeof emailStatus.Values.Failed
                | typeof emailStatus.Values.Received,
        );
    }

    if (searchParams.sentiments && searchParams.sentiments.length > 0) {
        if (!searchParams.sentiments.includes("All")) {
            // Use overlaps instead of contains - overlaps checks if arrays have any elements in common
            queryBuilder.overlaps("sentiments", searchParams.sentiments);
        }
    }

    // Apply date filters
    if (searchParams.sent_from) {
        queryBuilder.gte("sent_at", searchParams.sent_from);
    }
    if (searchParams.sent_to) {
        queryBuilder.lte("sent_at", searchParams.sent_to);
    }
    if (searchParams.received_from) {
        queryBuilder.gte("received_at", searchParams.received_from);
    }
    if (searchParams.received_to) {
        queryBuilder.lte("received_at", searchParams.received_to);
    }

    // Add search functionality
    if (searchParams.search && searchParams.search.trim() !== "") {
        const searchTerm = sanitizeSearchTerm(searchParams.search);
        if (searchTerm) {
            queryBuilder.or(
                `subject.ilike.%${searchTerm}%,body_text.ilike.%${searchTerm}%,body_html.ilike.%${searchTerm}%,from_email.ilike.%${searchTerm}%,to_email.cs.{${searchTerm}}`,
            );
        }
    }

    const { data, error, count } = await queryBuilder.range(from, to - 1);
    if (error) {
        log.error("Error fetching emails", { error });
        throw error;
    }
    const parsed = z.array(emailRow).safeParse(data);
    // Sort by positive emails
    const emails = parsed.data?.sort((a, b) => {
        const aPositive = a.sentiments?.includes("Positive");
        const bPositive = b.sentiments?.includes("Positive");
        if (aPositive && !bPositive) {
            return -1;
        }
        if (!aPositive && bPositive) {
            return 1;
        }
        return 0;
    });

    if (parsed.error) {
        throw parsed.error;
    }

    // Get total count without search filter for comparison
    let totalCount = count;
    if (searchParams.search && searchParams.search.trim() !== "") {
        const totalCountQuery = supabase
            .from("emails")
            .select("*", { count: "exact", head: true })
            .eq("workspace_id", workspaceId)
            .not("status", "eq", "Cancelled")
            .not("status", "eq", "Preview")
            .not("from_email", "eq", contactEmail);

        if (searchParams.status) {
            totalCountQuery.eq(
                "status",
                searchParams.status as
                    | typeof emailStatus.Values.Sent
                    | typeof emailStatus.Values.Bounced
                    | typeof emailStatus.Values.Scheduled
                    | typeof emailStatus.Values.Failed
                    | typeof emailStatus.Values.Received,
            );
        }

        if (searchParams.sentiments && searchParams.sentiments.length > 0) {
            if (!searchParams.sentiments.includes("All")) {
                totalCountQuery.overlaps("sentiments", searchParams.sentiments);
            }
        }

        const { count: totalCountResult } = await totalCountQuery;
        totalCount = totalCountResult || 0;
    }
    const emailsWithCountData = {
        emails,
        count,
        totalCount,
    };

    const parsedEmailsWithCount =
        emailsWithCount.safeParse(emailsWithCountData);

    return parsedEmailsWithCount.data;
}

export async function getEmailThread(id: string): Promise<EmailRow[]> {
    // First, find the root email by following the parent chain
    let rootEmailId = id;
    let currentEmail = await getEmailById(rootEmailId);

    while (currentEmail && currentEmail.parent_email_id) {
        rootEmailId = currentEmail.parent_email_id;
        currentEmail = await getEmailById(rootEmailId);
    }

    // Now collect all emails in the thread starting from the root
    const threadEmails = await collectThreadEmails(rootEmailId);

    // Sort emails chronologically (earliest first) for logical thread structure
    threadEmails.sort((a, b) => {
        const timeA = new Date(
            a.created_at || a.sent_at || a.date || 0,
        ).getTime();
        const timeB = new Date(
            b.created_at || b.sent_at || b.date || 0,
        ).getTime();
        return timeA - timeB;
    });

    return threadEmails;
}

async function getEmailById(id: string): Promise<EmailRow | null> {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("emails")
        .select("*")
        .eq("id", id)
        .not("status", "eq", "Cancelled")
        .not("status", "eq", "Preview")
        .not("from_email", "eq", contactEmail)
        .maybeSingle();

    if (error) {
        log.error("Error fetching email", { error, id });
        return null;
    }

    if (!data) {
        return null;
    }

    const parsed = emailRow.safeParse(data);
    if (parsed.error) {
        log.error("Error parsing email", { error: parsed.error, id });
        return null;
    }

    return parsed.data;
}

async function collectThreadEmails(rootEmailId: string): Promise<EmailRow[]> {
    const supabase = createSupabaseServiceClient();
    const emails: EmailRow[] = [];
    const processedIds = new Set<string>();

    // Get all emails that are part of this thread (root + all children)
    const { data, error } = await supabase
        .from("emails")
        .select("*")
        .or(`id.eq.${rootEmailId},parent_email_id.eq.${rootEmailId}`)
        .not("status", "eq", "Cancelled")
        .not("status", "eq", "Preview")
        .not("from_email", "eq", contactEmail);

    if (error) {
        log.error("Error fetching thread emails", { error, rootEmailId });
        return emails;
    }

    if (!data) {
        return emails;
    }

    // Process each email and recursively find its children
    for (const emailData of data) {
        const parsed = emailRow.safeParse(emailData);
        if (parsed.error) {
            log.error("Error parsing email in thread", {
                error: parsed.error,
                emailData,
            });
            continue;
        }

        const email = parsed.data;
        if (!processedIds.has(email.id)) {
            emails.push(email);
            processedIds.add(email.id);

            // Recursively collect children of this email
            const children = await collectChildEmails(email.id, processedIds);
            emails.push(...children);
        }
    }

    return emails;
}

async function collectChildEmails(
    parentId: string,
    processedIds: Set<string>,
): Promise<EmailRow[]> {
    const supabase = createSupabaseServiceClient();
    const emails: EmailRow[] = [];

    const { data, error } = await supabase
        .from("emails")
        .select("*")
        .eq("parent_email_id", parentId)
        .not("status", "eq", "Cancelled")
        .not("status", "eq", "Preview")
        .not("from_email", "eq", contactEmail);

    if (error) {
        log.error("Error fetching child emails", { error, parentId });
        return emails;
    }

    if (!data) {
        return emails;
    }

    for (const emailData of data) {
        const parsed = emailRow.safeParse(emailData);
        if (parsed.error) {
            log.error("Error parsing child email", {
                error: parsed.error,
                emailData,
            });
            continue;
        }

        const email = parsed.data;
        if (!processedIds.has(email.id)) {
            emails.push(email);
            processedIds.add(email.id);

            // Recursively collect children of this email
            const children = await collectChildEmails(email.id, processedIds);
            emails.push(...children);
        }
    }

    return emails;
}

export async function getAllCampaignEmails(
    workspaceId: string,
    campaignId: string,
    searchParams: EmailSentStatusParam,
) {
    const supabase = createSupabaseServiceClient();

    const { from, to } = getPagination(
        parseInt(searchParams.page),
        parseInt(searchParams.page_size),
    );

    const queryBuilder = supabase
        .from("emails")
        .select("*", { count: "exact" })
        .eq("workspace_id", workspaceId)
        .eq("campaign_id", campaignId)
        .not("status", "eq", "Cancelled")
        .not("status", "eq", "Preview")
        .not("from_email", "eq", contactEmail)
        .order("received_at", { ascending: false, nullsFirst: false })
        .order("send_at", { ascending: false, nullsFirst: false });

    if (searchParams.sentiments && searchParams.sentiments.length > 0) {
        if (!searchParams.sentiments.includes("All")) {
            // Use overlaps instead of contains - overlaps checks if arrays have any elements in common
            queryBuilder.overlaps("sentiments", searchParams.sentiments);
        }
    }

    if (searchParams.sequence) {
        const sequenceNumber = parseInt(searchParams.sequence);
        if (!isNaN(sequenceNumber)) {
            queryBuilder.eq("sequence_number", sequenceNumber);
        }
    }

    // Apply prompt_id filter at database level for better performance and correct pagination
    if (searchParams.prompt_id && searchParams.prompt_id !== "all") {
        const promptId = searchParams.prompt_id;

        // Only include emails that directly have the matching prompt_id
        // We'll handle parent email fallback in post-processing
        queryBuilder.or(
            `subject_test_prompt_id.eq.${promptId},body_test_prompt_id.eq.${promptId}`,
        );
    }

    // Apply date filters
    if (searchParams.sent_from) {
        queryBuilder.gte("sent_at", searchParams.sent_from);
    }
    if (searchParams.sent_to) {
        queryBuilder.lte("sent_at", searchParams.sent_to);
    }
    if (searchParams.received_from) {
        queryBuilder.gte("received_at", searchParams.received_from);
    }
    if (searchParams.received_to) {
        queryBuilder.lte("received_at", searchParams.received_to);
    }

    // Add search functionality
    if (searchParams.search && searchParams.search.trim() !== "") {
        const searchTerm = sanitizeSearchTerm(searchParams.search);
        if (searchTerm) {
            queryBuilder.or(
                `subject.ilike.%${searchTerm}%,body_text.ilike.%${searchTerm}%,body_html.ilike.%${searchTerm}%,from_email.ilike.%${searchTerm}%,to_email.cs.{${searchTerm}}`,
            );
        }
    }

    const { data, error, count } = await queryBuilder.range(from, to - 1);
    if (error) {
        log.error("Error fetching email", {
            error,
            campaignId,
            workspaceId,
            searchParams,
        });
        throw error;
    }

    // Log debug information
    log.info("Campaign emails query result", {
        campaignId,
        workspaceId,
        dataLength: data?.length || 0,
        count,
        searchParams,
        promptIdFilter: searchParams.prompt_id
            ? `Applied filter for prompt_id: ${searchParams.prompt_id}`
            : "No prompt_id filter applied - returning all emails",
        sentimentsFilter: searchParams.sentiments
            ? `Applied sentiments filter: ${JSON.stringify(searchParams.sentiments)}`
            : "No sentiments filter applied",
    });

    const parsed = z.array(emailRow).safeParse(data);

    if (parsed.error) {
        log.error("Error parsing email data", {
            error: parsed.error,
            campaignId,
            workspaceId,
            dataLength: data?.length,
        });
        throw parsed.error;
    }

    // Sort by positive emails
    const emails = parsed.data.sort((a, b) => {
        const aPositive = a.sentiments?.includes("Positive");
        const bPositive = b.sentiments?.includes("Positive");
        if (aPositive && !bPositive) {
            return -1;
        }
        if (!aPositive && bPositive) {
            return 1;
        }
        return 0;
    });

    let filteredEmails = emails;
    let filteredCount = count;

    // eslint-disable-next-line no-console
    console.log("searchParams.prompt_id", searchParams.prompt_id);

    // Apply additional prompt_id filtering for parent email fallback cases
    // Find emails with null prompt IDs that have parent emails with matching prompt IDs
    if (searchParams.prompt_id && searchParams.prompt_id !== "all") {
        const promptId = searchParams.prompt_id;

        // First, get all emails in the campaign that have null prompt IDs but have parent_email_id
        const { data: emailsWithNullPromptIds } = await supabase
            .from("emails")
            .select("*")
            .eq("workspace_id", workspaceId)
            .eq("campaign_id", campaignId)
            .is("subject_test_prompt_id", null)
            .is("body_test_prompt_id", null)
            .not("parent_email_id", "is", null)
            .not("status", "eq", "Cancelled")
            .not("status", "eq", "Preview")
            .not("from_email", "eq", contactEmail);

        if (emailsWithNullPromptIds && emailsWithNullPromptIds.length > 0) {
            // Get parent email IDs
            const parentEmailIds = emailsWithNullPromptIds
                .map((email) => email.parent_email_id)
                .filter((id): id is string => id !== null);

            // Fetch parent emails to check if they have matching prompt IDs
            const { data: parentEmails } = await supabase
                .from("emails")
                .select("id, subject_test_prompt_id, body_test_prompt_id")
                .in("id", parentEmailIds);

            const parentEmailsMap = new Map();
            parentEmails?.forEach((email) => {
                parentEmailsMap.set(email.id, email);
            });

            // Find emails whose parents have matching prompt IDs
            const emailsToAdd: EmailRow[] = [];
            emailsWithNullPromptIds.forEach((emailData) => {
                const parsed = emailRow.safeParse(emailData);
                if (parsed.error) {
                    log.error("Error parsing email with null prompt ID", {
                        error: parsed.error,
                        emailData,
                    });
                    return;
                }

                const email = parsed.data;
                const parentEmail = parentEmailsMap.get(email.parent_email_id);
                const parentHasMatchingPrompt =
                    parentEmail &&
                    (parentEmail.subject_test_prompt_id === promptId ||
                        parentEmail.body_test_prompt_id === promptId);

                if (parentHasMatchingPrompt) {
                    emailsToAdd.push(email);
                }
            });

            // Add emails with matching parent prompt IDs to the results
            if (emailsToAdd.length > 0) {
                filteredEmails = [...filteredEmails, ...emailsToAdd];
                filteredCount = filteredEmails.length;

                // Re-sort the combined results
                filteredEmails.sort((a, b) => {
                    const aPositive = a.sentiments?.includes("Positive");
                    const bPositive = b.sentiments?.includes("Positive");
                    if (aPositive && !bPositive) {
                        return -1;
                    }
                    if (!aPositive && bPositive) {
                        return 1;
                    }
                    return 0;
                });
            }

            log.info(
                "Applied prompt_id filtering with parent email verification",
                {
                    campaignId,
                    workspaceId,
                    promptId,
                    originalCount: emails.length,
                    emailsWithNullPromptIds: emailsWithNullPromptIds.length,
                    emailsAdded: emailsToAdd.length,
                    finalCount: filteredEmails.length,
                },
            );
        }
    }

    // Get total count without search filter for comparison
    let totalCount = filteredCount;
    if (searchParams.search && searchParams.search.trim() !== "") {
        const totalCountQuery = supabase
            .from("emails")
            .select("*", { count: "exact", head: true })
            .eq("workspace_id", workspaceId)
            .eq("campaign_id", campaignId)
            .not("status", "eq", "Cancelled")
            .not("status", "eq", "Preview")
            .not("from_email", "eq", contactEmail);

        if (searchParams.sentiments && searchParams.sentiments.length > 0) {
            if (!searchParams.sentiments.includes("All")) {
                totalCountQuery.overlaps("sentiments", searchParams.sentiments);
            }
        }

        if (searchParams.sequence) {
            const sequenceNumber = parseInt(searchParams.sequence);
            if (!isNaN(sequenceNumber)) {
                totalCountQuery.eq("sequence_number", sequenceNumber);
            }
        }

        if (searchParams.prompt_id && searchParams.prompt_id !== "all") {
            const promptId = searchParams.prompt_id;
            totalCountQuery.or(
                `subject_test_prompt_id.eq.${promptId},body_test_prompt_id.eq.${promptId}`,
            );
        }

        // Note: totalCount query does NOT include search filter - it shows total emails without search
        const { count: totalCountResult } = await totalCountQuery;
        totalCount = totalCountResult || 0;
    }

    const emailsWithCountData = {
        emails: filteredEmails,
        count: filteredCount,
        totalCount,
    };

    const parsedEmailsWithCount =
        emailsWithCount.safeParse(emailsWithCountData);

    if (parsedEmailsWithCount.error) {
        log.error("Error parsing emails with count data", {
            error: parsedEmailsWithCount.error,
            campaignId,
            workspaceId,
            emailsCount: filteredEmails?.length,
            count: filteredCount,
        });
        throw parsedEmailsWithCount.error;
    }

    return parsedEmailsWithCount.data;
}

export async function getAllMailboxEmails(
    workspaceId: string,
    mailboxId: string,
    searchParams: EmailSentStatusParam,
) {
    const supabase = createSupabaseServiceClient();

    const mailbox = await getMailbox(workspaceId, mailboxId);
    if (!mailbox) {
        throw new ApiError({
            status: HTTP_CODES.HTTP_NOT_FOUND,
            message: "Mailbox not found",
        });
    }

    const { from, to } = getPagination(
        parseInt(searchParams.page),
        parseInt(searchParams.page_size),
    );

    const queryBuilder = supabase
        .from("emails")
        .select("*", { count: "exact" })
        .eq("workspace_id", workspaceId)
        .eq("mailbox_id", mailboxId)
        .not("status", "eq", "Cancelled")
        .not("status", "eq", "Preview")
        .not("from_email", "eq", contactEmail)
        .order("date", { ascending: false })
        .order("received_at", { ascending: false, nullsFirst: false })
        .order("send_at", { ascending: false, nullsFirst: false });

    if (searchParams.status) {
        queryBuilder.eq(
            "status",
            searchParams.status as
                | typeof emailStatus.Values.Sent
                | typeof emailStatus.Values.Bounced
                | typeof emailStatus.Values.Scheduled
                | typeof emailStatus.Values.Failed
                | typeof emailStatus.Values.Received,
        );
    }
    if (searchParams.sentiments && searchParams.sentiments.length > 0) {
        if (!searchParams.sentiments.includes("All")) {
            // Use overlaps instead of contains - overlaps checks if arrays have any elements in common
            queryBuilder.overlaps("sentiments", searchParams.sentiments);
        }
    }

    // Apply date filters
    if (searchParams.sent_from) {
        queryBuilder.gte("sent_at", searchParams.sent_from);
    }
    if (searchParams.sent_to) {
        queryBuilder.lte("sent_at", searchParams.sent_to);
    }
    if (searchParams.received_from) {
        queryBuilder.gte("received_at", searchParams.received_from);
    }
    if (searchParams.received_to) {
        queryBuilder.lte("received_at", searchParams.received_to);
    }

    // Add search functionality
    if (searchParams.search && searchParams.search.trim() !== "") {
        const searchTerm = sanitizeSearchTerm(searchParams.search);
        if (searchTerm) {
            queryBuilder.or(
                `subject.ilike.%${searchTerm}%,body_text.ilike.%${searchTerm}%,body_html.ilike.%${searchTerm}%,from_email.ilike.%${searchTerm}%,to_email.cs.{${searchTerm}}`,
            );
        }
    }

    const { data, error, count } = await queryBuilder.range(from, to - 1);
    if (error) {
        log.error("Error fetching email", { error });
        throw error;
    }

    const parsed = z.array(emailRow).safeParse(data);
    // Sort by positive emails
    const emails = parsed.data?.sort((a, b) => {
        const aPositive = a.sentiments?.includes("Positive");
        const bPositive = b.sentiments?.includes("Positive");
        if (aPositive && !bPositive) {
            return -1;
        }
        if (!aPositive && bPositive) {
            return 1;
        }
        return 0;
    });

    if (parsed.error) {
        throw parsed.error;
    }

    // Get total count without search filter for comparison
    let totalCount = count;
    if (searchParams.search && searchParams.search.trim() !== "") {
        const totalCountQuery = supabase
            .from("emails")
            .select("*", { count: "exact", head: true })
            .eq("workspace_id", workspaceId)
            .eq("mailbox_id", mailboxId)
            .not("status", "eq", "Cancelled")
            .not("status", "eq", "Preview")
            .not("from_email", "eq", contactEmail);

        if (searchParams.status) {
            totalCountQuery.eq(
                "status",
                searchParams.status as
                    | typeof emailStatus.Values.Sent
                    | typeof emailStatus.Values.Bounced
                    | typeof emailStatus.Values.Scheduled
                    | typeof emailStatus.Values.Failed
                    | typeof emailStatus.Values.Received,
            );
        }

        if (searchParams.sentiments && searchParams.sentiments.length > 0) {
            if (!searchParams.sentiments.includes("All")) {
                totalCountQuery.overlaps("sentiments", searchParams.sentiments);
            }
        }

        const { count: totalCountResult } = await totalCountQuery;
        totalCount = totalCountResult || 0;
    }

    const emailsWithCountData = {
        emails,
        count,
        totalCount,
    };

    const parsedEmailsWithCount =
        emailsWithCount.safeParse(emailsWithCountData);

    return parsedEmailsWithCount.data;
}

export async function getEmailOfAllCampaigns(
    workspaceId: string,
    searchParams: EmailSentStatusParam,
) {
    const supabase = createSupabaseServiceClient();

    const { from, to } = getPagination(
        parseInt(searchParams.page),
        parseInt(searchParams.page_size),
    );

    const queryBuilder = supabase
        .from("emails")
        .select("*", { count: "exact" })
        .eq("workspace_id", workspaceId)
        .not("campaign_id", "is", null)
        .not("status", "eq", "Cancelled")
        .not("status", "eq", "Preview")
        .not("from_email", "eq", contactEmail)
        .order("received_at", { ascending: false, nullsFirst: false })
        .order("send_at", { ascending: false, nullsFirst: false });

    if (searchParams.sentiments && searchParams.sentiments.length > 0) {
        if (!searchParams.sentiments.includes("All")) {
            // Use overlaps instead of contains - overlaps checks if arrays have any elements in common
            queryBuilder.overlaps("sentiments", searchParams.sentiments);
        }
    }

    // Apply date filters
    if (searchParams.sent_from) {
        queryBuilder.gte("sent_at", searchParams.sent_from);
    }
    if (searchParams.sent_to) {
        queryBuilder.lte("sent_at", searchParams.sent_to);
    }
    if (searchParams.received_from) {
        queryBuilder.gte("received_at", searchParams.received_from);
    }
    if (searchParams.received_to) {
        queryBuilder.lte("received_at", searchParams.received_to);
    }

    // Add search functionality
    if (searchParams.search && searchParams.search.trim() !== "") {
        const searchTerm = sanitizeSearchTerm(searchParams.search);
        if (searchTerm) {
            queryBuilder.or(
                `subject.ilike.%${searchTerm}%,body_text.ilike.%${searchTerm}%,body_html.ilike.%${searchTerm}%,from_email.ilike.%${searchTerm}%,to_email.cs.{${searchTerm}}`,
            );
        }
    }

    const { data, error, count } = await queryBuilder.range(from, to - 1);

    if (error) {
        log.error("Error fetching email", { error });
        throw error;
    }

    // Get total count without search filter for comparison
    let totalCount = count;
    if (searchParams.search && searchParams.search.trim() !== "") {
        const totalCountQuery = supabase
            .from("emails")
            .select("*", { count: "exact", head: true })
            .eq("workspace_id", workspaceId)
            .not("campaign_id", "is", null)
            .not("status", "eq", "Cancelled")
            .not("status", "eq", "Preview")
            .not("from_email", "eq", contactEmail);

        if (searchParams.sentiments && searchParams.sentiments.length > 0) {
            if (!searchParams.sentiments.includes("All")) {
                totalCountQuery.overlaps("sentiments", searchParams.sentiments);
            }
        }

        const { count: totalCountResult } = await totalCountQuery;
        totalCount = totalCountResult || 0;
    }

    const parsed = z.array(emailRow).safeParse(data);
    // Sort by positive emails
    const emails = parsed.data?.sort((a, b) => {
        const aPositive = a.sentiments?.includes("Positive");
        const bPositive = b.sentiments?.includes("Positive");
        if (aPositive && !bPositive) {
            return -1;
        }
        if (!aPositive && bPositive) {
            return 1;
        }
        return 0;
    });

    if (parsed.error) {
        throw parsed.error;
    }

    const emailsWithCountData = {
        emails,
        count,
        totalCount,
    };

    const parsedEmailsWithCount =
        emailsWithCount.safeParse(emailsWithCountData);

    return parsedEmailsWithCount.data;
}
