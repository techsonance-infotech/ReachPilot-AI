import { EC2Client, StopInstancesCommand } from "@aws-sdk/client-ec2";
import config from "@/config";
import { getEmailProxyById, updateEmailProxy } from "./database";
import logger from "@/utils/log";

export async function stopEmailProxy(proxyId: string, log = logger) {
    try {
        const proxy = await getEmailProxyById(proxyId);

        if (!proxy) {
            log.error("Email proxy not found", { proxyId });
            return;
        }

        if (!proxy.ec2_instance_id) {
            log.warn("Email proxy has no EC2 instance ID", { proxyId });
            return;
        }

        const ec2 = new EC2Client({
            region: config.aws.REGION,
        });

        try {
            await ec2.send(
                new StopInstancesCommand({
                    InstanceIds: [proxy.ec2_instance_id],
                }),
            );

            await updateEmailProxy({
                id: proxy.id,
                is_running: false,
            });

            log.info("Stopped EC2 instance for email proxy", {
                proxyId: proxy.id,
                instanceId: proxy.ec2_instance_id,
            });
        } catch (error) {
            log.error("Failed to stop EC2 instance", {
                proxyId: proxy.id,
                instanceId: proxy.ec2_instance_id,
                error,
            });
            throw error;
        }
    } catch (error) {
        log.error("Error stopping email proxy", {
            proxyId,
            error,
        });
        throw error;
    }
}
