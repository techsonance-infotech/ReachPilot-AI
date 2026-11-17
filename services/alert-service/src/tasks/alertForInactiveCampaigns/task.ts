import { task } from "@/utils/tasks";
import { alertForInactiveCampaigns } from "./controller";

export const alertForInactiveCampaignsTask = task({}, async function () {
    await alertForInactiveCampaigns();
});
