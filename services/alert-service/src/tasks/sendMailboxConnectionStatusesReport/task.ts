import { task } from "@/utils/tasks";
import { sendMailboxConnectionStatusesReport } from "@/tasks/sendMailboxConnectionStatusesReport/controller";

export const sendMailboxConnectionStatusesReportTask = task(
    {},
    async function () {
        await sendMailboxConnectionStatusesReport();
    },
);
