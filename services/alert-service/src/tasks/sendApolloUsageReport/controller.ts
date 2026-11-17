import { getApolloUsageDataInTimeframe } from "./database";
import { sendEmailsToAdmins } from "@/services/mailgun";
import dayjs from "@/utils/dayjs";

interface UsageRow {
    workspace_id: string;
    workspace_name: string;
    campaign_id: string;
    campaign_name: string;
    service: string;
    endpoint: string;
    total_calls: string;
}

export async function sendApolloUsageReport() {
    const usageData = (await getApolloUsageDataInTimeframe()) as UsageRow[];

    if (usageData.length === 0) {
        return;
    }

    const totalCredits = usageData.reduce(
        (sum, row) => sum + parseInt(row.total_calls),
        0,
    );

    const endpointTotals = usageData.reduce(
        (acc, row) => {
            const key = `${row.service}_${row.endpoint}`;
            acc[key] = (acc[key] || 0) + parseInt(row.total_calls);
            return acc;
        },
        {} as Record<string, number>,
    );

    const endpointBreakdown = Object.entries(endpointTotals)
        .map(([key, count]) => {
            const endpoint = key.split("_")[1];
            const percentage = Math.round((count / totalCredits) * 100);
            return `${count} (${percentage}%) ${endpoint}`;
        })
        .join("; ");

    const currentMonth = dayjs().format("MMM/D");
    const subject = `Apollo usage: ${currentMonth} - ${totalCredits} credits used - ${endpointBreakdown}`;

    const workspaceGroups = usageData.reduce(
        (acc, row) => {
            const workspaceKey = `${row.workspace_name}_${row.workspace_id}`;
            if (!acc[workspaceKey]) {
                acc[workspaceKey] = {};
            }

            const campaignKey = `${row.campaign_name}_${row.campaign_id}`;
            if (!acc[workspaceKey][campaignKey]) {
                acc[workspaceKey][campaignKey] = {};
            }

            const endpointKey = `${row.service}_${row.endpoint}`;
            acc[workspaceKey][campaignKey][endpointKey] = parseInt(
                row.total_calls,
            );

            return acc;
        },
        {} as Record<string, Record<string, Record<string, number>>>,
    );

    let bodyText = "";

    Object.entries(workspaceGroups).forEach(([workspaceKey, campaigns]) => {
        const [workspaceName, workspaceId] = workspaceKey.split("_");
        bodyText += `${workspaceName}: ${workspaceId}\n`;

        Object.entries(campaigns).forEach(([campaignKey, endpoints]) => {
            const [campaignName, campaignId] = campaignKey.split("_");
            bodyText += `${campaignName} & ${campaignId}\n`;

            Object.entries(endpoints).forEach(([endpointKey, count]) => {
                const endpoint = endpointKey.split("_")[1];
                bodyText += `${count} ${endpoint}\n`;
            });

            bodyText += "\n";
        });

        bodyText += "\n";
    });

    await sendEmailsToAdmins({
        subject,
        bodyText,
        bodyHtml: bodyText.replace(/\n/g, "<br>"),
    });
}
