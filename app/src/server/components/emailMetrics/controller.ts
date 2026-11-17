import { getEmailMetricsBetweenDates } from "@/server/components/emailMetrics/database";

export const handleGetActivityCounts = async (
    workspaceId: string,
    startDate: string,
    endDate: string,
) => {
    const data = await getEmailMetricsBetweenDates({
        workspaceId,
        timeframe: { startDate, endDate },
    });
    return data;
};
