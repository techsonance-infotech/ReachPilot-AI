import { ApiError } from "@/common/models/api/ApiError";
import logger from "@/server/utils/log";
import { route } from "@/server/utils/routes";
import * as controller from "./controller";
import { uploadToS3 } from "@/server/services/aws-s3-upload";
import { getSession } from "@/server/utils/routes/session";
import { videoLandingPageSettingsUpdate } from "@reachpilot-ai/db";
import { z } from "zod";
import { createVideoLandingPageSettingsBody } from "@/common/models/api/video-landing-page-settings/types";

export const GET = route<never, never, { page?: number; limit?: number }>(
    {
        auth: "required",
        searchParams: z.object({
            page: z.coerce.number().min(1).optional(),
            limit: z.coerce.number().min(1).max(50).optional(),
        }),
    },
    async function ({ searchParams }) {
        const sessionResponse = await getSession({ auth: "required" }, {});
        const sessionData = await sessionResponse.json();

        if (!sessionData.workspace) {
            throw new ApiError({
                message: "Workspace not found",
                status: 404,
            });
        }

        const { page, limit } = searchParams;

        logger.info(
            `Fetching video landing page settings list for workspace: ${sessionData.workspace.id}, page: ${page}, limit: ${limit}`,
        );

        const settings = await controller.getAllVideoLandingPageSettings(
            sessionData.workspace.id,
            page,
            limit,
        );

        const transformedSettings = settings.data.map((setting) => ({
            id: setting.id,
            name: setting.name,
            call_to_action_url: setting.call_to_action_url,
            created_at: setting.created_at,
            updated_at: setting.updated_at,
        }));

        return {
            data: transformedSettings,
            pagination: {
                current_page: page,
                per_page: limit,
                total: settings.total,
            },
        };
    },
);

export const POST = route<typeof createVideoLandingPageSettingsBody>(
    {
        auth: "required",
        body: createVideoLandingPageSettingsBody,
    },
    async function ({ workspace, body }) {
        logger.info(
            `Creating new video landing page settings for workspace: ${workspace.id}`,
        );
        if (!workspace) {
            throw new ApiError({
                message: "Workspace not found",
                status: 404,
            });
        }
        const settings = await controller.createVideoLandingPageSettings({
            ...body,
            workspace_id: workspace.id,
        });
        return settings;
    },
);

export const videoLandingPageSettings = {
    GET: route<never, "id">(
        { auth: "required" },
        async function ({ params, workspace }) {
            logger.info(
                `Fetching video landing page settings for workspace: ${workspace.id}, id: ${params.id}`,
            );
            if (!workspace) {
                throw new ApiError({
                    message: "Workspace not found",
                    status: 404,
                });
            }
            const settings = await controller.getVideoLandingPageSettings(
                workspace.id,
                params.id,
            );
            if (!settings) {
                throw new ApiError({
                    message: "Video landing page settings not found",
                    status: 404,
                });
            }
            return settings;
        },
    ),

    PUT: route<typeof videoLandingPageSettingsUpdate, "id">(
        {
            auth: "required",
            roles: ["Owner", "Manager"],
            body: videoLandingPageSettingsUpdate,
        },
        async function ({ params, workspace, body }) {
            logger.info(
                `Updating video landing page settings for workspace: ${workspace.id}, id: ${params.id}`,
            );
            if (!workspace) {
                throw new ApiError({
                    message: "Workspace not found",
                    status: 404,
                });
            }
            const settings = await controller.updateVideoLandingPageSettings(
                workspace.id,
                params.id,
                body,
            );
            return settings;
        },
    ),

    DELETE: route<never, "id">(
        { auth: "required", roles: ["Owner", "Manager"] },
        async function ({ params, workspace }) {
            logger.info(
                `Deleting video landing page settings for workspace: ${workspace.id}, id: ${params.id}`,
            );
            if (!workspace) {
                throw new ApiError({
                    message: "Workspace not found",
                    status: 404,
                });
            }
            await controller.deleteVideoLandingPageSettings(
                workspace.id,
                params.id,
            );
            return { success: true };
        },
    ),
};

export const uploadImage = {
    POST: route(
        { auth: "required", roles: ["Owner", "Manager"] },
        async function ({ workspace }, { formData }) {
            logger.info(`Starting image upload for workspace: ${workspace.id}`);
            const form = await formData();
            const file = form.get("file");
            const imageType = form.get("imageType") as string;

            if (!file || !(file instanceof File)) {
                logger.warn(
                    `Upload attempt with invalid file, workspace: ${workspace.id}`,
                );
                throw new ApiError({
                    message: "Valid file object is required",
                    status: 400,
                });
            }

            if (!imageType) {
                logger.warn(
                    `Upload attempt with no imageType, workspace: ${workspace.id}`,
                );
                throw new ApiError({
                    status: 400,
                    message: "Image type is required",
                });
            }

            const acceptedTypes = {
                "image/png": "png",
                "image/jpeg": "jpg",
                "image/jpg": "jpg",
                "image/gif": "gif",
                "image/webp": "webp",
                "image/svg+xml": "svg",
            };

            const fileExtension =
                acceptedTypes[imageType as keyof typeof acceptedTypes];

            if (!fileExtension) {
                logger.warn(
                    `Unsupported file type for workspace: ${workspace.id}`,
                );
                throw new ApiError({
                    status: 400,
                    message: "Unsupported file type",
                });
            }

            const fileName = `${Date.now()}-${file.name}`;

            try {
                const { url } = await uploadToS3(workspace.id, file, fileName);
                logger.info(
                    `Successfully uploaded image to S3. Workspace: ${workspace.id}, URL: ${url}`,
                );
                return { url };
            } catch (error) {
                logger.error(
                    `Failed to upload file to S3. Workspace: ${workspace.id}`,
                    { error },
                );
                throw new ApiError({
                    status: 500,
                    message: "Failed to upload file",
                });
            }
        },
    ),
};
