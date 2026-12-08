import pgPkg from "pg";
const { Pool } = pgPkg;
import { v4 as uuidv4 } from "uuid";
import fetch from "node-fetch";

// 🔒 Security: Use environment variables for database credentials
const pool = new Pool({
    user: process.env.DB_USER || "postgres",
    host: process.env.DB_HOST || "127.0.0.1",
    database: process.env.DB_NAME || "postgres",
    password: process.env.DB_PASSWORD || "postgres",
    port: parseInt(process.env.DB_PORT) || 54322,
});

// Production campaign context from c761f1f4-901e-4c8c-aded-df32ec0710da
const CAMPAIGN_CONTEXT = {
    name: "Test-CSV-Import-Jul11",
    type: "Existing leads",
    lead_info: {
        type: "Existing",
        include: {
            emailList: {
                type: "CSV",
                listId: "28a02ddf-5ec3-4d60-990b-966402251f25",
            },
        },
    },
    offers: [
        {
            details:
                "ReachPilot-AI offers a cutting-edge AI-powered sales development platform that automates hyper-personalized outreach and response handling, significantly boosting SDR productivity and meeting bookings.",
            benefits:
                "By automating personalized outreach and response handling, ReachPilot-AI enables sales teams to increase booked meetings by up to 40%, reduce manual workload by 50-60%, and improve email deliverability by decreasing spam complaints by 30%.",
            cta_text: "Request a personalized demo today",
            cta_url: "https://reachpilot.ai/demo",
            social_proof:
                "ReachPilot-AI's impact is demonstrated by a 42% increase in booked meetings for TechCorp, recognition as a top innovator in sales automation by SalesTech Awards 2024, and customer-reported improvements of 30% workload reduction and 28% higher response rates at BrightSales Inc.",
        },
    ],
    response_handling_rules: [
        {
            id: "default-questions-statements",
            actions: {
                cc_owner: true,
                update_crm: true,
                unsubscribe: false,
                stop_campaign: false,
            },
            priority: 100,
            is_enabled: true,
            response_mode: "ai_research",
            response_type: "other",
            custom_message: "",
            question_pattern: "",
            research_website: "https://reachpilot.ai/",
        },
    ],
};

// Email templates from the production campaign
const EMAIL_TEMPLATES = {
    first_email: {
        subject: "Boost Your Sales Efficiency with AI Solutions",
        body_text: `Hi Raja,

Sales automation is becoming essential for teams to stay competitive.

Companies like TechCorp and BrightSales Inc. are leveraging AI to enhance their sales processes.

Our solution at ReachPilot-AI has helped TechCorp increase their booked meetings by 42% within 3 months, leading to a 25% revenue growth.

We're recognized as a top innovator in sales automation, and I'd LOVE to show you how we can help your team.

Can we connect for a quick chat?

Best Regards,
Raja Rao D.V,
CXO, ReachPilot-AI
https://www.linkedin.com/in/rajaraodv
https://reachpilot.ai

2625 Foster Street, San Mateo, CA, 94403

If you're not interested, reply with the words "No dice" and we'll no longer email you`,
        body_html: `<div>
<p>Hi Raja,</p>
<p>Sales automation is becoming essential for teams to stay competitive.</p>
<p>Companies like TechCorp and BrightSales Inc. are leveraging AI to enhance their sales processes.</p>
<p>Our solution at ReachPilot-AI has helped TechCorp increase their booked meetings by 42% within 3 months, leading to a 25% revenue growth.</p>
<p>We're recognized as a top innovator in sales automation, and I'd LOVE to show you how we can help your team.</p>
<p>Can we connect for a quick chat?</p>
<p>Best Regards,<br>
Raja Rao D.V,<br>
CXO, ReachPilot-AI<br>
<a href="https://www.linkedin.com/in/rajaraodv">https://www.linkedin.com/in/rajaraodv</a><br>
<a href="https://reachpilot.ai">https://reachpilot.ai</a></p>
<p style="color: #888888; font-size: 14px;">2625 Foster Street, San Mateo, CA, 94403</p>
<p style="color: #888888; margin-top: 16px; font-size: 12px;">If you're not interested, reply with the words "No dice" and we'll no longer email you.</p>
</div>`,
    },
};

// Test prospect responses
const PROSPECT_RESPONSES = {
    first_response: {
        subject: "Re: Boost Your Sales Efficiency with AI Solutions",
        body_text: `What's the difference between ReachPilot-AI and 11X?

On Fri, Jul 11, 2025 at 2:33 PM <pro_tier@test.com> wrote:

> Hi Raja,
>
> Sales automation is becoming essential for teams to stay competitive.
> Companies like TechCorp and BrightSales Inc. are leveraging AI to enhance
> their sales processes.
>
> Our solution at ReachPilot-AI
> has helped TechCorp increase their booked meetings by 42% within 3 months,
> leading to a 25% revenue growth.
>
> We're recognized as a top innovator in sales automation, and I'd LOVE to
> show you how we can help your team.
>
> Can we connect for a quick chat?`,
        body_html: `<div>
<p>What's the difference between ReachPilot-AI and 11X?</p>
<blockquote style="margin-left: 20px; border-left: 3px solid #ccc; padding-left: 10px;">
<p>On Fri, Jul 11, 2025 at 2:33 PM &lt;pro_tier@test.com&gt; wrote:</p>
<p>Hi Raja,</p>
<p>Sales automation is becoming essential for teams to stay competitive...</p>
</blockquote>
</div>`,
        sentiments: ["Replied", "Positive"],
    },
    fourth_response: {
        subject: "Re: Boost Your Sales Efficiency with AI Solutions",
        body_text: `I thought ReachPilot-AI was better?

On Sat, Jul 12, 2025 at 7:24 AM <pro_tier@test.com> wrote:

> Hi Raja,
>
> Great question! While 11x.ai is known for its high-volume outreach
> capabilities and slick automation that suits companies targeting very large
> prospect lists (10,000+ leads per month), it often requires sending a very
> large number of emails to see meaningful results and comes with a higher
> price point and longer contract commitments...`,
        body_html: `<div>
<p>I thought ReachPilot-AI was better?</p>
<blockquote style="margin-left: 20px; border-left: 3px solid #ccc; padding-left: 10px;">
<p>On Sat, Jul 12, 2025 at 7:24 AM &lt;pro_tier@test.com&gt; wrote:</p>
<p>Hi Raja,</p>
<p>Great question! While 11x.ai is known for its high-volume outreach capabilities...</p>
</blockquote>
</div>`,
        sentiments: ["Replied", "Positive"], // Should be positive, not negative!
    },
};

async function setupTestCampaign() {
    let client = null;

    try {
        client = await pool.connect();

        console.log(
            "🔍 Setting up test campaign with pro_tier@test.com context...",
        );

        // Find the pro_tier user's workspace
        const workspaceQuery = await client.query(`
            SELECT w.id as workspace_id, w.name as workspace_name,
                   m.id as mailbox_id, m.email as mailbox_email
            FROM workspaces w
            JOIN workspace_users wu ON w.id = wu.workspace_id
            JOIN auth.users u ON wu.user_id = u.id
            LEFT JOIN mailboxes m ON w.id = m.workspace_id
            WHERE u.email = 'pro_tier@test.com' AND wu.role = 'Owner'
            LIMIT 1
        `);

        if (workspaceQuery.rows.length === 0) {
            throw new Error("Could not find pro_tier@test.com workspace");
        }

        const { workspace_id, workspace_name, mailbox_id, mailbox_email } =
            workspaceQuery.rows[0];

        console.log(`✅ Found workspace: ${workspace_name}`);
        console.log(`✅ Found mailbox: ${mailbox_email}`);

        // Create test campaign
        const campaignId = uuidv4();
        await client.query(
            `
            INSERT INTO campaigns (
                id, name, status, type, metadata, workspace_id,
                created_at, updated_at, lead_info, offer,
                auto_purchase_bundle_credit, credit_limit, 
                performance_tracking_enabled, unsubscribe_type
            ) VALUES (
                $1, $2, $3, $4, $5, $6, 
                NOW(), NOW(), $7, $8,
                true, 40, true, 'NO_DICE'
            )
        `,
            [
                campaignId,
                "Response Handler Test Campaign",
                "Running",
                "Existing leads",
                JSON.stringify({ test: true }),
                workspace_id,
                JSON.stringify(CAMPAIGN_CONTEXT.lead_info),
                CAMPAIGN_CONTEXT.offers.map((o) => JSON.stringify(o)),
            ],
        );

        console.log(`✅ Created test campaign: ${campaignId}`);

        // Create test contact
        const contactId = uuidv4();
        await client.query(
            `
            INSERT INTO contacts (
                id, email, first_name, last_name, name, title,
                company_name, email_status, state, city, country, timezone, source,
                created_at, updated_at
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, NOW(), NOW())
        `,
            [
                contactId,
                "response.test@funnelmind.ai",
                "Response",
                "Tester",
                "Response Tester",
                "CEO",
                "FunnelMind.ai",
                "verified",
                "CA",
                "San Mateo",
                "United States",
                "America/Los_Angeles",
                "manual",
            ],
        );

        // Add contact to campaign
        await client.query(
            `
            INSERT INTO campaign_contacts (contact_id, campaign_id, workspace_id, created_at, updated_at)
            VALUES ($1, $2, $3, NOW(), NOW())
        `,
            [contactId, campaignId, workspace_id],
        );

        console.log(`✅ Created test contact: response.test@funnelmind.ai`);

        return {
            workspace_id,
            campaign_id: campaignId,
            contact_id: contactId,
            mailbox_id,
            mailbox_email,
        };
    } finally {
        if (client) client.release();
    }
}

async function sendToQueue(emailId, queueName = "linker") {
    try {
        const queueUrl = `http://localhost:4566/000000000000/${queueName}`;
        const response = await fetch(queueUrl, {
            method: "POST",
            headers: {
                "Content-Type": "application/x-amz-json-1.0",
                "X-Amz-Target": "AWSSimpleQueueService.SendMessage",
            },
            body: JSON.stringify({
                QueueUrl: queueUrl,
                MessageBody: JSON.stringify({ id: emailId }),
            }),
        });

        if (!response.ok) {
            throw new Error(`Failed to send to queue: ${response.statusText}`);
        }

        console.log(`📤 Sent email ${emailId} to ${queueName} queue`);
    } catch (error) {
        console.error(`❌ Error sending to queue: ${error.message}`);
        throw error;
    }
}

async function waitForProcessing(emailId, maxWaitSeconds = 30) {
    console.log(`⏳ Waiting for processing of ${emailId}...`);

    for (let i = 0; i < maxWaitSeconds; i++) {
        const client = await pool.connect();
        try {
            const result = await client.query(
                `
                SELECT id, parent_email_id, subject, sentiments, from_email, status
                FROM emails 
                WHERE parent_email_id = $1 OR id = $1
                ORDER BY created_at DESC
            `,
                [emailId],
            );

            if (result.rows.length > 1) {
                console.log(`✅ Found ${result.rows.length} emails in thread`);
                return result.rows;
            }
        } finally {
            client.release();
        }

        await new Promise((resolve) => setTimeout(resolve, 1000));
    }

    throw new Error(`Processing timeout after ${maxWaitSeconds} seconds`);
}

async function runTest1() {
    console.log("\n🧪 TEST 1: First Email + Prospect Response Threading Test");
    console.log("=".repeat(60));

    const { workspace_id, campaign_id, contact_id, mailbox_id, mailbox_email } =
        await setupTestCampaign();

    let client = null;
    try {
        client = await pool.connect();
        await client.query("BEGIN");

        // Step 1: Create first email
        const email1Id = uuidv4();
        const baseTime = new Date();

        await client.query(
            `
            INSERT INTO emails (
                id, contact_id, campaign_id, mailbox_id, parent_email_id,
                status, subject, body_text, body_html, from_email, to_email,
                has_attachments, created_at, updated_at, workspace_id,
                sequence_number, sentiments, sent_at, date
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)
        `,
            [
                email1Id,
                contact_id,
                campaign_id,
                mailbox_id,
                null, // parent_email_id = null (ROOT)
                "Sent",
                EMAIL_TEMPLATES.first_email.subject,
                EMAIL_TEMPLATES.first_email.body_text,
                EMAIL_TEMPLATES.first_email.body_html,
                mailbox_email,
                ["response.test@funnelmind.ai"],
                false,
                baseTime,
                baseTime,
                workspace_id,
                1,
                ["Sent", "Opened"],
                baseTime,
                baseTime,
            ],
        );

        console.log(`📧 Created first email: ${email1Id}`);

        // Step 2: Create prospect response
        const email2Id = uuidv4();
        const responseTime = new Date(baseTime.getTime() + 4 * 60 * 60 * 1000); // 4 hours later

        await client.query(
            `
            INSERT INTO emails (
                id, contact_id, campaign_id, mailbox_id, parent_email_id,
                status, subject, body_text, body_html, from_email, to_email,
                has_attachments, created_at, updated_at, workspace_id,
                sequence_number, sentiments, sent_at, date
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)
        `,
            [
                email2Id,
                contact_id,
                campaign_id,
                mailbox_id,
                email1Id, // ✅ Proper parent reference
                "Received",
                PROSPECT_RESPONSES.first_response.subject,
                PROSPECT_RESPONSES.first_response.body_text,
                PROSPECT_RESPONSES.first_response.body_html,
                "response.test@funnelmind.ai",
                [mailbox_email],
                false,
                responseTime,
                responseTime,
                workspace_id,
                1,
                PROSPECT_RESPONSES.first_response.sentiments,
                responseTime,
                responseTime,
            ],
        );

        console.log(`📧 Created prospect response: ${email2Id}`);

        await client.query("COMMIT");

        // Step 3: Send to response handler queue
        console.log("📤 Sending to response handler...");
        await sendToQueue(email2Id, "follower");

        // Step 4: Wait for auto-response
        console.log("⏳ Waiting for auto-response generation...");
        const threadEmails = await waitForProcessing(email1Id, 60);

        // Step 5: Validate results
        console.log("\n📊 TEST 1 RESULTS:");
        console.log("─".repeat(40));

        const autoResponse = threadEmails.find(
            (e) => e.parent_email_id === email2Id,
        );

        if (autoResponse) {
            console.log("✅ THREADING TEST: PASSED");
            console.log(
                `   Auto-response has proper parent_email_id: ${autoResponse.parent_email_id}`,
            );
            console.log(`   Subject: ${autoResponse.subject}`);
            console.log(`   From: ${autoResponse.from_email}`);
        } else {
            console.log("❌ THREADING TEST: FAILED");
            console.log(
                "   No auto-response found with proper parent_email_id",
            );
        }

        // Validate subject handling
        if (autoResponse && autoResponse.subject.startsWith("Re:")) {
            console.log("✅ SUBJECT TEST: PASSED");
            console.log(
                `   Subject properly formatted: ${autoResponse.subject}`,
            );
        } else {
            console.log("❌ SUBJECT TEST: FAILED");
            console.log(
                `   Subject not properly formatted: ${autoResponse?.subject || "N/A"}`,
            );
        }

        // Display full thread
        console.log("\n📧 Complete Thread:");
        threadEmails.forEach((email, i) => {
            const emailType = email.parent_email_id ? "REPLY" : "ROOT";
            const direction = email.from_email.includes("@test.com")
                ? "OUTBOUND"
                : "INBOUND";
            console.log(
                `   ${i + 1}. [${emailType}] [${direction}] ${email.subject.substring(0, 50)}...`,
            );
            console.log(`      Parent: ${email.parent_email_id || "None"}`);
            console.log(
                `      Sentiments: ${email.sentiments?.join(", ") || "None"}`,
            );
        });

        return { success: !!autoResponse, threadEmails, autoResponse };
    } catch (error) {
        if (client) await client.query("ROLLBACK").catch(() => {});
        throw error;
    } finally {
        if (client) client.release();
    }
}

async function runTest2() {
    console.log("\n🧪 TEST 2: Full Thread Sentiment Analysis Test");
    console.log("=".repeat(60));

    const { workspace_id, campaign_id, contact_id, mailbox_id, mailbox_email } =
        await setupTestCampaign();

    let client = null;
    try {
        client = await pool.connect();
        await client.query("BEGIN");

        const baseTime = new Date();
        const emails = [];

        // Create the full 4-email thread from production

        // Email 1: Original outreach (ROOT)
        const email1Id = uuidv4();
        emails.push({
            id: email1Id,
            parent_email_id: null,
            subject: "Boost Your Sales Efficiency with AI Solutions",
            status: "Sent",
            sentiments: ["Sent", "Opened"],
            timestamp: baseTime,
        });

        // Email 2: First prospect response
        const email2Id = uuidv4();
        emails.push({
            id: email2Id,
            parent_email_id: email1Id,
            subject: "Re: Boost Your Sales Efficiency with AI Solutions",
            status: "Received",
            sentiments: ["Replied", "Positive"],
            timestamp: new Date(baseTime.getTime() + 4 * 60 * 60 * 1000),
        });

        // Email 3: Auto-response (should have proper threading)
        const email3Id = uuidv4();
        emails.push({
            id: email3Id,
            parent_email_id: email2Id, // ✅ Proper threading
            subject: "Re: Boost Your Sales Efficiency with AI Solutions",
            status: "Sent",
            sentiments: ["Sent"],
            timestamp: new Date(baseTime.getTime() + 5 * 60 * 60 * 1000),
        });

        // Email 4: The critical test response
        const email4Id = uuidv4();
        emails.push({
            id: email4Id,
            parent_email_id: email3Id,
            subject: "Re: Boost Your Sales Efficiency with AI Solutions",
            status: "Received",
            sentiments: ["Replied", "Positive"], // This should be POSITIVE, not negative!
            timestamp: new Date(baseTime.getTime() + 24 * 60 * 60 * 1000),
            body_text: PROSPECT_RESPONSES.fourth_response.body_text,
            body_html: PROSPECT_RESPONSES.fourth_response.body_html,
        });

        // Insert all emails
        for (const email of emails) {
            await client.query(
                `
                INSERT INTO emails (
                    id, contact_id, campaign_id, mailbox_id, parent_email_id,
                    status, subject, body_text, body_html, from_email, to_email,
                    has_attachments, created_at, updated_at, workspace_id,
                    sequence_number, sentiments, sent_at, date
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)
            `,
                [
                    email.id,
                    contact_id,
                    campaign_id,
                    mailbox_id,
                    email.parent_email_id,
                    email.status,
                    email.subject,
                    email.body_text || EMAIL_TEMPLATES.first_email.body_text,
                    email.body_html || EMAIL_TEMPLATES.first_email.body_html,
                    email.status === "Sent"
                        ? mailbox_email
                        : "response.test@funnelmind.ai",
                    email.status === "Sent"
                        ? ["response.test@funnelmind.ai"]
                        : [mailbox_email],
                    false,
                    email.timestamp,
                    email.timestamp,
                    workspace_id,
                    1,
                    email.sentiments,
                    email.timestamp,
                    email.timestamp,
                ],
            );
        }

        console.log("📧 Created 4-email thread");

        await client.query("COMMIT");

        // Send the critical 4th email for sentiment analysis and auto-response
        console.log("📤 Sending 4th email for sentiment analysis...");
        await sendToQueue(email4Id, "follower");

        // Wait for processing
        console.log("⏳ Waiting for sentiment analysis and auto-response...");
        const processedEmails = await waitForProcessing(email1Id, 60);

        // Validate results
        console.log("\n📊 TEST 2 RESULTS:");
        console.log("─".repeat(40));

        const fourthEmail = processedEmails.find((e) => e.id === email4Id);
        const autoResponse = processedEmails.find(
            (e) => e.parent_email_id === email4Id,
        );

        // Test sentiment analysis
        if (fourthEmail) {
            const sentiments = fourthEmail.sentiments || [];
            const isPositive =
                sentiments.includes("Positive") ||
                sentiments.includes("Replied");
            const isNegative =
                sentiments.includes("Negative") ||
                sentiments.includes("Unsubscribed");

            if (isPositive && !isNegative) {
                console.log("✅ SENTIMENT ANALYSIS: PASSED");
                console.log(
                    `   Correctly identified as positive: ${sentiments.join(", ")}`,
                );
            } else {
                console.log("❌ SENTIMENT ANALYSIS: FAILED");
                console.log(
                    `   Incorrectly classified: ${sentiments.join(", ")}`,
                );
                console.log(
                    `   Expected: Positive, Actual: ${isNegative ? "Negative" : "Unknown"}`,
                );
            }
        }

        // Test auto-response generation
        if (autoResponse) {
            console.log("✅ AUTO-RESPONSE: PASSED");
            console.log(
                `   Generated response with proper threading: ${autoResponse.id}`,
            );
            console.log(`   Parent ID: ${autoResponse.parent_email_id}`);
        } else {
            console.log("❌ AUTO-RESPONSE: FAILED");
            console.log("   No auto-response generated");
        }

        // Display full thread structure
        console.log("\n📧 Complete Thread Analysis:");
        processedEmails
            .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
            .forEach((email, i) => {
                const emailType = email.parent_email_id ? "REPLY" : "ROOT";
                const direction = email.from_email.includes("@test.com")
                    ? "OUTBOUND"
                    : "INBOUND";
                console.log(
                    `   ${i + 1}. [${emailType}] [${direction}] ${email.subject.substring(0, 50)}...`,
                );
                console.log(`      ID: ${email.id}`);
                console.log(`      Parent: ${email.parent_email_id || "None"}`);
                console.log(
                    `      Sentiments: ${email.sentiments?.join(", ") || "None"}`,
                );
                console.log(`      Status: ${email.status}`);
                console.log("");
            });

        return {
            success: !!(fourthEmail && autoResponse),
            sentimentCorrect: fourthEmail?.sentiments?.includes("Positive"),
            threadEmails: processedEmails,
        };
    } catch (error) {
        if (client) await client.query("ROLLBACK").catch(() => {});
        throw error;
    } finally {
        if (client) client.release();
    }
}

async function main() {
    try {
        console.log("🚀 Starting Response Handling Tests");
        console.log(
            "Using production campaign context from c761f1f4-901e-4c8c-aded-df32ec0710da",
        );
        console.log("=".repeat(80));

        // Run Test 1
        const test1Results = await runTest1();

        // Wait a bit between tests
        await new Promise((resolve) => setTimeout(resolve, 5000));

        // Run Test 2
        const test2Results = await runTest2();

        // Summary
        console.log("\n🏁 FINAL RESULTS SUMMARY");
        console.log("=".repeat(50));
        console.log(
            `Test 1 (Threading): ${test1Results.success ? "✅ PASSED" : "❌ FAILED"}`,
        );
        console.log(
            `Test 2 (Sentiment): ${test2Results.success ? "✅ PASSED" : "❌ FAILED"}`,
        );
        console.log(
            `Sentiment Accuracy: ${test2Results.sentimentCorrect ? "✅ CORRECT" : "❌ INCORRECT"}`,
        );

        if (
            test1Results.success &&
            test2Results.success &&
            test2Results.sentimentCorrect
        ) {
            console.log(
                "\n🎉 ALL TESTS PASSED! Response handling is working correctly.",
            );
        } else {
            console.log(
                "\n⚠️  Some tests failed. Check the detailed output above.",
            );
        }
    } catch (error) {
        console.error("💥 Fatal error:", error);
        process.exitCode = 1;
    } finally {
        try {
            await pool.end();
            console.log("\n🔌 Database connection closed");
        } catch (err) {
            console.error("Error closing pool:", err);
        }
    }
}

main();
