import apiClient from "@/client/services/api";
import {
    EmailMetricsBody,
    EmailMetricsResponse,
} from "@/common/models/api/emailMetrics/emailMetrics";

// FIXME: Move to query key factory
export async function fetchActivityCounts({
    queryKey,
}: {
    queryKey: string[];
}) {
    const [, startDate, endDate] = queryKey;
    const response = await apiClient.post<
        EmailMetricsResponse,
        EmailMetricsBody
    >("/activityCount", {
        startDate,
        endDate,
    });
    return response;
}
