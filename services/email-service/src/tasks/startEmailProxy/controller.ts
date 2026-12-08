import { EmailProxyRow } from "@reachpilot-ai/db";
import {
    EC2Client,
    DescribeInstancesCommand,
    StartInstancesCommand,
    waitUntilInstanceRunning,
} from "@aws-sdk/client-ec2";
import config from "@/config";
import { getEmailProxyById, updateEmailProxy } from "./database";
import logger from "@/utils/log";
import { SocksClient, SocksClientOptions } from "socks";

async function checkProxyHealth(
    proxy: EmailProxyRow,
    log = logger,
): Promise<boolean> {
    if (!proxy.ip_address) {
        return false;
    }

    try {
        const socksOptions: SocksClientOptions = {
            proxy: {
                host: proxy.ip_address,
                port: config.emailProxy.SOCKS5_PORT,
                type: 5,
                userId: config.emailProxy.SOCKS5_USERNAME,
                password: config.emailProxy.SOCKS5_PASSWORD,
            },
            command: "connect",
            destination: {
                host: "google.com",
                port: 80,
            },
            timeout: 10000,
        };

        const info = await SocksClient.createConnection(socksOptions);
        info.socket.destroy();

        log.info("SOCKS proxy health check passed", {
            proxyId: proxy.id,
            ipAddress: proxy.ip_address,
        });

        return true;
    } catch (error) {
        log.warn("SOCKS proxy health check failed", {
            proxyId: proxy.id,
            ipAddress: proxy.ip_address,
            error: error instanceof Error ? error.message : String(error),
        });

        return false;
    }
}

export async function startStoppedEmailProxy(proxyId: string, log = logger) {
    try {
        log.debug("Starting email proxy process", { proxyId });

        const proxy = await getEmailProxyById(proxyId);

        if (!proxy) {
            log.error("Email proxy not found", { proxyId });
            return;
        }

        log.debug("Email proxy found", {
            proxyId: proxy.id,
            status: proxy.status,
            isRunning: proxy.is_running,
            hasInstanceId: !!proxy.ec2_instance_id,
            ipAddress: proxy.ip_address,
        });

        if (!proxy.ec2_instance_id) {
            log.warn("Email proxy has no EC2 instance ID", { proxyId });
            return;
        }

        const ec2 = new EC2Client({
            region: config.aws.REGION,
        });

        try {
            log.debug("Checking EC2 instance state", {
                proxyId: proxy.id,
                instanceId: proxy.ec2_instance_id,
            });

            const { Reservations } = await ec2.send(
                new DescribeInstancesCommand({
                    InstanceIds: [proxy.ec2_instance_id],
                }),
            );

            const instance = Reservations?.[0]?.Instances?.[0];
            if (!instance) {
                log.error(
                    "Instance not found in AWS - updating proxy as not running",
                    {
                        proxyId: proxy.id,
                        instanceId: proxy.ec2_instance_id,
                    },
                );
                await updateEmailProxy({
                    id: proxy.id,
                    is_running: false,
                });
                throw new Error("Instance not found in AWS");
            }

            const instanceState = instance.State?.Name;
            log.debug("EC2 instance current state", {
                proxyId: proxy.id,
                instanceId: proxy.ec2_instance_id,
                currentState: instanceState,
            });

            if (instanceState === "stopped") {
                log.info("Starting stopped EC2 instance for email proxy", {
                    proxyId: proxy.id,
                    instanceId: proxy.ec2_instance_id,
                });

                await ec2.send(
                    new StartInstancesCommand({
                        InstanceIds: [proxy.ec2_instance_id],
                    }),
                );

                log.debug(
                    "Start command sent, waiting for instance to be running",
                    {
                        proxyId: proxy.id,
                        instanceId: proxy.ec2_instance_id,
                    },
                );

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
                        InstanceIds: [proxy.ec2_instance_id],
                    },
                );

                log.info("EC2 instance started successfully", {
                    proxyId: proxy.id,
                    instanceId: proxy.ec2_instance_id,
                });
            } else if (instanceState === "running") {
                log.info("EC2 instance already running", {
                    proxyId: proxy.id,
                    instanceId: proxy.ec2_instance_id,
                });
            } else if (instanceState === "pending") {
                log.info("EC2 instance is starting, waiting...", {
                    proxyId: proxy.id,
                    instanceId: proxy.ec2_instance_id,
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
                        InstanceIds: [proxy.ec2_instance_id],
                    },
                );

                log.debug("Instance finished starting from pending state", {
                    proxyId: proxy.id,
                    instanceId: proxy.ec2_instance_id,
                });
            } else {
                log.error(
                    "Instance in unexpected state - marking as not running",
                    {
                        proxyId: proxy.id,
                        instanceId: proxy.ec2_instance_id,
                        unexpectedState: instanceState,
                    },
                );
                await updateEmailProxy({
                    id: proxy.id,
                    is_running: false,
                });
                throw new Error(
                    `Instance is in unexpected state: ${instanceState}`,
                );
            }

            log.debug("Waiting 10 seconds before starting health checks", {
                proxyId: proxy.id,
                instanceId: proxy.ec2_instance_id,
            });

            await new Promise((resolve) => setTimeout(resolve, 10000));

            log.debug("Starting health check process", {
                proxyId: proxy.id,
                instanceId: proxy.ec2_instance_id,
                ipAddress: proxy.ip_address,
            });

            const maxHealthCheckAttempts = 6;
            for (
                let attempt = 1;
                attempt <= maxHealthCheckAttempts;
                attempt++
            ) {
                log.debug("Performing health check attempt", {
                    proxyId: proxy.id,
                    instanceId: proxy.ec2_instance_id,
                    attempt,
                    maxAttempts: maxHealthCheckAttempts,
                });

                const isHealthy = await checkProxyHealth(proxy, log);

                if (isHealthy) {
                    log.info("Email proxy is healthy and ready", {
                        proxyId: proxy.id,
                        instanceId: proxy.ec2_instance_id,
                        attempt,
                    });

                    log.debug("Updating proxy status to running", {
                        proxyId: proxy.id,
                    });

                    await updateEmailProxy({
                        id: proxy.id,
                        is_running: true,
                    });

                    log.debug(
                        "Email proxy startup process completed successfully",
                        {
                            proxyId: proxy.id,
                        },
                    );

                    return;
                }

                if (attempt < maxHealthCheckAttempts) {
                    log.info("Health check failed, retrying...", {
                        proxyId: proxy.id,
                        instanceId: proxy.ec2_instance_id,
                        attempt,
                        maxAttempts: maxHealthCheckAttempts,
                    });

                    log.debug("Waiting 10 seconds before next health check", {
                        proxyId: proxy.id,
                        attempt,
                    });

                    await new Promise((resolve) => setTimeout(resolve, 10000));
                } else {
                    log.error("All health check attempts failed", {
                        proxyId: proxy.id,
                        instanceId: proxy.ec2_instance_id,
                        totalAttempts: maxHealthCheckAttempts,
                    });
                }
            }

            log.error("Health checks failed - marking proxy as not running", {
                proxyId: proxy.id,
                instanceId: proxy.ec2_instance_id,
            });

            await updateEmailProxy({
                id: proxy.id,
                is_running: false,
            });

            throw new Error(
                "Email proxy failed health checks after multiple attempts",
            );
        } catch (error) {
            log.error(
                "Error in EC2/health check process - marking proxy as not running",
                {
                    proxyId: proxy.id,
                    instanceId: proxy.ec2_instance_id,
                    error,
                },
            );

            await updateEmailProxy({
                id: proxy.id,
                is_running: false,
            });

            log.error("Failed to start and health check email proxy", {
                proxyId: proxy.id,
                instanceId: proxy.ec2_instance_id,
                error,
            });
            throw error;
        }
    } catch (error) {
        log.error("Error starting stopped email proxy", {
            proxyId,
            error,
        });
        throw error;
    }
}
