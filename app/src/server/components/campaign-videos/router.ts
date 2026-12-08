import { ApiError } from "@/common/models/api/ApiError";
import {
    addClickedCampaignVideoEvent,
    addWatchedCampaignVideoEvent,
} from "@/server/components/campaign-videos/controller";
import {
    getCampaignVideo,
    getCampaignVideoWithoutContact,
    insertCampaignVideo,
    updateCampaignVideo,
} from "@/server/components/campaign-videos/database";
import { getCampaign } from "@/server/components/campaigns/database";
import { route } from "@/server/utils/routes";
import { campaignVideoInsert, campaignVideoUpdate } from "@reachpilot-ai/db";
import { z } from "zod";

export const campaignVideo = {
    GET: route<"id">({}, async function ({ params }) {
        const { id: campaignVideoId } = params;

        const campaignVideo = await getCampaignVideo(campaignVideoId);

        if (!campaignVideo) {
            throw new ApiError({
                status: 404,
                message: "Campaign not found",
            });
        }

        return campaignVideo;
    }),

    POST: route(
        {
            auth: "required",
            roles: ["Owner", "Manager"],
            body: campaignVideoInsert.extend({
                campaign_id: z.string(),
            }),
        },
        async function ({ body, workspace }) {
            const campaign = await getCampaign(workspace.id, body.campaign_id);
            if (!campaign) {
                throw new ApiError({
                    status: 404,
                    message: "Campaign not found",
                });
            }

            const campaignVideo = await insertCampaignVideo({
                ...body,
                workspace_id: workspace.id,
            });

            return campaignVideo;
        },
    ),

    PATCH: route<typeof campaignVideoUpdate, "id">(
        {
            auth: "required",
            roles: ["Owner", "Manager"],
            body: campaignVideoUpdate,
        },
        async function ({ body, workspace, params }) {
            const campaignVideo = await getCampaignVideoWithoutContact(
                params.id,
            );

            if (!campaignVideo) {
                throw new ApiError({
                    status: 404,
                    message: "Campaign video not found",
                });
            }

            if (campaignVideo.workspace_id !== workspace.id) {
                throw new ApiError({
                    status: 403,
                    message: "Campaign video not found",
                });
            }

            const updatedCampaignVideo = await updateCampaignVideo({
                ...body,
                workspace_id: campaignVideo.workspace_id,
                id: campaignVideo.id,
            });

            return updatedCampaignVideo;
        },
    ),

    click: {
        POST: route<"id">({}, async function ({ params }) {
            const { id: campaignVideoId } = params;

            addClickedCampaignVideoEvent(campaignVideoId);
        }),
    },

    watch: {
        POST: route<"id">({}, async function ({ params }) {
            const { id: campaignVideoId } = params;

            addWatchedCampaignVideoEvent(campaignVideoId);
        }),
    },
};
