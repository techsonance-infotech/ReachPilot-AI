import pgPkg from "pg";
const { Pool } = pgPkg;
import { v4 as uuidv4 } from "uuid";

// 🔒 Security: Use environment variables for database credentials
const pool = new Pool({
    user: process.env.DB_USER || "postgres",
    host: process.env.DB_HOST || "127.0.0.1",
    database: process.env.DB_NAME || "postgres",
    password: process.env.DB_PASSWORD || "postgres",
    port: parseInt(process.env.DB_PORT) || 54322,
});

async function createEmailThread() {
    let client = null;

    try {
        client = await pool.connect();
        await client.query("BEGIN");

        console.log("🔍 Finding pro_tier@test.com workspace and campaign...");

        // Find the pro_tier user's workspace and campaign
        const workspaceQuery = await client.query(`
            SELECT w.id as workspace_id, w.name as workspace_name, c.id as campaign_id, c.name as campaign_name,
                   m.id as mailbox_id, m.email as mailbox_email
            FROM workspaces w
            JOIN workspace_users wu ON w.id = wu.workspace_id
            JOIN auth.users u ON wu.user_id = u.id
            LEFT JOIN campaigns c ON w.id = c.workspace_id
            LEFT JOIN mailboxes m ON w.id = m.workspace_id
            WHERE u.email = 'pro_tier@test.com' AND wu.role = 'Owner'
            ORDER BY c.created_at DESC
            LIMIT 1
        `);

        if (workspaceQuery.rows.length === 0) {
            throw new Error(
                "Could not find pro_tier@test.com workspace or campaign",
            );
        }

        const {
            workspace_id,
            workspace_name,
            campaign_id,
            campaign_name,
            mailbox_id,
            mailbox_email,
        } = workspaceQuery.rows[0];

        console.log(`✅ Found workspace: ${workspace_name} (${workspace_id})`);
        console.log(`✅ Found campaign: ${campaign_name} (${campaign_id})`);
        console.log(`✅ Found mailbox: ${mailbox_email} (${mailbox_id})`);

        // Create a test contact
        console.log("👤 Creating test contact...");
        const contactId = uuidv4();
        const testContact = {
            email: "threading.test@techcorp.com",
            first_name: "Alex",
            last_name: "Threading",
            name: "Alex Threading",
            title: "CTO",
            company_name: "TechCorp Solutions",
            linkedin_url: "https://linkedin.com/in/alex-threading",
            email_status: "verified",
            state: "CA",
            city: "San Francisco",
            country: "United States",
            timezone: "America/Los_Angeles",
            source: "manual",
        };

        // Check if contact already exists
        const existingContact = await client.query(
            "SELECT id FROM contacts WHERE email = $1",
            [testContact.email],
        );

        let finalContactId;
        if (existingContact.rows.length > 0) {
            finalContactId = existingContact.rows[0].id;
            console.log(`📧 Using existing contact: ${testContact.email}`);
        } else {
            await client.query(
                `
                INSERT INTO contacts (
                    id, email, first_name, last_name, name, title,
                    company_name, linkedin_url, email_status, state,
                    city, country, timezone, source, created_at, updated_at
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, NOW(), NOW())
            `,
                [
                    contactId,
                    testContact.email,
                    testContact.first_name,
                    testContact.last_name,
                    testContact.name,
                    testContact.title,
                    testContact.company_name,
                    testContact.linkedin_url,
                    testContact.email_status,
                    testContact.state,
                    testContact.city,
                    testContact.country,
                    testContact.timezone,
                    testContact.source,
                ],
            );
            finalContactId = contactId;
            console.log(`✅ Created new contact: ${testContact.email}`);
        }

        // Add contact to campaign
        await client.query(
            `
            INSERT INTO campaign_contacts (contact_id, campaign_id, workspace_id, created_at, updated_at)
            VALUES ($1, $2, $3, NOW(), NOW())
            ON CONFLICT DO NOTHING
        `,
            [finalContactId, campaign_id, workspace_id],
        );

        // Clean up any existing test emails
        console.log("🧹 Cleaning up existing test emails...");
        await client.query(
            `
            DELETE FROM email_activity_events 
            WHERE email_id IN (
                SELECT id FROM emails 
                WHERE contact_id = $1 AND campaign_id = $2
            )
        `,
            [finalContactId, campaign_id],
        );

        await client.query(
            `
            DELETE FROM emails 
            WHERE contact_id = $1 AND campaign_id = $2
        `,
            [finalContactId, campaign_id],
        );

        // Create the email thread - 5 emails total
        console.log("📧 Creating email thread...");

        const emails = [];
        const baseTime = new Date(Date.now() - 5 * 24 * 60 * 60 * 1000); // 5 days ago

        // Email 1: Original outreach (ROOT)
        const email1Id = uuidv4();
        emails.push({
            id: email1Id,
            parent_email_id: null, // ROOT
            subject: "Scale TechCorp's Engineering with AI Solutions",
            body_text: `Hi Alex,

I noticed TechCorp Solutions has been expanding rapidly in the enterprise software space. 

Companies like Stripe and Snowflake are leveraging AI to enhance their engineering processes, and I thought you might find our approach relevant.

Our solution at ReachPilot-AI has helped similar tech companies increase their engineering productivity by 40% within 3 months, directly contributing to faster time-to-market.

Given your role as CTO at TechCorp, I'd LOVE to explore how we can achieve similar results for your team.

Would you be open to a quick 15-minute call this week?

Best regards,
Pro Tier User
Senior Solutions Engineer
ReachPilot-AI
https://reachpilot.ai

If you're not interested, reply with "No dice" and we'll remove you from our list.`,
            body_html: `<div>
<p>Hi Alex,</p>
<p>I noticed TechCorp Solutions has been expanding rapidly in the enterprise software space.</p>
<p>Companies like Stripe and Snowflake are leveraging AI to enhance their engineering processes, and I thought you might find our approach relevant.</p>
<p>Our solution at ReachPilot-AI has helped similar tech companies increase their engineering productivity by 40% within 3 months, directly contributing to faster time-to-market.</p>
<p>Given your role as CTO at TechCorp, I'd LOVE to explore how we can achieve similar results for your team.</p>
<p>Would you be open to a quick 15-minute call this week?</p>
<p>Best regards,<br>
Pro Tier User<br>
Senior Solutions Engineer<br>
ReachPilot-AI<br>
<a href="https://reachpilot.ai">https://reachpilot.ai</a></p>
<p><small>If you're not interested, reply with "No dice" and we'll remove you from our list.</small></p>
</div>`,
            from_email: mailbox_email,
            to_email: [testContact.email],
            status: "Sent",
            sentiments: ["Sent", "Opened"],
            timestamp: new Date(baseTime.getTime()),
            sequence_number: 1,
        });

        // Email 2: Prospect response
        const email2Id = uuidv4();
        emails.push({
            id: email2Id,
            parent_email_id: email1Id, // Reply to Email 1
            subject: "Re: Scale TechCorp's Engineering with AI Solutions",
            body_text: `Interesting approach. Can you tell me more about the specific AI capabilities you offer? 

We're currently evaluating several solutions for our engineering team.

How does ReachPilot-AI compare to tools like GitHub Copilot or Cursor AI?

Alex

On ${emails[0].timestamp.toDateString()} at ${emails[0].timestamp.toLocaleTimeString()}, Pro Tier User <${mailbox_email}> wrote:
> Hi Alex,
> 
> I noticed TechCorp Solutions has been expanding rapidly...`,
            body_html: `<div>
<p>Interesting approach. Can you tell me more about the specific AI capabilities you offer?</p>
<p>We're currently evaluating several solutions for our engineering team.</p>
<p>How does ReachPilot-AI compare to tools like GitHub Copilot or Cursor AI?</p>
<p>Alex</p>
<blockquote style="margin-left: 20px; border-left: 3px solid #ccc; padding-left: 10px;">
<p>On ${emails[0].timestamp.toDateString()} at ${emails[0].timestamp.toLocaleTimeString()}, Pro Tier User &lt;${mailbox_email}&gt; wrote:</p>
<p>Hi Alex,</p>
<p>I noticed TechCorp Solutions has been expanding rapidly...</p>
</blockquote>
</div>`,
            from_email: testContact.email,
            to_email: [mailbox_email],
            status: "Received",
            sentiments: ["Replied", "Positive"],
            timestamp: new Date(baseTime.getTime() + 4 * 60 * 60 * 1000), // 4 hours later
            sequence_number: 1,
        });

        // Email 3: Auto-response (PROPER THREADING)
        const email3Id = uuidv4();
        emails.push({
            id: email3Id,
            parent_email_id: email2Id, // ✅ PROPER THREADING - Reply to Email 2
            subject: "Re: Scale TechCorp's Engineering with AI Solutions",
            body_text: `Hi Alex,

Great questions! While GitHub Copilot and Cursor AI focus primarily on code generation and completion, ReachPilot-AI takes a broader approach to engineering productivity.

Here are the key differentiators:

1. **End-to-End Workflow Automation**: Unlike Copilot which helps with individual coding tasks, we automate entire workflows from requirement gathering to deployment.

2. **Cross-Team Collaboration**: Our AI facilitates better communication between engineering, product, and sales teams - something coding assistants don't address.

3. **Performance Analytics**: We provide deep insights into team productivity, identifying bottlenecks that pure coding tools miss.

4. **Integration Ecosystem**: While Copilot integrates with editors, we integrate with your entire DevOps pipeline (Jira, Slack, GitHub, CI/CD tools).

Companies like Datadog and Notion have seen 40% faster sprint completion times by combining coding assistance (like Copilot) WITH our workflow optimization.

I'd love to show you a 10-minute demo of how this works in practice. Would Thursday or Friday afternoon work better for you?

Best regards,
Pro Tier User
Senior Solutions Engineer
ReachPilot-AI`,
            body_html: `<div>
<p>Hi Alex,</p>
<p>Great questions! While GitHub Copilot and Cursor AI focus primarily on code generation and completion, ReachPilot-AI takes a broader approach to engineering productivity.</p>
<p>Here are the key differentiators:</p>
<ol>
<li><strong>End-to-End Workflow Automation</strong>: Unlike Copilot which helps with individual coding tasks, we automate entire workflows from requirement gathering to deployment.</li>
<li><strong>Cross-Team Collaboration</strong>: Our AI facilitates better communication between engineering, product, and sales teams - something coding assistants don't address.</li>
<li><strong>Performance Analytics</strong>: We provide deep insights into team productivity, identifying bottlenecks that pure coding tools miss.</li>
<li><strong>Integration Ecosystem</strong>: While Copilot integrates with editors, we integrate with your entire DevOps pipeline (Jira, Slack, GitHub, CI/CD tools).</li>
</ol>
<p>Companies like Datadog and Notion have seen 40% faster sprint completion times by combining coding assistance (like Copilot) WITH our workflow optimization.</p>
<p>I'd love to show you a 10-minute demo of how this works in practice. Would Thursday or Friday afternoon work better for you?</p>
<p>Best regards,<br>
Pro Tier User<br>
Senior Solutions Engineer<br>
ReachPilot-AI</p>
</div>`,
            from_email: mailbox_email,
            to_email: [testContact.email],
            status: "Sent",
            sentiments: ["Sent"],
            timestamp: new Date(baseTime.getTime() + 5 * 60 * 60 * 1000), // 1 hour after prospect response
            sequence_number: 2,
        });

        // Email 4: Prospect follow-up
        const email4Id = uuidv4();
        emails.push({
            id: email4Id,
            parent_email_id: email3Id, // Reply to Email 3
            subject: "Re: Scale TechCorp's Engineering with AI Solutions",
            body_text: `This sounds promising. Friday afternoon works well for me.

Can you send me a calendar link? Also, do you have any case studies specific to companies our size (500+ engineers)?

Looking forward to learning more.

Alex

On ${emails[2].timestamp.toDateString()} at ${emails[2].timestamp.toLocaleTimeString()}, Pro Tier User <${mailbox_email}> wrote:
> Hi Alex,
> 
> Great questions! While GitHub Copilot and Cursor AI focus primarily...`,
            body_html: `<div>
<p>This sounds promising. Friday afternoon works well for me.</p>
<p>Can you send me a calendar link? Also, do you have any case studies specific to companies our size (500+ engineers)?</p>
<p>Looking forward to learning more.</p>
<p>Alex</p>
<blockquote style="margin-left: 20px; border-left: 3px solid #ccc; padding-left: 10px;">
<p>On ${emails[2].timestamp.toDateString()} at ${emails[2].timestamp.toLocaleTimeString()}, Pro Tier User &lt;${mailbox_email}&gt; wrote:</p>
<p>Hi Alex,</p>
<p>Great questions! While GitHub Copilot and Cursor AI focus primarily...</p>
</blockquote>
</div>`,
            from_email: testContact.email,
            to_email: [mailbox_email],
            status: "Received",
            sentiments: ["Replied", "Positive", "Interested"],
            timestamp: new Date(baseTime.getTime() + 24 * 60 * 60 * 1000), // Next day
            sequence_number: 2,
        });

        // Email 5: Final response
        const email5Id = uuidv4();
        emails.push({
            id: email5Id,
            parent_email_id: email4Id, // Reply to Email 4
            subject: "Re: Scale TechCorp's Engineering with AI Solutions",
            body_text: `Perfect! Here's my calendar link: https://calendly.com/pro-tier-user/demo

I've also attached two case studies:
1. How Stripe reduced deployment time by 45% using our platform
2. Notion's journey to 40% faster sprint completion

Both companies started with similar engineering team sizes to TechCorp and saw measurable results within the first month.

I'll send a brief agenda 24 hours before our call so we can make the most of our time together.

Looking forward to Friday!

Best regards,
Pro Tier User
Senior Solutions Engineer
ReachPilot-AI
📅 https://calendly.com/pro-tier-user/demo`,
            body_html: `<div>
<p>Perfect! Here's my calendar link: <a href="https://calendly.com/pro-tier-user/demo">https://calendly.com/pro-tier-user/demo</a></p>
<p>I've also attached two case studies:</p>
<ol>
<li>How Stripe reduced deployment time by 45% using our platform</li>
<li>Notion's journey to 40% faster sprint completion</li>
</ol>
<p>Both companies started with similar engineering team sizes to TechCorp and saw measurable results within the first month.</p>
<p>I'll send a brief agenda 24 hours before our call so we can make the most of our time together.</p>
<p>Looking forward to Friday!</p>
<p>Best regards,<br>
Pro Tier User<br>
Senior Solutions Engineer<br>
ReachPilot-AI<br>
📅 <a href="https://calendly.com/pro-tier-user/demo">https://calendly.com/pro-tier-user/demo</a></p>
</div>`,
            from_email: mailbox_email,
            to_email: [testContact.email],
            status: "Sent",
            sentiments: ["Sent"],
            timestamp: new Date(baseTime.getTime() + 26 * 60 * 60 * 1000), // 2 hours after prospect reply
            sequence_number: 3,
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
                    finalContactId,
                    campaign_id,
                    mailbox_id,
                    email.parent_email_id,
                    email.status,
                    email.subject,
                    email.body_text,
                    email.body_html,
                    email.from_email,
                    email.to_email,
                    false,
                    email.timestamp,
                    email.timestamp,
                    workspace_id,
                    email.sequence_number,
                    `{${email.sentiments.join(",")}}`,
                    email.timestamp,
                    email.timestamp,
                ],
            );

            console.log(
                `✅ Created email ${emails.indexOf(email) + 1}/5: ${email.subject.substring(0, 50)}...`,
            );

            // Create email activities
            const activities = [];
            if (email.status === "Sent") {
                activities.push("Send");
                if (email.sentiments.includes("Opened")) {
                    activities.push("Open");
                }
            } else if (email.status === "Received") {
                activities.push("Reply");
            }

            let activityTime = new Date(email.timestamp);
            for (const activity of activities) {
                activityTime = new Date(activityTime.getTime() + 5 * 60 * 1000); // 5 minutes apart

                await client.query(
                    `
                    INSERT INTO email_activity_events (
                        id, email_id, type, payload, timestamp, created_at
                    ) VALUES ($1, $2, $3, $4, $5, NOW())
                `,
                    [uuidv4(), email.id, activity, "{}", activityTime],
                );
            }
        }

        await client.query("COMMIT");

        console.log("\n🎉 SUCCESS! Email thread created successfully!");
        console.log("\n📋 Thread Summary:");
        console.log("├── Email 1 (ROOT): Original outreach");
        console.log("├── Email 2: Prospect asks about AI capabilities");
        console.log("├── Email 3: Auto-response with detailed comparison");
        console.log("├── Email 4: Prospect wants demo + case studies");
        console.log("└── Email 5: Calendar link + case studies sent");
        console.log("\n🔗 Threading Structure:");
        emails.forEach((email, i) => {
            const parentInfo = email.parent_email_id
                ? `→ Reply to Email ${emails.findIndex((e) => e.id === email.parent_email_id) + 1}`
                : "(ROOT)";
            console.log(`    Email ${i + 1}: ${parentInfo}`);
        });

        console.log(`\n🌐 Test in Unibox:`);
        console.log(`1. Login as pro_tier@test.com`);
        console.log(`2. Go to Unibox`);
        console.log(`3. Click on any email from threading.test@techcorp.com`);
        console.log(`4. You should see ALL 5 emails in the thread!`);

        console.log(`\n📧 Email IDs for testing:`);
        emails.forEach((email, i) => {
            console.log(`   Email ${i + 1}: ${email.id}`);
        });
    } catch (error) {
        if (client) {
            await client
                .query("ROLLBACK")
                .catch((e) => console.error("Error during rollback:", e));
        }
        console.error("❌ Error creating email thread:", error);
        throw error;
    } finally {
        if (client) {
            client.release();
        }
    }
}

async function main() {
    try {
        await createEmailThread();
    } catch (error) {
        console.error("Fatal error:", error);
        process.exitCode = 1;
    } finally {
        try {
            await pool.end();
            console.log("\n🔌 Database connection closed");
        } catch (err) {
            console.error("Error closing connection pool:", err);
            process.exitCode = 1;
        }
    }
}

main();
