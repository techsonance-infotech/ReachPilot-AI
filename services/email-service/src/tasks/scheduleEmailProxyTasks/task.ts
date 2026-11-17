import { task } from "@/utils/tasks";
import {
    getAllPendingEmailProxies,
    getAllInactiveEmailProxies,
    getAllPausedEmailProxies,
    getEmailProxiesWithHighBounceRate,
} from "@/tasks/createEmailProxy/database";
import {
    scheduleCreateEmailProxyJobs,
    schedulePauseEmailProxyJobs,
    scheduleRotateEmailProxyJobs,
    scheduleStartEmailProxyJobs,
} from "./controller";

export const scheduleEmailProxyTasks = task({}, async function () {
    const pendingProxies = await getAllPendingEmailProxies();
    await scheduleCreateEmailProxyJobs(pendingProxies);

    const inactiveProxies = await getAllInactiveEmailProxies();
    await schedulePauseEmailProxyJobs(inactiveProxies);

    const pausedProxies = await getAllPausedEmailProxies();
    await scheduleStartEmailProxyJobs(pausedProxies);

    const bouncedProxies = await getEmailProxiesWithHighBounceRate();
    await scheduleRotateEmailProxyJobs(bouncedProxies);
});
