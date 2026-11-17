import { task } from "@/utils/tasks";
import { alertForUnsentEmails } from "./controller";

export const alertForUnsentEmailsTask = task({}, async function () {
    await alertForUnsentEmails();
});
