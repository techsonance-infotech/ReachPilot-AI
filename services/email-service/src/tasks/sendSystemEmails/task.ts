import { sendSystemEmails } from "@/tasks/sendSystemEmails/controller";
import { task } from "@/utils/tasks";

export const sendSystemEmailsTask = task({}, async function (_, { logger }) {
    await sendSystemEmails(logger);
});
