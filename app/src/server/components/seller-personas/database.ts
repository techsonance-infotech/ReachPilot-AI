import { ApiError, HTTP_CODES } from "@/common/models/api/ApiError";
import {
    CreateMailBoxSellerPersonas,
    UpdateMailBoxSellerPersonas,
} from "@/common/models/api/sellerPersonas/generate";
import {
    mailboxSellerPersonaInsert,
    campaignSellerPersonaRow,
} from "@reachpilot-ai/db";
import {
    sellerPersonaInsert,
    SellerPersonaInsert,
    SellerPersonaRow,
    sellerPersonaRow,
    sellerPersonaUpdate,
    SellerPersonaUpdate,
} from "@reachpilot-ai/db";
import { createSupabaseServiceClient } from "@/server/services/supabase";
import log from "@/server/utils/log";
import { z } from "zod";
import { sellerPersonaRowWithMailboxes } from "@/common/models/api/sellerPersonas/relationships";
import {
    CreateLinkedinSellerPersonas,
    UpdateLinkedinSellerPersonas,
} from "@/common/models/api/sellerPersonas/generate";
import {
    linkedinSellerPersonaInsert,
    linkedinSellerPersonaGet,
} from "@reachpilot-ai/db";
import logger from "@/server/utils/log";
import { getMailbox } from "@/server/components/mailboxes/database";

export async function getAllSellerPersonas(workspaceId: string) {
    const supabase = createSupabaseServiceClient();
    const { data, error } = await supabase
        .from("seller_personas")
        .select("*, mailboxes(*), linkedin_accounts(*)")
        .eq("workspace_id", workspaceId);
    if (error) {
        throw error;
    }

    const parsed = z.array(sellerPersonaRowWithMailboxes).safeParse(data);

    if (parsed.error) {
        throw parsed.error;
    }

    return parsed.data;
}
export async function getSellerPersona(
    workspaceId: string,
    sellerPersonaId: string,
) {
    const supabase = createSupabaseServiceClient();
    const { data, error } = await supabase
        .from("seller_personas")
        .select("*, mailboxes(*),linkedin_accounts(*)")
        .eq("workspace_id", workspaceId)
        .eq("id", sellerPersonaId)
        .maybeSingle();
    if (error) {
        throw error;
    }

    const parsed = sellerPersonaRowWithMailboxes.safeParse(data);

    if (parsed.error) {
        throw parsed.error;
    }

    return parsed.data;
}

export async function getSellerPersonaCampaigns(
    workspaceId: string,
    sellerPersonaId: string,
) {
    const supabase = createSupabaseServiceClient();
    const { data, error } = await supabase
        .from("campaign_seller_personas")
        .select(
            `
            *,
            seller_personas!inner(*),
            campaigns:campaign_id (
                id,
                name,
                status
            )
        `,
        )
        .eq("seller_personas.workspace_id", workspaceId)
        .eq("seller_persona_id", sellerPersonaId);

    if (error) {
        throw error;
    }

    const parsed = z.array(campaignSellerPersonaRow).safeParse(data);

    if (parsed.error) {
        throw parsed.error;
    }

    return parsed.data;
}

export async function createSellerPersona(
    personas: SellerPersonaInsert,
    mailboxIds: string[],
    linkedin_id: string | undefined,
): Promise<SellerPersonaRow> {
    log.debug(`Inserting seller_personas into database`, {
        personas,
    });
    const supabase = createSupabaseServiceClient();

    const { data: personaData, error: parseError } =
        sellerPersonaInsert.safeParse(personas);

    if (parseError) {
        throw parseError;
    }

    const { data: existingPersona, error: queryError } = await supabase
        .from("seller_personas")
        .select()
        .ilike("name", personaData.name.toLocaleLowerCase())
        .ilike("title", personaData.title.toLocaleLowerCase())
        .eq("workspace_id", personaData.workspace_id)
        .limit(1);

    if (queryError) {
        throw queryError;
    }

    if (existingPersona.length > 0) {
        throw new Error(
            "A persona with this name and job title already exists.",
        );
    }

    const result = await supabase
        .from("seller_personas")
        .insert(personaData)
        .select();

    if (result.error) {
        throw result.error;
    }

    for (const mailboxId of mailboxIds) {
        const mailbox = await getMailbox(personaData.workspace_id, mailboxId);
        if (!mailbox) {
            throw new ApiError({
                status: HTTP_CODES.HTTP_NOT_FOUND,
                message: "Mailbox not found",
            });
        }
    }

    await createMailboxSellerPersona({
        mailboxIds,
        personaId: result.data[0].id,
    });

    if (linkedin_id) {
        await createLinkedinSellerPersona({
            personaId: result.data[0].id,
            linkedin_id,
        });
    }
    return result.data[0];
}

export async function updateSellerpersona(
    persona: SellerPersonaUpdate & { id: string; workspace_id: string },
): Promise<SellerPersonaRow> {
    log.debug(`Updating seller_persona in database`, {
        persona,
    });
    const supabase = createSupabaseServiceClient();

    const personaData = sellerPersonaUpdate.safeParse(persona);

    if (personaData.error) {
        throw personaData.error;
    }

    const normalized_name = personaData?.data?.name
        ? personaData.data.name.toLowerCase()
        : null;
    const normalized_title = personaData?.data?.title
        ? personaData.data.title?.toLowerCase()
        : null;

    if (normalized_name && normalized_title) {
        const { data: existingPersona, error: queryError } = await supabase
            .from("seller_personas")
            .select()
            .ilike("name", normalized_name)
            .ilike("title", normalized_title)
            .neq("id", persona.id)
            .eq("workspace_id", persona.workspace_id)
            .limit(1);

        if (queryError) {
            throw queryError;
        }

        if (existingPersona.length > 0) {
            throw new Error(
                "A persona with this name and title already exists.",
            );
        }
    }

    const result = await supabase
        .from("seller_personas")
        .update(personaData.data)
        .eq("id", persona.id)
        .eq("workspace_id", persona.workspace_id)
        .select()
        .single();

    if (result.error) {
        throw result.error;
    }

    const parsed = sellerPersonaRow.safeParse(result.data);

    if (parsed.error) {
        throw parsed.error;
    }

    return parsed.data;
}

export async function deleteSellerPersona(
    workspaceId: string,
    personaId: string,
) {
    const supabase = createSupabaseServiceClient();

    if (!personaId) {
        throw new ApiError({
            message: "Sender persona not found",
            status: 404,
        });
    }

    const { data, error } = await supabase
        .from("seller_personas")
        .delete()
        .eq("workspace_id", workspaceId)
        .eq("id", personaId);

    if (error) {
        throw error;
    }

    return data;
}

export async function createMailboxSellerPersona(
    mailboxSellerPersonas: CreateMailBoxSellerPersonas,
) {
    log.debug(`Creating mailbox_seller_persona in database`, {
        mailboxSellerPersonas,
    });
    const supabase = createSupabaseServiceClient();

    const mailboxSellerPersonaData = mailboxSellerPersonaInsert.safeParse(
        mailboxSellerPersonas,
    );

    if (mailboxSellerPersonaData.error) {
        throw mailboxSellerPersonaData.error;
    }

    const results = await Promise.all(
        mailboxSellerPersonas.mailboxIds.map(async (mailboxId: string) => {
            const { error, data } = await supabase
                .from("mailbox_seller_personas")
                .insert({
                    mailbox_id: mailboxId,
                    seller_persona_id: mailboxSellerPersonas.personaId,
                })
                .select();
            if (error) {
                throw error;
            }
            return data;
        }),
    );

    return results;
}

export async function updateMailboxSellerPersona(
    mailboxSellerPersonas: UpdateMailBoxSellerPersonas,
) {
    log.debug(`Updating mailbox_seller_persona in database`, {
        mailboxSellerPersonas,
    });
    const supabase = createSupabaseServiceClient();

    const mailboxSellerPersonaData = mailboxSellerPersonaInsert.safeParse(
        mailboxSellerPersonas,
    );

    if (mailboxSellerPersonaData.error) {
        throw mailboxSellerPersonaData.error;
    }

    // Get the current mailbox associations before deleting
    const { data: currentAssociations, error: getCurrentError } = await supabase
        .from("mailbox_seller_personas")
        .select("mailbox_id")
        .eq("seller_persona_id", mailboxSellerPersonas.personaId);

    if (getCurrentError) {
        throw getCurrentError;
    }

    const currentMailboxIds =
        currentAssociations?.map((item) => item.mailbox_id) || [];
    const newMailboxIds = mailboxSellerPersonas.mailboxIds;
    const removedMailboxIds = currentMailboxIds.filter(
        (id) => !newMailboxIds.includes(id),
    );

    // Handle email reassignment for removed mailboxes if there are remaining mailboxes
    if (removedMailboxIds.length > 0 && newMailboxIds.length > 0) {
        // Get campaigns associated with this seller persona
        const { data: campaignData, error: campaignError } = await supabase
            .from("campaign_seller_personas")
            .select(
                `
                campaign_id,
                campaigns!inner(
                    id,
                    name,
                    workspace_id
                )
            `,
            )
            .eq("seller_persona_id", mailboxSellerPersonas.personaId);

        if (campaignError) {
            log.error("Error getting campaigns for seller persona", {
                error: campaignError,
                personaId: mailboxSellerPersonas.personaId,
            });
            // Don't throw error - continue with mailbox update even if email reassignment fails
        } else if (campaignData && campaignData.length > 0) {
            // Reassign emails for each removed mailbox
            for (const removedMailboxId of removedMailboxIds) {
                try {
                    // Use the first available new mailbox as the replacement
                    const replacementMailboxId = newMailboxIds[0];
                    const campaignIds = campaignData.map((c) => c.campaign_id);

                    // Update scheduled emails from the removed mailbox to the replacement mailbox
                    // Include workspace isolation for security
                    const workspaceId =
                        campaignData[0]?.campaigns?.workspace_id;
                    const { error: emailUpdateError } = await supabase
                        .from("emails")
                        .update({
                            mailbox_id: replacementMailboxId,
                            updated_at: new Date().toISOString(),
                        })
                        .eq("mailbox_id", removedMailboxId)
                        .eq("status", "Scheduled")
                        .eq("workspace_id", workspaceId)
                        .in("campaign_id", campaignIds);

                    if (emailUpdateError) {
                        log.error(
                            "Failed to reassign emails for removed mailbox",
                            {
                                error: emailUpdateError,
                                removedMailboxId,
                                replacementMailboxId,
                                campaignIds,
                            },
                        );
                    } else {
                        log.info(
                            "Successfully reassigned emails for removed mailbox",
                            {
                                removedMailboxId,
                                replacementMailboxId,
                                campaignIds,
                                personaId: mailboxSellerPersonas.personaId,
                            },
                        );
                    }
                } catch (reassignmentError) {
                    log.error("Error during email reassignment", {
                        error: reassignmentError,
                        removedMailboxId,
                        personaId: mailboxSellerPersonas.personaId,
                    });
                    // Continue with other mailboxes
                }
            }
        }
    }

    // Delete existing associations
    await supabase
        .from("mailbox_seller_personas")
        .delete()
        .eq("seller_persona_id", mailboxSellerPersonas.personaId);

    // Create new associations
    const results = await Promise.all(
        mailboxSellerPersonas.mailboxIds.map(async (mailboxId: string) => {
            const { error, data } = await supabase
                .from("mailbox_seller_personas")
                .insert({
                    mailbox_id: mailboxId,
                    seller_persona_id: mailboxSellerPersonas.personaId,
                })
                .select();
            if (error) {
                throw error;
            }
            return data;
        }),
    );

    return results;
}

export async function getAllMailboxIdsForSellerPersona(
    sellerPersonaId: string,
) {
    const supabase = createSupabaseServiceClient();
    const { data, error } = await supabase
        .from("mailbox_seller_personas")
        .select("mailbox_id, mailboxes(deleted_at)")
        .is("mailboxes.deleted_at", null)
        .eq("seller_persona_id", sellerPersonaId);

    if (error) {
        logger.error("Error getting all mailbox ids for seller persona", {
            error,
            sellerPersonaId,
        });
        throw new ApiError({
            message: "An error has occurred",
            status: 500,
        });
    }

    return data.map((item) => item.mailbox_id);
}

export async function createLinkedinSellerPersona(
    linkedinSellerPersonas: CreateLinkedinSellerPersonas,
) {
    log.debug(`Creating linkedin_seller_persona in database`, {
        linkedinSellerPersonas,
    });
    const supabase = createSupabaseServiceClient();

    const linkedinSellerPersonaData = linkedinSellerPersonaInsert.safeParse(
        linkedinSellerPersonas,
    );

    if (linkedinSellerPersonaData.error) {
        throw linkedinSellerPersonaData.error;
    }

    // Check if the seller persona already has a LinkedIn account associated
    const { data: existingPersonaAssociation, error: personaCheckError } =
        await supabase
            .from("linkedin_seller_personas")
            .select("*")
            .eq("seller_persona_id", linkedinSellerPersonas.personaId)
            .maybeSingle();

    if (personaCheckError) {
        throw personaCheckError;
    }

    if (existingPersonaAssociation) {
        throw new ApiError({
            message:
                "This seller persona is already associated with a LinkedIn account. A seller persona can only be linked to one LinkedIn account.",
            status: 400,
        });
    }

    const { error, data } = await supabase
        .from("linkedin_seller_personas")
        .insert({
            linkedin_account_id: linkedinSellerPersonas.linkedin_id,
            seller_persona_id: linkedinSellerPersonas.personaId,
        })
        .select();
    if (error) {
        throw error;
    }
    return data;
}

export async function updateLinkedinSellerPersona(
    linkedinSellerPersonas: UpdateLinkedinSellerPersonas,
) {
    log.debug(`Updating linkedin_seller_persona in database`, {
        linkedinSellerPersonas,
    });

    const supabase = createSupabaseServiceClient();

    // Check if the seller persona already has a different LinkedIn account associated
    const { data: existingPersonaAssociation, error: personaCheckError } =
        await supabase
            .from("linkedin_seller_personas")
            .select("*")
            .eq("seller_persona_id", linkedinSellerPersonas.personaId)
            .neq("linkedin_account_id", linkedinSellerPersonas.linkedin_id)
            .maybeSingle();

    if (personaCheckError) {
        throw personaCheckError;
    }

    if (existingPersonaAssociation) {
        throw new ApiError({
            message:
                "This seller persona is already associated with a different LinkedIn account. A seller persona can only be linked to one LinkedIn account.",
            status: 400,
        });
    }

    // Delete existing association if it exists
    const { error: deleteError } = await supabase
        .from("linkedin_seller_personas")
        .delete()
        .eq("seller_persona_id", linkedinSellerPersonas.personaId);

    if (deleteError) {
        throw deleteError;
    }

    // Insert new association
    const { error, data } = await supabase
        .from("linkedin_seller_personas")
        .insert({
            linkedin_account_id: linkedinSellerPersonas.linkedin_id,
            seller_persona_id: linkedinSellerPersonas.personaId,
        })
        .select();

    if (error) {
        throw error;
    }

    return data;
}

export async function getLinkedinAccountIds(sellerPersonaId: string) {
    const supabase = createSupabaseServiceClient();
    const { data, error } = await supabase
        .from("linkedin_seller_personas")
        .select("linkedin_account_id")
        .eq("seller_persona_id", sellerPersonaId);

    if (data === null) {
        return [];
    }

    if (error) {
        throw error;
    }

    const parsed = z.array(linkedinSellerPersonaGet).safeParse(data);
    if (parsed.error) {
        throw parsed.error;
    }

    return parsed.data;
}

export async function deleteLinkedinSellerPersona(personaId: string) {
    log.debug(`Deleting linkedin_seller_persona from database`, {
        personaId,
    });
    const supabase = createSupabaseServiceClient();

    const { error, data } = await supabase
        .from("linkedin_seller_personas")
        .delete()
        .eq("seller_persona_id", personaId)
        .select();

    if (error) {
        throw error;
    }
    return data;
}
