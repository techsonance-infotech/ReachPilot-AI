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

// 🔒 Security: Require TEST_USER_PASSWORD environment variable
if (!process.env.TEST_USER_PASSWORD) {
    console.error(`
❌ ERROR: TEST_USER_PASSWORD environment variable is required for security.

Please set a password for the test users before running this script:

For this session only:
    export TEST_USER_PASSWORD="your_custom_password_here"
    node seed_e2e_campaign_user.js

Or run it directly:
    TEST_USER_PASSWORD="your_custom_password_here" node seed_e2e_campaign_user.js

Example:
    TEST_USER_PASSWORD="MySecurePassword123!" node seed_e2e_campaign_user.js
`);
    process.exit(1);
}

const user = {
    email: "e2e@test.com",
    name: "E2E User",
    role: "Owner",
    password: process.env.TEST_USER_PASSWORD,
    plan_id: "e1aeb64a-96b8-4a53-b3de-b411bb753760", // Free Forever
};

const companyDetails = {
    company_name: "ReachPilot-AI",
    company_website: "https://reachpilot.ai",
    company_overview:
        "AI-powered sales development platform that automates outbound sales while maintaining a personal touch.",
    use_in_campaigns: true,
    company_description:
        "ReachPilot-AI is an innovative AI-powered sales development platform that helps businesses automate their outbound sales processes without losing the human element. By leveraging cutting-edge AI technology, ReachPilot-AI enables companies to scale their sales efforts efficiently while maintaining personalized communication with potential customers.",
    offerings:
        "AI sales development platform, automated email campaigns, buyer persona generation, sales intelligence tools, CRM integration.",
    competitive_advantage:
        "ReachPilot-AI's advanced AI technology can create highly personalized outreach at scale, improving response rates and sales efficiency compared to traditional SDR approaches or generic automation tools.",
    competitors: ["Apollo.io", "Outreach.io", "SalesLoft", "Reply.io"],
    buyers: [
        "VP of Sales",
        "Sales Operations Director",
        "CRO",
        "Head of Growth",
    ],
    users: [
        "Sales Development Reps",
        "Account Executives",
        "Marketing Teams",
        "Sales Operations",
    ],
    industries: ["B2B SaaS", "Technology", "Sales Tech", "AI Solutions"],
    linkedin_url: "https://linkedin.com/company/reachpilot",
    twitter_url: "https://twitter.com/reachpilot",
    company_address: "525 Market St, San Francisco, CA 94105",
};

async function createUserWithSQL(client, user) {
    // Generate a user ID
    const userId = uuidv4();
    // Insert into auth.users table
    await client.query(
        `INSERT INTO auth.users (
            instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, recovery_sent_at, last_sign_in_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token
        ) VALUES (
            '00000000-0000-0000-0000-000000000000',
            $1, 'authenticated', 'authenticated', $2, crypt($3, gen_salt('bf')),
            current_timestamp, current_timestamp, current_timestamp,
            $4::jsonb, $5::jsonb, current_timestamp, current_timestamp,
            '', '', '', ''
        )`,
        [
            userId,
            user.email,
            user.password,
            JSON.stringify({ provider: "email", providers: ["email"] }),
            JSON.stringify({ full_name: user.name }),
        ],
    );
    // Get user id
    const result = await client.query(
        `SELECT id FROM auth.users WHERE email = $1`,
        [user.email],
    );
    const userIdFromQuery = result.rows[0].id;

    // Insert into identities
    await client.query(
        `INSERT INTO auth.identities (
            id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, current_timestamp, current_timestamp, current_timestamp)`,
        [
            uuidv4(),
            userIdFromQuery,
            JSON.stringify({ sub: userIdFromQuery, email: user.email }),
            "email",
            user.email,
        ],
    );
    // Create profile
    const firstName = user.name.split(" ")[0];
    const lastName = user.name.split(" ")[1] || "";
    const resultProfile = await client.query(
        `SELECT id FROM auth.users WHERE email = $1`,
        [user.email],
    );
    const id = resultProfile.rows[0].id;
    await client.query(
        `INSERT INTO profiles (id, email, first_name, last_name) VALUES ($1, $2, $3, $4)`,
        [id, user.email, firstName, lastName],
    );
    // Return user id
    return userId;
}

async function main() {
    let client = null;
    try {
        client = await pool.connect();
        await client.query("BEGIN");
        // App access permission
        await client.query(
            `INSERT INTO user_app_access_permissions (id, email, allow_app_access, created_at) VALUES ($1, $2, $3, NOW())
             ON CONFLICT (email) DO NOTHING`,
            [uuidv4(), user.email, true],
        );
        // Check if user exists
        const existingUser = await client.query(
            "SELECT id FROM auth.users WHERE email = $1",
            [user.email],
        );
        let userId;
        if (existingUser.rows.length > 0) {
            // User exists: Only delete campaign-related data for their workspace(s)
            userId = existingUser.rows[0].id;
            // Find all workspaces for this user
            const workspacesRes = await client.query(
                `SELECT w.id FROM workspaces w JOIN workspace_users wu ON w.id = wu.workspace_id WHERE wu.user_id = $1`,
                [userId],
            );
            for (const row of workspacesRes.rows) {
                const workspaceId = row.id;
                // Find all campaigns for this workspace
                const campaignsRes = await client.query(
                    `SELECT id FROM campaigns WHERE workspace_id = $1`,
                    [workspaceId],
                );
                for (const campaign of campaignsRes.rows) {
                    // Delete related email activity events
                    await client.query(
                        `DELETE FROM email_activity_events WHERE email_id IN (SELECT id FROM emails WHERE campaign_id = $1)`,
                        [campaign.id],
                    );
                    // Delete emails
                    await client.query(
                        `DELETE FROM emails WHERE campaign_id = $1`,
                        [campaign.id],
                    );
                    // Delete campaign_contacts
                    await client.query(
                        `DELETE FROM campaign_contacts WHERE campaign_id = $1`,
                        [campaign.id],
                    );
                    // Delete campaign_companies
                    await client.query(
                        `DELETE FROM campaign_companies WHERE campaign_id = $1`,
                        [campaign.id],
                    );
                }
                // Delete campaigns
                await client.query(
                    `DELETE FROM campaigns WHERE workspace_id = $1`,
                    [workspaceId],
                );
            }
            await client.query("COMMIT");
            console.log(
                "User already exists. All campaign-related data for their workspace(s) has been deleted. User is now in a clean state.",
            );
            return;
        }
        // User does not exist: proceed with full insert logic
        userId = await createUserWithSQL(client, user);
        // Create workspace
        const workspaceId = uuidv4();
        const workspaceName = `${user.name}'s Workspace`;
        await client.query(
            "INSERT INTO workspaces (id, name, owner_id, created_at, updated_at) VALUES ($1, $2, $3, NOW(), NOW())",
            [workspaceId, workspaceName, userId],
        );
        await client.query(
            `INSERT INTO workspace_users (id, workspace_id, user_id, role, created_at, updated_at) VALUES ($1, $2, $3, $4, NOW(), NOW())`,
            [uuidv4(), workspaceId, userId, "Owner"],
        );
        // Create subscription
        const subscriptionId = uuidv4();
        await client.query(
            `INSERT INTO subscriptions (
                id, plan_id, renewal_period, renewal_date, start_date, end_date,
                created_at, updated_at, status, is_default, auto_credit_topup,
                threshold, topup_amount, stripe_subscription_id
            ) VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW(), $7, $8, $9, $10, $11, $12)`,
            [
                subscriptionId,
                user.plan_id,
                "monthly",
                new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
                new Date(),
                new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
                "active",
                true,
                false,
                10,
                100,
                `sub_${uuidv4().substring(0, 8)}`,
            ],
        );
        await client.query(
            "UPDATE workspaces SET subscription_id = $1 WHERE id = $2",
            [subscriptionId, workspaceId],
        );
        // Set raw_app_meta_data
        await client.query(
            `UPDATE auth.users SET raw_app_meta_data = $1 WHERE id = $2`,
            [
                JSON.stringify({
                    provider: "email",
                    providers: ["email"],
                    current_workspace_id: workspaceId,
                }),
                userId,
            ],
        );
        // Company details
        await client.query(
            `INSERT INTO company_details (
                id, company_name, company_website, company_overview, use_in_campaigns, company_description, offerings, competitive_advantage, competitors, buyers, users, industries, linkedin_url, twitter_url, company_address, workspace_id, created_at
            ) VALUES (
                $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, NOW()
            )`,
            [
                uuidv4(),
                companyDetails.company_name,
                companyDetails.company_website,
                companyDetails.company_overview,
                companyDetails.use_in_campaigns,
                companyDetails.company_description,
                companyDetails.offerings,
                companyDetails.competitive_advantage,
                companyDetails.competitors,
                companyDetails.buyers,
                companyDetails.users,
                companyDetails.industries,
                companyDetails.linkedin_url,
                companyDetails.twitter_url,
                companyDetails.company_address,
                workspaceId,
            ],
        );
        // Mailbox
        const mailboxId = uuidv4();
        await client.query(
            `INSERT INTO mailboxes (
                id, email, provider, status, imap_host, imap_port, smtp_host, smtp_port, created_at, updated_at, last_refreshed_at, workspace_id, consecutive_error_count
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW(), NOW(), $9, $10)`,
            [
                mailboxId,
                user.email,
                "gmail",
                "Connected",
                "imap.gmail.com",
                993,
                "smtp.gmail.com",
                587,
                workspaceId,
                0,
            ],
        );
        // Seller persona
        const sellerPersonaId = uuidv4();
        await client.query(
            `INSERT INTO seller_personas (
                id, name, title, company_name, company_url, signature_html, signature_text, workspace_id, created_at, updated_at
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())`,
            [
                sellerPersonaId,
                user.name,
                "Senior Sales Executive",
                "InstSDR",
                "https://reachpilot.ai",
                `<p>Best regards,<br>${user.name}<br>Senior Sales Executive<br>InstSDR</p>`,
                `Best regards,\n${user.name}\nSenior Sales Executive\nInstSDR`,
                workspaceId,
            ],
        );
        // Connect mailbox to seller persona
        await client.query(
            `INSERT INTO mailbox_seller_personas (mailbox_id, seller_persona_id, created_at, updated_at) VALUES ($1, $2, NOW(), NOW())`,
            [mailboxId, sellerPersonaId],
        );
        await client.query("COMMIT");
        console.log(
            "Seeded e2e@test.com user, workspace, company, mailbox, and seller persona for e2e campaign test!",
        );
    } catch (err) {
        if (client) {
            await client.query("ROLLBACK").catch(() => {});
        }
        console.error("Error in e2e campaign user seed:", err);
        process.exitCode = 1;
    } finally {
        if (client) {
            client.release();
        }
        await pool.end();
    }
}

main();
