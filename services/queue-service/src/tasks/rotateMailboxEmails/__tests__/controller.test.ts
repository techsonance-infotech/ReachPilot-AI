import { describe, it, beforeEach, afterEach, expect } from "vitest";
import pg from "@/services/db";
import { rotateMailboxesForEmails } from "../controller";
import {
    campaignStatus,
    campaignType,
    mailboxStatus,
    emailStatus,
    mailboxProvider,
    unsubscribeType,
    campaignRecipientTimezoneSetting,
    weekday,
} from "@reachpilot-ai/db";
import dayjs from "@/utils/dayjs";
import config from "@/config";
import dotenv from "dotenv";
import { randomUUID } from "crypto";

dotenv.config();

describe("rotateMailboxesForEmails", () => {
    let testData: {
        userId: string;
        workspaceId: string;
        campaignId: string;
        sellerPersonaId: string;
        disconnectedMailboxId: string;
        connectedMailboxId: string;
        emailIds: string[];
    };

    beforeEach(async () => {
        await cleanupTestData();

        const userId = randomUUID();
        const userEmail = `test-${randomUUID()}@example.com`;
        await pg("auth.users").insert({
            instance_id: "00000000-0000-0000-0000-000000000000",
            id: userId,
            aud: "authenticated",
            role: "authenticated",
            email: userEmail,
            encrypted_password: "$2a$10$test.hash.for.test.user.only",
            email_confirmed_at: dayjs().toISOString(),
            recovery_sent_at: dayjs().toISOString(),
            last_sign_in_at: dayjs().toISOString(),
            raw_app_meta_data: JSON.stringify({
                provider: "email",
                providers: ["email"],
            }),
            raw_user_meta_data: JSON.stringify({ full_name: "Test User" }),
            created_at: dayjs().toISOString(),
            updated_at: dayjs().toISOString(),
            confirmation_token: "",
            email_change: "",
            email_change_token_new: "",
            recovery_token: "",
        });

        await pg("auth.identities").insert({
            id: randomUUID(),
            user_id: userId,
            identity_data: JSON.stringify({
                sub: userId,
                email: userEmail,
            }),
            provider: "email",
            provider_id: userEmail,
            last_sign_in_at: dayjs().toISOString(),
            created_at: dayjs().toISOString(),
            updated_at: dayjs().toISOString(),
        });

        await pg("profiles").insert({
            id: userId,
            email: userEmail,
            first_name: "Test",
            last_name: "User",
        });

        const [workspace] = await pg("workspaces")
            .insert({
                id: randomUUID(),
                name: "Test Workspace for Rotation",
                owner_id: userId,
                created_at: dayjs().toISOString(),
                updated_at: dayjs().toISOString(),
            })
            .returning("*");

        const workspaceId = workspace.id;

        await pg("workspace_users").insert({
            id: randomUUID(),
            workspace_id: workspaceId,
            user_id: userId,
            role: "Owner",
            created_at: dayjs().toISOString(),
            updated_at: dayjs().toISOString(),
        });

        const [campaign] = await pg("campaigns")
            .insert({
                id: randomUUID(),
                name: "Test Campaign for Rotation",
                workspace_id: workspaceId,
                status: campaignStatus.Values.Running,
                type: campaignType.Values["One click"],
                created_at: dayjs().toISOString(),
                updated_at: dayjs().toISOString(),
                offer: [
                    { details: "", cta_text: null, cta_url: null },
                    { details: "", cta_text: null, cta_url: null },
                    { details: "", cta_text: null, cta_url: null },
                    { details: "", cta_text: null, cta_url: null },
                ],
                account_fit_analysis: null,
                pitch_video_url: null,
                intro_video_url: null,
                video_landing_page_id: null,
                add_video_to_emails: null,
                metadata: {},
                url_submitted: null,
                recipient_timezone:
                    campaignRecipientTimezoneSetting.Values.Automatic,
                exclude_leads_from_campaign_ids: null,
                campaign_owners: [],
                started_at: null,
                ended_at: null,
                sending_schedule: [
                    weekday.Values.Mon,
                    weekday.Values.Tue,
                    weekday.Values.Wed,
                    weekday.Values.Thu,
                    weekday.Values.Fri,
                ],
                enabled_prompt_ids: null,
                lead_info: {
                    type: "New",
                    domain_list: null,
                    email_list: null,
                },
                lead_count: 100,
                auto_purchase_bundle_credit: false,
                custom_signature: null,
                unsubscribe_type: unsubscribeType.Values.LINK,
                account_quantity: null,
            })
            .returning("*");

        const [sellerPersona] = await pg("seller_personas")
            .insert({
                id: randomUUID(),
                workspace_id: workspaceId,
                name: "Test Seller Persona",
                company_name: "Test Company",
                company_url: "https://test.com",
                signature_html: "<p>Test Signature</p>",
                signature_text: "Test Signature",
                title: "Test Title",
                created_at: dayjs().toISOString(),
                updated_at: dayjs().toISOString(),
            })
            .returning("*");

        const [disconnectedMailbox] = await pg("mailboxes")
            .insert({
                id: randomUUID(),
                workspace_id: workspaceId,
                email: "disconnected@test.com",
                status: mailboxStatus.Values.Disconnected,
                provider: mailboxProvider.Values.gmail,
                imap_host: "imap.gmail.com",
                imap_port: 993,
                smtp_host: "smtp.gmail.com",
                smtp_port: 587,
                last_refreshed_at: dayjs().toISOString(),
                consecutive_error_count: 0,
                created_at: dayjs().toISOString(),
                updated_at: dayjs().toISOString(),
            })
            .returning("*");

        const [connectedMailbox] = await pg("mailboxes")
            .insert({
                id: randomUUID(),
                workspace_id: workspaceId,
                email: "connected@test.com",
                status: mailboxStatus.Values.Connected,
                provider: mailboxProvider.Values.gmail,
                imap_host: "imap.gmail.com",
                imap_port: 993,
                smtp_host: "smtp.gmail.com",
                smtp_port: 587,
                last_refreshed_at: dayjs().toISOString(),
                created_at: dayjs().toISOString(),
                updated_at: dayjs().toISOString(),
            })
            .returning("*");

        await pg("campaign_seller_personas").insert({
            campaign_id: campaign.id,
            seller_persona_id: sellerPersona.id,
            created_at: dayjs().toISOString(),
        });

        await pg("mailbox_seller_personas").insert([
            {
                mailbox_id: disconnectedMailbox.id,
                seller_persona_id: sellerPersona.id,
                created_at: dayjs().toISOString(),
                updated_at: dayjs().toISOString(),
            },
            {
                mailbox_id: connectedMailbox.id,
                seller_persona_id: sellerPersona.id,
                created_at: dayjs().toISOString(),
                updated_at: dayjs().toISOString(),
            },
        ]);

        const emailsToCreate = [
            {
                id: randomUUID(),
                campaign_id: campaign.id,
                mailbox_id: disconnectedMailbox.id,
                seller_persona_id: sellerPersona.id,
                workspace_id: workspaceId,
                from_email: disconnectedMailbox.email,
                to_email: ["test1@example.com"],
                subject: "Test Email 1",
                status: emailStatus.Values.Scheduled,
                send_at: dayjs().add(1, "hour").toISOString(),
            },
            {
                id: randomUUID(),
                campaign_id: campaign.id,
                mailbox_id: disconnectedMailbox.id,
                seller_persona_id: sellerPersona.id,
                workspace_id: workspaceId,
                from_email: disconnectedMailbox.email,
                to_email: ["test2@example.com"],
                subject: "Test Email 2",
                status: emailStatus.Values.Scheduled,
                send_at: dayjs().add(2, "hours").toISOString(),
            },
            {
                id: randomUUID(),
                campaign_id: campaign.id,
                mailbox_id: disconnectedMailbox.id,
                seller_persona_id: sellerPersona.id,
                workspace_id: workspaceId,
                from_email: disconnectedMailbox.email,
                to_email: ["test3@example.com"],
                subject: "Test Email 3",
                status: emailStatus.Values.Scheduled,
                send_at: dayjs().add(3, "hours").toISOString(),
            },
            {
                id: randomUUID(),
                campaign_id: campaign.id,
                mailbox_id: disconnectedMailbox.id,
                seller_persona_id: sellerPersona.id,
                workspace_id: workspaceId,
                from_email: disconnectedMailbox.email,
                to_email: ["sent@example.com"],
                subject: "Sent Email",
                status: emailStatus.Values.Sent,
                sent_at: dayjs().subtract(1, "hour").toISOString(),
            },
            {
                id: randomUUID(),
                campaign_id: campaign.id,
                mailbox_id: connectedMailbox.id,
                seller_persona_id: sellerPersona.id,
                workspace_id: workspaceId,
                from_email: connectedMailbox.email,
                to_email: ["connected@example.com"],
                subject: "Connected Email",
                status: emailStatus.Values.Scheduled,
                send_at: dayjs().add(4, "hours").toISOString(),
            },
        ];

        const insertedEmails = await pg("emails")
            .insert(emailsToCreate)
            .returning("*");

        testData = {
            userId,
            workspaceId,
            campaignId: campaign.id,
            sellerPersonaId: sellerPersona.id,
            disconnectedMailboxId: disconnectedMailbox.id,
            connectedMailboxId: connectedMailbox.id,
            emailIds: insertedEmails.map((e) => e.id),
        };
    });

    afterEach(async () => {
        await cleanupTestData();
    });

    it("should rotate scheduled emails from disconnected to connected mailbox", async () => {
        await rotateMailboxesForEmails(testData.disconnectedMailboxId);

        const emailsAfterRotation = await pg("emails")
            .whereIn("id", testData.emailIds)
            .select("*");

        const scheduledEmailsStillInDisconnectedMailbox =
            emailsAfterRotation.filter(
                (e) =>
                    e.mailbox_id === testData.disconnectedMailboxId &&
                    e.status === emailStatus.Values.Scheduled,
            );

        const scheduledEmailsMovedToConnectedMailbox =
            emailsAfterRotation.filter(
                (e) =>
                    e.mailbox_id === testData.connectedMailboxId &&
                    e.status === emailStatus.Values.Scheduled,
            );

        expect(scheduledEmailsStillInDisconnectedMailbox.length).toBe(0);
        expect(scheduledEmailsMovedToConnectedMailbox.length).toBe(4);

        for (const email of scheduledEmailsMovedToConnectedMailbox) {
            expect(email.mailbox_id).toBe(testData.connectedMailboxId);
            expect(email.from_email).toBe("connected@test.com");
            expect(email.seller_persona_id).toBe(testData.sellerPersonaId);
            expect(email.send_at).toBeDefined();
            expect(email.updated_at).toBeDefined();
        }

        const sentEmails = emailsAfterRotation.filter(
            (e) => e.status === emailStatus.Values.Sent,
        );
        expect(sentEmails.length).toBe(1);
        expect(sentEmails[0].mailbox_id).toBe(testData.disconnectedMailboxId);

        const originalConnectedEmails = emailsAfterRotation.filter(
            (e) => e.subject === "Connected Email",
        );
        expect(originalConnectedEmails.length).toBe(1);
        expect(originalConnectedEmails[0].mailbox_id).toBe(
            testData.connectedMailboxId,
        );
    });

    it("should handle case with no connected mailboxes", async () => {
        await pg("mailboxes")
            .where("id", testData.connectedMailboxId)
            .update({ status: mailboxStatus.Values.Disconnected });

        await rotateMailboxesForEmails(testData.disconnectedMailboxId);

        const emailsAfterRotation = await pg("emails")
            .whereIn("id", testData.emailIds)
            .select("*");

        const scheduledEmailsInDisconnectedMailbox = emailsAfterRotation.filter(
            (e) =>
                e.mailbox_id === testData.disconnectedMailboxId &&
                e.status === emailStatus.Values.Scheduled,
        );

        expect(scheduledEmailsInDisconnectedMailbox.length).toBe(3);
    });

    it("should handle case with no scheduled emails", async () => {
        await pg("emails")
            .where("mailbox_id", testData.disconnectedMailboxId)
            .where("status", emailStatus.Values.Scheduled)
            .update({ status: emailStatus.Values.Sent });

        await rotateMailboxesForEmails(testData.disconnectedMailboxId);

        const emailsAfterRotation = await pg("emails")
            .whereIn("id", testData.emailIds)
            .select("*");

        const scheduledEmails = emailsAfterRotation.filter(
            (e) => e.status === emailStatus.Values.Scheduled,
        );

        expect(scheduledEmails.length).toBe(1);
        expect(scheduledEmails[0].mailbox_id).toBe(testData.connectedMailboxId);
    });

    it("should verify 6-minute spacing between rotated emails", async () => {
        await rotateMailboxesForEmails(testData.disconnectedMailboxId);

        const rotatedEmails = await pg("emails")
            .where("mailbox_id", testData.connectedMailboxId)
            .where("status", emailStatus.Values.Scheduled)
            .whereNot("subject", "Connected Email")
            .orderBy("send_at", "asc")
            .select("*");

        expect(rotatedEmails.length).toBe(3);

        for (let i = 1; i < rotatedEmails.length; i++) {
            const prevTime = dayjs(rotatedEmails[i - 1].send_at);
            const currentTime = dayjs(rotatedEmails[i].send_at);
            const diffMinutes = currentTime.diff(prevTime, "minutes");

            expect(diffMinutes).toBe(6);
        }
    });

    it("should rotate emails to next day when target mailbox has 30 emails already", async () => {
        const today = dayjs().tz(config.campaigns.timezone).startOf("day");
        const tomorrow = today.add(1, "day");

        const existingEmails = [];
        for (let i = 0; i < 30; i++) {
            existingEmails.push({
                id: randomUUID(),
                campaign_id: testData.campaignId,
                mailbox_id: testData.connectedMailboxId,
                seller_persona_id: testData.sellerPersonaId,
                workspace_id: testData.workspaceId,
                from_email: "connected@test.com",
                to_email: [`existing${i}@example.com`],
                subject: `Existing Email ${i}`,
                status: emailStatus.Values.Scheduled,
                send_at: today
                    .hour(9)
                    .add(i * 6, "minutes")
                    .toISOString(),
            });
        }

        await pg("emails").insert(existingEmails);

        await rotateMailboxesForEmails(testData.disconnectedMailboxId);

        const rotatedEmails = await pg("emails")
            .where("mailbox_id", testData.connectedMailboxId)
            .where("status", emailStatus.Values.Scheduled)
            .whereNotIn("subject", [
                "Connected Email",
                ...existingEmails.map((e) => e.subject),
            ])
            .orderBy("send_at", "asc")
            .select("*");

        expect(rotatedEmails.length).toBe(3);

        for (const email of rotatedEmails) {
            const emailTime = dayjs(email.send_at);
            expect(emailTime.isSame(tomorrow, "day")).toBe(true);
        }

        await pg("emails")
            .whereIn(
                "id",
                existingEmails.map((e) => e.id),
            )
            .del();
    });

    async function cleanupTestData() {
        if (testData?.emailIds) {
            await pg("emails").whereIn("id", testData.emailIds).del();
        }
        if (testData?.campaignId) {
            await pg("campaign_seller_personas")
                .where("campaign_id", testData.campaignId)
                .del();
        }
        if (testData?.disconnectedMailboxId && testData?.connectedMailboxId) {
            await pg("mailbox_seller_personas")
                .whereIn("mailbox_id", [
                    testData.disconnectedMailboxId,
                    testData.connectedMailboxId,
                ])
                .del();
        }
        if (testData?.disconnectedMailboxId && testData?.connectedMailboxId) {
            await pg("mailboxes")
                .whereIn("id", [
                    testData.disconnectedMailboxId,
                    testData.connectedMailboxId,
                ])
                .del();
        }
        if (testData?.sellerPersonaId) {
            await pg("seller_personas")
                .where("id", testData.sellerPersonaId)
                .del();
        }
        if (testData?.campaignId) {
            await pg("campaigns").where("id", testData.campaignId).del();
        }
        if (testData?.workspaceId && testData?.userId) {
            await pg("workspace_users")
                .where("workspace_id", testData.workspaceId)
                .del();
        }
        if (testData?.workspaceId) {
            await pg("workspaces").where("id", testData.workspaceId).del();
        }
        if (testData?.userId) {
            await pg("profiles").where("id", testData.userId).del();
            await pg("auth.identities").where("user_id", testData.userId).del();
            await pg("auth.users").where("id", testData.userId).del();
        }
    }
});
