import {
    GenerateSellerPersonaBody,
    SellerPersonaUpdateBody,
    CreateMailBoxSellerPersonas,
    CreateSellerPersonaWithMailboxBody,
    GenerateSellerPersonaResponse,
    CreateLinkedinSellerPersonas,
    UpdateLinkedinSellerPersonas,
    DeleteLinkedinSellerPersonas,
    GrabSellerPersonaProfilePicResponse,
    GrabSellerPersonaProfilePic,
} from "@/common/models/api/sellerPersonas/generate";
import { generateSellerPersonaTraits } from "@/server/services/llm";
import { createSellerPersona, updateSellerpersona } from "./database";
import * as db from "./database";
import { ApiError, HTTP_CODES } from "@/common/models/api/ApiError";
import { getPersonDetails } from "@/server/services/apollo";
import { WorkspaceRow } from "@reachpilot-ai/db";
import { EnrichedPerson } from "@/common/models/apollo";
import { getMailbox } from "@/server/components/mailboxes/database";

export async function generateSellerPersonaFromLLM(
    options: GenerateSellerPersonaBody,
): Promise<GenerateSellerPersonaResponse> {
    const sellerPersona = await generateSellerPersonaTraits(options);
    return {
        ...sellerPersona,
    };
}
export async function grabPersonaProfileImage(
    options: GrabSellerPersonaProfilePic,
): Promise<GrabSellerPersonaProfilePicResponse> {
    let person: EnrichedPerson | null = null;
    if (options.linkedin_url || options.email) {
        const personDetails = await getPersonDetails({
            people: [
                {
                    linkedin_url: options.linkedin_url || undefined,
                    email: options.email || undefined,
                },
            ],
        });

        person = personDetails[0] || null;
    }

    return person?.photo_url ?? null;
}

export async function insertSellerPersona(
    sellerPersonaWithMailboxBody: CreateSellerPersonaWithMailboxBody,
    workspace: WorkspaceRow,
) {
    const sellerPersona = await createSellerPersona(
        {
            ...sellerPersonaWithMailboxBody.createSellerPersonaBody,
            workspace_id: workspace.id,
        },
        sellerPersonaWithMailboxBody.mailbox_ids,
        sellerPersonaWithMailboxBody.linkedin_id,
    );

    return sellerPersona;
}

export async function updateSellerPersona(
    workspaceId: string,
    sellerPersona: SellerPersonaUpdateBody,
    personaId: string,
) {
    const dbSellerPersona = await db.getSellerPersona(workspaceId, personaId);

    if (!dbSellerPersona || dbSellerPersona.workspace_id !== workspaceId) {
        throw new ApiError({
            status: HTTP_CODES.HTTP_NOT_FOUND,
            message: "Sender persona not found for current workspace",
        });
    }

    const updatedSellerPersona = await updateSellerpersona({
        ...sellerPersona,
        id: dbSellerPersona.id,
        workspace_id: dbSellerPersona.workspace_id,
    });

    return updatedSellerPersona;
}

export async function createMailBoxSellerPersonas(
    workspace: WorkspaceRow,
    sellerPersonas: CreateMailBoxSellerPersonas,
) {
    const dbSellerPersona = await db.getSellerPersona(
        workspace.id,
        sellerPersonas.personaId,
    );

    if (!dbSellerPersona || dbSellerPersona.workspace_id !== workspace.id) {
        throw new ApiError({
            status: HTTP_CODES.HTTP_NOT_FOUND,
            message: "Sender persona not found for current user",
        });
    }

    for (const mailboxId of sellerPersonas.mailboxIds) {
        const mailbox = await getMailbox(workspace.id, mailboxId);
        if (!mailbox) {
            throw new ApiError({
                status: HTTP_CODES.HTTP_NOT_FOUND,
                message: "Mailbox not found",
            });
        }
    }

    const createMailboxSellerPersona =
        await db.createMailboxSellerPersona(sellerPersonas);
    return createMailboxSellerPersona;
}

export async function updateMailBoxSellerPersonas(
    workspace: WorkspaceRow,
    sellerPersonas: CreateMailBoxSellerPersonas,
) {
    const dbSellerPersona = await db.getSellerPersona(
        workspace.id,
        sellerPersonas.personaId,
    );

    if (!dbSellerPersona || dbSellerPersona.workspace_id !== workspace.id) {
        throw new ApiError({
            status: HTTP_CODES.HTTP_NOT_FOUND,
            message: "Sender persona not found for current user",
        });
    }

    for (const mailboxId of sellerPersonas.mailboxIds) {
        const mailbox = await getMailbox(workspace.id, mailboxId);
        if (!mailbox) {
            throw new ApiError({
                status: HTTP_CODES.HTTP_NOT_FOUND,
                message: "Mailbox not found",
            });
        }
    }

    const updateMailboxSellerPersona =
        await db.updateMailboxSellerPersona(sellerPersonas);
    return updateMailboxSellerPersona;
}

export async function createLinkedinSellerPersonas(
    workspace: WorkspaceRow,
    linkedinSellerPersonas: CreateLinkedinSellerPersonas,
) {
    const dbSellerPersona = await db.getSellerPersona(
        workspace.id,
        linkedinSellerPersonas.personaId,
    );

    if (!dbSellerPersona || dbSellerPersona.workspace_id !== workspace.id) {
        throw new ApiError({
            status: HTTP_CODES.HTTP_NOT_FOUND,
            message: "Sender persona not found for current user",
        });
    }

    const createLinkedinSellerPersona = await db.createLinkedinSellerPersona(
        linkedinSellerPersonas,
    );
    return createLinkedinSellerPersona;
}

export async function updateLinkedinSellerPersonas(
    workspace: WorkspaceRow,
    linkedinSellerPersonas: UpdateLinkedinSellerPersonas,
) {
    const dbSellerPersona = await db.getSellerPersona(
        workspace.id,
        linkedinSellerPersonas.personaId,
    );

    if (!dbSellerPersona || dbSellerPersona.workspace_id !== workspace.id) {
        throw new ApiError({
            status: HTTP_CODES.HTTP_NOT_FOUND,
            message: "Sender persona not found for current user",
        });
    }

    const updateLinkedinSellerPersona = await db.updateLinkedinSellerPersona(
        linkedinSellerPersonas,
    );
    return updateLinkedinSellerPersona;
}

export async function deleteLinkedinSellerPersonaRelation(
    workspace: WorkspaceRow,
    linkedinSellerPersonas: DeleteLinkedinSellerPersonas,
) {
    const dbSellerPersona = await db.getSellerPersona(
        workspace.id,
        linkedinSellerPersonas.personaId,
    );

    if (!dbSellerPersona || dbSellerPersona.workspace_id !== workspace.id) {
        throw new ApiError({
            status: HTTP_CODES.HTTP_NOT_FOUND,
            message: "Sender persona not found for current user",
        });
    }

    const deleteLinkedinSellerPersona = await db.deleteLinkedinSellerPersona(
        linkedinSellerPersonas.personaId,
    );
    return deleteLinkedinSellerPersona;
}

export async function getSellerPersonaCampaigns(
    workspace: WorkspaceRow,
    sellerPersonaId: string,
) {
    const sellerPersonaCampaigns = await db.getSellerPersonaCampaigns(
        workspace.id,
        sellerPersonaId,
    );
    return sellerPersonaCampaigns;
}
