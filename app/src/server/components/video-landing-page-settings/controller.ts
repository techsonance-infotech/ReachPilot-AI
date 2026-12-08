import { ApiError } from "@/common/models/api/ApiError";
import * as db from "./database";
import {
    VideoLandingPageSettingsInsert,
    VideoLandingPageSettingsRow,
    VideoLandingPageSettingsUpdate,
} from "@reachpilot-ai/db";

export async function getVideoLandingPageSettings(
    workspaceId: string,
    id: string,
): Promise<VideoLandingPageSettingsRow> {
    const settings = await db.getVideoLandingPageSettings(workspaceId, id);

    if (!settings) {
        throw new ApiError({
            status: 404,
            message: "Video landing page settings not found",
        });
    }

    return settings;
}

export async function getAllVideoLandingPageSettings(
    workspaceId: string,
    page?: number,
    limit?: number,
): Promise<{ data: VideoLandingPageSettingsRow[]; total: number }> {
    return db.getAllVideoLandingPageSettings(workspaceId, page, limit);
}

export async function createVideoLandingPageSettings(
    settings: VideoLandingPageSettingsInsert,
): Promise<VideoLandingPageSettingsRow> {
    return db.insertVideoLandingPageSettings(settings);
}

export async function updateVideoLandingPageSettings(
    workspaceId: string,
    id: string,
    settings: VideoLandingPageSettingsUpdate,
): Promise<VideoLandingPageSettingsRow> {
    const existingSettings = await db.getVideoLandingPageSettings(
        workspaceId,
        id,
    );

    if (!existingSettings) {
        throw new ApiError({
            status: 404,
            message: "Video landing page settings not found",
        });
    }

    return db.updateVideoLandingPageSettings({
        ...settings,
        id,
        workspace_id: workspaceId,
    });
}

export async function deleteVideoLandingPageSettings(
    workspaceId: string,
    id: string,
): Promise<void> {
    const existingSettings = await db.getVideoLandingPageSettings(
        workspaceId,
        id,
    );

    if (!existingSettings) {
        throw new ApiError({
            status: 404,
            message: "Video landing page settings not found",
        });
    }

    await db.deleteVideoLandingPageSettings(workspaceId, id);
}
