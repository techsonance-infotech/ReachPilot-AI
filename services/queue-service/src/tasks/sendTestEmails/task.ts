import { task } from "@/utils/tasks";
import { processPendingTestEmailRequests } from "./controller";

export const sendTestEmailsTask = task({}, async function () {
    await processPendingTestEmailRequests();
});
