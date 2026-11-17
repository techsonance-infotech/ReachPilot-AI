import { task } from "@/utils/tasks";
import { alertForLateCampaigns } from "@/tasks/alertForLateCampaigns/controller";

export const alertForLateCampaignsTask = task({}, async function () {
    await alertForLateCampaigns();
});
