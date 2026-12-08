import db from "@/server/services/db";
import { v4 as uuidv4 } from "uuid";
import bcrypt from "bcryptjs";

const user = {
    email: process.env.E2E_TEST_EMAIL || "e2e@test.com",
    name: process.env.E2E_TEST_NAME || "E2E User",
    role: "Owner",
    // 🔒 Security: Use environment variable for test password instead of hardcoding
    password: process.env.E2E_TEST_PASSWORD || "test_password_123",
    plan_id:
        process.env.E2E_TEST_PLAN_ID || "e1aeb64a-96b8-4a53-b3de-b411bb753760", // Pro Tier
};

const companyDetails = {
    company_name: process.env.E2E_TEST_COMPANY_NAME || "ReachPilot-AI",
    company_website:
        process.env.E2E_TEST_COMPANY_WEBSITE || "https://reachpilot.ai",
    company_overview:
        process.env.E2E_TEST_COMPANY_OVERVIEW ||
        "AI-powered sales development platform that automates outbound sales while maintaining a personal touch.",
    use_in_campaigns: true,
    company_description:
        process.env.E2E_TEST_COMPANY_DESCRIPTION ||
        "ReachPilot-AI is an innovative AI-powered sales development platform that helps businesses automate their outbound sales processes without losing the human element. By leveraging cutting-edge AI technology, ReachPilot-AI enables companies to scale their sales efforts efficiently while maintaining personalized communication with potential customers.",
    offerings:
        process.env.E2E_TEST_OFFERINGS ||
        "AI sales development platform, automated email campaigns, buyer persona generation, sales intelligence tools, CRM integration.",
    competitive_advantage:
        process.env.E2E_TEST_COMPETITIVE_ADVANTAGE ||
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
    linkedin_url:
        process.env.E2E_TEST_LINKEDIN_URL ||
        "https://linkedin.com/company/reachpilot",
    twitter_url:
        process.env.E2E_TEST_TWITTER_URL || "https://twitter.com/reachpilot",
    company_address:
        process.env.E2E_TEST_COMPANY_ADDRESS ||
        "525 Market St, San Francisco, CA 94105",
};

export async function seedE2ECampaignUser() {
    // Check if user exists
    const existingUser = await db("auth.users")
        .where({ email: user.email })
        .first();
    if (existingUser) {
        // Clean up campaign-related data for all their workspaces
        const workspaces = await db("workspaces")
            .join(
                "workspace_users",
                "workspaces.id",
                "workspace_users.workspace_id",
            )
            .where("workspace_users.user_id", existingUser.id)
            .select("workspaces.id");
        for (const { id: workspaceId } of workspaces) {
            const campaigns = await db("campaigns").where({
                workspace_id: workspaceId,
            });
            for (const campaign of campaigns) {
                await db("email_activity_events")
                    .whereIn(
                        "email_id",
                        db("emails")
                            .where({ campaign_id: campaign.id })
                            .select("id"),
                    )
                    .del();
                await db("emails").where({ campaign_id: campaign.id }).del();
                await db("campaign_contacts")
                    .where({ campaign_id: campaign.id })
                    .del();
                await db("campaign_companies")
                    .where({ campaign_id: campaign.id })
                    .del();
            }
            await db("campaigns").where({ workspace_id: workspaceId }).del();
        }
        // Optionally, you can also reset mailbox, seller persona, etc. if needed
        return;
    }

    // Insert user, workspace, etc.
    // Note: No longer need user_app_access_permissions - access is validated by business email check
    const userId = uuidv4();
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(user.password, saltRounds);
    await db("auth.users").insert({
        instance_id: "00000000-0000-0000-0000-000000000000",
        id: userId,
        aud: "authenticated",
        role: "authenticated",
        email: user.email,
        encrypted_password: hashedPassword,
        email_confirmed_at: db.fn.now(),
        recovery_sent_at: db.fn.now(),
        last_sign_in_at: db.fn.now(),
        raw_app_meta_data: JSON.stringify({
            provider: "email",
            providers: ["email"],
        }),
        raw_user_meta_data: JSON.stringify({ full_name: user.name }),
        created_at: db.fn.now(),
        updated_at: db.fn.now(),
        confirmation_token: "",
        email_change: "",
        email_change_token_new: "",
        recovery_token: "",
    });
    // Insert identity
    await db("auth.identities").insert({
        id: uuidv4(),
        user_id: userId,
        identity_data: JSON.stringify({ sub: userId, email: user.email }),
        provider: "email",
        provider_id: user.email,
        last_sign_in_at: db.fn.now(),
        created_at: db.fn.now(),
        updated_at: db.fn.now(),
    });
    // Insert profile
    const [firstName, lastName = ""] = user.name.split(" ");
    await db("profiles").insert({
        id: userId,
        email: user.email,
        first_name: firstName,
        last_name: lastName,
    });
    // Insert workspace
    const workspaceId = uuidv4();
    await db("workspaces").insert({
        id: workspaceId,
        name: `${user.name}'s Workspace`,
        owner_id: userId,
        created_at: db.fn.now(),
        updated_at: db.fn.now(),
    });
    await db("workspace_users").insert({
        id: uuidv4(),
        workspace_id: workspaceId,
        user_id: userId,
        role: "Owner",
        created_at: db.fn.now(),
        updated_at: db.fn.now(),
    });
    // Insert subscription
    const subscriptionId = uuidv4();
    await db("subscriptions").insert({
        id: subscriptionId,
        plan_id: user.plan_id,
        renewal_period: "monthly",
        renewal_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        start_date: new Date(),
        end_date: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        created_at: db.fn.now(),
        updated_at: db.fn.now(),
        status: "active",
        is_default: true,
        auto_credit_topup: false,
        threshold: 10,
        topup_amount: 100,
        stripe_subscription_id: `sub_${uuidv4().substring(0, 8)}`,
    });
    await db("workspaces")
        .where({ id: workspaceId })
        .update({ subscription_id: subscriptionId });
    // Set raw_app_meta_data
    await db("auth.users")
        .where({ id: userId })
        .update({
            raw_app_meta_data: JSON.stringify({
                provider: "email",
                providers: ["email"],
                current_workspace_id: workspaceId,
            }),
        });
    // Insert company details
    await db("company_details").insert({
        id: uuidv4(),
        company_name: companyDetails.company_name,
        company_website: companyDetails.company_website,
        company_overview: companyDetails.company_overview,
        use_in_campaigns: companyDetails.use_in_campaigns,
        company_description: companyDetails.company_description,
        offerings: companyDetails.offerings,
        competitive_advantage: companyDetails.competitive_advantage,
        competitors: companyDetails.competitors,
        buyers: companyDetails.buyers,
        users: companyDetails.users,
        industries: companyDetails.industries,
        linkedin_url: companyDetails.linkedin_url,
        twitter_url: companyDetails.twitter_url,
        company_address: companyDetails.company_address,
        workspace_id: workspaceId,
        created_at: db.fn.now(),
    });
    // Insert mailbox
    const mailboxId = uuidv4();
    await db("mailboxes").insert({
        id: mailboxId,
        email: user.email,
        provider: "gmail",
        status: "Connected",
        imap_host: "imap.gmail.com",
        imap_port: 993,
        smtp_host: "smtp.gmail.com",
        smtp_port: 587,
        created_at: db.fn.now(),
        updated_at: db.fn.now(),
        last_refreshed_at: db.fn.now(),
        workspace_id: workspaceId,
        consecutive_error_count: 0,
    });
    // Insert seller persona
    const sellerPersonaId = uuidv4();
    await db("seller_personas").insert({
        id: sellerPersonaId,
        name: user.name,
        title: "Senior Sales Executive",
        company_name: "InstSDR",
        company_url: "https://reachpilot.ai",
        signature_html: `<p>Best regards,<br>${user.name}<br>Senior Sales Executive<br>InstSDR</p>`,
        signature_text: `Best regards,\n${user.name}\nSenior Sales Executive\nInstSDR`,
        workspace_id: workspaceId,
        created_at: db.fn.now(),
        updated_at: db.fn.now(),
    });
    // Connect mailbox to seller persona
    await db("mailbox_seller_personas").insert({
        mailbox_id: mailboxId,
        seller_persona_id: sellerPersonaId,
        created_at: db.fn.now(),
        updated_at: db.fn.now(),
    });
}
