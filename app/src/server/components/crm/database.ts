import { createSupabaseServiceClient } from "@/server/services/supabase";
import logger from "@/server/utils/log";
import { Json } from "@reachpilot-ai/db/src/models/common";

export interface CompletedDomain {
    domain: string;
    contact_count: number;
}

export interface NotStartedDomain {
    domain: string;
    contact_count: number;
}

export interface EmailSequenceDomain {
    domain: string;
    contact_count: number;
    email_count: number;
}

export interface EngagementDomain {
    domain: string;
    contact_count: number;
    engagement_type: string;
}

/**
 * Get completed domains for a campaign
 */
export async function getCompletedDomainsForCampaign(
    campaignId: string,
    _workspaceId: string,
): Promise<CompletedDomain[]> {
    const supabase = createSupabaseServiceClient();

    try {
        logger.info(`🔍 Getting completed domains for campaign: ${campaignId}`);

        // Get completed contact IDs with workspace validation
        const { data: completedContactIds, error: contactError } =
            await supabase
                .from("campaign_contacts")
                .select("contact_id")
                .eq("campaign_id", campaignId)
                .eq("workspace_id", _workspaceId)
                .eq("next_action_status", "completed");

        if (contactError) {
            logger.error("Error fetching completed contact IDs:", contactError);
            return [];
        }

        logger.info(
            `Completed contact IDs found: ${completedContactIds?.length || 0}`,
        );

        if (!completedContactIds || completedContactIds.length === 0) {
            return [];
        }

        // Get contact details in batches to avoid URI too long error
        const contactIds = completedContactIds.map((cc) => cc.contact_id);
        const batchSize = 100;
        const allContactsData: { email: string | null; organization: Json }[] =
            [];

        for (let i = 0; i < contactIds.length; i += batchSize) {
            const batch = contactIds.slice(i, i + batchSize);

            const { data: batchData, error: batchError } = await supabase
                .from("contacts")
                .select("email, organization")
                .in("id", batch);

            if (batchError) {
                logger.error(
                    `Error fetching batch ${Math.floor(i / batchSize) + 1}:`,
                    batchError,
                );
                continue;
            }

            if (batchData) {
                allContactsData.push(...batchData);
            }
        }

        const contactsData = allContactsData;

        logger.info(`Contact details found: ${contactsData?.length || 0}`);

        if (!contactsData || contactsData.length === 0) {
            return [];
        }

        // Extract domains using same logic as CRM accounts table (organization domain OR email domain)
        const domainMap = new Map<string, number>();

        contactsData.forEach((contact) => {
            if (contact.email) {
                const orgDomain = (
                    contact.organization as Record<string, unknown>
                )?.primary_domain as string | undefined;
                const emailDomain = contact.email.split("@")[1];

                // Use organization domain if available, otherwise email domain (matching CRM sync logic)
                const finalDomain = orgDomain || emailDomain;

                if (finalDomain) {
                    domainMap.set(
                        finalDomain,
                        (domainMap.get(finalDomain) || 0) + 1,
                    );
                }
            }
        });

        const completedDomains: CompletedDomain[] = Array.from(
            domainMap.entries(),
        ).map(([domain, count]) => ({
            domain,
            contact_count: count,
        }));

        logger.info(`Completed domains extracted: ${completedDomains.length}`);

        return completedDomains;
    } catch (error) {
        logger.error("Error in getCompletedDomainsForCampaign:", error);
        return [];
    }
}

/**
 * Get not started domains for a campaign
 */
export async function getNotStartedDomainsForCampaign(
    campaignId: string,
    _workspaceId: string,
): Promise<NotStartedDomain[]> {
    const supabase = createSupabaseServiceClient();

    try {
        logger.info(`Getting not started domains for campaign: ${campaignId}`);

        // Get all campaign contact domains with workspace validation
        const { data: campaignContacts, error: contactsError } = await supabase
            .from("campaign_contacts")
            .select("contact_id")
            .eq("campaign_id", campaignId)
            .eq("workspace_id", _workspaceId);

        if (contactsError) {
            logger.error("Error fetching campaign contacts:", contactsError);
            return [];
        }

        logger.info(
            `Campaign contacts found: ${campaignContacts?.length || 0}`,
        );

        if (!campaignContacts || campaignContacts.length === 0) {
            return [];
        }

        // Get contact details in batches to avoid URI too long error
        const contactIds = campaignContacts.map((cc) => cc.contact_id);
        const batchSize = 100;
        const allContactsData: { email: string | null; organization: Json }[] =
            [];

        for (let i = 0; i < contactIds.length; i += batchSize) {
            const batch = contactIds.slice(i, i + batchSize);

            const { data: batchData, error: batchError } = await supabase
                .from("contacts")
                .select("email, organization")
                .in("id", batch);

            if (batchError) {
                logger.error(
                    `Error fetching batch ${Math.floor(i / batchSize) + 1}:`,
                    batchError,
                );
                continue;
            }

            if (batchData) {
                allContactsData.push(...batchData);
            }
        }

        const contactsData = allContactsData;

        if (!contactsData || contactsData.length === 0) {
            return [];
        }

        // Extract campaign domains
        const campaignDomainMap = new Map<string, number>();
        contactsData.forEach((contact) => {
            if (contact.email) {
                const orgDomain = (
                    contact.organization as Record<string, unknown>
                )?.primary_domain as string | undefined;
                const emailDomain = contact.email.split("@")[1];

                // Use organization domain if available, otherwise email domain (matching CRM sync logic)
                const finalDomain = orgDomain || emailDomain;

                if (finalDomain) {
                    campaignDomainMap.set(
                        finalDomain,
                        (campaignDomainMap.get(finalDomain) || 0) + 1,
                    );
                }
            }
        });

        // Get domains that have received emails
        const { data: emailsData, error: emailsError } = await supabase
            .from("emails")
            .select("to_email")
            .eq("campaign_id", campaignId)
            .not("status", "eq", "Cancelled")
            .not("status", "eq", "Preview");

        if (emailsError) {
            logger.error("Error fetching emails:", emailsError);
            return [];
        }

        const emailedDomains = new Set<string>();
        if (emailsData) {
            emailsData.forEach((email) => {
                const toEmail = email.to_email as string | string[] | null;
                if (Array.isArray(toEmail)) {
                    toEmail
                        .filter((email: string) => email && email.includes("@"))
                        .forEach((email: string) => {
                            const domain = email.split("@")[1];
                            if (domain) {
                                emailedDomains.add(domain);
                            }
                        });
                } else if (
                    toEmail &&
                    typeof toEmail === "string" &&
                    toEmail.includes("@")
                ) {
                    const domain = toEmail.split("@")[1];
                    if (domain) {
                        emailedDomains.add(domain);
                    }
                }
            });
        }

        // Find domains that are in campaign but haven't received emails
        const notStartedDomains: NotStartedDomain[] = [];
        campaignDomainMap.forEach((count, domain) => {
            if (!emailedDomains.has(domain)) {
                notStartedDomains.push({ domain, contact_count: count });
            }
        });

        logger.info(
            `Not started domains extracted: ${notStartedDomains.length}`,
        );
        logger.info(
            `Sample not started domains:`,
            notStartedDomains.slice(0, 5).map((d) => d.domain),
        );

        return notStartedDomains;
    } catch (error) {
        logger.error("Error in getNotStartedDomainsForCampaign:", error);
        return [];
    }
}

/**
 * Get CRM accounts by domains
 */
export async function getCrmAccountsByDomains(
    domains: string[],
    workspaceId: string,
): Promise<{ id: string; domain: string; name: string }[]> {
    const supabase = createSupabaseServiceClient();

    try {
        logger.info(`Getting CRM accounts for ${domains.length} domains`);

        // Process domains in batches to avoid URI too long error
        const batchSize = 100; // Process 100 domains at a time
        const allAccounts: { id: string; domain: string; name: string }[] = [];

        for (let i = 0; i < domains.length; i += batchSize) {
            const batch = domains.slice(i, i + batchSize);

            const { data: batchData, error: batchError } = await supabase
                .from("crm_accounts")
                .select("id, domain, name")
                .in("domain", batch)
                .eq("workspace_id", workspaceId);

            if (batchError) {
                logger.error(
                    `Error fetching domain batch ${Math.floor(i / batchSize) + 1}:`,
                    batchError,
                );
                continue; // Continue with next batch instead of failing completely
            }

            if (batchData) {
                allAccounts.push(...batchData);
            }
        }

        logger.info(`🏢 CRM accounts found: ${allAccounts.length}`);

        return allAccounts;
    } catch (error) {
        logger.error("Error in getCrmAccountsByDomains:", error);
        return [];
    }
}

/**
 * Get domains for accounts with specific email sequence count
 */
export async function getEmailSequenceDomainsForCampaign(
    campaignId: string,
    _workspaceId: string,
    emailCount: number,
): Promise<EmailSequenceDomain[]> {
    const supabase = createSupabaseServiceClient();

    try {
        logger.info(
            `Getting domains for ${emailCount} email sequence for campaign: ${campaignId}`,
        );

        // Get domains with specific email sequence (matching dashboard logic exactly)
        const { data: domainData, error: domainError } = await supabase
            .from("emails")
            .select(
                `
                id,
                status,
                sequence_number,
                contacts!inner(email)
            `,
            )
            .eq("campaign_id", campaignId)
            .eq("status", "Sent") // Only count 'Sent' emails
            .eq("sequence_number", emailCount); // Filter by specific sequence number

        if (domainError) {
            logger.error("Error fetching email data:", domainError);
            return [];
        }

        if (!domainData || domainData.length === 0) {
            return [];
        }

        // Extract unique domains that have emails with the specific sequence number
        const uniqueDomains = new Set<string>();
        domainData.forEach((email) => {
            const contact = email.contacts as { email?: string } | null;
            if (contact?.email) {
                // Use email domain only (matching dashboard: SPLIT_PART(contacts.email, '@', 2))
                const emailDomain = contact.email.split("@")[1];
                if (emailDomain) {
                    uniqueDomains.add(emailDomain);
                }
            }
        });

        const targetDomains = Array.from(uniqueDomains);

        if (targetDomains.length === 0) {
            return [];
        }

        // Return domains that have emails with the specific sequence number
        const emailSequenceDomains: EmailSequenceDomain[] = targetDomains.map(
            (domain) => ({
                domain,
                contact_count: 0,
                email_count: 1,
            }),
        );

        logger.info(
            `Email sequence domains extracted: ${emailSequenceDomains.length}`,
        );
        return emailSequenceDomains;
    } catch (error) {
        logger.error("Error in getEmailSequenceDomainsForCampaign:", error);
        return [];
    }
}

/**
 * Get domains for accounts with opens
 */
export async function getOpensDomainsForCampaign(
    campaignId: string,
    _workspaceId: string,
): Promise<EngagementDomain[]> {
    const supabase = createSupabaseServiceClient();

    try {
        logger.info(`🔍 Getting domains for opens for campaign: ${campaignId}`);

        // Get contacts with opens
        const { data: opensData, error: opensError } = await supabase
            .from("email_activity_events")
            .select(
                `
                emails!inner(
                    contact_id
                )
            `,
            )
            .eq("type", "Open")
            .eq("emails.campaign_id", campaignId)
            .eq("emails.workspace_id", _workspaceId);

        if (opensError) {
            logger.error("Error fetching opens data:", opensError);
            return [];
        }

        if (!opensData || opensData.length === 0) {
            return [];
        }

        // Get unique contact IDs
        const uniqueContactIds = [
            ...new Set(
                opensData
                    .map(
                        (item) =>
                            (item.emails as { contact_id: string })?.contact_id,
                    )
                    .filter((id): id is string => Boolean(id)),
            ),
        ];

        // Get contact details in batches
        const batchSize = 100;
        const allContactsData: { email: string | null; organization: Json }[] =
            [];

        for (let i = 0; i < uniqueContactIds.length; i += batchSize) {
            const batch = uniqueContactIds.slice(i, i + batchSize);

            const { data: batchData, error: batchError } = await supabase
                .from("contacts")
                .select("email, organization")
                .in("id", batch);

            if (batchError) {
                logger.error(
                    `Error fetching opens batch ${Math.floor(i / batchSize) + 1}:`,
                    batchError,
                );
                continue;
            }

            if (batchData) {
                allContactsData.push(...batchData);
            }
        }

        // Extract domains using same logic as CRM accounts table (organization domain OR email domain)
        const domainMap = new Map<string, number>();
        allContactsData.forEach((contact) => {
            if (contact.email) {
                const orgDomain = (
                    contact.organization as Record<string, unknown>
                )?.primary_domain as string | undefined;
                const emailDomain = contact.email.split("@")[1];

                // Use organization domain if available, otherwise email domain (matching CRM sync logic)
                const finalDomain = orgDomain || emailDomain;

                if (finalDomain) {
                    domainMap.set(
                        finalDomain,
                        (domainMap.get(finalDomain) || 0) + 1,
                    );
                }
            }
        });

        const opensDomains: EngagementDomain[] = Array.from(
            domainMap.entries(),
        ).map(([domain, count]) => ({
            domain,
            contact_count: count,
            engagement_type: "opens",
        }));

        logger.info(`🌐 Opens domains extracted: ${opensDomains.length}`);
        return opensDomains;
    } catch (error) {
        logger.error("Error in getOpensDomainsForCampaign:", error);
        return [];
    }
}

/**
 * Get domains for accounts with clicks
 */
export async function getClicksDomainsForCampaign(
    campaignId: string,
    _workspaceId: string,
): Promise<EngagementDomain[]> {
    const supabase = createSupabaseServiceClient();

    try {
        logger.info(`Getting domains for clicks for campaign: ${campaignId}`);

        // Get contacts with clicks
        const { data: clicksData, error: clicksError } = await supabase
            .from("email_activity_events")
            .select(
                `
                emails!inner(
                    contact_id
                )
            `,
            )
            .eq("type", "LinkClick")
            .eq("emails.campaign_id", campaignId)
            .eq("emails.workspace_id", _workspaceId);

        if (clicksError) {
            logger.error("Error fetching clicks data:", clicksError);
            return [];
        }

        if (!clicksData || clicksData.length === 0) {
            return [];
        }

        // Get unique contact IDs
        const uniqueContactIds = [
            ...new Set(
                clicksData
                    .map(
                        (item) =>
                            (item.emails as { contact_id: string })?.contact_id,
                    )
                    .filter((id): id is string => Boolean(id)),
            ),
        ];

        // Get contact details in batches
        const batchSize = 100;
        const allContactsData: { email: string | null; organization: Json }[] =
            [];

        for (let i = 0; i < uniqueContactIds.length; i += batchSize) {
            const batch = uniqueContactIds.slice(i, i + batchSize);

            const { data: batchData, error: batchError } = await supabase
                .from("contacts")
                .select("email, organization")
                .in("id", batch);

            if (batchError) {
                logger.error(
                    `Error fetching clicks batch ${Math.floor(i / batchSize) + 1}:`,
                    batchError,
                );
                continue;
            }

            if (batchData) {
                allContactsData.push(...batchData);
            }
        }

        // Extract domains using same logic as CRM accounts table (organization domain OR email domain)
        const domainMap = new Map<string, number>();
        allContactsData.forEach((contact) => {
            if (contact.email) {
                const orgDomain = (
                    contact.organization as Record<string, unknown>
                )?.primary_domain as string | undefined;
                const emailDomain = contact.email.split("@")[1];

                // Use organization domain if available, otherwise email domain (matching CRM sync logic)
                const finalDomain = orgDomain || emailDomain;

                if (finalDomain) {
                    domainMap.set(
                        finalDomain,
                        (domainMap.get(finalDomain) || 0) + 1,
                    );
                }
            }
        });

        const clicksDomains: EngagementDomain[] = Array.from(
            domainMap.entries(),
        ).map(([domain, count]) => ({
            domain,
            contact_count: count,
            engagement_type: "clicks",
        }));

        logger.info(`🌐 Clicks domains extracted: ${clicksDomains.length}`);
        return clicksDomains;
    } catch (error) {
        logger.error("Error in getClicksDomainsForCampaign:", error);
        return [];
    }
}

/**
 * Get domains for accounts with responses
 */
export async function getResponsesDomainsForCampaign(
    campaignId: string,
    _workspaceId: string,
): Promise<EngagementDomain[]> {
    const supabase = createSupabaseServiceClient();

    try {
        logger.info(
            `Getting domains for responses for campaign: ${campaignId}`,
        );

        // Get contacts with responses (emails with "Replied" sentiment)
        const { data: responsesData, error: responsesError } = await supabase
            .from("emails")
            .select("contact_id, sentiments")
            .eq("campaign_id", campaignId)
            .overlaps("sentiments", ["Replied"])
            .neq("status", "Bounced");

        if (responsesError) {
            logger.error("Error fetching responses data:", responsesError);
            return [];
        }

        if (!responsesData || responsesData.length === 0) {
            return [];
        }

        // Get unique contact IDs
        const uniqueContactIds = [
            ...new Set(
                responsesData
                    .map((item) => item.contact_id)
                    .filter((id): id is string => Boolean(id)),
            ),
        ];

        // Get contact details in batches
        const batchSize = 100;
        const allContactsData: { email: string | null; organization: Json }[] =
            [];

        for (let i = 0; i < uniqueContactIds.length; i += batchSize) {
            const batch = uniqueContactIds.slice(i, i + batchSize);

            const { data: batchData, error: batchError } = await supabase
                .from("contacts")
                .select("email, organization")
                .in("id", batch);

            if (batchError) {
                logger.error(
                    `Error fetching responses batch ${Math.floor(i / batchSize) + 1}:`,
                    batchError,
                );
                continue;
            }

            if (batchData) {
                allContactsData.push(...batchData);
            }
        }

        // Extract domains using same logic as CRM accounts table (organization domain OR email domain)
        const domainMap = new Map<string, number>();
        allContactsData.forEach((contact) => {
            if (contact.email) {
                const orgDomain = (
                    contact.organization as Record<string, unknown>
                )?.primary_domain as string | undefined;
                const emailDomain = contact.email.split("@")[1];

                // Use organization domain if available, otherwise email domain (matching CRM sync logic)
                const finalDomain = orgDomain || emailDomain;

                if (finalDomain) {
                    domainMap.set(
                        finalDomain,
                        (domainMap.get(finalDomain) || 0) + 1,
                    );
                }
            }
        });

        const responsesDomains: EngagementDomain[] = Array.from(
            domainMap.entries(),
        ).map(([domain, count]) => ({
            domain,
            contact_count: count,
            engagement_type: "responses",
        }));

        logger.info(`Responses domains extracted: ${responsesDomains.length}`);
        return responsesDomains;
    } catch (error) {
        logger.error("Error in getResponsesDomainsForCampaign:", error);
        return [];
    }
}

/**
 * Get domains for accounts with warm responses
 */
export async function getWarmResponsesDomainsForCampaign(
    campaignId: string,
    _workspaceId: string,
): Promise<EngagementDomain[]> {
    const supabase = createSupabaseServiceClient();

    try {
        logger.info(
            `Getting domains for warm responses for campaign: ${campaignId}`,
        );

        // Get contacts with warm responses (emails with "Positive" sentiment)
        const { data: warmResponsesData, error: warmResponsesError } =
            await supabase
                .from("emails")
                .select("contact_id, sentiments")
                .eq("campaign_id", campaignId)
                .overlaps("sentiments", ["Positive"])
                .neq("status", "Bounced");

        if (warmResponsesError) {
            logger.error(
                "Error fetching warm responses data:",
                warmResponsesError,
            );
            return [];
        }

        if (!warmResponsesData || warmResponsesData.length === 0) {
            return [];
        }

        // Get unique contact IDs
        const uniqueContactIds = [
            ...new Set(
                warmResponsesData
                    .map((item) => item.contact_id)
                    .filter((id): id is string => Boolean(id)),
            ),
        ];

        // Get contact details in batches
        const batchSize = 100;
        const allContactsData: { email: string | null; organization: Json }[] =
            [];

        for (let i = 0; i < uniqueContactIds.length; i += batchSize) {
            const batch = uniqueContactIds.slice(i, i + batchSize);

            const { data: batchData, error: batchError } = await supabase
                .from("contacts")
                .select("email, organization")
                .in("id", batch);

            if (batchError) {
                logger.error(
                    `Error fetching warm responses batch ${Math.floor(i / batchSize) + 1}:`,
                    batchError,
                );
                continue;
            }

            if (batchData) {
                allContactsData.push(...batchData);
            }
        }

        // Extract domains using same logic as CRM accounts table (organization domain OR email domain)
        const domainMap = new Map<string, number>();
        allContactsData.forEach((contact) => {
            if (contact.email) {
                const orgDomain = (
                    contact.organization as Record<string, unknown>
                )?.primary_domain as string | undefined;
                const emailDomain = contact.email.split("@")[1];

                // Use organization domain if available, otherwise email domain (matching CRM sync logic)
                const finalDomain = orgDomain || emailDomain;

                if (finalDomain) {
                    domainMap.set(
                        finalDomain,
                        (domainMap.get(finalDomain) || 0) + 1,
                    );
                }
            }
        });

        const warmResponsesDomains: EngagementDomain[] = Array.from(
            domainMap.entries(),
        ).map(([domain, count]) => ({
            domain,
            contact_count: count,
            engagement_type: "warm_responses",
        }));

        logger.info(
            `Warm responses domains extracted: ${warmResponsesDomains.length}`,
        );
        return warmResponsesDomains;
    } catch (error) {
        logger.error("Error in getWarmResponsesDomainsForCampaign:", error);
        return [];
    }
}

/**
 * Get domains for accounts with cold responses
 */
export async function getColdResponsesDomainsForCampaign(
    campaignId: string,
    _workspaceId: string,
): Promise<EngagementDomain[]> {
    const supabase = createSupabaseServiceClient();

    try {
        logger.info(
            `Getting domains for cold responses for campaign: ${campaignId}`,
        );

        // Get contacts with cold responses (emails with "Replied" but not "Positive" sentiment)
        const { data: coldResponsesData, error: coldResponsesError } =
            await supabase
                .from("emails")
                .select("contact_id, sentiments")
                .eq("campaign_id", campaignId)
                .overlaps("sentiments", ["Replied"])
                .neq("status", "Bounced");

        if (coldResponsesError) {
            logger.error(
                "Error fetching cold responses data:",
                coldResponsesError,
            );
            return [];
        }

        if (!coldResponsesData || coldResponsesData.length === 0) {
            return [];
        }

        // Filter out positive responses
        const filteredData = coldResponsesData.filter(
            (email) => !email.sentiments?.includes("Positive"),
        );

        // Get unique contact IDs
        const uniqueContactIds = [
            ...new Set(
                filteredData
                    .map((item) => item.contact_id)
                    .filter((id): id is string => Boolean(id)),
            ),
        ];

        // Get contact details in batches
        const batchSize = 100;
        const allContactsData: { email: string | null; organization: Json }[] =
            [];

        for (let i = 0; i < uniqueContactIds.length; i += batchSize) {
            const batch = uniqueContactIds.slice(i, i + batchSize);

            const { data: batchData, error: batchError } = await supabase
                .from("contacts")
                .select("email, organization")
                .in("id", batch);

            if (batchError) {
                logger.error(
                    `Error fetching cold responses batch ${Math.floor(i / batchSize) + 1}:`,
                    batchError,
                );
                continue;
            }

            if (batchData) {
                allContactsData.push(...batchData);
            }
        }

        // Extract domains using same logic as CRM accounts table (organization domain OR email domain)
        const domainMap = new Map<string, number>();
        allContactsData.forEach((contact) => {
            if (contact.email) {
                const orgDomain = (
                    contact.organization as Record<string, unknown>
                )?.primary_domain as string | undefined;
                const emailDomain = contact.email.split("@")[1];

                // Use organization domain if available, otherwise email domain (matching CRM sync logic)
                const finalDomain = orgDomain || emailDomain;

                if (finalDomain) {
                    domainMap.set(
                        finalDomain,
                        (domainMap.get(finalDomain) || 0) + 1,
                    );
                }
            }
        });

        const coldResponsesDomains: EngagementDomain[] = Array.from(
            domainMap.entries(),
        ).map(([domain, count]) => ({
            domain,
            contact_count: count,
            engagement_type: "cold_responses",
        }));

        logger.info(
            `Cold responses domains extracted: ${coldResponsesDomains.length}`,
        );
        return coldResponsesDomains;
    } catch (error) {
        logger.error("Error in getColdResponsesDomainsForCampaign:", error);
        return [];
    }
}

/**
 * Get domains for accounts with unsubscribes
 */
export async function getUnsubscribesDomainsForCampaign(
    campaignId: string,
    _workspaceId: string,
): Promise<EngagementDomain[]> {
    const supabase = createSupabaseServiceClient();

    try {
        logger.info(
            `Getting domains for unsubscribes for campaign: ${campaignId}`,
        );

        // Get contacts with unsubscribes with workspace validation
        const { data: unsubscribesData, error: unsubscribesError } =
            await supabase
                .from("email_activity_events")
                .select(
                    `
                emails!inner(
                    contact_id
                )
            `,
                )
                .eq("type", "Unsubscribe")
                .eq("emails.campaign_id", campaignId)
                .eq("emails.workspace_id", _workspaceId);

        if (unsubscribesError) {
            logger.error(
                "Error fetching unsubscribes data:",
                unsubscribesError,
            );
            return [];
        }

        if (!unsubscribesData || unsubscribesData.length === 0) {
            return [];
        }

        // Get unique contact IDs
        const uniqueContactIds = [
            ...new Set(
                unsubscribesData
                    .map(
                        (item) =>
                            (item.emails as { contact_id: string })?.contact_id,
                    )
                    .filter((id): id is string => Boolean(id)),
            ),
        ];

        // Get contact details in batches
        const batchSize = 100;
        const allContactsData: { email: string | null; organization: Json }[] =
            [];

        for (let i = 0; i < uniqueContactIds.length; i += batchSize) {
            const batch = uniqueContactIds.slice(i, i + batchSize);

            const { data: batchData, error: batchError } = await supabase
                .from("contacts")
                .select("email, organization")
                .in("id", batch);

            if (batchError) {
                logger.error(
                    `Error fetching unsubscribes batch ${Math.floor(i / batchSize) + 1}:`,
                    batchError,
                );
                continue;
            }

            if (batchData) {
                allContactsData.push(...batchData);
            }
        }

        // Extract domains using same logic as CRM accounts table (organization domain OR email domain)
        const domainMap = new Map<string, number>();
        allContactsData.forEach((contact) => {
            if (contact.email) {
                const orgDomain = (
                    contact.organization as Record<string, unknown>
                )?.primary_domain as string | undefined;
                const emailDomain = contact.email.split("@")[1];

                // Use organization domain if available, otherwise email domain (matching CRM sync logic)
                const finalDomain = orgDomain || emailDomain;

                if (finalDomain) {
                    domainMap.set(
                        finalDomain,
                        (domainMap.get(finalDomain) || 0) + 1,
                    );
                }
            }
        });

        const unsubscribesDomains: EngagementDomain[] = Array.from(
            domainMap.entries(),
        ).map(([domain, count]) => ({
            domain,
            contact_count: count,
            engagement_type: "unsubscribes",
        }));

        logger.info(
            `Unsubscribes domains extracted: ${unsubscribesDomains.length}`,
        );
        return unsubscribesDomains;
    } catch (error) {
        logger.error("Error in getUnsubscribesDomainsForCampaign:", error);
        return [];
    }
}

/**
 * Get domains for accounts with bounces
 */
export async function getBouncesDomainsForCampaign(
    campaignId: string,
    _workspaceId: string,
): Promise<EngagementDomain[]> {
    const supabase = createSupabaseServiceClient();

    try {
        logger.info(`Getting domains for bounces for campaign: ${campaignId}`);

        // Get contacts with bounces
        const { data: bouncesData, error: bouncesError } = await supabase
            .from("emails")
            .select("contact_id")
            .eq("campaign_id", campaignId)
            .eq("status", "Bounced");

        if (bouncesError) {
            logger.error("Error fetching bounces data:", bouncesError);
            return [];
        }

        if (!bouncesData || bouncesData.length === 0) {
            return [];
        }

        // Get unique contact IDs
        const uniqueContactIds = [
            ...new Set(
                bouncesData
                    .map((item) => item.contact_id)
                    .filter((id): id is string => Boolean(id)),
            ),
        ];

        // Get contact details in batches
        const batchSize = 100;
        const allContactsData: { email: string | null; organization: Json }[] =
            [];

        for (let i = 0; i < uniqueContactIds.length; i += batchSize) {
            const batch = uniqueContactIds.slice(i, i + batchSize);

            const { data: batchData, error: batchError } = await supabase
                .from("contacts")
                .select("email, organization")
                .in("id", batch);

            if (batchError) {
                logger.error(
                    `Error fetching bounces batch ${Math.floor(i / batchSize) + 1}:`,
                    batchError,
                );
                continue;
            }

            if (batchData) {
                allContactsData.push(...batchData);
            }
        }

        // Extract domains using same logic as CRM accounts table (organization domain OR email domain)
        const domainMap = new Map<string, number>();
        allContactsData.forEach((contact) => {
            if (contact.email) {
                const orgDomain = (
                    contact.organization as Record<string, unknown>
                )?.primary_domain as string | undefined;
                const emailDomain = contact.email.split("@")[1];

                // Use organization domain if available, otherwise email domain (matching CRM sync logic)
                const finalDomain = orgDomain || emailDomain;

                if (finalDomain) {
                    domainMap.set(
                        finalDomain,
                        (domainMap.get(finalDomain) || 0) + 1,
                    );
                }
            }
        });

        const bouncesDomains: EngagementDomain[] = Array.from(
            domainMap.entries(),
        ).map(([domain, count]) => ({
            domain,
            contact_count: count,
            engagement_type: "bounces",
        }));

        logger.info(`🌐 Bounces domains extracted: ${bouncesDomains.length}`);
        return bouncesDomains;
    } catch (error) {
        logger.error("Error in getBouncesDomainsForCampaign:", error);
        return [];
    }
}

/**
 * Get domains for accounts with skipped status
 */
export async function getSkippedDomainsForCampaign(
    campaignId: string,
    _workspaceId: string,
): Promise<EngagementDomain[]> {
    const supabase = createSupabaseServiceClient();

    try {
        logger.info(
            `Getting domains for skipped status for campaign: ${campaignId}`,
        );

        // Get contacts with skipped status (not_fit, error, unable_to_enrich)
        const { data: skippedData, error: skippedError } = await supabase
            .from("campaign_contacts")
            .select("contact_id")
            .eq("campaign_id", campaignId)
            .in("next_action_status", ["not_fit", "error", "unable_to_enrich"]);

        if (skippedError) {
            logger.error("Error fetching skipped data:", skippedError);
            return [];
        }

        if (!skippedData || skippedData.length === 0) {
            return [];
        }

        // Get unique contact IDs
        const uniqueContactIds = [
            ...new Set(
                skippedData
                    .map((item) => item.contact_id)
                    .filter((id): id is string => Boolean(id)),
            ),
        ];

        // Get contact details in batches
        const batchSize = 100;
        const allContactsData: { email: string | null; organization: Json }[] =
            [];

        for (let i = 0; i < uniqueContactIds.length; i += batchSize) {
            const batch = uniqueContactIds.slice(i, i + batchSize);

            const { data: batchData, error: batchError } = await supabase
                .from("contacts")
                .select("email, organization")
                .in("id", batch);

            if (batchError) {
                logger.error(
                    `Error fetching skipped batch ${Math.floor(i / batchSize) + 1}:`,
                    batchError,
                );
                continue;
            }

            if (batchData) {
                allContactsData.push(...batchData);
            }
        }

        // Extract domains using same logic as CRM accounts table (organization domain OR email domain)
        const domainMap = new Map<string, number>();
        allContactsData.forEach((contact) => {
            if (contact.email) {
                const orgDomain = (
                    contact.organization as Record<string, unknown>
                )?.primary_domain as string | undefined;
                const emailDomain = contact.email.split("@")[1];

                // Use organization domain if available, otherwise email domain (matching CRM sync logic)
                const finalDomain = orgDomain || emailDomain;

                if (finalDomain) {
                    domainMap.set(
                        finalDomain,
                        (domainMap.get(finalDomain) || 0) + 1,
                    );
                }
            }
        });

        const skippedDomains: EngagementDomain[] = Array.from(
            domainMap.entries(),
        ).map(([domain, count]) => ({
            domain,
            contact_count: count,
            engagement_type: "skipped",
        }));

        logger.info(`Skipped domains extracted: ${skippedDomains.length}`);
        return skippedDomains;
    } catch (error) {
        logger.error("Error in getSkippedDomainsForCampaign:", error);
        return [];
    }
}

/**
 * Get domains for accounts with in-progress status
 * This matches the dashboard calculation: accounts_with_leads_already_enriched - accounts_with_leads_completed
 */
export async function getInProgressDomainsForCampaign(
    campaignId: string,
    _workspaceId: string,
): Promise<EngagementDomain[]> {
    const supabase = createSupabaseServiceClient();

    try {
        logger.info(
            `Getting domains for in-progress status for campaign: ${campaignId}`,
        );

        // Get contacts with in-progress status (send_email_1, send_email_2, send_email_3, send_email_4)
        // This matches the dashboard calculation: accounts_with_leads_already_enriched - accounts_with_leads_completed
        const { data: inProgressData, error: inProgressError } = await supabase
            .from("campaign_contacts")
            .select("contact_id")
            .eq("campaign_id", campaignId)
            .in("next_action_status", [
                "send_email_1",
                "send_email_2",
                "send_email_3",
                "send_email_4",
            ]);

        if (inProgressError) {
            logger.error("Error fetching in-progress data:", inProgressError);
            return [];
        }

        if (!inProgressData || inProgressData.length === 0) {
            return [];
        }

        // Get unique contact IDs
        const uniqueContactIds = [
            ...new Set(
                inProgressData
                    .map((item) => item.contact_id)
                    .filter((id): id is string => Boolean(id)),
            ),
        ];

        // Get contact details in batches
        const batchSize = 100;
        const allContactsData: { email: string | null; organization: Json }[] =
            [];

        for (let i = 0; i < uniqueContactIds.length; i += batchSize) {
            const batch = uniqueContactIds.slice(i, i + batchSize);

            const { data: batchData, error: batchError } = await supabase
                .from("contacts")
                .select("email, organization")
                .in("id", batch);

            if (batchError) {
                logger.error(
                    `Error fetching in-progress batch ${Math.floor(i / batchSize) + 1}:`,
                    batchError,
                );
                continue;
            }

            if (batchData) {
                allContactsData.push(...batchData);
            }
        }

        // Extract domains using same logic as CRM accounts table (organization domain OR email domain)
        const domainMap = new Map<string, number>();
        allContactsData.forEach((contact) => {
            if (contact.email) {
                const orgDomain = (
                    contact.organization as Record<string, unknown>
                )?.primary_domain as string | undefined;
                const emailDomain = contact.email.split("@")[1];
                const finalDomain = orgDomain || emailDomain;

                if (finalDomain) {
                    domainMap.set(
                        finalDomain,
                        (domainMap.get(finalDomain) || 0) + 1,
                    );
                }
            }
        });

        const inProgressDomains: EngagementDomain[] = Array.from(
            domainMap.entries(),
        ).map(([domain, count]) => ({
            domain,
            contact_count: count,
            engagement_type: "in_progress",
        }));

        logger.info(
            `In-progress domains extracted: ${inProgressDomains.length}`,
        );
        return inProgressDomains;
    } catch (error) {
        logger.error("Error in getInProgressDomainsForCampaign:", error);
        return [];
    }
}

/**
 * Get CRM accounts filtered by campaign status
 * This function handles all the logic internally and returns the matching CRM accounts
 */
export async function getEnrichedDomainsForCampaign(
    campaignId: string,
    _workspaceId: string,
): Promise<EngagementDomain[]> {
    const supabase = createSupabaseServiceClient();

    try {
        logger.info(
            `Getting domains for enriched contacts for campaign: ${campaignId}`,
        );

        // Get contacts with enriched status (send_email_1, send_email_2, send_email_3, send_email_4, completed)
        const { data: enrichedData, error: enrichedError } = await supabase
            .from("campaign_contacts")
            .select("contact_id")
            .eq("campaign_id", campaignId)
            .eq("workspace_id", _workspaceId)
            .in("next_action_status", [
                "send_email_1",
                "send_email_2",
                "send_email_3",
                "send_email_4",
                "completed",
            ]);

        if (enrichedError) {
            logger.error("Error fetching enriched data:", enrichedError);
            return [];
        }

        if (!enrichedData || enrichedData.length === 0) {
            logger.info(
                `⚠️ No enriched contacts found for campaign: ${campaignId}`,
            );
            return [];
        }

        logger.info(`📊 Found ${enrichedData.length} enriched contacts`);

        // Get unique contact IDs
        const uniqueContactIds = [
            ...new Set(
                enrichedData
                    .map((item) => item.contact_id)
                    .filter((id): id is string => Boolean(id)),
            ),
        ];

        // Get contact details in batches (reduced size to avoid URI too long error)
        const batchSize = 50;
        const allContactsData: { email: string | null; organization: Json }[] =
            [];

        for (let i = 0; i < uniqueContactIds.length; i += batchSize) {
            const batch = uniqueContactIds.slice(i, i + batchSize);

            const { data: batchData, error: batchError } = await supabase
                .from("contacts")
                .select("email, organization")
                .in("id", batch);

            if (batchError) {
                logger.error(
                    `Error fetching enriched batch ${Math.floor(i / batchSize) + 1}:`,
                    batchError,
                );
                // Try with smaller batch size if URI too long
                if (
                    batchError.message?.includes("URI too long") &&
                    batch.length > 10
                ) {
                    logger.info(
                        `Retrying batch ${Math.floor(i / batchSize) + 1} with smaller size...`,
                    );
                    const smallerBatch = batch.slice(0, 10);
                    const { data: retryData, error: retryError } =
                        await supabase
                            .from("contacts")
                            .select("email, organization")
                            .in("id", smallerBatch);

                    if (!retryError && retryData) {
                        allContactsData.push(...retryData);
                        logger.info(
                            `Successfully fetched ${retryData.length} contacts in retry`,
                        );
                    }
                }
                continue;
            }

            if (batchData) {
                allContactsData.push(...batchData);
            }
        }

        const contactsData = allContactsData;

        logger.info(
            `Enriched contact details found: ${contactsData?.length || 0}`,
        );

        if (!contactsData || contactsData.length === 0) {
            logger.info(`No contact details found for enriched contacts`);
            return [];
        }

        // Extract domains using same logic as CRM accounts table (extract_domain function)
        const domainCounts = new Map<string, number>();
        contactsData.forEach((contact) => {
            if (contact.email) {
                const orgDomain = (
                    contact.organization as Record<string, unknown>
                )?.primary_domain as string | undefined;
                const emailDomain = contact.email.split("@")[1];

                // Match extract_domain function logic exactly
                let finalDomain: string | null = null;
                if (orgDomain && orgDomain.trim() !== "") {
                    // Use organization domain, convert to lowercase and remove www. prefix
                    finalDomain = orgDomain.toLowerCase().replace(/^www\./, "");
                } else if (emailDomain) {
                    // Use email domain, convert to lowercase and remove www. prefix
                    finalDomain = emailDomain
                        .toLowerCase()
                        .replace(/^www\./, "");
                }

                if (finalDomain) {
                    domainCounts.set(
                        finalDomain,
                        (domainCounts.get(finalDomain) || 0) + 1,
                    );
                }
            }
        });

        const enrichedDomains: EngagementDomain[] = Array.from(
            domainCounts.entries(),
        ).map(([domain, contact_count]) => ({
            domain,
            contact_count,
            engagement_type: "enriched",
        }));

        logger.info(`🌐 Enriched domains extracted: ${enrichedDomains.length}`);

        return enrichedDomains;
    } catch (error) {
        logger.error("Error in getEnrichedDomainsForCampaign:", error);
        return [];
    }
}

export async function getCrmAccountsByCampaignStatus(
    campaignId: string,
    status: string,
    workspaceId: string,
    sequence?: number,
): Promise<{ id: string; domain: string; name: string }[]> {
    try {
        logger.info(
            `Getting CRM accounts for campaign: ${campaignId}, status: ${status}, workspace: ${workspaceId}`,
        );

        let domains: { domain: string; contact_count: number }[] = [];

        // Get domains based on status
        switch (status) {
            case "NotStarted":
                domains = await getNotStartedDomainsForCampaign(
                    campaignId,
                    workspaceId,
                );
                break;
            case "Completed":
                domains = await getCompletedDomainsForCampaign(
                    campaignId,
                    workspaceId,
                );
                break;
            case "Opens":
                domains = await getOpensDomainsForCampaign(
                    campaignId,
                    workspaceId,
                );
                break;
            case "Clicks":
                domains = await getClicksDomainsForCampaign(
                    campaignId,
                    workspaceId,
                );
                break;
            case "Responses":
                domains = await getResponsesDomainsForCampaign(
                    campaignId,
                    workspaceId,
                );
                break;
            case "Replied":
                domains = await getResponsesDomainsForCampaign(
                    campaignId,
                    workspaceId,
                );
                break;
            case "Enriched":
                domains = await getEnrichedDomainsForCampaign(
                    campaignId,
                    workspaceId,
                );
                break;
            case "Positive":
                domains = await getWarmResponsesDomainsForCampaign(
                    campaignId,
                    workspaceId,
                );
                break;
            case "Negative":
                domains = await getColdResponsesDomainsForCampaign(
                    campaignId,
                    workspaceId,
                );
                break;
            case "Bounced":
                domains = await getBouncesDomainsForCampaign(
                    campaignId,
                    workspaceId,
                );
                break;
            case "Unsubscribed":
                domains = await getUnsubscribesDomainsForCampaign(
                    campaignId,
                    workspaceId,
                );
                break;
            case "Bounces":
                domains = await getBouncesDomainsForCampaign(
                    campaignId,
                    workspaceId,
                );
                break;
            case "Skipped":
                domains = await getSkippedDomainsForCampaign(
                    campaignId,
                    workspaceId,
                );
                break;
            case "InProgress":
                domains = await getInProgressDomainsForCampaign(
                    campaignId,
                    workspaceId,
                );
                break;
            case "Sent":
                if (sequence) {
                    domains = await getEmailSequenceDomainsForCampaign(
                        campaignId,
                        workspaceId,
                        sequence,
                    );
                } else {
                    logger.warn(`Sent status requires sequence parameter`);
                    return [];
                }
                break;
            default:
                return [];
        }

        if (domains.length === 0) {
            logger.info(`No domains found for status: ${status}`);
            return [];
        }

        logger.info(`🔍 Found ${domains.length} domains for status: ${status}`);

        // Get CRM accounts for these domains
        const matchingAccounts = await getCrmAccountsByDomains(
            domains.map((d) => d.domain),
            workspaceId,
        );

        logger.info(
            `Found ${matchingAccounts.length} CRM accounts for status: ${status}`,
        );
        return matchingAccounts;
    } catch (error) {
        logger.error("Error in getCrmAccountsByCampaignStatus:", error);
        return [];
    }
}
