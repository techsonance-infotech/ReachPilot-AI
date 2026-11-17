import {
    EC2Client,
    DescribeInstancesCommand,
    DescribeAddressesCommand,
    DisassociateAddressCommand,
    TerminateInstancesCommand,
    ReleaseAddressCommand,
} from "@aws-sdk/client-ec2";
import { supabase } from "../api/supabase";
import { RunScriptOptions } from "../utils/run";

export const ENV = [
    "AWS_REGION",
    "AWS_ACCESS_KEY_ID",
    "AWS_SECRET_ACCESS_KEY",
] as const;

interface EmailProxy {
    id: string;
    ec2_instance_id: string | null;
    ip_address: string | null;
}

export default async function cleanupUnusedEC2({
    env,
}: RunScriptOptions<typeof ENV>) {
    const ec2 = new EC2Client({
        region: env.AWS_REGION,
        credentials: {
            accessKeyId: env.AWS_ACCESS_KEY_ID,
            secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
        },
    });

    async function getAllEmailProxies(): Promise<EmailProxy[]> {
        console.log("📋 Getting all email proxies from database...");

        const { data: proxies, error } = await supabase
            .from("email_proxies")
            .select("id, ec2_instance_id, ip_address");

        if (error) {
            console.error("Error fetching email proxies:", error);
            throw error;
        }

        console.log(`Found ${proxies.length} email proxies in database`);
        return proxies as EmailProxy[];
    }

    async function getAllEC2Instances(): Promise<string[]> {
        console.log("🔍 Getting all EC2 instances...");

        const { Reservations } = await ec2.send(
            new DescribeInstancesCommand({}),
        );

        const instanceIds: string[] = [];
        if (Reservations) {
            for (const reservation of Reservations) {
                if (reservation.Instances) {
                    for (const instance of reservation.Instances) {
                        if (
                            instance.InstanceId &&
                            instance.State?.Name !== "terminated" &&
                            instance.State?.Name !== "shutting-down"
                        ) {
                            instanceIds.push(instance.InstanceId);
                        }
                    }
                }
            }
        }

        console.log(`Found ${instanceIds.length} running EC2 instances`);
        return instanceIds;
    }

    async function getAllElasticIPs(): Promise<
        Array<{
            publicIp: string;
            allocationId: string;
            instanceId?: string;
            associationId?: string;
        }>
    > {
        console.log("🔍 Getting all Elastic IPs...");

        const { Addresses } = await ec2.send(new DescribeAddressesCommand({}));

        const elasticIPs: Array<{
            publicIp: string;
            allocationId: string;
            instanceId?: string;
            associationId?: string;
        }> = [];

        if (Addresses) {
            for (const address of Addresses) {
                if (address.PublicIp && address.AllocationId) {
                    elasticIPs.push({
                        publicIp: address.PublicIp,
                        allocationId: address.AllocationId,
                        instanceId: address.InstanceId,
                        associationId: address.AssociationId,
                    });
                }
            }
        }

        console.log(`Found ${elasticIPs.length} Elastic IPs`);
        return elasticIPs;
    }

    async function disassociateElasticIP(
        associationId: string,
        publicIp: string,
    ): Promise<void> {
        console.log(`🔌 Disassociating IP ${publicIp}...`);

        try {
            await ec2.send(
                new DisassociateAddressCommand({
                    AssociationId: associationId,
                }),
            );
            console.log(`✅ Disassociated IP ${publicIp}`);
        } catch (error: unknown) {
            if (
                error instanceof Error &&
                error.message === "InvalidAssociationID.NotFound"
            ) {
                console.log(`ℹ️ IP ${publicIp} already disassociated`);
            } else {
                throw error;
            }
        }
    }

    async function terminateInstance(instanceId: string): Promise<void> {
        console.log(`🗑️ Terminating instance ${instanceId}...`);

        await ec2.send(
            new TerminateInstancesCommand({
                InstanceIds: [instanceId],
            }),
        );

        console.log(`✅ Initiated termination for ${instanceId}`);
    }

    async function releaseElasticIP(
        allocationId: string,
        publicIp: string,
    ): Promise<void> {
        console.log(`🗑️ Releasing Elastic IP ${publicIp}...`);

        await ec2.send(
            new ReleaseAddressCommand({
                AllocationId: allocationId,
            }),
        );

        console.log(`✅ Released Elastic IP ${publicIp}`);
    }

    try {
        console.log("🧹 Starting cleanup of unused EC2 resources...");

        // Get all data
        const emailProxies = await getAllEmailProxies();
        const allInstanceIds = await getAllEC2Instances();
        const allElasticIPs = await getAllElasticIPs();

        // Extract used instance IDs and IP addresses from email proxies
        const usedInstanceIds = new Set(
            emailProxies
                .map((proxy) => proxy.ec2_instance_id)
                .filter((id): id is string => id !== null),
        );

        const usedIPAddresses = new Set(
            emailProxies
                .map((proxy) => proxy.ip_address)
                .filter((ip): ip is string => ip !== null),
        );

        console.log(`Used instance IDs: ${usedInstanceIds.size}`);
        console.log(`Used IP addresses: ${usedIPAddresses.size}`);

        // Find unused instances
        const unusedInstanceIds = allInstanceIds.filter(
            (instanceId) => !usedInstanceIds.has(instanceId),
        );

        console.log(`\n🔍 Found ${unusedInstanceIds.length} unused instances`);

        // Process unused instances
        for (const instanceId of unusedInstanceIds) {
            console.log(`\n🔄 Processing unused instance ${instanceId}...`);

            // Check if instance has an associated Elastic IP
            const associatedIP = allElasticIPs.find(
                (ip) => ip.instanceId === instanceId,
            );

            if (associatedIP && associatedIP.associationId) {
                await disassociateElasticIP(
                    associatedIP.associationId,
                    associatedIP.publicIp,
                );
            } else {
                console.log(
                    `ℹ️ Instance ${instanceId} has no associated Elastic IP`,
                );
            }

            await terminateInstance(instanceId);
        }

        // Find unused Elastic IPs
        const unusedElasticIPs = allElasticIPs.filter(
            (ip) => !usedIPAddresses.has(ip.publicIp),
        );

        console.log(`\n🔍 Found ${unusedElasticIPs.length} unused Elastic IPs`);

        // Process unused Elastic IPs
        for (const elasticIP of unusedElasticIPs) {
            console.log(
                `\n🔄 Processing unused Elastic IP ${elasticIP.publicIp}...`,
            );

            // Disassociate if still associated
            if (elasticIP.associationId) {
                await disassociateElasticIP(
                    elasticIP.associationId,
                    elasticIP.publicIp,
                );
            }

            // Release the Elastic IP
            await releaseElasticIP(elasticIP.allocationId, elasticIP.publicIp);
        }

        console.log("\n🎉 Cleanup completed successfully!");
        console.log(
            `✅ Terminated ${unusedInstanceIds.length} unused instances`,
        );
        console.log(
            `✅ Released ${unusedElasticIPs.length} unused Elastic IPs`,
        );
    } catch (error: unknown) {
        console.error(
            "💥 Error during cleanup:",
            error instanceof Error ? error.message : String(error),
        );
        throw error;
    }
}
