import pg from "@/services/db";
import dayjs from "@/utils/dayjs";

export async function getApolloUsageDataInTimeframe(
    startTime = dayjs().startOf("day").toISOString(),
    endTime = dayjs().endOf("day").toISOString(),
) {
    return pg("third_party_service_usages as tpsu")
        .join("campaigns as c", "c.id", "tpsu.campaign_id")
        .join("workspaces as w", "w.id", "c.workspace_id")
        .where("tpsu.service", "Apollo")
        .whereBetween("tpsu.timestamp", [startTime, endTime])
        .select([
            "w.id as workspace_id",
            "w.name as workspace_name",
            "c.id as campaign_id",
            "c.name as campaign_name",
            "tpsu.service",
            "tpsu.endpoint",
            pg.raw("SUM(tpsu.call_count) as total_calls"),
        ])
        .groupBy([
            "w.id",
            "w.name",
            "c.id",
            "c.name",
            "tpsu.service",
            "tpsu.endpoint",
        ])
        .having(pg.raw("SUM(tpsu.call_count) > 0"))
        .orderBy(["w.name", "c.name", "tpsu.service", "tpsu.endpoint"]);
}
