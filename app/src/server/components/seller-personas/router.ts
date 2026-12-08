import {
    generateSellerPersonaBody,
    sellerPersonaUpdateBody,
    createMailBoxSellerPersonas,
    createSellerPersonaWithMailboxBody,
    updateMailBoxSellerPersonas,
    createLinkedinSellerPersonas,
    updateLinkedinSellerPersonas,
    deleteLinkedinSellerPersonas,
    getSellerPersonaProfilePicBody,
    sellerPersonaProfilePicResponse,
} from "@/common/models/api/sellerPersonas/generate";
import { genericStatus, sellerPersonaRow } from "@reachpilot-ai/db";
import {
    getAllSellerPersonas,
    getAllMailboxIdsForSellerPersona,
} from "@/server/components/seller-personas/database";
import { route } from "@/server/utils/routes";
import * as controller from "./controller";
import * as db from "./database";
import { getSellerPersona } from "./database";
import { ApiError } from "@/common/models/api/ApiError";
import { getCampaign } from "@/server/components/campaigns/database";
import { regenerateEmailsForCampaign } from "@/server/components/campaigns/controller";
import { updateCampaignMetadataPath } from "@/server/components/campaigns/database";
import log from "@/server/utils/log";

export const GET = route(
    {
        auth: "required",
    },
    async function ({ workspace }) {
        const sellerPersonas = await getAllSellerPersonas(workspace.id);

        return sellerPersonas;
    },
);

export const sellerPersona = {
    GET: route<never, "personaId">(
        {
            auth: "required",
        },
        async function ({ workspace, params }) {
            const { personaId } = params;
            const sellerPersona = await getSellerPersona(
                workspace.id,
                personaId,
            );

            return sellerPersona;
        },
    ),

    PATCH: route<typeof sellerPersonaUpdateBody, "personaId">(
        {
            auth: "required",
            roles: ["Owner", "Manager"],
            body: sellerPersonaUpdateBody,
        },
        async function ({ workspace, body, params }) {
            const sellerPersonas = await controller.updateSellerPersona(
                workspace.id,
                body,
                params.personaId,
            );

            // Check if this seller persona is being used in any campaigns
            const campaignSellerPersonas = await db.getSellerPersonaCampaigns(
                workspace.id,
                params.personaId,
            );

            // If seller persona is used in campaigns, regenerate emails for those campaigns
            if (campaignSellerPersonas.length > 0) {
                const campaignIds = campaignSellerPersonas.map(
                    (campaign) => campaign.campaign_id,
                );

                // Regenerate emails for each campaign asynchronously to avoid blocking the request
                // We're not awaiting this to ensure the response is fast
                (async () => {
                    try {
                        // Set all campaigns to loading state first
                        for (const campaignId of campaignIds) {
                            await updateCampaignMetadataPath(
                                campaignId,
                                "wizard.steps.emails",
                                {
                                    status: genericStatus.Values.Loading,
                                },
                            );
                        }

                        // Process each campaign sequentially to avoid overloading resources
                        for (const campaignId of campaignIds) {
                            try {
                                await regenerateEmailsForCampaign({
                                    campaignId,
                                    workspaceId: workspace.id,
                                });
                            } catch (error) {
                                log.error(
                                    "Failed to regenerate emails for campaign",
                                    {
                                        error,
                                        campaignId,
                                    },
                                );

                                await updateCampaignMetadataPath(
                                    campaignId,
                                    "wizard.steps.emails",
                                    {
                                        status: genericStatus.Values.Error,
                                    },
                                );
                            }
                        }
                    } catch (error) {
                        log.error("Failed to regenerate emails for campaigns", {
                            error,
                            sellerPersonaId: params.personaId,
                            campaignIds,
                        });
                    }
                })();
            }

            return sellerPersonas;
        },
    ),
    DELETE: route<never, "personaId">(
        {
            auth: "required",
            roles: ["Owner", "Manager"],
        },
        async function ({ workspace, params }) {
            const { personaId } = params;
            const sellerPersona = await db.getSellerPersona(
                workspace.id,
                personaId,
            );
            const campaignSellerPersonas = await db.getSellerPersonaCampaigns(
                workspace.id,
                personaId,
            );
            const campaigns = await Promise.all(
                campaignSellerPersonas.map(async (campaign) => {
                    return getCampaign(workspace.id, campaign.campaign_id);
                }),
            );
            if (campaigns.length > 0) {
                throw new ApiError({
                    status: 400,
                    message: `Couldn't delete the sender persona because the sender persona you're trying to delete is currently being used in the following campaigns:\n${campaigns
                        .filter((campaign) => campaign !== null)
                        .map((campaign) => campaign && campaign.name)
                        .join("\n")}`,
                });
            }

            if (!sellerPersona) {
                throw new ApiError({
                    status: 404,
                    message: "Sender persona not found",
                });
            }

            return db.deleteSellerPersona(workspace.id, personaId);
        },
    ),
};

export const POST = route(
    {
        auth: "required",
        roles: ["Owner", "Manager"],
        body: createSellerPersonaWithMailboxBody,
        response: sellerPersonaRow,
    },
    async function ({ body, workspace }) {
        const sellerPersonas = await controller.insertSellerPersona(
            body,
            workspace,
        );

        return sellerPersonas;
    },
);

export const generate = {
    POST: route(
        {
            auth: "required",
            body: generateSellerPersonaBody,
            response: sellerPersonaRow,
        },
        async ({ body }) => {
            return controller.generateSellerPersonaFromLLM(body);
        },
    ),
};
export const profilePic = {
    POST: route(
        {
            auth: "required",
            body: getSellerPersonaProfilePicBody,
            response: sellerPersonaProfilePicResponse,
        },
        async ({ body }) => {
            return controller.grabPersonaProfileImage(body);
        },
    ),
};

export const mailboxSellerPersonas = {
    GET: route<never, "personaId">(
        {
            auth: "required",
        },
        async function ({ params }) {
            const { personaId } = params;
            const mailBoxIds =
                await getAllMailboxIdsForSellerPersona(personaId);

            return mailBoxIds;
        },
    ),
    POST: route(
        {
            auth: "required",
            body: createMailBoxSellerPersonas,
        },
        async function ({ body, workspace }) {
            return controller.createMailBoxSellerPersonas(workspace, body);
        },
    ),
    PUT: route(
        {
            auth: "required",
            body: updateMailBoxSellerPersonas,
        },
        async function ({ body, workspace }) {
            return controller.updateMailBoxSellerPersonas(workspace, body);
        },
    ),
};

export const linkedinSellerPersonas = {
    POST: route(
        {
            auth: "required",
            body: createLinkedinSellerPersonas,
        },
        async function ({ body, workspace }) {
            return controller.createLinkedinSellerPersonas(workspace, body);
        },
    ),
    PUT: route(
        {
            auth: "required",
            body: updateLinkedinSellerPersonas,
        },
        async function ({ body, workspace }) {
            return controller.updateLinkedinSellerPersonas(workspace, body);
        },
    ),
    DELETE: route(
        {
            auth: "required",
            body: deleteLinkedinSellerPersonas,
        },
        async function ({ body, workspace }) {
            return controller.deleteLinkedinSellerPersonaRelation(
                workspace,
                body,
            );
        },
    ),
};

export const sellerPersonaCampaign = {
    GET: route<never, "sellerPersonaId">(
        {
            auth: "required",
        },
        async function ({ workspace, params }) {
            return controller.getSellerPersonaCampaigns(
                workspace,
                params.sellerPersonaId,
            );
        },
    ),
};
