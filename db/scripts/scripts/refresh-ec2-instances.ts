import {
    EC2Client,
    DescribeAddressesCommand,
    DisassociateAddressCommand,
    TerminateInstancesCommand,
    RunInstancesCommand,
    AssociateAddressCommand,
    waitUntilInstanceRunning,
} from "@aws-sdk/client-ec2";
import { supabase } from "../api/supabase";
import { RunScriptOptions } from "../utils/run";

export const ENV = [
    "AWS_REGION",
    "AWS_ACCESS_KEY_ID",
    "AWS_SECRET_ACCESS_KEY",
    "AWS_EMAIL_PROXY_LAUNCH_TEMPLATE_ID",
] as const;

interface EmailProxy {
    id: string;
    ec2_instance_id: string;
    ip_address: string;
    workspace_id: string | null;
    status: string;
    created_at: string;
    updated_at: string;
    is_running: boolean;
    last_rotated_at: string | null;
}

interface ElasticIPInfo {
    publicIp: string;
    allocationId: string;
    associationId: string;
}

interface IPMapping {
    [instanceId: string]: ElasticIPInfo;
}

export default async function refreshEC2Instances({
    env,
}: RunScriptOptions<typeof ENV>) {
    const ec2 = new EC2Client({
        region: env.AWS_REGION,
        credentials: {
            accessKeyId: env.AWS_ACCESS_KEY_ID,
            secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
        },
    });

    async function getAllEmailProxiesWithInstances(): Promise<EmailProxy[]> {
        console.log(
            "📋 Getting all email proxies with EC2 instances from database...",
        );

        const { data: proxies, error } = await supabase
            .from("email_proxies")
            .select("*")
            .not("ec2_instance_id", "is", null)
            .not("ip_address", "is", null);

        if (error) {
            console.error("Error fetching email proxies:", error);
            throw error;
        }

        console.log(`Found ${proxies.length} email proxies with EC2 instances`);
        return proxies as EmailProxy[];
    }

    async function getInstanceElasticIPs(
        instanceIds: string[],
    ): Promise<IPMapping> {
        console.log("🔍 Getting Elastic IPs for instances...");

        const { Addresses } = await ec2.send(
            new DescribeAddressesCommand({
                Filters: [
                    {
                        Name: "instance-id",
                        Values: instanceIds,
                    },
                ],
            }),
        );

        const ipMapping: IPMapping = {};
        if (Addresses) {
            for (const address of Addresses) {
                if (
                    address.InstanceId &&
                    address.PublicIp &&
                    address.AllocationId &&
                    address.AssociationId
                ) {
                    ipMapping[address.InstanceId] = {
                        publicIp: address.PublicIp,
                        allocationId: address.AllocationId,
                        associationId: address.AssociationId,
                    };
                }
            }
        }

        console.log(
            `Found ${Object.keys(ipMapping).length} Elastic IPs associated with instances`,
        );
        return ipMapping;
    }

    async function disassociateElasticIPs(ipMapping: IPMapping): Promise<void> {
        console.log("🔌 Disassociating Elastic IPs from instances...");

        const disassociatePromises = Object.entries(ipMapping).map(
            async ([instanceId, ipInfo]) => {
                try {
                    await ec2.send(
                        new DisassociateAddressCommand({
                            AssociationId: ipInfo.associationId,
                        }),
                    );
                    console.log(
                        `✅ Disassociated IP ${ipInfo.publicIp} from instance ${instanceId}`,
                    );
                } catch (error: unknown) {
                    console.error(
                        `❌ Failed to disassociate IP ${ipInfo.publicIp} from instance ${instanceId}:`,
                        error instanceof Error ? error.message : String(error),
                    );
                    throw error;
                }
            },
        );

        await Promise.all(disassociatePromises);
        console.log("✅ All Elastic IPs disassociated");
    }

    async function terminateInstances(instanceIds: string[]): Promise<void> {
        console.log("🗑️ Terminating old EC2 instances...");

        try {
            await ec2.send(
                new TerminateInstancesCommand({
                    InstanceIds: instanceIds,
                }),
            );
            console.log(
                `✅ Initiated termination for ${instanceIds.length} instances`,
            );
        } catch (error: unknown) {
            console.error(
                "❌ Failed to terminate instances:",
                error instanceof Error ? error.message : String(error),
            );
            throw error;
        }
    }

    async function createNewInstance(): Promise<string> {
        console.log("🚀 Creating new EC2 instance...");

        try {
            const runResult = await ec2.send(
                new RunInstancesCommand({
                    LaunchTemplate: {
                        LaunchTemplateId:
                            env.AWS_EMAIL_PROXY_LAUNCH_TEMPLATE_ID,
                    },
                    MinCount: 1,
                    MaxCount: 1,
                }),
            );

            const instance = runResult.Instances?.[0];
            if (!instance || !instance.InstanceId) {
                throw new Error(
                    `Failed to launch EC2 instance: ${JSON.stringify(runResult)}`,
                );
            }

            const instanceId = instance.InstanceId;
            console.log(`✅ Created new instance: ${instanceId}`);

            console.log("⏳ Waiting for instance to be running...");
            await waitUntilInstanceRunning(
                {
                    client: ec2,
                    // @ts-expect-error waiter is a valid property but not in the type
                    waiter: {
                        delay: 15,
                        maxWaitTime: 600,
                    },
                },
                {
                    InstanceIds: [instanceId],
                },
            );

            console.log(`✅ Instance ${instanceId} is now running`);
            return instanceId;
        } catch (error: unknown) {
            console.error(
                "❌ Failed to create new instance:",
                error instanceof Error ? error.message : String(error),
            );
            throw error;
        }
    }

    async function associateElasticIP(
        instanceId: string,
        allocationId: string,
        publicIp: string,
    ): Promise<void> {
        console.log(
            `🔗 Associating IP ${publicIp} to instance ${instanceId}...`,
        );

        try {
            await ec2.send(
                new AssociateAddressCommand({
                    InstanceId: instanceId,
                    AllocationId: allocationId,
                }),
            );
            console.log(
                `✅ Associated IP ${publicIp} to instance ${instanceId}`,
            );
        } catch (error: unknown) {
            console.error(
                `❌ Failed to associate IP ${publicIp} to instance ${instanceId}:`,
                error instanceof Error ? error.message : String(error),
            );
            throw error;
        }
    }

    async function updateEmailProxyInDatabase(
        proxyId: string,
        newInstanceId: string,
    ): Promise<void> {
        console.log(
            `💾 Updating database for proxy ${proxyId} with new instance ${newInstanceId}...`,
        );

        try {
            const { error } = await supabase
                .from("email_proxies")
                .update({
                    ec2_instance_id: newInstanceId,
                    updated_at: new Date().toISOString(),
                })
                .eq("id", proxyId);

            if (error) {
                throw error;
            }

            console.log(`✅ Updated database for proxy ${proxyId}`);
        } catch (error: unknown) {
            console.error(
                `❌ Failed to update database for proxy ${proxyId}:`,
                error instanceof Error ? error.message : String(error),
            );
            throw error;
        }
    }

    try {
        console.log("🔄 Starting EC2 instance refresh process...");

        const emailProxies = await getAllEmailProxiesWithInstances();

        if (emailProxies.length === 0) {
            console.log(
                "ℹ️ No email proxies with EC2 instances found. Exiting.",
            );
            return;
        }

        const instanceIds = emailProxies
            .map((proxy) => proxy.ec2_instance_id)
            .filter(Boolean);
        const ipMapping = await getInstanceElasticIPs(instanceIds);

        await disassociateElasticIPs(ipMapping);

        await terminateInstances(instanceIds);

        for (const proxy of emailProxies) {
            const oldInstanceId = proxy.ec2_instance_id;
            const ipInfo = ipMapping[oldInstanceId];

            if (!ipInfo) {
                console.warn(
                    `⚠️ No Elastic IP found for instance ${oldInstanceId}, skipping proxy ${proxy.id}`,
                );
                continue;
            }

            console.log(
                `\n🔄 Processing proxy ${proxy.id} (old instance: ${oldInstanceId})...`,
            );

            const newInstanceId = await createNewInstance();

            await associateElasticIP(
                newInstanceId,
                ipInfo.allocationId,
                ipInfo.publicIp,
            );

            await updateEmailProxyInDatabase(proxy.id, newInstanceId);

            console.log(
                `✅ Successfully refreshed proxy ${proxy.id}: ${oldInstanceId} → ${newInstanceId}`,
            );
        }

        console.log("\n🎉 All EC2 instances have been successfully refreshed!");
    } catch (error: unknown) {
        console.error("💥 Error during EC2 instance refresh:", error);
        throw error;
    }
}
