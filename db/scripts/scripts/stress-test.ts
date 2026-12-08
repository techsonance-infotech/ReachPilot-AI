import { supabase } from "../api/supabase";
import { SendMessageBatchCommand, SQSClient } from "@aws-sdk/client-sqs";
import { RunScriptOptions } from "../utils/run";

const numberOfUsers = 50;
const numberOfMailboxesPerUser = 1;

export const ENV = ["AWS_ACCESS_KEY_ID", "AWS_SECRET_ACCESS_KEY"] as const;

/**
 * This script:
 * - creates numberOfUsers users
 * - creates workspace for those users
 * - creates for each user:
 *   - numberOfMailboxesPerUser mailboxes
 *   - seller_personas
 *   - connect mailboxes to seller_personas
 *   - campaign
 *   - campaign_company
 *   - connect seller_personas to campaign
 * - launch the campaigns
 *   - push campaign_id to queue
 */
export default async function setupWorkspace({
    env,
}: RunScriptOptions<typeof ENV>) {
    console.log(`Creating ${numberOfUsers} users`);

    const userIds: string[] = [];
    for (let i = 0; i < numberOfUsers; i++) {
        await supabase
            .from("user_app_access_permissions")
            .insert({ email: `user@example${i}.com`, allow_app_access: true });

        const { data, error } = await supabase.auth.admin.createUser({
            email: `user@example${i}.com`,
            // 🔒 Security: Use environment variable for test password instead of hardcoding
            password: process.env.STRESS_TEST_PASSWORD || "test_password_123",
        });
        if (error) {
            console.error("Error fetching users");
            console.error(error);

            return;
        }

        userIds.push(data.user.id);
    }

    const workspaceIds: string[] = [];
    for (let i = 0; i < numberOfUsers; i++) {
        const { data, error } = await supabase
            .from("workspaces")
            .select("*")
            .eq("owner_id", userIds[i])
            .maybeSingle();

        if (error) {
            console.error("Error fetching workspaces");
            console.error(error);
            return;
        }

        workspaceIds.push(data!.id);
    }

    for (let i = 0; i < numberOfUsers; i++) {
        const { error } = await supabase.from("company_details").insert({
            company_name: `Example${i}`,
            company_website: `example${i}.com`,
            use_in_campaigns: true,
            company_description: `Example${i} is a company focused on enhancing Sales Development Representative (SDR) productivity through the use of AI, psychology, brand tone, spam filtering, and other factors. The platform creates hyper-personalized outreach sequences with automatic response handling to help businesses book more meetings at a lower cost.`,
            offerings: `Example${i} offers a platform that automates and optimizes email outreach for SDRs. The key features include hyper-personalized outreach sequences, automatic response handling, and lead generation through partnerships with industry-leading companies.`,
            competitive_advantage:
                "Our secret sauce is that we use an algorithmic AI-powered feedback loop to achieve the best performance of the emails and achieve high reply rates. We also offer deep enrichment and research of the buyer persona and the targeted leads\nWe also use multi-channel outreach which instantly doesn't have",
            competitors: [
                "Outreach.io - https://www.outreach.io",
                "Instantly - https://instantly.ai",
            ],
            linkedin_url: "",
            twitter_url: "",
            created_at: "2024-08-29T15:39:29.199Z",
            workspace_id: workspaceIds[i],
            company_address: `Address ${i}, USA CA`,
            company_overview: null,
        });

        if (error) {
            console.error("Error creating company details");
            console.error(error);

            throw error;
        }
    }

    console.log(`Creating ${numberOfMailboxesPerUser} mailboxes for each user`);

    const mailboxIds: string[][] = [];
    for (let i = 0; i < numberOfUsers; i++) {
        mailboxIds.push([]);
        for (let j = 0; j < numberOfMailboxesPerUser; j++) {
            const { data, error } = await supabase
                .from("mailboxes")
                .insert({
                    workspace_id: workspaceIds[i],
                    email: `user${i}@example${i}.com`,
                    imap_host: "imap.gmail.com",
                    imap_port: 993,
                    // 🔒 Security: Use environment variable for test password instead of hardcoding
                    imap_password:
                        process.env.STRESS_TEST_IMAP_PASSWORD ||
                        "test_imap_password_123",
                    provider: "gmail",
                    smtp_host: "smtp.gmail.com",
                    smtp_port: 587,
                })
                .select("id")
                .single();

            if (error) {
                console.error("Error creating mailbox");
                console.error(error);
                return;
            }

            mailboxIds[i].push(data.id);
        }
    }

    const sellerPersonaIds: string[] = [];
    for (let i = 0; i < numberOfUsers; i++) {
        const { data, error } = await supabase
            .from("seller_personas")
            .insert({
                workspace_id: workspaceIds[i],
                name: `John Doe`,
                title: `CEO`,
                company_name: `example_${i}`,
                company_url: `https://example${i}.com`,
                signature_html: `<p>John Doe</p>`,
                signature_text: "John Doe",
            })
            .select("id")
            .single();

        if (error) {
            console.error("Error creating seller persona");
            console.error(error);
            return;
        }

        sellerPersonaIds.push(data.id);

        for (let j = 0; j < numberOfMailboxesPerUser; j++) {
            const { error } = await supabase
                .from("mailbox_seller_personas")
                .insert({
                    mailbox_id: mailboxIds[i][j],
                    seller_persona_id: data.id,
                });

            if (error) {
                console.error("Error connecting mailbox to seller persona");
                console.error(error);
                return;
            }
        }
    }

    console.log(`Creating campaign for each user`);

    const campaignIds: string[] = [];
    for (let i = 0; i < numberOfUsers; i++) {
        const { data: videoLandingPage, error: videoError } = await supabase
            .from("video_landing_page_settings")
            .insert({
                name: "Landing page",
                workspace_id: workspaceIds[i],
                background_color: "#ffffff",
                primary_button_color: "#5ca3ff",
                logo_image:
                    "https://reachpilot-public-videos.s3.us-east-2.amazonaws.com/afce7656-8961-4f37-94ed-10af4296b5db%2Flogo.png",
                hero_banner_image:
                    "https://reachpilot-public-videos.s3.us-east-2.amazonaws.com/afce7656-8961-4f37-94ed-10af4296b5db%2Flogo.png",
                embed_url: "https://calendly.com/raja-reachpilot/30min",
                call_to_action_text: "Visit website",
                call_to_action_url: "reachpilot.ai",
                hero_subtitle: "Transform your outreach strategy",
                hero_video_url: "https://example.com/video.mp4",
            })
            .select()
            .single();
        if (videoError) {
            throw videoError;
        }

        const { data, error } = await supabase
            .from("campaigns")
            .insert({
                status: "Draft",
                name: `Campaign for Example${i}`,
                url_submitted: `https://example${i}.com`,
                offer: [
                    `Discover how https://example${i}.com can transform your outreach strategy by automating and personalizing your email campaigns. Our AI-driven platform helps sales teams achieve higher response rates and book more meetings without the hassle of manual email creation or management. With our extensive lead database and unique approach, you can streamline your outreach and focus on what truly matters: closing deals.`,
                ],
                created_at: "2024-12-16T14:25:44.393Z",
                updated_at: "2024-12-16T14:27:09.164Z",
                lead_count: 1000,
                lead_info: { type: "New" },
                metadata: { emailSequences: [] },
                recipient_timezone: "Automatic",
                pitch_video_url:
                    "afce7656-8961-4f37-94ed-10af4296b5db_48271e11-837a-412f-975c-8d293255b765/pitch (1).mp4",
                intro_video_url:
                    "afce7656-8961-4f37-94ed-10af4296b5db_48271e11-837a-412f-975c-8d293255b765/intro2 (1).mp4",
                workspace_id: workspaceIds[i],
                type: "One click",
                video_landing_page_id: videoLandingPage.id,
                sending_schedule: ["Mon", "Tue", "Wed", "Thu", "Fri"],
            })
            .select("id")
            .single();

        if (error) {
            console.error("Error creating campaign");
            console.error(error);
            return;
        }

        campaignIds.push(data.id);

        await supabase.from("campaign_companies").insert([
            {
                campaign_id: data.id,
                company_name: `Example${i}`,
                company_url: `https://example${i}.com`,
                products: `[{"name": "Example${i} Platform", "description": "A platform that automates and enhances email outreach for Sales Development Representatives (SDRs) using AI to create hyper-personalized sequences, handle responses, and generate leads."}]`,
                buyer_personas: [
                    {
                        name: "Leesa Rice",
                        leads: {
                            people: [
                                {
                                    id: "66f68987a2325e00017715cd",
                                    city: "Charlotte",
                                    name: "Leesa Rice",
                                    email: "email_not_unlocked@domain.com",
                                    state: "North Carolina",
                                    title: "Chief Sales Officer",
                                    country: "United States",
                                    headline:
                                        "Chief Sales Officer at Sanderson Firm PLLC,\\n\\nRISE Professionals Ambassador",
                                    functions: ["sales"],
                                    last_name: "Rice",
                                    photo_url:
                                        "https://media.licdn.com/dms/image/v2/D5603AQHfaoUCNQAuhA/profile-displayphoto-shrink_200_200/profile-displayphoto-shrink_200_200/0/1675819229953?e=2147483647&v=beta&t=sC7tNy_ja2o0G0V3cFONaTGQlW1BlDdY-RtNShdd2PE",
                                    seniority: "c_suite",
                                    first_name: "Leesa",
                                    github_url: null,
                                    departments: ["c_suite", "master_sales"],
                                    show_intent: true,
                                    twitter_url: null,
                                    email_status: "verified",
                                    facebook_url: null,
                                    linkedin_url:
                                        "http://www.linkedin.com/in/leesa-rice-8b653016",
                                    organization: {
                                        id: "60b1e8623dfc820001ab06e7",
                                        name: "Sanderson Firm PLLC",
                                        phone: "+1 941-479-9877",
                                        blog_url: null,
                                        logo_url:
                                            "https://zenprospect-production.s3.amazonaws.com/uploads/pictures/675fd902f4d9e000011cf2ec/picture",
                                        languages: [],
                                        twitter_url: null,
                                        website_url:
                                            "http://www.sandersoncomp.com",
                                        facebook_url: null,
                                        founded_year: 2021,
                                        linkedin_uid: "74574997",
                                        linkedin_url:
                                            "http://www.linkedin.com/company/sanderson-firm-pllc",
                                        alexa_ranking: null,
                                        angellist_url: null,
                                        primary_phone: {
                                            number: "+1 941-479-9877",
                                            source: "Scraped",
                                            sanitized_number: "+19414799877",
                                        },
                                        crunchbase_url: null,
                                        primary_domain: "sandersoncomp.com",
                                        sanitized_phone: "+19414799877",
                                        publicly_traded_symbol: null,
                                        publicly_traded_exchange: null,
                                    },
                                    subdepartments: [
                                        "sales_executive",
                                        "sales",
                                    ],
                                    intent_strength: null,
                                    organization_id: "60b1e8623dfc820001ab06e7",
                                    employment_history: [
                                        {
                                            id: "675dad9a8fa4450001d048b7",
                                            _id: "675dad9a8fa4450001d048b7",
                                            key: "675dad9a8fa4450001d048b7",
                                            kind: null,
                                            major: null,
                                            title: "Chief Sales Officer",
                                            degree: null,
                                            emails: null,
                                            current: true,
                                            end_date: null,
                                            created_at: null,
                                            start_date: "2022-04-01",
                                            updated_at: null,
                                            description: null,
                                            grade_level: null,
                                            raw_address: null,
                                            organization_id:
                                                "60b1e8623dfc820001ab06e7",
                                            organization_name:
                                                "Sanderson Firm PLLC",
                                        },
                                        {
                                            id: "675dad9a8fa4450001d048b8",
                                            _id: "675dad9a8fa4450001d048b8",
                                            key: "675dad9a8fa4450001d048b8",
                                            kind: null,
                                            major: null,
                                            title: "Senior Vice President",
                                            degree: null,
                                            emails: null,
                                            current: false,
                                            end_date: "2022-03-01",
                                            created_at: null,
                                            start_date: "2020-09-01",
                                            updated_at: null,
                                            description: null,
                                            grade_level: null,
                                            raw_address: null,
                                            organization_id:
                                                "54a1350669702d36c9169700",
                                            organization_name: "ISG",
                                        },
                                        {
                                            id: "675dad9a8fa4450001d048b9",
                                            _id: "675dad9a8fa4450001d048b9",
                                            key: "675dad9a8fa4450001d048b9",
                                            kind: null,
                                            major: null,
                                            title: "Vice President of National Accounts",
                                            degree: null,
                                            emails: null,
                                            current: false,
                                            end_date: "2020-09-01",
                                            created_at: null,
                                            start_date: "2014-10-01",
                                            updated_at: null,
                                            description: null,
                                            grade_level: null,
                                            raw_address: null,
                                            organization_id:
                                                "54a11dd369702d9d7e4f3701",
                                            organization_name:
                                                "Franco Signor LLC",
                                        },
                                        {
                                            id: "675dad9a8fa4450001d048ba",
                                            _id: "675dad9a8fa4450001d048ba",
                                            key: "675dad9a8fa4450001d048ba",
                                            kind: null,
                                            major: null,
                                            title: "Director of Sales",
                                            degree: null,
                                            emails: null,
                                            current: false,
                                            end_date: "2014-10-01",
                                            created_at: null,
                                            start_date: "2013-11-01",
                                            updated_at: null,
                                            description: null,
                                            grade_level: null,
                                            raw_address: null,
                                            organization_id: null,
                                            organization_name:
                                                "Network Synergy Group",
                                        },
                                        {
                                            id: "675dad9a8fa4450001d048bb",
                                            _id: "675dad9a8fa4450001d048bb",
                                            key: "675dad9a8fa4450001d048bb",
                                            kind: null,
                                            major: null,
                                            title: "Executive Vice President of Medicare Marketing",
                                            degree: null,
                                            emails: null,
                                            current: false,
                                            end_date: "2013-08-01",
                                            created_at: null,
                                            start_date: "2010-08-01",
                                            updated_at: null,
                                            description: null,
                                            grade_level: null,
                                            raw_address: null,
                                            organization_id:
                                                "54a11c5f69702d77c262ad00",
                                            organization_name:
                                                "Burns White LLC",
                                        },
                                        {
                                            id: "675dad9a8fa4450001d048bc",
                                            _id: "675dad9a8fa4450001d048bc",
                                            key: "675dad9a8fa4450001d048bc",
                                            kind: null,
                                            major: null,
                                            title: "Vice President of National Sales",
                                            degree: null,
                                            emails: null,
                                            current: false,
                                            end_date: "2010-07-01",
                                            created_at: null,
                                            start_date: "2008-08-01",
                                            updated_at: null,
                                            description: null,
                                            grade_level: null,
                                            raw_address: null,
                                            organization_id: null,
                                            organization_name: "TechHealth",
                                        },
                                        {
                                            id: "675dad9a8fa4450001d048bd",
                                            _id: "675dad9a8fa4450001d048bd",
                                            key: "675dad9a8fa4450001d048bd",
                                            kind: null,
                                            major: null,
                                            title: "Director  of Sales",
                                            degree: null,
                                            emails: null,
                                            current: false,
                                            end_date: "2008-08-01",
                                            created_at: null,
                                            start_date: "2006-02-01",
                                            updated_at: null,
                                            description: null,
                                            grade_level: null,
                                            raw_address: null,
                                            organization_id:
                                                "54a23bab74686930c2363418",
                                            organization_name:
                                                "Gould & Lamb, LLC",
                                        },
                                        {
                                            id: "675dad9a8fa4450001d048be",
                                            _id: "675dad9a8fa4450001d048be",
                                            key: "675dad9a8fa4450001d048be",
                                            kind: null,
                                            major: null,
                                            title: "Director of Business Development",
                                            degree: null,
                                            emails: null,
                                            current: false,
                                            end_date: "2006-02-01",
                                            created_at: null,
                                            start_date: "2003-02-01",
                                            updated_at: null,
                                            description: null,
                                            grade_level: null,
                                            raw_address: null,
                                            organization_id: null,
                                            organization_name:
                                                "Corporate Surveillance & Investigations",
                                        },
                                        {
                                            id: "675dad9a8fa4450001d048bf",
                                            _id: "675dad9a8fa4450001d048bf",
                                            key: "675dad9a8fa4450001d048bf",
                                            kind: null,
                                            major: null,
                                            title: "Marketing Representative",
                                            degree: null,
                                            emails: null,
                                            current: false,
                                            end_date: "2003-02-01",
                                            created_at: null,
                                            start_date: "2001-02-01",
                                            updated_at: null,
                                            description: null,
                                            grade_level: null,
                                            raw_address: null,
                                            organization_id: null,
                                            organization_name:
                                                "Case-Closed Investigations",
                                        },
                                        {
                                            id: "675dad9a8fa4450001d048c0",
                                            _id: "675dad9a8fa4450001d048c0",
                                            key: "675dad9a8fa4450001d048c0",
                                            kind: null,
                                            major: null,
                                            title: "Senior Claim Representative",
                                            degree: null,
                                            emails: null,
                                            current: false,
                                            end_date: "2001-02-01",
                                            created_at: null,
                                            start_date: "1995-01-01",
                                            updated_at: null,
                                            description: null,
                                            grade_level: null,
                                            raw_address: null,
                                            organization_id:
                                                "54a1204869702d8aa1822d02",
                                            organization_name: "The Hartford",
                                        },
                                    ],
                                    is_likely_to_engage: true,
                                    email_domain_catchall: true,
                                    revealed_for_current_team: true,
                                    extrapolated_email_confidence: null,
                                },
                            ],
                            pagination: {
                                page: 1,
                                per_page: 10,
                                total_pages: 296,
                                total_entries: 2956,
                            },
                        },
                        title: "Chief Sales Officer",
                        traits: {
                            goals: [
                                "Boosting sales productivity",
                                "Enhancing lead quality",
                                "Improving team performance",
                            ],
                            challenges: [
                                "Aligning sales and marketing efforts",
                                "Increasing lead conversion rates",
                                "Optimizing the sales process",
                            ],
                            responsibilities: [
                                "Oversee sales strategy",
                                "Drive revenue growth",
                                "Manage sales team performance",
                            ],
                            competitive_advantages: [
                                "AI-driven insights for better decision making",
                                "Personalized outreach that resonates with leads",
                                "Efficient response handling to reduce manual work",
                            ],
                        },
                        selected: true,
                        company_name: "Sanderson Firm PLLC",
                    },
                    {
                        name: "Mark Copeland",
                        leads: {
                            people: [
                                {
                                    id: "67003c00dafc4100011d6d9e",
                                    city: "Hershey",
                                    name: "Mark Copeland",
                                    email: "email_not_unlocked@domain.com",
                                    state: "Pennsylvania",
                                    title: "Vice President Sales",
                                    country: "United States",
                                    headline:
                                        "The Value Analysis Whisperer - Helping you understand how to get your Medical Device product approved in Hospitals and ASCs",
                                    functions: ["sales"],
                                    last_name: "Copeland",
                                    photo_url:
                                        "https://static.licdn.com/aero-v1/sc/h/9c8pery4andzj6ohjkjp54ma2",
                                    seniority: "vp",
                                    first_name: "Mark",
                                    github_url: null,
                                    departments: ["master_sales"],
                                    show_intent: true,
                                    twitter_url: null,
                                    email_status: "verified",
                                    facebook_url: null,
                                    linkedin_url:
                                        "http://www.linkedin.com/in/mark-copeland-50712b4",
                                    organization: {
                                        id: "5c279e1c80f93e58d9267928",
                                        name: "3T Medical Systems",
                                        phone: "+1 734-525-9580",
                                        blog_url: null,
                                        logo_url:
                                            "https://zenprospect-production.s3.amazonaws.com/uploads/pictures/6743670016d4870001e7aa03/picture",
                                        languages: [],
                                        twitter_url: null,
                                        website_url: "http://www.3tmedical.com",
                                        facebook_url: null,
                                        founded_year: 1998,
                                        linkedin_uid: "18683510",
                                        linkedin_url:
                                            "http://www.linkedin.com/company/3t-medical-systems",
                                        alexa_ranking: null,
                                        angellist_url: null,
                                        primary_phone: {
                                            number: "+1 734-525-9580",
                                            source: "Owler",
                                            sanitized_number: "+17345259580",
                                        },
                                        crunchbase_url: null,
                                        primary_domain: "3tmedical.com",
                                        sanitized_phone: "+17345259580",
                                        publicly_traded_symbol: null,
                                        publicly_traded_exchange: null,
                                    },
                                    subdepartments: ["sales"],
                                    intent_strength: null,
                                    organization_id: "5c279e1c80f93e58d9267928",
                                    employment_history: [
                                        {
                                            id: "675ec85f57f3fc00014afc88",
                                            _id: "675ec85f57f3fc00014afc88",
                                            key: "675ec85f57f3fc00014afc88",
                                            kind: null,
                                            major: null,
                                            title: "Vice President Sales",
                                            degree: null,
                                            emails: null,
                                            current: true,
                                            end_date: null,
                                            created_at: null,
                                            start_date: "2015-06-01",
                                            updated_at: null,
                                            description: null,
                                            grade_level: null,
                                            raw_address: null,
                                            organization_id:
                                                "5c279e1c80f93e58d9267928",
                                            organization_name:
                                                "3T Medical Systems, Inc.",
                                        },
                                        {
                                            id: "675ec85f57f3fc00014afc89",
                                            _id: "675ec85f57f3fc00014afc89",
                                            key: "675ec85f57f3fc00014afc89",
                                            kind: null,
                                            major: null,
                                            title: "Partner",
                                            degree: null,
                                            emails: null,
                                            current: false,
                                            end_date: "2015-06-01",
                                            created_at: null,
                                            start_date: "2013-03-01",
                                            updated_at: null,
                                            description: null,
                                            grade_level: null,
                                            raw_address: null,
                                            organization_id: null,
                                            organization_name: "10X Medical",
                                        },
                                        {
                                            id: "675ec85f57f3fc00014afc8a",
                                            _id: "675ec85f57f3fc00014afc8a",
                                            key: "675ec85f57f3fc00014afc8a",
                                            kind: null,
                                            major: null,
                                            title: "Senior Spine Territory Manager",
                                            degree: null,
                                            emails: null,
                                            current: false,
                                            end_date: "2013-04-01",
                                            created_at: null,
                                            start_date: "2010-08-01",
                                            updated_at: null,
                                            description: null,
                                            grade_level: null,
                                            raw_address: null,
                                            organization_id:
                                                "54a126f569702d8eeb5d8d00",
                                            organization_name: "Globus Medical",
                                        },
                                        {
                                            id: "675ec85f57f3fc00014afc8b",
                                            _id: "675ec85f57f3fc00014afc8b",
                                            key: "675ec85f57f3fc00014afc8b",
                                            kind: null,
                                            major: null,
                                            title: "Senior Spine Sales Consultant",
                                            degree: null,
                                            emails: null,
                                            current: false,
                                            end_date: "2010-08-01",
                                            created_at: null,
                                            start_date: "2010-05-01",
                                            updated_at: null,
                                            description: null,
                                            grade_level: null,
                                            raw_address: null,
                                            organization_id:
                                                "54a126f569702d8eeb5d8d00",
                                            organization_name: "Globus Medical",
                                        },
                                        {
                                            id: "675ec85f57f3fc00014afc8c",
                                            _id: "675ec85f57f3fc00014afc8c",
                                            key: "675ec85f57f3fc00014afc8c",
                                            kind: null,
                                            major: null,
                                            title: "Senior Spine Sales Consultant",
                                            degree: null,
                                            emails: null,
                                            current: false,
                                            end_date: "2010-02-01",
                                            created_at: null,
                                            start_date: "2004-11-01",
                                            updated_at: null,
                                            description: null,
                                            grade_level: null,
                                            raw_address: null,
                                            organization_id: null,
                                            organization_name:
                                                "L5 Surgical, LLC, Inc",
                                        },
                                        {
                                            id: "675ec85f57f3fc00014afc8d",
                                            _id: "675ec85f57f3fc00014afc8d",
                                            key: "675ec85f57f3fc00014afc8d",
                                            kind: null,
                                            major: null,
                                            title: "Territory Sales Specialist",
                                            degree: null,
                                            emails: null,
                                            current: false,
                                            end_date: "2004-11-01",
                                            created_at: null,
                                            start_date: "2000-03-01",
                                            updated_at: null,
                                            description: null,
                                            grade_level: null,
                                            raw_address: null,
                                            organization_id: null,
                                            organization_name: "Cephalon, Inc",
                                        },
                                        {
                                            id: "675ec85f57f3fc00014afc8e",
                                            _id: "675ec85f57f3fc00014afc8e",
                                            key: "675ec85f57f3fc00014afc8e",
                                            kind: null,
                                            major: null,
                                            title: "Healthcare Representative",
                                            degree: null,
                                            emails: null,
                                            current: false,
                                            end_date: "1998-10-01",
                                            created_at: null,
                                            start_date: "1996-10-01",
                                            updated_at: null,
                                            description: null,
                                            grade_level: null,
                                            raw_address: null,
                                            organization_id:
                                                "54a11e6069702d94a4944501",
                                            organization_name: "Pfizer Inc",
                                        },
                                        {
                                            id: "675ec85f57f3fc00014afc8f",
                                            _id: "675ec85f57f3fc00014afc8f",
                                            key: "675ec85f57f3fc00014afc8f",
                                            kind: null,
                                            major: null,
                                            title: "Field Sales Manager",
                                            degree: null,
                                            emails: null,
                                            current: false,
                                            end_date: "1996-09-01",
                                            created_at: null,
                                            start_date: "1995-06-01",
                                            updated_at: null,
                                            description: null,
                                            grade_level: null,
                                            raw_address: null,
                                            organization_id: null,
                                            organization_name: "Wenco Windows",
                                        },
                                        {
                                            id: "675ec85f57f3fc00014afc90",
                                            _id: "675ec85f57f3fc00014afc90",
                                            key: "675ec85f57f3fc00014afc90",
                                            kind: null,
                                            major: null,
                                            title: "Account Manager",
                                            degree: null,
                                            emails: null,
                                            current: false,
                                            end_date: "1995-06-01",
                                            created_at: null,
                                            start_date: "1995-01-01",
                                            updated_at: null,
                                            description: null,
                                            grade_level: null,
                                            raw_address: null,
                                            organization_id:
                                                "57c504d1a6da9869f3905c17",
                                            organization_name:
                                                "Manchester Industries",
                                        },
                                        {
                                            id: "675ec85f57f3fc00014afc91",
                                            _id: "675ec85f57f3fc00014afc91",
                                            key: "675ec85f57f3fc00014afc91",
                                            kind: null,
                                            major: null,
                                            title: "Assistant Men's Basketball Coach",
                                            degree: null,
                                            emails: null,
                                            current: false,
                                            end_date: "1994-08-01",
                                            created_at: null,
                                            start_date: "1993-05-01",
                                            updated_at: null,
                                            description: null,
                                            grade_level: null,
                                            raw_address: null,
                                            organization_id:
                                                "54a1357d69702d425548a800",
                                            organization_name:
                                                "Lebanon Valley College",
                                        },
                                        {
                                            id: "675ec85f57f3fc00014afc92",
                                            _id: "675ec85f57f3fc00014afc92",
                                            key: "675ec85f57f3fc00014afc92",
                                            kind: null,
                                            major: null,
                                            title: "Assistant Varsity Men's Basketball Coach",
                                            degree: null,
                                            emails: null,
                                            current: false,
                                            end_date: "1993-04-01",
                                            created_at: null,
                                            start_date: "1991-06-01",
                                            updated_at: null,
                                            description: null,
                                            grade_level: null,
                                            raw_address: null,
                                            organization_id:
                                                "54a118ab69702d6623bf0100",
                                            organization_name:
                                                "Dickinson College",
                                        },
                                    ],
                                    is_likely_to_engage: true,
                                    email_domain_catchall: false,
                                    revealed_for_current_team: true,
                                    extrapolated_email_confidence: null,
                                },
                            ],
                            pagination: {
                                page: 1,
                                per_page: 10,
                                total_pages: 8306,
                                total_entries: 83054,
                            },
                        },
                        title: "VP of Sales",
                        traits: {
                            goals: [
                                "Increasing market share",
                                "Streamlining sales processes",
                                "Enhancing team collaboration",
                            ],
                            challenges: [
                                "Maintaining high engagement levels",
                                "Integrating new technologies",
                                "Scaling sales efforts effectively",
                            ],
                            responsibilities: [
                                "Develop sales plans",
                                "Monitor sales performance",
                                "Lead the sales team",
                            ],
                            competitive_advantages: [
                                "Multi-channel outreach capabilities",
                                "Automated sequencing for efficiency",
                                "High reply rates through personalization",
                            ],
                        },
                        selected: true,
                        company_name: "3T Medical Systems",
                    },
                    {
                        name: "Jennifer Spiller",
                        leads: {
                            people: [
                                {
                                    id: "54a3ac247468693442fe9d09",
                                    city: "Monterey",
                                    name: "Jennifer Spiller",
                                    email: "email_not_unlocked@domain.com",
                                    state: "California",
                                    title: "Sales Director",
                                    country: "United States",
                                    headline:
                                        "Driving impactful outcomes with AI-powered analytics 📊 & point-of-care solutions 💡 to elevate healthcare 💙. #Persivia",
                                    functions: ["sales"],
                                    last_name: "Spiller",
                                    photo_url:
                                        "https://media.licdn.com/dms/image/v2/D5603AQFt50H0rJKmBg/profile-displayphoto-shrink_200_200/profile-displayphoto-shrink_200_200/0/1730402180203?e=2147483647&v=beta&t=pqHPi4_NZccFelQQHDgiTppAWt3FhltIFpAvSyhYFc0",
                                    seniority: "director",
                                    first_name: "Jennifer",
                                    github_url: null,
                                    departments: ["master_sales"],
                                    show_intent: true,
                                    twitter_url: null,
                                    email_status: "verified",
                                    facebook_url: null,
                                    linkedin_url:
                                        "http://www.linkedin.com/in/jenniferspiller",
                                    organization: {
                                        id: "5d09c949f651258d8b458e4d",
                                        name: "Persivia Inc.",
                                        phone: "+1 978-856-4600",
                                        blog_url: null,
                                        logo_url:
                                            "https://zenprospect-production.s3.amazonaws.com/uploads/pictures/675e61aa2d77d600015561e1/picture",
                                        languages: ["English"],
                                        twitter_url:
                                            "http://www.twitter.com/AlereAnalytics",
                                        website_url: "http://www.persivia.com",
                                        facebook_url:
                                            "http://www.facebook.com/Alereanalytics",
                                        founded_year: 2005,
                                        linkedin_uid: "1515578",
                                        linkedin_url:
                                            "http://www.linkedin.com/company/persiviainc",
                                        alexa_ranking: null,
                                        angellist_url:
                                            "http://angel.co/alere-analytics",
                                        primary_phone: {
                                            number: "+1 978-856-4600",
                                            source: "Owler",
                                            sanitized_number: "+19788564600",
                                        },
                                        crunchbase_url: null,
                                        primary_domain: "persivia.com",
                                        sanitized_phone: "+19788564600",
                                        publicly_traded_symbol: "ALR-B",
                                        publicly_traded_exchange: null,
                                    },
                                    subdepartments: ["sales"],
                                    intent_strength: null,
                                    organization_id: "5d09c949f651258d8b458e4d",
                                    employment_history: [
                                        {
                                            id: "675db53a2aa3540001b66456",
                                            _id: "675db53a2aa3540001b66456",
                                            key: "675db53a2aa3540001b66456",
                                            kind: null,
                                            major: null,
                                            title: "Sales Director",
                                            degree: null,
                                            emails: null,
                                            current: true,
                                            end_date: null,
                                            created_at: null,
                                            start_date: "2024-01-01",
                                            updated_at: null,
                                            description: null,
                                            grade_level: null,
                                            raw_address: null,
                                            organization_id:
                                                "5d09c949f651258d8b458e4d",
                                            organization_name: "Persivia Inc. ",
                                        },
                                    ],
                                    is_likely_to_engage: true,
                                    email_domain_catchall: false,
                                    revealed_for_current_team: true,
                                    extrapolated_email_confidence: null,
                                },
                            ],
                            pagination: {
                                page: 1,
                                per_page: 10,
                                total_pages: 14122,
                                total_entries: 141218,
                            },
                        },
                        title: "Sales Director",
                        traits: {
                            goals: [
                                "Improving lead generation",
                                "Boosting team motivation",
                                "Achieving quarterly sales targets",
                            ],
                            challenges: [
                                "Limited resources for outreach",
                                "Difficulty tracking lead engagement",
                                "Navigating a competitive market",
                            ],
                            responsibilities: [
                                "Manage sales operations",
                                "Train sales staff",
                                "Analyze sales data",
                            ],
                            competitive_advantages: [
                                "Deep lead enrichment for targeted outreach",
                                "Automatic response handling",
                                "Comprehensive analytics to track performance",
                            ],
                        },
                        selected: true,
                        company_name: "Persivia Inc.",
                    },
                    {
                        name: "Tov Schwartz",
                        leads: {
                            people: [
                                {
                                    id: "55c134bd736964759f4b6000",
                                    city: "New York",
                                    name: "Tov Schwartz",
                                    email: "email_not_unlocked@domain.com",
                                    state: "New York",
                                    title: "Sales manager",
                                    country: "United States",
                                    headline:
                                        "Sales manager at Kleins Naturals Ltd",
                                    functions: ["sales"],
                                    last_name: "Schwartz",
                                    photo_url:
                                        "https://media.licdn.com/dms/image/v2/C5603AQHICwx9REY13w/profile-displayphoto-shrink_200_200/profile-displayphoto-shrink_200_200/0/1517629252262?e=2147483647&v=beta&t=QyKVzT8_zWpyloe8cdlvhkFjt1GtiKqzcTgRKfyOaGA",
                                    seniority: "manager",
                                    first_name: "Tov",
                                    github_url: null,
                                    departments: ["master_sales"],
                                    show_intent: true,
                                    twitter_url: null,
                                    email_status: "verified",
                                    facebook_url: null,
                                    linkedin_url:
                                        "http://www.linkedin.com/in/tov-schwartz-1a7a29aa",
                                    organization: {
                                        id: "5500b7bb73696460ae1c0900",
                                        name: "Kleins Naturals Ltd",
                                        phone: "+1 718-499-4299",
                                        blog_url: null,
                                        logo_url:
                                            "https://zenprospect-production.s3.amazonaws.com/uploads/pictures/675e1f9fa1ba0a00019c7929/picture",
                                        languages: ["English"],
                                        twitter_url: null,
                                        website_url:
                                            "http://www.kleinsnaturals.com",
                                        facebook_url:
                                            "https://facebook.com/kleinsnaturals",
                                        founded_year: 1992,
                                        linkedin_uid: "4214279",
                                        linkedin_url:
                                            "http://www.linkedin.com/company/kleins-naturals-ltd",
                                        alexa_ranking: null,
                                        angellist_url: null,
                                        primary_phone: {
                                            number: "+1 718-499-4299",
                                            source: "Owler",
                                            sanitized_number: "+17184994299",
                                        },
                                        crunchbase_url: null,
                                        primary_domain: "kleinsnaturals.com",
                                        sanitized_phone: "+17184994299",
                                        publicly_traded_symbol: null,
                                        publicly_traded_exchange: null,
                                    },
                                    subdepartments: ["sales"],
                                    intent_strength: null,
                                    organization_id: "5500b7bb73696460ae1c0900",
                                    employment_history: [
                                        {
                                            id: "6758c2caed9c200001fc0a87",
                                            _id: "6758c2caed9c200001fc0a87",
                                            key: "6758c2caed9c200001fc0a87",
                                            kind: null,
                                            major: null,
                                            title: "Sales manager",
                                            degree: null,
                                            emails: null,
                                            current: true,
                                            end_date: null,
                                            created_at: null,
                                            start_date: "2014-01-01",
                                            updated_at: null,
                                            description: null,
                                            grade_level: null,
                                            raw_address: null,
                                            organization_id:
                                                "5500b7bb73696460ae1c0900",
                                            organization_name:
                                                "Kleins Naturals Ltd",
                                        },
                                    ],
                                    is_likely_to_engage: true,
                                    email_domain_catchall: false,
                                    revealed_for_current_team: true,
                                    extrapolated_email_confidence: null,
                                },
                            ],
                            pagination: {
                                page: 1,
                                per_page: 10,
                                total_pages: 35571,
                                total_entries: 355701,
                            },
                        },
                        title: "Sales Manager",
                        traits: {
                            goals: [
                                "Enhancing team productivity",
                                "Increasing customer engagement",
                                "Improving conversion rates",
                            ],
                            challenges: [
                                "Low response rates to outreach",
                                "Time-consuming email creation",
                                "Need for better lead targeting",
                            ],
                            responsibilities: [
                                "Supervise daily sales activities",
                                "Implement sales strategies",
                                "Provide customer feedback to the team",
                            ],
                            competitive_advantages: [
                                "User-friendly platform for quick setup",
                                "Human-like email quality for better engagement",
                                "Access to vast lead databases",
                            ],
                        },
                        selected: true,
                        company_name: "Kleins Naturals Ltd",
                    },
                    {
                        name: "Allison Kelley",
                        leads: {
                            people: [
                                {
                                    id: "6107cd294553b100018448d6",
                                    city: "Houston",
                                    name: "Allison Kelley",
                                    email: "email_not_unlocked@domain.com",
                                    state: "Texas",
                                    title: "Marketing Manager",
                                    country: "United States",
                                    headline:
                                        "Marketing Manager | D-Tech Rotary Steerable",
                                    functions: ["marketing"],
                                    last_name: "Kelley",
                                    photo_url:
                                        "https://static.licdn.com/aero-v1/sc/h/9c8pery4andzj6ohjkjp54ma2",
                                    seniority: "manager",
                                    first_name: "Allison",
                                    github_url: null,
                                    departments: ["master_marketing"],
                                    show_intent: true,
                                    twitter_url: null,
                                    email_status: "verified",
                                    facebook_url: null,
                                    linkedin_url:
                                        "http://www.linkedin.com/in/allisonelizabeth",
                                    organization: {
                                        id: "5d33baacf651250e6aaaf763",
                                        name: "D-Tech Rotary Steerable",
                                        phone: "+1 281-925-1150",
                                        blog_url: null,
                                        logo_url:
                                            "https://zenprospect-production.s3.amazonaws.com/uploads/pictures/6755d23e16ae9d00012935df/picture",
                                        languages: ["English"],
                                        twitter_url: null,
                                        website_url:
                                            "http://www.dtechdrilling.com",
                                        facebook_url:
                                            "https://facebook.com/pages/category/Work-Position/D-Tech-Drilling-Tools-160008371269416/",
                                        founded_year: 2015,
                                        linkedin_uid: "10244809",
                                        linkedin_url:
                                            "http://www.linkedin.com/company/dtechdrillingtools",
                                        alexa_ranking: null,
                                        angellist_url: null,
                                        primary_phone: {
                                            number: "+1 281-925-1150",
                                            source: "Owler",
                                            sanitized_number: "+12819251150",
                                        },
                                        crunchbase_url: null,
                                        primary_domain: "dtechdrilling.com",
                                        sanitized_phone: "+12819251150",
                                        publicly_traded_symbol: null,
                                        publicly_traded_exchange: null,
                                    },
                                    subdepartments: ["marketing"],
                                    intent_strength: null,
                                    organization_id: "5d33baacf651250e6aaaf763",
                                    employment_history: [
                                        {
                                            id: "673c2a6e9e6a4c000154b58c",
                                            _id: "673c2a6e9e6a4c000154b58c",
                                            key: "673c2a6e9e6a4c000154b58c",
                                            kind: null,
                                            major: null,
                                            title: "Marketing Manager",
                                            degree: null,
                                            emails: null,
                                            current: true,
                                            end_date: null,
                                            created_at: null,
                                            start_date: "2023-03-01",
                                            updated_at: null,
                                            description: null,
                                            grade_level: null,
                                            raw_address: null,
                                            organization_id:
                                                "5d33baacf651250e6aaaf763",
                                            organization_name:
                                                "D-Tech Rotary Steerable",
                                        },
                                        {
                                            id: "673c2a6e9e6a4c000154b58d",
                                            _id: "673c2a6e9e6a4c000154b58d",
                                            key: "673c2a6e9e6a4c000154b58d",
                                            kind: null,
                                            major: null,
                                            title: "Client Success Coordinator",
                                            degree: null,
                                            emails: null,
                                            current: false,
                                            end_date: "2022-12-01",
                                            created_at: null,
                                            start_date: "2022-01-01",
                                            updated_at: null,
                                            description: null,
                                            grade_level: null,
                                            raw_address: null,
                                            organization_id:
                                                "606de0cbd3bca400019cdc9b",
                                            organization_name:
                                                "Gallant Culture",
                                        },
                                        {
                                            id: "673c2a6e9e6a4c000154b58e",
                                            _id: "673c2a6e9e6a4c000154b58e",
                                            key: "673c2a6e9e6a4c000154b58e",
                                            kind: null,
                                            major: null,
                                            title: "Marketing Coordinator",
                                            degree: null,
                                            emails: null,
                                            current: false,
                                            end_date: "2021-12-01",
                                            created_at: null,
                                            start_date: "2020-10-01",
                                            updated_at: null,
                                            description: null,
                                            grade_level: null,
                                            raw_address: null,
                                            organization_id:
                                                "5e564f44942f65000125492d",
                                            organization_name:
                                                "Moss Landscaping",
                                        },
                                        {
                                            id: "673c2a6e9e6a4c000154b58f",
                                            _id: "673c2a6e9e6a4c000154b58f",
                                            key: "673c2a6e9e6a4c000154b58f",
                                            kind: null,
                                            major: null,
                                            title: "Contract Administrator",
                                            degree: null,
                                            emails: null,
                                            current: false,
                                            end_date: "2020-10-01",
                                            created_at: null,
                                            start_date: "2020-06-01",
                                            updated_at: null,
                                            description: null,
                                            grade_level: null,
                                            raw_address: null,
                                            organization_id:
                                                "5e564f44942f65000125492d",
                                            organization_name:
                                                "Moss Landscaping",
                                        },
                                        {
                                            id: "673c2a6e9e6a4c000154b590",
                                            _id: "673c2a6e9e6a4c000154b590",
                                            key: "673c2a6e9e6a4c000154b590",
                                            kind: null,
                                            major: null,
                                            title: "Community Outreach",
                                            degree: null,
                                            emails: null,
                                            current: false,
                                            end_date: "2018-06-01",
                                            created_at: null,
                                            start_date: "2017-09-01",
                                            updated_at: null,
                                            description: null,
                                            grade_level: null,
                                            raw_address: null,
                                            organization_id:
                                                "54a1297e69702d9ebc188001",
                                            organization_name:
                                                "New Beginnings Adolescent Recovery Center",
                                        },
                                        {
                                            id: "673c2a6e9e6a4c000154b591",
                                            _id: "673c2a6e9e6a4c000154b591",
                                            key: "673c2a6e9e6a4c000154b591",
                                            kind: null,
                                            major: null,
                                            title: "Personal Trainer",
                                            degree: null,
                                            emails: null,
                                            current: false,
                                            end_date: "2017-09-01",
                                            created_at: null,
                                            start_date: "2016-07-01",
                                            updated_at: null,
                                            description: null,
                                            grade_level: null,
                                            raw_address: null,
                                            organization_id:
                                                "54a11bea69702d9a8b8f7000",
                                            organization_name: "LA Fitness",
                                        },
                                        {
                                            id: "673c2a6e9e6a4c000154b592",
                                            _id: "673c2a6e9e6a4c000154b592",
                                            key: "673c2a6e9e6a4c000154b592",
                                            kind: null,
                                            major: null,
                                            title: "Recovery Advocate/Intake Specialist",
                                            degree: null,
                                            emails: null,
                                            current: false,
                                            end_date: "2016-05-01",
                                            created_at: null,
                                            start_date: "2014-09-01",
                                            updated_at: null,
                                            description: null,
                                            grade_level: null,
                                            raw_address: null,
                                            organization_id:
                                                "5ed57fd5077b590001c025cf",
                                            organization_name:
                                                "Origins Behavioral HealthCare",
                                        },
                                        {
                                            id: "673c2a6e9e6a4c000154b593",
                                            _id: "673c2a6e9e6a4c000154b593",
                                            key: "673c2a6e9e6a4c000154b593",
                                            kind: null,
                                            major: null,
                                            title: "Quality Assurance",
                                            degree: null,
                                            emails: null,
                                            current: false,
                                            end_date: "2014-08-01",
                                            created_at: null,
                                            start_date: "2012-11-01",
                                            updated_at: null,
                                            description: null,
                                            grade_level: null,
                                            raw_address: null,
                                            organization_id:
                                                "54a1357b69702d42559ea600",
                                            organization_name:
                                                "AdvancePierre Foods",
                                        },
                                    ],
                                    is_likely_to_engage: true,
                                    email_domain_catchall: false,
                                    revealed_for_current_team: true,
                                    extrapolated_email_confidence: null,
                                },
                            ],
                            pagination: {
                                page: 1,
                                per_page: 10,
                                total_pages: 16769,
                                total_entries: 167686,
                            },
                        },
                        title: "Marketing Manager",
                        traits: {
                            goals: [
                                "Improving lead generation",
                                "Enhancing brand awareness",
                                "Increasing ROI on campaigns",
                            ],
                            challenges: [
                                "Aligning marketing and sales efforts",
                                "Generating quality leads",
                                "Navigating budget constraints",
                            ],
                            responsibilities: [
                                "Plan and execute marketing campaigns",
                                "Collaborate with sales teams",
                                "Analyze marketing performance",
                            ],
                            competitive_advantages: [
                                "Integrated marketing and sales approach",
                                "Personalized messaging for better outreach",
                                "Efficient lead management",
                            ],
                        },
                        selected: true,
                        company_name: "D-Tech Rotary Steerable",
                    },
                    {
                        name: "Vito Cammarata",
                        leads: {
                            people: [
                                {
                                    id: "66d6184d6e26660001985eaf",
                                    city: "San Jose",
                                    name: "Vito Cammarata",
                                    email: "vito@smashdeck.com",
                                    state: "California",
                                    title: "Sales Development Representative",
                                    crm_id: null,
                                    source: "search",
                                    account: {
                                        id: "66d618506e2666000198653b",
                                        name: "SalesHoney.io",
                                        phone: "+1 317-541-1137",
                                        domain: "saleshoney.io",
                                        source: "deployment",
                                        team_id: "6645d088572c4401ebf688fe",
                                        blog_url: null,
                                        logo_url:
                                            "https://zenprospect-production.s3.amazonaws.com/uploads/pictures/6731439a5a84f0000131ea9e/picture",
                                        modality: "account",
                                        owner_id: "6645d08a572c4401ebf68a67",
                                        label_ids: [],
                                        languages: [],
                                        created_at: "2024-09-02T19:56:00.710Z",
                                        creator_id: "6645d08a572c4401ebf68a67",
                                        hubspot_id: null,
                                        twitter_url:
                                            "http://www.twitter.com/smashdeck",
                                        website_url: "http://www.saleshoney.io",
                                        crm_owner_id: null,
                                        facebook_url: null,
                                        founded_year: 2018,
                                        linkedin_uid: "3815584",
                                        linkedin_url:
                                            "http://www.linkedin.com/company/smashdeck-marketing",
                                        phone_status: "no_status",
                                        alexa_ranking: null,
                                        angellist_url:
                                            "http://angel.co/smashdeck",
                                        primary_phone: {
                                            number: "+1 317-541-1137",
                                            source: "Account",
                                            sanitized_number: "+13175411137",
                                        },
                                        salesforce_id: null,
                                        crm_record_url: null,
                                        crunchbase_url: null,
                                        primary_domain: "saleshoney.io",
                                        existence_level: "full",
                                        organization_id:
                                            "62544efd986fd8008d81d96f",
                                        original_source: "deployment",
                                        sanitized_phone: "+13175411137",
                                        account_stage_id:
                                            "6645d088572c4401ebf68909",
                                        parent_account_id: null,
                                        custom_field_errors: {},
                                        source_display_name:
                                            "Requested from Apollo",
                                        typed_custom_fields: {},
                                        publicly_traded_symbol: null,
                                        publicly_traded_exchange: null,
                                        account_playbook_statuses: [],
                                        account_rule_config_statuses: [],
                                    },
                                    country: "United States",
                                    headline: "SDR @ SalesHoney.io | Catholic",
                                    owner_id: "6645d08a572c4401ebf68a67",
                                    label_ids: [],
                                    last_name: "Cammarata",
                                    person_id: "66e87d6a29854200011d4b5b",
                                    photo_url: null,
                                    time_zone: "America/Los_Angeles",
                                    account_id: "66d618506e2666000198653b",
                                    created_at: "2024-09-02T19:55:57.309Z",
                                    creator_id: "6645d08a572c4401ebf68a67",
                                    first_name: "Vito",
                                    updated_at: "2024-09-02T19:56:11.698Z",
                                    free_domain: false,
                                    hubspot_vid: null,
                                    show_intent: true,
                                    twitter_url: null,
                                    crm_owner_id: null,
                                    email_source: "crm_csv",
                                    email_status: "verified",
                                    linkedin_uid: null,
                                    linkedin_url:
                                        "http://www.linkedin.com/in/vito-a-cammarata",
                                    organization: {
                                        id: "62544efd986fd8008d81d96f",
                                        name: "SalesHoney.io",
                                        phone: "+1 317-541-1137",
                                        blog_url: null,
                                        logo_url:
                                            "https://zenprospect-production.s3.amazonaws.com/uploads/pictures/6731439a5a84f0000131ea9e/picture",
                                        languages: [],
                                        twitter_url:
                                            "http://www.twitter.com/smashdeck",
                                        website_url: "http://www.saleshoney.io",
                                        facebook_url: null,
                                        founded_year: 2018,
                                        linkedin_uid: "3815584",
                                        linkedin_url:
                                            "http://www.linkedin.com/company/smashdeck-marketing",
                                        alexa_ranking: null,
                                        angellist_url:
                                            "http://angel.co/smashdeck",
                                        primary_phone: {
                                            number: "+1 317-541-1137",
                                            source: "Account",
                                            sanitized_number: "+13175411137",
                                        },
                                        crunchbase_url: null,
                                        primary_domain: "saleshoney.io",
                                        sanitized_phone: "+13175411137",
                                        publicly_traded_symbol: null,
                                        publicly_traded_exchange: null,
                                    },
                                    contact_roles: [],
                                    phone_numbers: [
                                        {
                                            type: "work_hq",
                                            status: "no_status",
                                            position: 0,
                                            dnc_status: null,
                                            raw_number: "+1 317-541-1137",
                                            source_name: "Apollo",
                                            dialer_flags: {
                                                country_name: "United States",
                                                country_enabled: true,
                                                high_risk_calling_enabled:
                                                    false,
                                                potential_high_risk_number:
                                                    false,
                                            },
                                            dnc_other_info: null,
                                            sanitized_number: "+13175411137",
                                            third_party_vendor_name: null,
                                            vendor_validation_statuses: [],
                                        },
                                    ],
                                    salesforce_id: null,
                                    call_opted_out: null,
                                    contact_emails: [],
                                    crm_record_url: null,
                                    merged_crm_ids: null,
                                    person_deleted: null,
                                    existence_level: "full",
                                    intent_strength: null,
                                    organization_id: "62544efd986fd8008d81d96f",
                                    original_source: "search",
                                    sanitized_phone: "+13175411137",
                                    contact_stage_id:
                                        "6645d088572c4401ebf68900",
                                    email_true_status: "Verified",
                                    organization_name: "SalesHoney.io",
                                    account_phone_note: null,
                                    direct_dial_status: null,
                                    email_unsubscribed: null,
                                    employment_history: [
                                        {
                                            id: "67446820c8e37e0001da9dc0",
                                            _id: "67446820c8e37e0001da9dc0",
                                            key: "67446820c8e37e0001da9dc0",
                                            kind: null,
                                            major: null,
                                            title: "Sales Development Representative",
                                            degree: null,
                                            emails: null,
                                            current: true,
                                            end_date: null,
                                            created_at: null,
                                            start_date: "2024-08-01",
                                            updated_at: null,
                                            description: null,
                                            grade_level: null,
                                            raw_address: null,
                                            organization_id:
                                                "62544efd986fd8008d81d96f",
                                            organization_name: "SalesHoney.io",
                                        },
                                        {
                                            id: "67446820c8e37e0001da9dc1",
                                            _id: "67446820c8e37e0001da9dc1",
                                            key: "67446820c8e37e0001da9dc1",
                                            kind: null,
                                            major: null,
                                            title: "Sales Development Representative",
                                            degree: null,
                                            emails: null,
                                            current: false,
                                            end_date: "2024-08-01",
                                            created_at: null,
                                            start_date: "2023-05-01",
                                            updated_at: null,
                                            description: null,
                                            grade_level: null,
                                            raw_address: null,
                                            organization_id:
                                                "6332e2ec808e8300a31ef116",
                                            organization_name: "Glencoco",
                                        },
                                        {
                                            id: "67446820c8e37e0001da9dc2",
                                            _id: "67446820c8e37e0001da9dc2",
                                            key: "67446820c8e37e0001da9dc2",
                                            kind: null,
                                            major: null,
                                            title: "Sales Development Representative",
                                            degree: null,
                                            emails: null,
                                            current: false,
                                            end_date: "2023-05-01",
                                            created_at: null,
                                            start_date: "2023-01-01",
                                            updated_at: null,
                                            description: null,
                                            grade_level: null,
                                            raw_address: null,
                                            organization_id:
                                                "62544efd986fd8008d81d96f",
                                            organization_name: "SalesHoney.io",
                                        },
                                    ],
                                    hubspot_company_id: null,
                                    last_activity_date: null,
                                    salesforce_lead_id: null,
                                    custom_field_errors: {},
                                    email_from_customer: null,
                                    is_likely_to_engage: false,
                                    present_raw_address:
                                        "San Jose, California, United States",
                                    queued_for_crm_push: null,
                                    source_display_name:
                                        "Requested from Apollo",
                                    typed_custom_fields: {},
                                    email_needs_tickling: false,
                                    emailer_campaign_ids: [],
                                    email_domain_catchall: false,
                                    salesforce_account_id: null,
                                    salesforce_contact_id: null,
                                    contact_job_change_event: null,
                                    contact_campaign_statuses: [],
                                    has_email_arcgate_request: false,
                                    updated_email_true_status: true,
                                    contact_rule_config_statuses: [],
                                    extrapolated_email_confidence: null,
                                    email_status_unavailable_reason: null,
                                    direct_dial_enrichment_failed_at: null,
                                    has_pending_email_arcgate_request: false,
                                    suggested_from_rule_engine_config_id: null,
                                },
                            ],
                            pagination: {
                                page: 1,
                                per_page: 10,
                                total_pages: 1614,
                                total_entries: 16131,
                            },
                        },
                        title: "Sales Development Representative",
                        traits: {
                            goals: [
                                "Setting more meetings",
                                "Improving outreach effectiveness",
                                "Enhancing personal productivity",
                            ],
                            challenges: [
                                "High volume of outreach needed",
                                "Personalization within time constraints",
                                "Managing follow-ups effectively",
                            ],
                            responsibilities: [
                                "Conduct outreach to potential leads",
                                "Qualify incoming leads",
                                "Schedule meetings for sales team",
                            ],
                            competitive_advantages: [
                                "Automated sequencing to save time",
                                "Hyper-personalized emails for better responses",
                                "AI-driven insights for lead engagement",
                            ],
                        },
                        selected: true,
                        company_name: "SalesHoney.io",
                    },
                ],
                job_titles: [
                    "Chief Sales Officer",
                    "VP of Sales",
                    "Sales Director",
                    "Sales Manager",
                    "Marketing Manager",
                    "Sales Development Representative",
                ],
                industries: [],
                company_sizes: ["1-10"],
                created_at: "2024-12-16T14:25:44.609Z",
                updated_at: "2024-12-16T14:25:44.609Z",
                locations: ["United States"],
                keywords: [],
                workspace_id: workspaceIds[i],
                product_description: `Example${i} is a platform designed to enhance SDR productivity through AI-driven hyper-personalized outreach and automatic response handling.`,
                company_overview: null,
                fit_scoring_filters: null,
            },
        ]);

        await supabase.from("campaign_seller_personas").insert({
            campaign_id: data.id,
            seller_persona_id: sellerPersonaIds[i],
        });
    }

    const sqs = new SQSClient({
        useQueueUrlAsEndpoint: true,
        region: "us-west-2",
        endpoint: "https://sqs.us-west-2.amazonaws.com/849371398330",
        // region: "us-east-1",
        // endpoint: "http://sqs.us-east-1.localhost.localstack.cloud:4566",
        credentials: {
            accessKeyId: env.AWS_ACCESS_KEY_ID,
            secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
            accountId: "849371398330",
        },
    });

    for (let i = 0; i < campaignIds.length; i++) {
        const ids = campaignIds.slice(i, i + 10);
        const command = new SendMessageBatchCommand({
            QueueUrl:
                "https://sqs.us-west-2.amazonaws.com/849371398330/reachpilot-prod-launch-campaigns",
            // "http://sqs.us-east-1.localhost.localstack.cloud:4566/000000000000/launcher",
            Entries: ids.map((campaignId) => ({
                Id: campaignId,
                MessageBody: JSON.stringify({ campaign_id: campaignId }),
            })),
        });

        await sqs.send(command);
    }
}
