import { createWorkerUtils } from "@/services/graphile";
import { GraphileTasks } from "@/services/graphile/tasks";
import { EmailProxyRow } from "@reachpilot-ai/db";

export async function scheduleCreateEmailProxyJobs(proxies: EmailProxyRow[]) {
    const workerUtils = await createWorkerUtils();

    return Promise.all(
        proxies.map((proxy) =>
            workerUtils.addJob(
                GraphileTasks.CreateEmailProxy,
                {
                    proxyId: proxy.id,
                },
                {
                    jobKey: `${GraphileTasks.CreateEmailProxy}-${proxy.id}`,
                    jobKeyMode: "unsafe_dedupe",
                },
            ),
        ),
    );
}

export async function schedulePauseEmailProxyJobs(proxies: EmailProxyRow[]) {
    const workerUtils = await createWorkerUtils();

    return Promise.all(
        proxies.map((proxy) =>
            workerUtils.addJob(
                GraphileTasks.StopEmailProxy,
                {
                    proxyId: proxy.id,
                },
                {
                    jobKey: `${GraphileTasks.StopEmailProxy}-${proxy.id}`,
                    jobKeyMode: "unsafe_dedupe",
                },
            ),
        ),
    );
}

export async function scheduleStartEmailProxyJobs(proxies: EmailProxyRow[]) {
    const workerUtils = await createWorkerUtils();

    return Promise.all(
        proxies.map((proxy) =>
            workerUtils.addJob(
                GraphileTasks.StartEmailProxy,
                {
                    proxyId: proxy.id,
                },
                {
                    jobKey: `${GraphileTasks.StartEmailProxy}-${proxy.id}`,
                    jobKeyMode: "unsafe_dedupe",
                },
            ),
        ),
    );
}

export async function scheduleRotateEmailProxyJobs(
    proxies: Pick<EmailProxyRow, "id">[],
) {
    const workerUtils = await createWorkerUtils();

    return Promise.all(
        proxies.map((proxy) =>
            workerUtils.addJob(
                GraphileTasks.RotateEmailProxy,
                { proxyId: proxy.id },
                {
                    jobKey: `${GraphileTasks.RotateEmailProxy}-${proxy.id}`,
                    jobKeyMode: "unsafe_dedupe",
                },
            ),
        ),
    );
}
