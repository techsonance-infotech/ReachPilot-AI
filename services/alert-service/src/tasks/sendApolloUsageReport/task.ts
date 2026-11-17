import { task } from "@/utils/tasks";
import { sendApolloUsageReport } from "./controller";

export const sendApolloUsageReportTask = task({}, async function () {
    await sendApolloUsageReport();
});
