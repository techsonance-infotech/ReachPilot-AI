import { MailboxRow, EmailProxyRow, emailProxyStatus } from "@reachpilot-ai/db";
import {
    EC2Client,
    RunInstancesCommand,
    AllocateAddressCommand,
    AssociateAddressCommand,
    waitUntilInstanceRunning,
    DescribeInstancesCommand,
    DescribeAddressesCommand,
} from "@aws-sdk/client-ec2";
import config from "@/config";
import {
    findAvailableSharedProxy,
    getEmailProxyById,
    updateEmailProxy,
} from "./database";
import { updateMailbox } from "../syncEmails/database";
import logger from "@/utils/log";

export async function assignAvailableEmailProxyToMailbox(
    mailbox: MailboxRow,
    log = logger,
) {
    try {
        const proxy = await findAvailableSharedProxy();

        await updateMailbox({
            id: mailbox.id,
            email_proxy_id: proxy.id,
        });
        if (proxy.status !== emailProxyStatus.Values.Active) {
            return;
        }
        return getEmailProxyById(proxy.id);
    } catch (error) {
        log.error("Error assigning available email proxy to mailbox", {
            error,
            mailbox,
        });
        throw error;
    }
}

export async function createEmailProxy(
    emailProxy: EmailProxyRow,
    log = logger,
) {
    try {
        await updateEmailProxy({
            id: emailProxy.id,
            status: emailProxyStatus.Values.Creating,
        });

        const ec2 = new EC2Client({
            region: config.aws.REGION,
        });

        if (emailProxy.ec2_instance_id) {
            const { Reservations } = await ec2.send(
                new DescribeInstancesCommand({
                    InstanceIds: [emailProxy.ec2_instance_id],
                }),
            );
            const instance = Reservations?.[0]?.Instances?.[0];

            if (!instance) {
                await updateEmailProxy({
                    id: emailProxy.id,
                    status: emailProxyStatus.Values.Failed,
                });
                throw new Error(
                    "Instance not found in AWS, marking as failed.",
                );
            }

            if (instance.PublicIpAddress) {
                await updateEmailProxy({
                    id: emailProxy.id,
                    ip_address: instance.PublicIpAddress,
                    status: emailProxyStatus.Values.Active,
                });
            } else {
                await updateEmailProxy({
                    id: emailProxy.id,
                    status: emailProxyStatus.Values.Failed,
                });
                throw new Error(
                    "Instance has no public IP address, marking as failed.",
                );
            }
        } else {
            const runResult = await ec2.send(
                new RunInstancesCommand({
                    LaunchTemplate: {
                        LaunchTemplateId:
                            config.aws.EMAIL_PROXY_LAUNCH_TEMPLATE_ID,
                    },
                    MinCount: 1,
                    MaxCount: 1,
                }),
            );
            const instance = runResult.Instances?.[0];
            if (!instance || !instance.InstanceId) {
                log.error("Failed to launch EC2 instance", {
                    result: runResult,
                });
                throw new Error(
                    `Failed to launch EC2 instance: ${JSON.stringify(runResult)}`,
                );
            }
            const instanceId = instance.InstanceId;

            await updateEmailProxy({
                id: emailProxy.id,
                ec2_instance_id: instanceId,
            });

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

            const { Addresses } = await ec2.send(
                new DescribeAddressesCommand({
                    Filters: [{ Name: "instance-id", Values: [instanceId] }],
                }),
            );
            let eip = Addresses?.[0];

            if (!eip) {
                try {
                    const allocResult = await ec2.send(
                        new AllocateAddressCommand({ Domain: "vpc" }),
                    );
                    if (!allocResult.AllocationId || !allocResult.PublicIp) {
                        throw new Error("Failed to allocate Elastic IP");
                    }
                    await ec2.send(
                        new AssociateAddressCommand({
                            InstanceId: instanceId,
                            AllocationId: allocResult.AllocationId,
                        }),
                    );
                    eip = { PublicIp: allocResult.PublicIp };
                } catch (error: unknown) {
                    if (
                        error instanceof Error &&
                        error.name === "AddressLimitExceeded"
                    ) {
                        await updateEmailProxy({
                            id: emailProxy.id,
                            status: emailProxyStatus.Values.Failed,
                        });
                        log.error("AWS Elastic IP limit exceeded", { error });
                    }
                    throw error;
                }
            }

            await updateEmailProxy({
                id: emailProxy.id,
                ip_address: eip.PublicIp,
                status: emailProxyStatus.Values.Active,
            });

            return emailProxy;
        }
    } catch (error) {
        log.error("Error creating email proxy", {
            error,
            emailProxy,
        });

        throw error;
    }
}
