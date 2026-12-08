import { supabase } from "../api/supabase";
import { MailboxInsert } from "../../src/models/db/mailboxes";
import { WorkspaceRow } from "../../src/models/db/workspaces";
import axios from "axios";
import aesjs from "aes-js";
import { RunScriptOptions } from "../utils/run";

// Email of the owner of the workspace
// NOTE: This has to be an existing user (someone already signed up in the app)
const workspaceOwnerEmail = "hello@reachpilot.ai".trim();

// Name of the workspace to be created
// NOTE: If an existing workspace name is used, it will be used instead of creating a new one
const workspaceName = "My Workspace".trim();

const imapHost = "mail.privateemail.com".trim();
const imapPort = 993;
const smtpHost = "mail.privateemail.com".trim();
const smtpPort = 465;

// All emails that will be added to the workspace and to start warming up
const emails = ["example@email.com"].map((email) => email.trim());

export const ENV = [
    "LEADWARM_API_KEY",
    "EMAIL_PASSWORD",
    "AES_SECRET",
] as const;

/**
 * This script:
 * - Uses an existing workspace if it exists, otherwise creates a new one
 * - Adds mailboxes to that workspace
 * - Starts warmup for those mailboxes
 */
export default async function setupWorkspace({
    env,
}: RunScriptOptions<typeof ENV>) {
    console.log(`Searching for user ${workspaceOwnerEmail}`);
    const { data, error } = await supabase.auth.admin.listUsers({
        perPage: 100000,
    });
    if (error) {
        console.error("Error fetching users");
        console.error(error);

        return;
    }

    const user = data.users.find((user) => user.email === workspaceOwnerEmail);

    if (!user) {
        console.error(
            `User ${workspaceOwnerEmail} not found. Make sure they've signed into the app at least once to be registered`,
        );
        return;
    }

    let workspace: WorkspaceRow | null = null;

    console.log(`Searching for workspace ${workspaceName}`);
    const { data: existingWorkspace, error: existingWorkspaceError } =
        await supabase
            .from("workspaces")
            .select("*")
            .eq("name", workspaceName)
            .eq("owner_id", user.id)
            .maybeSingle();
    if (existingWorkspaceError) {
        console.error("Error fetching workspace");
        console.error(existingWorkspaceError);
        return;
    }

    if (existingWorkspace) {
        console.log(`Using existing workspace ${workspaceName}`);
        workspace = existingWorkspace;
    } else {
        console.log(`Creating new workspace ${workspaceName}`);
        const { data: workspaceData, error: workspaceError } = await supabase
            .from("workspaces")
            .insert({
                name: workspaceName,
                owner_id: user.id,
            })
            .select()
            .single();

        if (workspaceError) {
            console.error("Error creating workspace");
            console.error(workspaceError);
            return;
        }

        workspace = workspaceData;
    }

    const workspaceId = workspace.id;

    console.log(`Creating mailboxes for workspace ${workspaceName}`);
    const { error: mailboxesError } = await supabase.from("mailboxes").upsert(
        emails.map<MailboxInsert>((email) => ({
            imap_username: email,
            imap_password: encrypt(env.EMAIL_PASSWORD, env.AES_SECRET),
            provider: "custom",
            imap_host: imapHost,
            imap_port: imapPort,
            smtp_host: smtpHost,
            smtp_port: smtpPort,
            workspace_id: workspaceId,
            email,
            smtp_username: email,
            smtp_password: encrypt(env.EMAIL_PASSWORD, env.AES_SECRET),
            status: "Connected",
        })),
        {
            onConflict: "email",
        },
    );
    if (mailboxesError) {
        console.error("Error creating mailboxes");
        console.error(mailboxesError);
        return;
    }

    const { data: mailboxesData, error: fetchMailboxesError } = await supabase
        .from("mailboxes")
        .select("*")
        .eq("workspace_id", workspaceId)
        .in("email", emails);

    if (fetchMailboxesError) {
        console.error("Error fetching mailboxes");
        console.error(fetchMailboxesError);
        return;
    }

    // Warmup
    console.log(`Starting warmup for ${mailboxesData.length} mailboxes`);
    for (const mailbox of mailboxesData) {
        try {
            console.log(`Starting warmup for ${mailbox.email}`);
            const response = await axios.post(
                "https://partners.leadwarm.ai/api/v1/emails",
                {
                    email: mailbox.email,
                    pass: env.EMAIL_PASSWORD,
                    smtp_domain: smtpHost,
                    smtp_port: smtpPort,
                    smtp_tls: true, // Assuming TLS is used for SMTP
                    imap_domain: imapHost,
                    imap_port: imapPort,
                    imap_tls: true, // Assuming TLS is used for IMAP
                },
                {
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${env.LEADWARM_API_KEY}`,
                    },
                },
            );

            const responseData = response.data as { id: string };

            await axios.patch(
                `https://partners.leadwarm.ai/api/v1/emails/${responseData.id}`,
                {
                    sending_increase: 5,
                    sending_limit: 100,
                },
                {
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${env.LEADWARM_API_KEY}`,
                    },
                },
            );

            const { error: updateError } = await supabase
                .from("mailboxes")
                .update({
                    leadwarm_email_id: responseData.id,
                })
                .eq("id", mailbox.id);
            if (updateError) {
                console.error("Error updating mailbox");
                console.error(updateError);
            }
            console.log(`Started warmup for ${mailbox.email}`);
        } catch (error) {
            // If the error is that the email is already added, fetch the email id from the leadwarm api
            if (error.response?.data?.error === "Email Already Added") {
                console.log(
                    `Email ${mailbox.email} already added to warmup, fetching email id`,
                );
                const response = await axios.get(
                    "https://partners.leadwarm.ai/api/v1/emails",
                    {
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${env.LEADWARM_API_KEY}`,
                        },
                    },
                );

                const responseData = response.data as {
                    data: {
                        id: string;
                        email: string;
                    }[];
                };

                const emailId = responseData.data.find(
                    (e) => e.email === mailbox.email,
                )?.id;

                if (emailId) {
                    await supabase
                        .from("mailboxes")
                        .update({
                            leadwarm_email_id: emailId,
                        })
                        .eq("id", mailbox.id);
                }
            } else {
                console.error(
                    `Error starting warmup for ${mailbox.email} (leadwarm error)`,
                );
                console.error(error.response ?? error);
            }
        }
    }
}

export const encrypt = (text: string, secret: string) => {
    if (!secret) {
        throw new Error("Missing AES_SECRET env var");
    }

    const key = aesjs.utils.utf8.toBytes(secret);

    const textBytes = aesjs.utils.utf8.toBytes(text);
    const aesCtr = new aesjs.ModeOfOperation.ctr(key, new aesjs.Counter(5));
    const encryptedBytes = aesCtr.encrypt(textBytes);

    const encryptedHex = aesjs.utils.hex.fromBytes(encryptedBytes);

    return encryptedHex;
};

export const decrypt = (text: string, secret: string) => {
    if (!secret) {
        throw new Error("Missing AES_SECRET env var");
    }

    const key = aesjs.utils.utf8.toBytes(secret);

    const aesCtr = new aesjs.ModeOfOperation.ctr(key, new aesjs.Counter(5));
    const encryptedBytes = aesjs.utils.hex.toBytes(text);
    const decryptedBytes = aesCtr.decrypt(encryptedBytes);

    const decryptedText = aesjs.utils.utf8.fromBytes(decryptedBytes);

    return decryptedText;
};
