import { route } from "@/server/utils/routes";
import { getCustomVideo } from "./database";
import { ApiError } from "@/common/models/api/ApiError";

export const customVideo = {
    GET: route<"id">({}, async function ({ params }) {
        const { id: customVideoId } = params;

        const isValidId =
            /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
                customVideoId,
            );
        if (!isValidId) {
            throw new ApiError({
                status: 400,
                message: "Invalid ID",
            });
        }

        const customVideo = await getCustomVideo(customVideoId);

        if (!customVideo) {
            throw new ApiError({
                status: 404,
                message: "Custom video not found",
            });
        }

        return customVideo;
    }),
};
