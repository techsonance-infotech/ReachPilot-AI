import { route } from "@/server/utils/routes";
import * as controller from "./controller";
import { emailMetricsBody } from "@/common/models/api/emailMetrics/emailMetrics";

export const activityCount = {
    POST: route<typeof emailMetricsBody>(
        {
            auth: "required",
            body: emailMetricsBody,
        },
        async ({ workspace, body }) => {
            const { startDate, endDate } = body;
            return controller.handleGetActivityCounts(
                workspace.id,
                startDate,
                endDate,
            );
        },
    ),
};
