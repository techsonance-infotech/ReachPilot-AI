import {
    getEmailProxyById,
    updateEmailProxy,
} from "@/tasks/createEmailProxy/database";
import {
    EC2Client,
    DescribeAddressesCommand,
    DisassociateAddressCommand,
    ReleaseAddressCommand,
    AllocateAddressCommand,
    AssociateAddressCommand,
} from "@aws-sdk/client-ec2";
import config from "@/config";
import logger from "@/utils/log";
import { EmailProxyRow } from "@reachpilot-ai/db";

async function rotateElasticIP(proxy: EmailProxyRow, log = logger) {
    if (!proxy.ec2_instance_id || !proxy.ip_address) {
        throw new Error("Email proxy missing EC2 instance ID or IP address");
    }

    const ec2 = new EC2Client({ region: config.aws.REGION });

    try {
        const addrCmd = new DescribeAddressesCommand({
            PublicIps: [proxy.ip_address],
        });
        const { Addresses } = await ec2.send(addrCmd);
        const oldAddress = Addresses?.[0];

        if (!oldAddress?.AssociationId || !oldAddress?.AllocationId) {
            throw new Error(
                "Could not find Elastic IP association or allocation",
            );
        }

        await ec2.send(
            new DisassociateAddressCommand({
                AssociationId: oldAddress.AssociationId,
            }),
        );

        const allocateResult = await ec2.send(new AllocateAddressCommand({}));

        if (!allocateResult.PublicIp || !allocateResult.AllocationId) {
            throw new Error("Failed to allocate new Elastic IP");
        }

        await ec2.send(
            new AssociateAddressCommand({
                InstanceId: proxy.ec2_instance_id,
                AllocationId: allocateResult.AllocationId,
            }),
        );

        await ec2.send(
            new ReleaseAddressCommand({
                AllocationId: oldAddress.AllocationId,
            }),
        );

        await updateEmailProxy({
            id: proxy.id,
            ip_address: allocateResult.PublicIp,
            last_rotated_at: new Date().toISOString(),
        });

        return allocateResult.PublicIp;
    } catch (error) {
        log.error("Error rotating Elastic IP", {
            proxyId: proxy.id,
            instanceId: proxy.ec2_instance_id,
            oldIp: proxy.ip_address,
            error,
        });
        throw error;
    }
}

export async function rotateEmailProxy(emailProxyId: string, log = logger) {
    try {
        const proxy = await getEmailProxyById(emailProxyId);

        if (!proxy) {
            log.error("Email proxy not found", { emailProxyId });
            return;
        }

        await rotateElasticIP(proxy, log);
    } catch (error) {
        log.error("Error rotating email proxy", {
            emailProxyId,
            error,
        });
        throw error;
    }
}
