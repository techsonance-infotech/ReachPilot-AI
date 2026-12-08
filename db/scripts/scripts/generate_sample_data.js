import pgPkg from "pg";
const { Pool } = pgPkg;

import { v4 as uuidv4 } from "uuid";
import bcryptPkg from "bcryptjs";
const bcrypt = bcryptPkg;

// Unused imports prefixed with underscore
import _fs from "fs";
import _path from "path";

// Add readline for user input
import readline from "readline";

// 🔒 Security: Use environment variables for database credentials
const pool = new Pool({
    user: process.env.DB_USER || "postgres",
    host: process.env.DB_HOST || "127.0.0.1",
    database: process.env.DB_NAME || "postgres",
    password: process.env.DB_PASSWORD || "postgres", // Default for local development only
    port: parseInt(process.env.DB_PORT || "54322"),
});

// Hash password with bcrypt
const _hashPassword = async (password) => {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(password, salt);
};

// Sample company details for different users
const sampleCompanyDetails = {
    "free_tier@test.com": {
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
    },
    "starter_tier@test.com": {
        company_name: "Applitools",
        company_website: "https://applitools.com",
        company_overview:
            "Visual AI testing platform for web, mobile, and native apps that ensures visual perfection.",
        use_in_campaigns: true,
        company_description:
            "Applitools is a leading provider of Visual AI testing and monitoring solutions that help teams automatically verify the visual appearance of web and mobile applications. Founded in 2013, Applitools uses AI-powered visual comparison technology to detect visual bugs, design inconsistencies, and functional UI issues that traditional testing approaches often miss.",
        offerings:
            "Visual AI testing platform, Ultrafast Grid for cross-browser testing, Eyes SDK, Visual UI testing, Layout testing.",
        competitive_advantage:
            "Applitools' Visual AI technology provides more accurate and efficient visual testing compared to pixel-based or DOM-based approaches, dramatically reducing maintenance overhead while improving test coverage.",
        competitors: [
            "Percy",
            "Chromatic",
            "Screener.io",
            "CrossBrowserTesting",
        ],
        buyers: ["QA Director", "Engineering VP", "CTO", "DevOps Manager"],
        users: [
            "QA Engineers",
            "Frontend Developers",
            "UI/UX Designers",
            "DevOps Engineers",
        ],
        industries: [
            "Software Testing",
            "Quality Assurance",
            "DevOps",
            "Web Development",
        ],
        linkedin_url: "https://linkedin.com/company/applitools",
        twitter_url: "https://twitter.com/applitools",
        company_address: "300 Montgomery St, San Francisco, CA 94104",
    },
    "pro_tier@test.com": {
        company_name: "Redis",
        company_website: "https://redis.com",
        company_overview:
            "Enterprise-grade, multi-model database platform offering real-time data processing at scale.",
        use_in_campaigns: true,
        company_description:
            "Redis is the company behind Redis, an open-source, in-memory data structure store used as a database, cache, message broker, and streaming engine. Redis Labs (now Redis) was founded in 2011 to provide enterprise-grade Redis solutions and has since expanded into a comprehensive multi-model database platform that supports various data models including JSON, graph, time series, and full-text search.",
        offerings:
            "Redis Enterprise Cloud, Redis Enterprise Software, Redis Stack, Redis Modules, Redis Insight, RedisJSON, RedisGraph, RedisTimeSeries, RediSearch.",
        competitive_advantage:
            "Redis offers unmatched performance with sub-millisecond latency and high throughput, combining the speed of an in-memory database with the versatility of multi-model functionality, all with enterprise-grade security and reliability.",
        competitors: [
            "MongoDB",
            "Memcached",
            "Amazon ElastiCache",
            "Apache Cassandra",
            "CouchBase",
        ],
        buyers: [
            "CTO",
            "VP of Engineering",
            "Cloud Architect",
            "Database Administrator",
        ],
        users: [
            "Software Engineers",
            "DevOps Engineers",
            "Database Administrators",
            "Cloud Architects",
        ],
        industries: [
            "Database Technology",
            "Cloud Infrastructure",
            "Enterprise Software",
            "Real-time Applications",
        ],
        linkedin_url: "https://linkedin.com/company/redis",
        twitter_url: "https://twitter.com/redisinc",
        company_address:
            "700 E El Camino Real, Suite 250, Mountain View, CA 94040",
    },
    "free_tier2@test.com": {
        company_name: "Leapwork",
        company_website: "https://leapwork.com",
        company_overview:
            "No-code test automation platform enabling businesses to automate repetitive processes without coding.",
        use_in_campaigns: true,
        company_description:
            "Leapwork is a no-code test automation platform that enables businesses to automate repetitive processes across web, desktop, and virtual applications without writing a single line of code. Founded in 2015, Leapwork empowers both technical and non-technical users to create reliable automated tests through an intuitive visual interface, significantly reducing the time and resources required for test automation.",
        offerings:
            "No-code test automation platform, visual automation builder, cross-technology testing, CI/CD integration, test management.",
        competitive_advantage:
            "Leapwork's unique visual language approach eliminates the need for coding skills, enabling testers without programming expertise to create robust automated tests, while still providing the scalability and reliability needed for enterprise applications.",
        competitors: [
            "Selenium",
            "Tricentis Tosca",
            "UiPath",
            "TestComplete",
            "Ranorex",
        ],
        buyers: ["QA Director", "Testing Manager", "CTO", "VP of IT"],
        users: [
            "Manual Testers",
            "Business Analysts",
            "QA Engineers",
            "IT Operations",
        ],
        industries: [
            "Test Automation",
            "Quality Assurance",
            "Enterprise IT",
            "Software Development",
        ],
        linkedin_url: "https://linkedin.com/company/leapwork",
        twitter_url: "https://twitter.com/leapworkhq",
        company_address: "111 West 33rd Street, New York, NY 10001",
    },
    "free_tier3@test.com": {
        company_name: "Semgrep",
        company_website: "https://semgrep.com",
        company_overview:
            "Static analysis security tool that finds bugs and vulnerabilities in your code with minimal configuration.",
        use_in_campaigns: true,
        company_description:
            "Semgrep is a fast, open-source static analysis tool for finding bugs, detecting vulnerabilities in third-party dependencies, and enforcing code standards. Created by the team behind r2c, Semgrep combines the simplicity of grep with the power of semantic code analysis, making it easy for developers and security teams to write and run rules that find specific code patterns across multiple languages.",
        offerings:
            "Static code analysis, security scanning, code quality checks, CI/CD integration, custom rule creation, vulnerability detection.",
        competitive_advantage:
            "Semgrep's balance of simplicity and power makes it significantly easier to adopt than traditional SAST tools, with minimal false positives and the ability to write custom rules in minutes rather than days, all while supporting 30+ programming languages.",
        competitors: [
            "SonarQube",
            "Checkmarx",
            "Fortify",
            "CodeQL",
            "Snyk Code",
        ],
        buyers: [
            "CISO",
            "AppSec Manager",
            "DevSecOps Lead",
            "VP of Engineering",
        ],
        users: [
            "Security Engineers",
            "Software Developers",
            "DevOps Engineers",
            "AppSec Teams",
        ],
        industries: [
            "Application Security",
            "DevSecOps",
            "Static Analysis",
            "Software Development",
        ],
        linkedin_url: "https://linkedin.com/company/semgrep",
        twitter_url: "https://twitter.com/semgrep",
        company_address: "548 Market St, San Francisco, CA 94104",
    },
};

// 🔒 Security: Require TEST_USER_PASSWORD environment variable
if (!process.env.TEST_USER_PASSWORD) {
    console.error(`
❌ ERROR: TEST_USER_PASSWORD environment variable is required for security.

Please set a password for the test users before running this script:

For this session only:
    export TEST_USER_PASSWORD="your_custom_password_here"
    node generate_sample_data.js

Or run it directly:
    TEST_USER_PASSWORD="your_custom_password_here" node generate_sample_data.js

Example:
    TEST_USER_PASSWORD="MySecurePassword123!" node generate_sample_data.js
`);
    process.exit(1);
}

const DEFAULT_TEST_PASSWORD = process.env.TEST_USER_PASSWORD;

// Sample users data
const users = [
    {
        email: "test@email.com", // Protected seed user
        name: "Test User",
        role: "Owner",
        password: DEFAULT_TEST_PASSWORD,
        protected: true, // Mark as protected
    },
    {
        email: "onboarding@test.com", // Clean user for testing onboarding flow
        name: "Onboarding Test User",
        role: "Owner",
        password: DEFAULT_TEST_PASSWORD,
        plan_id: "eae3cb1f-6dac-48e3-acb8-71e66113b0b8", // Free Forever
        skip_setup: true, // Skip all setup to test onboarding flow
    },
    {
        email: "free_tier@test.com",
        name: "Free Forever User",
        role: "Owner",
        password: DEFAULT_TEST_PASSWORD,
        plan_id: "eae3cb1f-6dac-48e3-acb8-71e66113b0b8", // Free Forever
    },
    {
        email: "starter_tier@test.com",
        name: "Starter Tier User",
        role: "Owner",
        password: DEFAULT_TEST_PASSWORD,
        plan_id: "91b0dafd-9946-44c7-a04c-7cf917662f90", // Starter Tier
    },
    {
        email: "pro_tier@test.com",
        name: "Pro Tier User",
        role: "Manager",
        password: DEFAULT_TEST_PASSWORD,
        plan_id: "e1aeb64a-96b8-4a53-b3de-b411bb753760", // Pro Tier
    },
    {
        email: "free_tier2@test.com",
        name: "Free Forever User 2",
        role: "Viewer",
        password: DEFAULT_TEST_PASSWORD,
        plan_id: "eae3cb1f-6dac-48e3-acb8-71e66113b0b8", // Free Forever
    },
    {
        email: "starter_tier2@test.com",
        name: "Starter Tier User 2",
        role: "Viewer",
        password: DEFAULT_TEST_PASSWORD,
        plan_id: "91b0dafd-9946-44c7-a04c-7cf917662f90", // Starter Tier
    },
    {
        email: "pro_tier2@test.com",
        name: "Pro Tier User 2",
        role: "Viewer",
        password: DEFAULT_TEST_PASSWORD,
        plan_id: "e1aeb64a-96b8-4a53-b3de-b411bb753760", // Pro Tier
    },
    {
        email: "free_tier3@test.com",
        name: "Free Forever User 3",
        role: "Viewer",
        password: DEFAULT_TEST_PASSWORD,
        plan_id: "eae3cb1f-6dac-48e3-acb8-71e66113b0b8", // Free Forever
    },
    {
        email: "starter_tier3@test.com",
        name: "Starter Tier User 3",
        role: "Viewer",
        password: DEFAULT_TEST_PASSWORD,
        plan_id: "91b0dafd-9946-44c7-a04c-7cf917662f90", // Starter Tier
    },
    {
        email: "pro_tier3@test.com",
        name: "Pro Tier User 3",
        role: "Manager",
        password: DEFAULT_TEST_PASSWORD,
        plan_id: "e1aeb64a-96b8-4a53-b3de-b411bb753760", // Pro Tier
    },
    {
        email: "free_tier4@test.com",
        name: "Free Forever User 4",
        role: "Viewer",
        password: DEFAULT_TEST_PASSWORD,
        plan_id: "eae3cb1f-6dac-48e3-acb8-71e66113b0b8", // Free Forever
    },
    {
        email: "starter_tier4@test.com",
        name: "Starter Tier User 4",
        role: "Viewer",
        password: DEFAULT_TEST_PASSWORD,
        plan_id: "91b0dafd-9946-44c7-a04c-7cf917662f90", // Starter Tier
    },
    {
        email: "pro_tier4@test.com",
        name: "Pro Tier User 4",
        role: "Viewer",
        password: DEFAULT_TEST_PASSWORD,
        plan_id: "e1aeb64a-96b8-4a53-b3de-b411bb753760", // Pro Tier
    },
];

// Sample company data for campaigns
const sampleCompanies = [
    {
        company_name: "TechCorp Solutions",
        company_url: "https://techcorp.com",
        products: ["Cloud Platform", "AI Solutions"],
        industries: ["Technology", "Enterprise Software"],
        company_sizes: ["101-500", "501-1000"],
        company_overview: "Leading provider of cloud and AI solutions",
        product_description:
            "Enterprise-grade cloud platform with AI capabilities",
    },
    {
        company_name: "DataFlow Analytics",
        company_url: "https://dataflow.ai",
        products: ["Data Analytics Platform", "Business Intelligence Tools"],
        industries: ["Data Analytics", "Business Intelligence"],
        company_sizes: ["11-50", "51-100"],
        company_overview: "Innovative data analytics company",
        product_description: "Advanced analytics and BI platform",
    },
    {
        company_name: "SecureNet Systems",
        company_url: "https://securenet.io",
        products: ["Cybersecurity Suite", "Network Protection"],
        industries: ["Cybersecurity", "IT Services"],
        company_sizes: ["501-1000", "1001-5000"],
        company_overview: "Enterprise security solutions provider",
        product_description:
            "Comprehensive cybersecurity and network protection",
    },
];

// Sample campaign data
const sampleCampaigns = [
    {
        name: "Q1 Enterprise Outreach",
        type: "ABM",
        status: "Completed",
        metadata: {
            target_industries: ["Technology", "Enterprise Software"],
            target_roles: ["CTO", "VP Engineering", "Engineering Manager"],
        },
        started_at: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000), // 90 days ago
        ended_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
        lead_info: {
            company_name: "Enterprise Tech Solutions",
            industry: "Technology",
            product: "Cloud Infrastructure",
            target_persona: "Technology Leaders",
        },
        offer: [
            {
                details: "Schedule a free demo with our team",
                cta_text: "Book Demo",
                cta_url: "https://example.com/demo",
            },
            {
                details: "Download our Enterprise whitepaper",
                cta_text: "Download Now",
                cta_url: "https://example.com/whitepaper",
            },
            {
                details: "Join our next webinar",
                cta_text: "Register",
                cta_url: "https://example.com/webinar",
            },
            {
                details: "Contact sales for pricing",
                cta_text: "Contact Us",
                cta_url: "https://example.com/contact",
            },
        ],
        pitch_video_url: "https://example.com/videos/enterprise-pitch.mp4",
        intro_video_url: "https://example.com/videos/enterprise-intro.mp4",
        video_landing_page_id: uuidv4(),
        add_video_to_emails: [true, false, true, false],
        url_submitted: "https://enterprisetech.com",
        exclude_leads_from_campaign_ids: [],
        campaign_owners: ["owner1", "owner2"],
        account_quantity: 25,
    },
    {
        name: "Q2 Mid-Market Campaign",
        type: "One click",
        status: "Running",
        metadata: {
            target_industries: ["Data Analytics", "Business Intelligence"],
            target_roles: ["Data Scientist", "Analytics Manager", "BI Lead"],
        },
        started_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000), // 15 days ago
        ended_at: null,
        lead_info: {
            company_name: "Data Analytics Inc",
            industry: "Data Analytics",
            product: "Business Intelligence Platform",
            target_persona: "Analytics Professionals",
        },
        offer: [
            {
                details: "Download our free whitepaper on modern BI tools",
                cta_text: "Get Whitepaper",
                cta_url: "https://example.com/whitepaper",
            },
            {
                details: "Watch a product demo",
                cta_text: "Watch Demo",
                cta_url: "https://example.com/demo",
            },
            {
                details: "Schedule a consultation with our experts",
                cta_text: "Book Consultation",
                cta_url: "https://example.com/consultation",
            },
            {
                details: "Try our free data analysis tool",
                cta_text: "Try Now",
                cta_url: "https://example.com/tool",
            },
        ],
        pitch_video_url: "https://example.com/videos/midmarket-pitch.mp4",
        intro_video_url: "https://example.com/videos/midmarket-intro.mp4",
        video_landing_page_id: uuidv4(),
        add_video_to_emails: [true, true, false, false],
        url_submitted: "https://dataanalytics.com",
        exclude_leads_from_campaign_ids: [],
        campaign_owners: ["owner1"],
        account_quantity: 15,
    },
    {
        name: "Security Decision Makers",
        type: "Demo",
        status: "Draft",
        metadata: {
            target_industries: ["Cybersecurity", "IT Services"],
            target_roles: ["CISO", "Security Manager", "IT Director"],
        },
        started_at: null,
        ended_at: null,
        lead_info: {
            company_name: "Secure Networks",
            industry: "Cybersecurity",
            product: "Enterprise Security Suite",
            target_persona: "Security Professionals",
        },
        offer: [
            {
                details: "Join our webinar on zero-trust security",
                cta_text: "Register Now",
                cta_url: "https://example.com/webinar",
            },
            {
                details: "Download our security best practices guide",
                cta_text: "Download Guide",
                cta_url: "https://example.com/guide",
            },
            {
                details: "Take our security assessment",
                cta_text: "Take Assessment",
                cta_url: "https://example.com/assessment",
            },
            {
                details: "Request a security audit",
                cta_text: "Request Audit",
                cta_url: "https://example.com/audit",
            },
        ],
        pitch_video_url: null,
        intro_video_url: null,
        video_landing_page_id: null,
        add_video_to_emails: [false, false, false, false],
        url_submitted: "https://securenetworks.com",
        exclude_leads_from_campaign_ids: [],
        campaign_owners: ["owner3"],
        account_quantity: 10,
    },
    {
        name: "Product Launch Announcement",
        type: "Product",
        status: "Planning",
        metadata: {
            target_industries: ["SaaS", "Technology"],
            target_roles: ["Product Manager", "CTO", "Innovation Lead"],
        },
        started_at: null,
        ended_at: null,
        lead_info: {
            company_name: "SaaS Innovators",
            industry: "Software as a Service",
            product: "AI-powered Platform",
            target_persona: "Product Decision Makers",
        },
        offer: [
            {
                details: "Early access to our new product suite",
                cta_text: "Request Access",
                cta_url: "https://example.com/early-access",
            },
            {
                details: "Join our product launch event",
                cta_text: "RSVP",
                cta_url: "https://example.com/launch-event",
            },
            {
                details: "Get a product preview",
                cta_text: "Preview",
                cta_url: "https://example.com/preview",
            },
            {
                details: "Join our beta tester program",
                cta_text: "Apply Now",
                cta_url: "https://example.com/beta",
            },
        ],
        pitch_video_url: "https://example.com/videos/product-pitch.mp4",
        intro_video_url: "https://example.com/videos/product-intro.mp4",
        video_landing_page_id: uuidv4(),
        add_video_to_emails: [true, true, true, false],
        url_submitted: "https://saasinnovators.com",
        exclude_leads_from_campaign_ids: [],
        campaign_owners: ["owner2", "owner3"],
        account_quantity: 30,
    },
];

// Sample CRM activities for different types
const sampleCrmActivities = [
    {
        type: "call",
        subject: "Discovery Call",
        description:
            "Initial discovery call to understand their current sales process and pain points. They mentioned struggling with manual outreach and low response rates.",
        status: "completed",
        priority: "medium",
        duration_minutes: 30,
    },
    {
        type: "meeting",
        subject: "Product Demo",
        description:
            "Scheduled product demonstration focusing on AI-powered email generation and campaign automation features.",
        status: "scheduled",
        priority: "high",
        duration_minutes: 45,
    },
    {
        type: "task",
        subject: "Send ROI Calculator",
        description:
            "Follow up with ROI calculator spreadsheet showing potential cost savings from automation.",
        status: "pending",
        priority: "medium",
        duration_minutes: 15,
    },
    {
        type: "note",
        subject: "Competitor Analysis",
        description:
            "Currently using SalesLoft but unhappy with personalization capabilities. Budget approved for Q2 implementation.",
        status: "completed",
        priority: "low",
        duration_minutes: 5,
    },
    {
        type: "call",
        subject: "Follow-up Call",
        description:
            "Follow-up call to discuss pricing options and implementation timeline. Decision maker will be available.",
        status: "scheduled",
        priority: "high",
        duration_minutes: 30,
    },
    {
        type: "meeting",
        subject: "Technical Review",
        description:
            "Technical deep-dive session with their IT team to discuss integration requirements and security protocols.",
        status: "pending",
        priority: "medium",
        duration_minutes: 60,
    },
    {
        type: "task",
        subject: "Create Custom Proposal",
        description:
            "Prepare customized proposal with specific use cases and ROI projections for their team size.",
        status: "in_progress",
        priority: "high",
        duration_minutes: 90,
    },
    {
        type: "note",
        subject: "Buying Committee Info",
        description:
            "Key decision makers: CRO (budget holder), VP Sales (primary user), IT Director (technical approval). Timeline: 6-8 weeks.",
        status: "completed",
        priority: "medium",
        duration_minutes: 10,
    },
    {
        type: "call",
        subject: "Objection Handling",
        description:
            "Address concerns about AI-generated content quality and compliance with their industry regulations.",
        status: "completed",
        priority: "high",
        duration_minutes: 25,
    },
    {
        type: "task",
        subject: "Security Documentation",
        description:
            "Provide SOC2 compliance documentation and security whitepaper for their review.",
        status: "completed",
        priority: "medium",
        duration_minutes: 20,
    },
];

// Sample lead statuses with realistic distribution
const leadStatuses = [
    ...Array(5).fill("new"),
    ...Array(3).fill("contacted"),
    ...Array(3).fill("qualified"),
    ...Array(2).fill("proposal"),
    ...Array(1).fill("negotiation"),
    ...Array(1).fill("closed_won"),
    ...Array(2).fill("closed_lost"),
    ...Array(1).fill("nurture"),
];

// Sample lead scores (0-100)
const generateLeadScore = () => Math.floor(Math.random() * 100);

// Sample email activity events with realistic timing
const emailActivityTypes = [
    { type: "Send", weight: 10 },
    { type: "Open", weight: 8 },
    { type: "LinkClick", weight: 3 },
    { type: "Reply", weight: 2 },
    { type: "Bounced", weight: 1 },
    { type: "Unsubscribe", weight: 1 },
    { type: "VideoClick", weight: 2 },
    { type: "VideoWatch", weight: 1 },
];

// Helper function to generate weighted random activity
const _getRandomActivity = () => {
    const totalWeight = emailActivityTypes.reduce(
        (sum, activity) => sum + activity.weight,
        0,
    );
    const random = Math.random() * totalWeight;
    let currentWeight = 0;

    for (const activity of emailActivityTypes) {
        currentWeight += activity.weight;
        if (random <= currentWeight) {
            return activity.type;
        }
    }
    return "Open"; // fallback
};

// Sample email templates
const _emailTemplates = [
    {
        subject: "Revolutionize your {{industry}} with AI-powered SDR",
        body_text:
            "Hi {{first_name}},\n\nI noticed that {{company_name}} is growing rapidly in the {{industry}} space. Would you be interested in learning how our AI-powered SDR solution can help you scale your sales outreach?\n\nBest regards,\n{{sender_name}}",
        psychology: ["CURIOSITY", "SOCIAL_PROOF"],
    },
    {
        subject: "Quick question about {{company_name}}'s sales process",
        body_text:
            "Hi {{first_name}},\n\nI help companies like {{company_name}} automate their sales outreach using AI. Would you be open to a 15-minute call to discuss how we can help you achieve better results?\n\nBest,\n{{sender_name}}",
        psychology: ["SCARCITY", "VALUE_PROP"],
    },
];

// Function to create a user with direct SQL insertion
// Generate sample workflow data for a workspace
async function generateWorkflowSampleData(client, workspaceId, userEmail) {
    try {
        console.log(`🔄 Generating workflow sample data for ${userEmail}...`);

        // 1. Create sample scoring rules
        const scoringRules = [
            // Engagement scoring
            {
                name: "Email Open",
                activity_type: "email_opened",
                score_type: "engagement",
                points: 1,
                decay_rate: 0.01,
                max_occurrences: 3,
                time_window_hours: 24,
            },
            {
                name: "Email Click",
                activity_type: "email_clicked",
                score_type: "engagement",
                points: 3,
                decay_rate: 0.01,
                max_occurrences: 2,
                time_window_hours: 24,
            },
            {
                name: "Email Reply",
                activity_type: "email_replied",
                score_type: "engagement",
                points: 10,
                decay_rate: 0.0,
                max_occurrences: null,
                time_window_hours: null,
            },
            {
                name: "Video Watch",
                activity_type: "video_watched",
                score_type: "engagement",
                points: 5,
                decay_rate: 0.01,
                max_occurrences: 3,
                time_window_hours: 24,
            },

            // Intent scoring
            {
                name: "Meeting Booked",
                activity_type: "meeting_booked",
                score_type: "intent",
                points: 25,
                decay_rate: 0.0,
                max_occurrences: null,
                time_window_hours: null,
            },
            {
                name: "Demo Requested",
                activity_type: "demo_requested",
                score_type: "intent",
                points: 20,
                decay_rate: 0.0,
                max_occurrences: null,
                time_window_hours: null,
            },
            {
                name: "Document Download",
                activity_type: "document_downloaded",
                score_type: "intent",
                points: 8,
                decay_rate: 0.02,
                max_occurrences: 2,
                time_window_hours: 48,
            },

            // Activity scoring
            {
                name: "Page Visit",
                activity_type: "page_visited",
                score_type: "activity",
                points: 2,
                decay_rate: 0.02,
                max_occurrences: 5,
                time_window_hours: 24,
            },
            {
                name: "Form Submit",
                activity_type: "form_submitted",
                score_type: "activity",
                points: 12,
                decay_rate: 0.01,
                max_occurrences: null,
                time_window_hours: null,
            },

            // Negative scoring
            {
                name: "Email Bounce",
                activity_type: "email_bounced",
                score_type: "negative",
                points: -5,
                decay_rate: 0.0,
                max_occurrences: null,
                time_window_hours: null,
            },
            {
                name: "Meeting No Show",
                activity_type: "meeting_no_show",
                score_type: "negative",
                points: -10,
                decay_rate: 0.0,
                max_occurrences: null,
                time_window_hours: null,
            },
        ];

        for (const rule of scoringRules) {
            await client.query(
                `
                INSERT INTO lead_scoring_rules (
                    workspace_id, name, activity_type, score_type, points, 
                    decay_rate, max_occurrences, time_window_hours, is_active, 
                    created_at, updated_at
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, true, NOW(), NOW())
                ON CONFLICT DO NOTHING
            `,
                [
                    workspaceId,
                    rule.name,
                    rule.activity_type,
                    rule.score_type,
                    rule.points,
                    rule.decay_rate,
                    rule.max_occurrences,
                    rule.time_window_hours,
                ],
            );
        }

        // 2. Create sample workflows
        const workflows = [
            {
                name: "Post-Campaign Nurture Sequence",
                description:
                    "Automatically nurture leads after they complete a campaign based on their engagement level",
                entry_conditions: JSON.stringify([
                    {
                        field: "campaign_completed",
                        operator: "equals",
                        value: "true",
                    },
                ]),
                exit_conditions: JSON.stringify([
                    {
                        field: "unsubscribed",
                        operator: "equals",
                        value: "true",
                    },
                ]),
                settings: JSON.stringify({
                    timezone: "UTC",
                    working_hours: { start: 9, end: 17 },
                    working_days: ["Mon", "Tue", "Wed", "Thu", "Fri"],
                }),
            },
            {
                name: "High-Value Lead Qualification",
                description:
                    "Special workflow for qualifying leads from enterprise accounts",
                entry_conditions: JSON.stringify([
                    { field: "company_size", operator: "gte", value: "1000" },
                ]),
                exit_conditions: JSON.stringify([
                    {
                        field: "opportunity_created",
                        operator: "equals",
                        value: "true",
                    },
                ]),
                settings: JSON.stringify({
                    timezone: "UTC",
                    working_hours: { start: 8, end: 18 },
                    working_days: ["Mon", "Tue", "Wed", "Thu", "Fri"],
                }),
            },
        ];

        const workflowIds = [];
        for (const workflow of workflows) {
            const workflowId = uuidv4();
            workflowIds.push({ id: workflowId, ...workflow });

            await client.query(
                `
                INSERT INTO campaign_workflows (
                    id, workspace_id, name, description, is_active, entry_conditions, 
                    exit_conditions, settings, entry_campaign_id, created_at, updated_at
                ) VALUES ($1, $2, $3, $4, false, $5, $6, $7, NULL, NOW(), NOW())
            `,
                [
                    workflowId,
                    workspaceId,
                    workflow.name,
                    workflow.description,
                    workflow.entry_conditions,
                    workflow.exit_conditions,
                    workflow.settings,
                ],
            );
        }

        // 3. Create workflow stages for the first workflow
        const firstWorkflowId = workflowIds[0].id;
        const stages = [
            {
                name: "Wait 3 Days",
                stage_type: "wait",
                position: 1,
                configuration: JSON.stringify({
                    wait_duration: 3,
                    wait_unit: "days",
                }),
            },
            {
                name: "Check Engagement Score",
                stage_type: "score_check",
                position: 2,
                configuration: JSON.stringify({
                    score_type: "engagement",
                    threshold: 10,
                    comparison: "gte",
                }),
            },
            {
                name: "High Engagement Follow-up",
                stage_type: "campaign",
                position: 3,
                configuration: JSON.stringify({
                    campaign_template: "high_engagement_followup",
                    delay_days: 1,
                }),
            },
            {
                name: "Low Engagement Nurture",
                stage_type: "campaign",
                position: 4,
                configuration: JSON.stringify({
                    campaign_template: "low_engagement_nurture",
                    delay_days: 7,
                }),
            },
        ];

        const stageIds = [];
        for (const stage of stages) {
            const stageId = uuidv4();
            stageIds.push({ id: stageId, ...stage });

            await client.query(
                `
                INSERT INTO workflow_stages (
                    id, workflow_id, name, stage_type, position, configuration, 
                    is_active, created_at, updated_at
                ) VALUES ($1, $2, $3, $4, $5, $6, true, NOW(), NOW())
            `,
                [
                    stageId,
                    firstWorkflowId,
                    stage.name,
                    stage.stage_type,
                    stage.position,
                    stage.configuration,
                ],
            );
        }

        // 4. Create stage transitions
        const transitions = [
            {
                from_stage_id: stageIds[0].id, // Wait 3 Days
                to_stage_id: stageIds[1].id, // Check Engagement Score
                trigger_event: "time_elapsed",
                conditions: JSON.stringify({}),
                delay_hours: 0,
                priority: 1,
            },
            {
                from_stage_id: stageIds[1].id, // Check Engagement Score
                to_stage_id: stageIds[2].id, // High Engagement Follow-up
                trigger_event: "lead_score_threshold",
                conditions: JSON.stringify([
                    {
                        field: "score_engagement",
                        operator: "greater_than",
                        value: "15",
                    },
                ]),
                delay_hours: 0,
                priority: 1,
            },
            {
                from_stage_id: stageIds[1].id, // Check Engagement Score
                to_stage_id: stageIds[3].id, // Low Engagement Nurture
                trigger_event: "lead_score_threshold",
                conditions: JSON.stringify([
                    {
                        field: "score_engagement",
                        operator: "less_than",
                        value: "5",
                    },
                ]),
                delay_hours: 0,
                priority: 2,
            },
        ];

        for (const transition of transitions) {
            await client.query(
                `
                INSERT INTO stage_transitions (
                    from_stage_id, to_stage_id, trigger_event, conditions, 
                    delay_hours, priority, is_active, created_at, updated_at
                ) VALUES ($1, $2, $3, $4, $5, $6, true, NOW(), NOW())
            `,
                [
                    transition.from_stage_id,
                    transition.to_stage_id,
                    transition.trigger_event,
                    transition.conditions,
                    transition.delay_hours,
                    transition.priority,
                ],
            );
        }

        // 5. Create workflow triggers
        await client.query(
            `
            INSERT INTO workflow_triggers (
                workspace_id, workflow_id, name, trigger_event, conditions, 
                target_stage_id, is_active, created_at, updated_at
            ) VALUES ($1, $2, $3, $4, $5, $6, true, NOW(), NOW())
        `,
            [
                workspaceId,
                firstWorkflowId,
                "Campaign Completion Trigger",
                "campaign_completed",
                JSON.stringify([]),
                stageIds[0].id,
            ],
        );

        console.log(`✅ Generated workflow sample data for ${userEmail}`);
    } catch (error) {
        console.error(
            `❌ Error generating workflow sample data for ${userEmail}:`,
            error,
        );
        // Don't throw the error - continue with other data generation
    }
}

async function createUserWithSQL(client, user) {
    console.log(`Creating user ${user.email} with direct SQL insertion`);

    // Generate a user ID
    const userId = uuidv4();

    // Insert into auth.users table using the approach from create_test_user.sql
    // Set provider to 'google' for non-Gmail emails to satisfy the trigger condition
    const isGmailEmail = user.email.includes("@gmail.com");
    const provider = isGmailEmail ? "email" : "google";

    await client.query(
        `
        INSERT INTO auth.users (
            instance_id,
            id,
            aud,
            role,
            email,
            encrypted_password,
            email_confirmed_at,
            recovery_sent_at,
            last_sign_in_at,
            raw_app_meta_data,
            raw_user_meta_data,
            created_at,
            updated_at,
            confirmation_token,
            email_change,
            email_change_token_new,
            recovery_token
        ) 
        VALUES (
            '00000000-0000-0000-0000-000000000000',
            $1,
            'authenticated',
            'authenticated',
            $2,
            crypt($3, gen_salt('bf')),
            current_timestamp,
            current_timestamp,
            current_timestamp,
            $4::jsonb,
            $5::jsonb,
            current_timestamp,
            current_timestamp,
            '',
            '',
            '',
            ''
        )
    `,
        [
            userId,
            user.email,
            user.password,
            JSON.stringify({ provider: provider, providers: [provider] }),
            JSON.stringify({ full_name: user.name }),
        ],
    );

    // Create identity for the user - using literal values to avoid parameter issues
    const identityQuery = `
        INSERT INTO auth.identities (
            id,
            user_id,
            identity_data,
            provider,
            provider_id,
            last_sign_in_at,
            created_at,
            updated_at
        )
        SELECT
            '${uuidv4()}', 
            id,
            format('{"sub":"%s","email":"%s"}', id::text, '${user.email}')::jsonb,
            'email',
            '${user.email}',
            current_timestamp,
            current_timestamp,
            current_timestamp
        FROM
            auth.users
        WHERE
            email = '${user.email}'
    `;

    await client.query(identityQuery);

    // Create profile for the user - using literal values to avoid parameter issues
    const [_firstName, _lastName] = user.name.split(" ");

    const profileQuery = `
        INSERT INTO profiles (
            id,
            email,
            first_name,
            last_name
        )
        SELECT
            id,
            '${user.email}',
            '${_firstName}',
            '${_lastName}'
        FROM
            auth.users
        WHERE
            email = '${user.email}'
    `;

    await client.query(profileQuery);

    // Return the user ID
    const result = await client.query(
        `
        SELECT id FROM auth.users WHERE email = $1
    `,
        [user.email],
    );

    return result.rows[0].id;
}

// Replace the main function
async function main() {
    try {
        // Create readline interface for user input
        const rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout,
        });

        // Prompt user about campaign generation
        const shouldGenerateCampaigns = await new Promise((resolve) => {
            rl.question(
                "Do you want to generate sample campaigns? (y/N): ",
                (answer) => {
                    resolve(answer.toLowerCase() === "y");
                },
            );
        });

        console.log(
            shouldGenerateCampaigns
                ? "Will generate sample campaigns."
                : "Skipping campaign generation.",
        );

        // Close readline interface
        rl.close();

        // Run the data generation
        await generateSampleData(shouldGenerateCampaigns);
    } catch (error) {
        console.error("Fatal error:", error);
        process.exitCode = 1;
    } finally {
        try {
            // Ensure pool is ended even if there were errors
            console.log("Closing database connection pool...");
            await pool.end();
            console.log("Database pool has been closed successfully");
        } catch (err) {
            console.error("Error closing connection pool:", err);
            process.exitCode = 1;
        }
    }
}

// Update the generateSampleData function to accept the campaign generation flag
async function generateSampleData(generateCampaigns = false) {
    let client = null;

    try {
        console.log("⚠️ Using direct SQL insertion for user creation");

        // Start a transaction
        client = await pool.connect();
        await client.query("BEGIN");

        try {
            // Fetch complete plan information with all credits and features
            const plansResult = await client.query(`
                SELECT id, plan_name, email_credits, campaign_credits, workspace_credits, seat_credits, 
                       lead_enrichment_credits, lead_search_credits, video_credits, email_warmup_credits,
                       linkedin_credits, ai_research_credits, customer_fit_credits,
                       ab_tests, advanced_analytics, chat_support, export_capabilities,
                       hubspot_integration, reachpilot_emails_per_month, reachpilot_leads_per_month,
                       salesforce_integration, uploaded_contacts_per_month
                FROM pricing_plans
            `);

            // Build a comprehensive plan features object
            const planFeatures = {};
            for (const plan of plansResult.rows) {
                planFeatures[plan.id] = {
                    // Basic plan info
                    id: plan.id,
                    plan_name: plan.plan_name,

                    // Credit allocations
                    email_credits: plan.email_credits || 0,
                    campaign_credits: plan.campaign_credits || 0,
                    workspace_credits: plan.workspace_credits || 0,
                    seat_credits: plan.seat_credits || 0,
                    lead_enrichment_credits: plan.lead_enrichment_credits || 0,
                    lead_search_credits: plan.lead_search_credits || 0,
                    video_credits: plan.video_credits || 0,
                    email_warmup_credits: plan.email_warmup_credits || 0,
                    linkedin_credits: plan.linkedin_credits || 0,
                    ai_research_credits: plan.ai_research_credits || 0,
                    customer_fit_credits: plan.customer_fit_credits || 0,

                    // Features
                    ab_tests: plan.ab_tests || 0,
                    advanced_analytics: plan.advanced_analytics || false,
                    chat_support: plan.chat_support || false,
                    export_capabilities: plan.export_capabilities || false,
                    hubspot_integration: plan.hubspot_integration || false,
                    reachpilot_emails_per_month:
                        plan.reachpilot_emails_per_month || 0,
                    reachpilot_leads_per_month:
                        plan.reachpilot_leads_per_month || 0,
                    salesforce_integration:
                        plan.salesforce_integration || false,
                    uploaded_contacts_per_month:
                        plan.uploaded_contacts_per_month || 0,
                };
            }

            console.log(
                `Found ${Object.keys(planFeatures).length} pricing plans in the database`,
            );

            // Store user IDs for later use
            const userIds = new Map();

            // First, handle app access permissions for all users
            for (const user of users) {
                const existingPermission = await client.query(
                    "SELECT id FROM user_app_access_permissions WHERE email = $1",
                    [user.email],
                );

                if (existingPermission.rows.length === 0) {
                    await client.query(
                        `INSERT INTO user_app_access_permissions (
              id, email, allow_app_access, created_at
            ) VALUES ($1, $2, $3, NOW())`,
                        [uuidv4(), user.email, true],
                    );
                    console.log(
                        `Added app access permission for ${user.email}`,
                    );
                } else {
                    console.log(
                        `Skipping existing app access permission for ${user.email}`,
                    );
                }
            }

            // Handle users - delete all non-protected users first
            for (const user of users) {
                if (!user.protected) {
                    // Check if user already exists
                    const existingUser = await client.query(
                        "SELECT id FROM auth.users WHERE email = $1",
                        [user.email],
                    );

                    if (existingUser.rows.length > 0) {
                        const userId = existingUser.rows[0].id;

                        // Delete CRM data that references the user
                        await client.query(
                            "DELETE FROM crm_opportunities WHERE owner = $1",
                            [userId],
                        );

                        await client.query(
                            "DELETE FROM crm_leads WHERE owner = $1",
                            [userId],
                        );

                        await client.query(
                            "DELETE FROM crm_accounts WHERE owner = $1",
                            [userId],
                        );

                        // Delete workspace_users associations
                        await client.query(
                            "DELETE FROM workspace_users WHERE user_id = $1",
                            [userId],
                        );

                        // Delete profile
                        await client.query(
                            "DELETE FROM profiles WHERE id = $1",
                            [userId],
                        );

                        // Delete identities
                        await client.query(
                            "DELETE FROM auth.identities WHERE user_id = $1",
                            [userId],
                        );

                        // Delete user
                        await client.query(
                            "DELETE FROM auth.users WHERE id = $1",
                            [userId],
                        );

                        console.log(`Deleted existing user ${user.email}`);
                    }
                }
            }

            // Create/get users using direct SQL insertion
            for (const user of users) {
                let userId;

                // Check if user already exists
                const existingUser = await client.query(
                    "SELECT id FROM auth.users WHERE email = $1",
                    [user.email],
                );

                if (existingUser.rows.length > 0 && user.protected) {
                    // Keep the protected user (test@email.com)
                    userId = existingUser.rows[0].id;
                    console.log(`Using existing protected user ${user.email}`);

                    // Check if profile exists
                    const existingProfile = await client.query(
                        "SELECT id FROM profiles WHERE email = $1",
                        [user.email],
                    );

                    if (existingProfile.rows.length === 0) {
                        // Create profile for protected user if it doesn't exist
                        await client.query(
                            `INSERT INTO profiles (
                                id, email, first_name, last_name
                            ) VALUES ($1, $2, $3, $4)`,
                            [
                                userId,
                                user.email,
                                user.name.split(" ")[0],
                                user.name.split(" ")[1] || "",
                            ],
                        );
                    }
                } else {
                    // Create new user with direct SQL
                    userId = await createUserWithSQL(client, user);
                }

                userIds.set(user.email, userId);
            }

            // Create workspaces and add users to them
            const workspaceIds = new Map(); // Store workspace IDs for later use
            for (const user of users) {
                const userId = userIds.get(user.email);
                if (!userId) {
                    continue;
                } // Skip if user creation failed

                // Set the plan for this user
                const userPlanId =
                    user.plan_id || "eae3cb1f-6dac-48e3-acb8-71e66113b0b8"; // Default to Free Forever if none specified
                const userPlanFeatures = planFeatures[userPlanId];
                const planName = userPlanFeatures
                    ? userPlanFeatures.plan_name
                    : "Free Forever";

                console.log(
                    `Processing workspace for ${user.email} with ${planName} plan (${userPlanId})`,
                );

                // Find workspace where user is Owner
                const ownerWorkspace = await client.query(
                    `SELECT w.id, w.name, w.subscription_id
                   FROM workspaces w 
                   JOIN workspace_users wu ON w.id = wu.workspace_id 
                   WHERE wu.user_id = $1 AND wu.role = 'Owner'`,
                    [userId],
                );

                let workspaceId, subscriptionId;

                if (ownerWorkspace.rows.length === 0) {
                    // Create a new workspace
                    workspaceId = uuidv4();
                    const workspaceName = `${user.name}'s Workspace`;

                    await client.query(
                        "INSERT INTO workspaces (id, name, owner_id, created_at, updated_at) VALUES ($1, $2, $3, NOW(), NOW())",
                        [workspaceId, workspaceName, userId],
                    );
                    console.log(`Created new workspace for ${user.email}`);

                    // Create workspace_user relationship for the owner
                    await client.query(
                        `INSERT INTO workspace_users (
              id, workspace_id, user_id, role, created_at, updated_at
            ) VALUES ($1, $2, $3, $4, NOW(), NOW())`,
                        [uuidv4(), workspaceId, userId, "Owner"],
                    );

                    // Create subscription with the correct plan
                    subscriptionId = uuidv4();
                    await client.query(
                        `INSERT INTO subscriptions (
              id, plan_id, renewal_period, renewal_date, start_date, end_date,
              created_at, updated_at, status, is_default, auto_credit_topup,
              threshold, topup_amount, stripe_subscription_id
            ) VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW(), $7, $8, $9, $10, $11, $12)`,
                        [
                            subscriptionId,
                            userPlanId,
                            "monthly",
                            new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
                            new Date(),
                            new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
                            "active",
                            true,
                            false, // auto_credit_topup
                            10, // threshold (10%)
                            100, // topup_amount
                            `sub_${uuidv4().substring(0, 8)}`, // fake Stripe subscription ID
                        ],
                    );
                    console.log(
                        `Created new subscription with ${planName} plan for ${user.email}`,
                    );

                    // Update workspace with subscription
                    await client.query(
                        "UPDATE workspaces SET subscription_id = $1 WHERE id = $2",
                        [subscriptionId, workspaceId],
                    );
                } else {
                    // Use existing workspace but update its subscription to match the user's plan
                    workspaceId = ownerWorkspace.rows[0].id;
                    const existingSubscriptionId =
                        ownerWorkspace.rows[0].subscription_id;

                    // Check if subscription exists
                    if (existingSubscriptionId) {
                        // Get current plan
                        const currentPlanResult = await client.query(
                            "SELECT plan_id FROM subscriptions WHERE id = $1",
                            [existingSubscriptionId],
                        );

                        const currentPlanId =
                            currentPlanResult.rows[0]?.plan_id;

                        // If current plan is different from user's plan, update it
                        if (currentPlanId !== userPlanId) {
                            await client.query(
                                "UPDATE subscriptions SET plan_id = $1 WHERE id = $2",
                                [userPlanId, existingSubscriptionId],
                            );
                            subscriptionId = existingSubscriptionId;
                            console.log(
                                `Updated subscription for ${user.email} from ${planFeatures[currentPlanId]?.plan_name || "Unknown"} to ${planName}`,
                            );

                            // Clean up old subscription credits
                            await client.query(
                                "DELETE FROM subscription_credits WHERE subscription_id = $1",
                                [subscriptionId],
                            );
                        } else {
                            subscriptionId = existingSubscriptionId;
                            console.log(
                                `Using existing subscription with ${planName} plan for ${user.email}`,
                            );
                        }
                    } else {
                        // Create new subscription for existing workspace
                        subscriptionId = uuidv4();
                        await client.query(
                            `INSERT INTO subscriptions (
              id, plan_id, renewal_period, renewal_date, start_date, end_date,
              created_at, updated_at, status, is_default, auto_credit_topup,
              threshold, topup_amount, stripe_subscription_id
            ) VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW(), $7, $8, $9, $10, $11, $12)`,
                            [
                                subscriptionId,
                                userPlanId,
                                "monthly",
                                new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
                                new Date(),
                                new Date(
                                    Date.now() + 365 * 24 * 60 * 60 * 1000,
                                ),
                                "active",
                                true,
                                false, // auto_credit_topup
                                10, // threshold (10%)
                                100, // topup_amount
                                `sub_${uuidv4().substring(0, 8)}`, // fake Stripe subscription ID
                            ],
                        );

                        // Update workspace with new subscription
                        await client.query(
                            "UPDATE workspaces SET subscription_id = $1 WHERE id = $2",
                            [subscriptionId, workspaceId],
                        );
                        console.log(
                            `Created new subscription with ${planName} plan for existing workspace of ${user.email}`,
                        );
                    }
                }

                // Always add/update workspace credits based on the plan
                if (userPlanFeatures) {
                    // Check if subscription_credits already exists for this subscription
                    const existingCredits = await client.query(
                        "SELECT id FROM subscription_credits WHERE subscription_id = $1",
                        [subscriptionId],
                    );

                    // Log the plan credits to verify they're being retrieved correctly
                    console.log(`Plan credits for ${planName}:`, {
                        email_credits: userPlanFeatures.email_credits,
                        campaign_credits: userPlanFeatures.campaign_credits,
                        ai_research_credits:
                            userPlanFeatures.ai_research_credits,
                        lead_enrichment_credits:
                            userPlanFeatures.lead_enrichment_credits,
                        lead_search_credits:
                            userPlanFeatures.lead_search_credits,
                        video_credits: userPlanFeatures.video_credits,
                        email_warmup_credits:
                            userPlanFeatures.email_warmup_credits,
                        linkedin_credits: userPlanFeatures.linkedin_credits,
                        seat_credits: userPlanFeatures.seat_credits,
                        workspace_credits: userPlanFeatures.workspace_credits,
                    });

                    if (existingCredits.rows.length > 0) {
                        // Update existing credits
                        await client.query(
                            `
                            UPDATE subscription_credits SET 
                            email_credits = $1,
                            campaign_credits = $2,
                            ai_research_credits = $3,
                            lead_enrichment_credits = $4,
                            lead_search_credits = $5,
                            video_credits = $6,
                            email_warmup_credits = $7,
                            linkedin_credits = $8,
                            seat_credits = $9,
                            workspace_credits = $10,
                            updated_at = NOW(),
                            source = $11,
                            expires_at = $12,
                            bundle_credits = $13,
                            one_time_setup_credits = $14,
                            customer_fit_credits = $15,
                            ab_tests = $16,
                            advanced_analytics = $17,
                            chat_support = $18,
                            export_capabilities = $19,
                            hubspot_integration = $20,
                            reachpilot_emails_per_month = $21,
                            reachpilot_leads_per_month = $22,
                            salesforce_integration = $23,
                            uploaded_contacts_per_month = $24
                            WHERE subscription_id = $25
                        `,
                            [
                                userPlanFeatures.email_credits,
                                userPlanFeatures.campaign_credits,
                                userPlanFeatures.ai_research_credits,
                                userPlanFeatures.lead_enrichment_credits,
                                userPlanFeatures.lead_search_credits,
                                userPlanFeatures.video_credits,
                                userPlanFeatures.email_warmup_credits,
                                userPlanFeatures.linkedin_credits,
                                userPlanFeatures.seat_credits,
                                userPlanFeatures.workspace_credits,
                                "Plan", // source
                                new Date(
                                    Date.now() + 365 * 24 * 60 * 60 * 1000,
                                ), // expires_at
                                0, // bundle_credits
                                0, // one_time_setup_credits
                                userPlanFeatures.customer_fit_credits,
                                userPlanFeatures.ab_tests,
                                userPlanFeatures.advanced_analytics,
                                userPlanFeatures.chat_support,
                                userPlanFeatures.export_capabilities,
                                userPlanFeatures.hubspot_integration,
                                userPlanFeatures.reachpilot_emails_per_month,
                                userPlanFeatures.reachpilot_leads_per_month,
                                userPlanFeatures.salesforce_integration,
                                userPlanFeatures.uploaded_contacts_per_month,
                                subscriptionId,
                            ],
                        );
                        console.log(
                            `Updated subscription credits to match ${planName} plan for ${user.email}`,
                        );
                    } else {
                        // Create new subscription_credits record
                        const creditsId = uuidv4();
                        await client.query(
                            `
                            INSERT INTO subscription_credits (
                                id, subscription_id, 
                                email_credits, campaign_credits,
                                ai_research_credits, lead_enrichment_credits,
                                lead_search_credits, video_credits,
                                email_warmup_credits, linkedin_credits,
                                seat_credits, workspace_credits,
                                created_at, updated_at, source, expires_at,
                                bundle_credits, one_time_setup_credits,
                                customer_fit_credits, ab_tests, advanced_analytics,
                                chat_support, export_capabilities, hubspot_integration,
                                reachpilot_emails_per_month, reachpilot_leads_per_month,
                                salesforce_integration, uploaded_contacts_per_month
                            ) VALUES (
                                $1, $2, 
                                $3, $4, 
                                $5, $6,
                                $7, $8,
                                $9, $10,
                                $11, $12,
                                NOW(), NOW(), $13, $14,
                                $15, $16,
                                $17, $18, $19,
                                $20, $21, $22,
                                $23, $24,
                                $25, $26
                            )
                        `,
                            [
                                creditsId,
                                subscriptionId,
                                userPlanFeatures.email_credits,
                                userPlanFeatures.campaign_credits,
                                userPlanFeatures.ai_research_credits,
                                userPlanFeatures.lead_enrichment_credits,
                                userPlanFeatures.lead_search_credits,
                                userPlanFeatures.video_credits,
                                userPlanFeatures.email_warmup_credits,
                                userPlanFeatures.linkedin_credits,
                                userPlanFeatures.seat_credits,
                                userPlanFeatures.workspace_credits,
                                "Plan", // source
                                new Date(
                                    Date.now() + 365 * 24 * 60 * 60 * 1000,
                                ), // expires_at
                                0, // bundle_credits
                                0, // one_time_setup_credits
                                userPlanFeatures.customer_fit_credits,
                                userPlanFeatures.ab_tests,
                                userPlanFeatures.advanced_analytics,
                                userPlanFeatures.chat_support,
                                userPlanFeatures.export_capabilities,
                                userPlanFeatures.hubspot_integration,
                                userPlanFeatures.reachpilot_emails_per_month,
                                userPlanFeatures.reachpilot_leads_per_month,
                                userPlanFeatures.salesforce_integration,
                                userPlanFeatures.uploaded_contacts_per_month,
                            ],
                        );
                        console.log(
                            `Added credits from ${planName} plan to subscription for ${user.email}`,
                        );
                    }

                    // Verify credits were set correctly
                    const verifyCredits = await client.query(
                        "SELECT email_credits, campaign_credits, ai_research_credits, customer_fit_credits FROM subscription_credits WHERE subscription_id = $1",
                        [subscriptionId],
                    );
                    if (verifyCredits.rows.length > 0) {
                        console.log(
                            `Verified credits for ${user.email}:`,
                            verifyCredits.rows[0],
                        );
                    } else {
                        console.error(
                            `WARNING: Failed to set credits for ${user.email}!`,
                        );
                    }
                }

                workspaceIds.set(user.email, workspaceId);
            }

            // Add all users to each workspace with different roles
            for (const [ownerEmail, workspaceId] of workspaceIds) {
                console.log(`Adding users to ${ownerEmail}'s workspace`);

                // Get existing workspace users
                const existingUsers = await client.query(
                    "SELECT user_id FROM workspace_users WHERE workspace_id = $1",
                    [workspaceId],
                );
                const existingUserIds = new Set(
                    existingUsers.rows.map((row) => row.user_id),
                );

                // Define possible roles for random assignment
                const possibleRoles = ["Owner", "Manager", "Viewer"];

                // Track role counts to ensure good distribution
                const roleCounts = {
                    Owner: 0,
                    Manager: 0,
                    Viewer: 0,
                };

                // Add other users to this workspace
                for (const [userEmail, userId] of userIds) {
                    if (
                        userEmail !== ownerEmail &&
                        !existingUserIds.has(userId)
                    ) {
                        // Randomly assign a role with some balancing logic
                        let role;

                        // First few users get more varied roles to ensure we have some of each type
                        if (existingUserIds.size < 3) {
                            // For first 3 users, ensure we have at least one of each role type
                            const unassignedRoles = possibleRoles.filter(
                                (r) => roleCounts[r] === 0,
                            );
                            if (unassignedRoles.length > 0) {
                                role = unassignedRoles[0];
                            } else {
                                // If we already have one of each, choose randomly
                                role =
                                    possibleRoles[
                                        Math.floor(
                                            Math.random() *
                                                possibleRoles.length,
                                        )
                                    ];
                            }
                        } else {
                            // After first 3 users, use weighted randomization
                            // Make Viewer more common (50% chance), Owner less common (15% chance)
                            const rand = Math.random();
                            if (rand < 0.15) {
                                role = "Owner";
                            } else if (rand < 0.5) {
                                role = "Manager";
                            } else {
                                role = "Viewer";
                            }
                        }

                        // Update role count
                        roleCounts[role]++;

                        await client.query(
                            `INSERT INTO workspace_users (
                id, workspace_id, user_id, role, created_at, updated_at
              ) VALUES ($1, $2, $3, $4, NOW(), NOW())`,
                            [uuidv4(), workspaceId, userId, role],
                        );
                        console.log(
                            `Added ${userEmail} to ${ownerEmail}'s workspace as ${role}`,
                        );
                    }
                }

                // Log the final distribution of roles for this workspace
                console.log(
                    `Role distribution for ${ownerEmail}'s workspace: Owners: ${roleCounts.Owner}, Managers: ${roleCounts.Manager}, Viewers: ${roleCounts.Viewer}`,
                );
            }

            // Set raw_app_metadata with current_workspace_id for each user
            for (const [userEmail, userId] of userIds) {
                const userWorkspaceId = workspaceIds.get(userEmail);

                // Use same provider logic as during user creation
                const isGmailEmail = userEmail.includes("@gmail.com");
                const provider = isGmailEmail ? "email" : "google";

                // Set the raw_app_metadata with the current workspace
                await client.query(
                    `UPDATE auth.users SET 
                    raw_app_meta_data = $1 
                    WHERE id = $2`,
                    [
                        JSON.stringify({
                            provider: provider,
                            providers: [provider],
                            current_workspace_id: userWorkspaceId,
                        }),
                        userId,
                    ],
                );

                console.log(
                    `Updated raw_app_meta_data for ${userEmail} with workspace ${userWorkspaceId}`,
                );
            }

            // Create company details for specific users (skip for onboarding test user)
            for (const userEmail of Object.keys(sampleCompanyDetails)) {
                // Find the user to check skip_setup flag
                const userData = users.find((u) => u.email === userEmail);
                if (userData && userData.skip_setup) {
                    console.log(
                        `Skipping setup for onboarding test user: ${userEmail}`,
                    );
                    continue;
                }

                if (userIds.has(userEmail) && workspaceIds.has(userEmail)) {
                    const workspaceId = workspaceIds.get(userEmail);
                    const companyDetails = sampleCompanyDetails[userEmail];

                    console.log(`Setting up company details for ${userEmail}`);

                    // Check if company details already exist for this workspace
                    const existingCompanyDetails = await client.query(
                        "SELECT id FROM company_details WHERE workspace_id = $1",
                        [workspaceId],
                    );

                    if (existingCompanyDetails.rows.length > 0) {
                        // Update existing company details
                        const companyDetailsId =
                            existingCompanyDetails.rows[0].id;

                        await client.query(
                            `UPDATE company_details SET
                            company_name = $1,
                            company_website = $2,
                            company_overview = $3,
                            use_in_campaigns = $4,
                            company_description = $5,
                            offerings = $6,
                            competitive_advantage = $7,
                            competitors = $8,
                            buyers = $9,
                            users = $10,
                            industries = $11,
                            linkedin_url = $12,
                            twitter_url = $13,
                            company_address = $14
                            WHERE id = $15`,
                            [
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
                                companyDetailsId,
                            ],
                        );

                        console.log(`Updated company details for ${userEmail}`);
                    } else {
                        // Create new company details
                        await client.query(
                            `INSERT INTO company_details (
                            id,
                            company_name,
                            company_website,
                            company_overview,
                            use_in_campaigns,
                            company_description,
                            offerings,
                            competitive_advantage,
                            competitors,
                            buyers,
                            users,
                            industries,
                            linkedin_url,
                            twitter_url,
                            company_address,
                            workspace_id,
                            created_at
                            ) VALUES (
                            $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
                            $11, $12, $13, $14, $15, $16, NOW()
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

                        console.log(`Created company details for ${userEmail}`);
                    }
                }
            }

            // Create CRM users for each workspace
            const crmUserIds = new Map(); // Map from userEmail to crmUserId
            for (const [userEmail, workspaceId] of workspaceIds) {
                const userId = userIds.get(userEmail);
                const user = users.find((u) => u.email === userEmail);

                // Check if CRM user already exists for this workspace/user combination
                const existingCrmUser = await client.query(
                    "SELECT id FROM crm_users WHERE workspace_id = $1 AND user_id = $2",
                    [workspaceId, userId],
                );

                let crmUserId;
                if (existingCrmUser.rows.length > 0) {
                    // Use existing CRM user
                    crmUserId = existingCrmUser.rows[0].id;
                    console.log(
                        `Using existing CRM user for ${userEmail} in workspace`,
                    );
                } else {
                    // Create a new CRM user for this workspace user
                    crmUserId = uuidv4();
                    const [_firstName, _lastName] = user.name.split(" ");

                    await client.query(
                        `INSERT INTO crm_users (
                            id, workspace_id, user_id, display_name, job_title,
                            is_active, created_at, updated_at
                        ) VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())`,
                        [
                            crmUserId,
                            workspaceId,
                            userId,
                            user.name,
                            "Sales Executive",
                            true,
                        ],
                    );
                    console.log(
                        `Created CRM user for ${userEmail} in workspace`,
                    );
                }

                crmUserIds.set(userEmail, crmUserId);
            }

            // Wrap the campaign creation in a conditional check
            for (const [userEmail, workspaceId] of workspaceIds) {
                const _userId = userIds.get(userEmail);
                const crmUserId = crmUserIds.get(userEmail);
                const user = users.find((u) => u.email === userEmail);

                // Skip all setup (mailboxes, personas, campaigns) for onboarding test user
                if (user && user.skip_setup) {
                    console.log(
                        `Skipping mailbox and persona setup for onboarding test user: ${userEmail}`,
                    );
                    continue;
                }

                // Create or update mailbox for the workspace FIRST
                const existingMailbox = await client.query(
                    "SELECT id FROM mailboxes WHERE workspace_id = $1 OR email = $2",
                    [workspaceId, userEmail],
                );

                let mailboxId;
                if (existingMailbox.rows.length === 0) {
                    mailboxId = uuidv4();
                    await client.query(
                        `INSERT INTO mailboxes (
              id, email, provider, status, imap_host, imap_port,
              smtp_host, smtp_port, created_at, updated_at,
              last_refreshed_at, workspace_id, consecutive_error_count
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW(), NOW(), $9, $10)`,
                        [
                            mailboxId,
                            userEmail,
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
                } else {
                    mailboxId = existingMailbox.rows[0].id;
                    // Update the workspace_id if needed
                    await client.query(
                        "UPDATE mailboxes SET workspace_id = $1 WHERE id = $2",
                        [workspaceId, mailboxId],
                    );
                }

                // NOW create seller personas for the workspace
                const sellerPersonas = [
                    {
                        name: `${user.name}`,
                        title: "Senior Sales Executive",
                        company_name: "InstSDR",
                        company_url: "https://reachpilot.ai",
                        signature_html: `<p>Best regards,<br>${user.name}<br>Senior Sales Executive<br>InstSDR</p>`,
                        signature_text: `Best regards,\n${user.name}\nSenior Sales Executive\nInstSDR`,
                    },
                ];

                for (const sellerPersona of sellerPersonas) {
                    let sellerPersonaId = uuidv4();
                    const existingSellerPersona = await client.query(
                        "SELECT id FROM seller_personas WHERE workspace_id = $1 AND name = $2",
                        [workspaceId, sellerPersona.name],
                    );

                    if (existingSellerPersona.rows.length > 0) {
                        sellerPersonaId = existingSellerPersona.rows[0].id;
                    } else {
                        await client.query(
                            `INSERT INTO seller_personas (
                                id, name, title, company_name, company_url, signature_html,
                                signature_text, workspace_id, created_at, updated_at
                            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())`,
                            [
                                sellerPersonaId,
                                sellerPersona.name,
                                sellerPersona.title,
                                sellerPersona.company_name,
                                sellerPersona.company_url,
                                sellerPersona.signature_html,
                                sellerPersona.signature_text,
                                workspaceId,
                            ],
                        );
                    }

                    // Connect the mailbox to the seller persona
                    await client.query(
                        "INSERT INTO mailbox_seller_personas (mailbox_id, seller_persona_id, created_at, updated_at) VALUES ($1, $2, NOW(), NOW()) ON CONFLICT DO NOTHING",
                        [mailboxId, sellerPersonaId],
                    );
                }

                // Generate workflow sample data for this workspace
                await generateWorkflowSampleData(
                    client,
                    workspaceId,
                    userEmail,
                );

                // Only generate campaigns if the user opted in
                if (generateCampaigns) {
                    // Clear existing campaigns and CRM data for this workspace
                    const existingCampaigns = await client.query(
                        "SELECT id FROM campaigns WHERE workspace_id = $1",
                        [workspaceId],
                    );

                    if (existingCampaigns.rows.length > 0) {
                        console.log(
                            `Clearing existing campaigns and CRM data for ${userEmail}'s workspace`,
                        );

                        // Delete related records first
                        for (const campaign of existingCampaigns.rows) {
                            await client.query(
                                "DELETE FROM email_activity_events WHERE email_id IN (SELECT id FROM emails WHERE campaign_id = $1)",
                                [campaign.id],
                            );
                            await client.query(
                                "DELETE FROM emails WHERE campaign_id = $1",
                                [campaign.id],
                            );
                            await client.query(
                                "DELETE FROM campaign_contacts WHERE campaign_id = $1",
                                [campaign.id],
                            );
                            await client.query(
                                "DELETE FROM campaign_companies WHERE campaign_id = $1",
                                [campaign.id],
                            );
                        }

                        // Then delete campaigns
                        await client.query(
                            "DELETE FROM campaigns WHERE workspace_id = $1",
                            [workspaceId],
                        );
                    }

                    // Clear existing CRM data for this workspace
                    console.log(
                        `Clearing existing CRM data for ${userEmail}'s workspace`,
                    );
                    await client.query(
                        "DELETE FROM crm_activities WHERE workspace_id = $1",
                        [workspaceId],
                    );
                    await client.query(
                        "DELETE FROM crm_leads WHERE workspace_id = $1",
                        [workspaceId],
                    );
                    await client.query(
                        "DELETE FROM crm_accounts WHERE workspace_id = $1",
                        [workspaceId],
                    );
                    await client.query(
                        "DELETE FROM contacts WHERE id IN (SELECT contact_id FROM campaign_contacts WHERE campaign_id IN (SELECT id FROM campaigns WHERE workspace_id = $1))",
                        [workspaceId],
                    );

                    // Create campaigns for the workspace
                    console.log(
                        `Creating campaigns for ${userEmail}'s workspace`,
                    );
                    for (const campaign of sampleCampaigns) {
                        const campaignId = uuidv4();
                        // Generate a new UUID for the landing page if needed
                        let videoLandingPageId = campaign.video_landing_page_id;
                        if (videoLandingPageId) {
                            videoLandingPageId = uuidv4();
                        }
                        // Use videoLandingPageId in both the landing page and campaign insert

                        // Prepare the offer array - needs to be an array of exactly 4 distinct offer objects
                        const offers = [
                            {
                                details:
                                    campaign.offer && campaign.offer[0]
                                        ? campaign.offer[0].details
                                        : "Primary offer",
                                cta_text:
                                    campaign.offer && campaign.offer[0]
                                        ? campaign.offer[0].cta_text
                                        : "Learn More",
                                cta_url:
                                    campaign.offer && campaign.offer[0]
                                        ? campaign.offer[0].cta_url
                                        : "https://example.com",
                            },
                            {
                                details:
                                    campaign.offer && campaign.offer[1]
                                        ? campaign.offer[1].details
                                        : "",
                                cta_text:
                                    campaign.offer && campaign.offer[1]
                                        ? campaign.offer[1].cta_text
                                        : null,
                                cta_url:
                                    campaign.offer && campaign.offer[1]
                                        ? campaign.offer[1].cta_url
                                        : null,
                            },
                            {
                                details:
                                    campaign.offer && campaign.offer[2]
                                        ? campaign.offer[2].details
                                        : "",
                                cta_text:
                                    campaign.offer && campaign.offer[2]
                                        ? campaign.offer[2].cta_text
                                        : null,
                                cta_url:
                                    campaign.offer && campaign.offer[2]
                                        ? campaign.offer[2].cta_url
                                        : null,
                            },
                            {
                                details:
                                    campaign.offer && campaign.offer[3]
                                        ? campaign.offer[3].details
                                        : "",
                                cta_text:
                                    campaign.offer && campaign.offer[3]
                                        ? campaign.offer[3].cta_text
                                        : null,
                                cta_url:
                                    campaign.offer && campaign.offer[3]
                                        ? campaign.offer[3].cta_url
                                        : null,
                            },
                        ];

                        // Prepare other JSONB fields
                        const metadata = campaign.metadata || {};
                        const leadInfo = campaign.lead_info || {
                            company_name: "Target company",
                            industry: "Technology",
                            product: "Software",
                            target_persona: "Decision makers",
                        };
                        const accountFitAnalysis =
                            campaign.account_fit_analysis || null;
                        const enabledPromptIds =
                            campaign.enabled_prompt_ids || null;

                        if (videoLandingPageId) {
                            await client.query(
                                `INSERT INTO video_landing_page_settings (
                                  id, name, workspace_id, background_color, primary_button_color,
                                  logo_image, hero_banner_image, embed_url, call_to_action_text,
                                  call_to_action_url, logo_text, hero_subtitle, hero_video_url, created_at, updated_at
                                ) VALUES (
                                  $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, NOW(), NOW()
                                )`,
                                [
                                    videoLandingPageId,
                                    `${campaign.name} Landing Page`,
                                    workspaceId,
                                    "#ffffff", // background_color
                                    "#007bff", // primary_button_color
                                    "https://placehold.co/200x60?text=Logo", // logo_image
                                    "https://placehold.co/600x200?text=Hero+Banner", // hero_banner_image
                                    null, // embed_url
                                    "Learn More", // call_to_action_text
                                    "https://example.com", // call_to_action_url
                                    "ReachPilot-AI", // logo_text
                                    "This is a hero subtitle", // hero_subtitle
                                    "https://example.com/videos/hero-video.mp4", // hero_video_url
                                ],
                            );
                        }

                        await client.query(
                            `INSERT INTO campaigns (
                                id, name, status, type, metadata, workspace_id,
                                created_at, updated_at, lead_count, recipient_timezone,
                                sending_schedule, lead_info, offer,
                                auto_purchase_bundle_credit, credit_limit, 
                                auto_purchased_credits, performance_tracking_enabled,
                                unsubscribe_type, account_fit_analysis, enabled_prompt_ids,
                                started_at, ended_at, pitch_video_url, intro_video_url,
                                video_landing_page_id, add_video_to_emails, url_submitted,
                                exclude_leads_from_campaign_ids, campaign_owners, account_quantity
                            ) VALUES (
                                $1, $2, $3, $4, $5::jsonb, $6, 
                                NOW(), NOW(), $7, $8, $9, $10::jsonb, $11::jsonb[],
                                $12, $13, $14, $15, $16, $17::jsonb, $18::jsonb,
                                $19, $20, $21, $22, $23, $24, $25, $26, $27, $28
                            )`,
                            [
                                campaignId,
                                campaign.name,
                                campaign.status,
                                campaign.type,
                                JSON.stringify(metadata),
                                workspaceId,
                                Math.floor(Math.random() * 50) + 10, // Random lead count between 10-60
                                "Automatic",
                                ["Mon", "Tue", "Wed", "Thu", "Fri"],
                                JSON.stringify(leadInfo),
                                offers.map((o) => JSON.stringify(o)),
                                true, // auto_purchase_bundle_credit
                                40, // credit_limit
                                0, // auto_purchased_credits
                                true, // performance_tracking_enabled
                                "NO_DICE", // unsubscribe_type
                                accountFitAnalysis
                                    ? JSON.stringify(accountFitAnalysis)
                                    : null,
                                enabledPromptIds
                                    ? JSON.stringify(enabledPromptIds)
                                    : null,
                                campaign.started_at || null,
                                campaign.ended_at || null,
                                campaign.pitch_video_url || null,
                                campaign.intro_video_url || null,
                                videoLandingPageId || null,
                                campaign.add_video_to_emails || null,
                                campaign.url_submitted || null,
                                campaign.exclude_leads_from_campaign_ids || [],
                                campaign.campaign_owners || null,
                                campaign.account_quantity || null,
                            ],
                        );

                        // Add companies and contacts to campaign
                        for (const company of sampleCompanies) {
                            const companyId = uuidv4();

                            await client.query(
                                `INSERT INTO campaign_companies (
                id, campaign_id, company_name, company_url, products,
                industries, company_sizes, created_at, updated_at,
                company_overview, product_description, workspace_id
              ) VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW(), $8, $9, $10)`,
                                [
                                    companyId,
                                    campaignId,
                                    company.company_name,
                                    company.company_url,
                                    JSON.stringify(company.products),
                                    company.industries,
                                    company.company_sizes,
                                    company.company_overview,
                                    company.product_description,
                                    workspaceId,
                                ],
                            );

                            // Create sample contacts for each company
                            const contacts = [
                                {
                                    email: `john.smith@${company.company_url.replace("https://", "")}`,
                                    first_name: "John",
                                    last_name: "Smith",
                                    name: "John Smith",
                                    title: "VP of Sales",
                                    company_name: company.company_name,
                                    linkedin_url: `https://linkedin.com/in/john-smith-${uuidv4().slice(0, 8)}`,
                                    email_status: "verified",
                                    state: "CA",
                                    city: "San Francisco",
                                    country: "United States",
                                    timezone: "America/Los_Angeles",
                                    source: "campaign",
                                    phone: "+1-555-0101",
                                },
                                {
                                    email: `sarah.johnson@${company.company_url.replace("https://", "")}`,
                                    first_name: "Sarah",
                                    last_name: "Johnson",
                                    name: "Sarah Johnson",
                                    title: "CRO",
                                    company_name: company.company_name,
                                    linkedin_url: `https://linkedin.com/in/sarah-johnson-${uuidv4().slice(0, 8)}`,
                                    email_status: "verified",
                                    state: "NY",
                                    city: "New York",
                                    country: "United States",
                                    timezone: "America/New_York",
                                    source: "campaign",
                                    phone: "+1-555-0102",
                                },
                                {
                                    email: `mike.chen@${company.company_url.replace("https://", "")}`,
                                    first_name: "Mike",
                                    last_name: "Chen",
                                    name: "Mike Chen",
                                    title: "Sales Operations Manager",
                                    company_name: company.company_name,
                                    linkedin_url: `https://linkedin.com/in/mike-chen-${uuidv4().slice(0, 8)}`,
                                    email_status: "verified",
                                    state: "TX",
                                    city: "Austin",
                                    country: "United States",
                                    timezone: "America/Chicago",
                                    source: "campaign",
                                    phone: "+1-555-0103",
                                },
                                {
                                    email: `lisa.rodriguez@${company.company_url.replace("https://", "")}`,
                                    first_name: "Lisa",
                                    last_name: "Rodriguez",
                                    name: "Lisa Rodriguez",
                                    title: "Head of Growth",
                                    company_name: company.company_name,
                                    linkedin_url: `https://linkedin.com/in/lisa-rodriguez-${uuidv4().slice(0, 8)}`,
                                    email_status: "verified",
                                    state: "WA",
                                    city: "Seattle",
                                    country: "United States",
                                    timezone: "America/Los_Angeles",
                                    source: "campaign",
                                    phone: "+1-555-0104",
                                },
                            ];

                            // Create CRM account for the company (or get existing one)
                            let crmAccountId;
                            // First extract domain from company URL
                            const domain = company.company_url.replace(
                                /^https?:\/\/(www\.)?/,
                                "",
                            );

                            // Check if CRM account already exists for this workspace and domain
                            const existingAccount = await client.query(
                                `SELECT id FROM crm_accounts WHERE workspace_id = $1 AND domain = $2`,
                                [workspaceId, domain],
                            );

                            if (existingAccount.rows.length > 0) {
                                crmAccountId = existingAccount.rows[0].id;
                                console.log(
                                    `Using existing CRM account for domain: ${domain}`,
                                );
                            } else {
                                crmAccountId = uuidv4();
                                await client.query(
                                    `INSERT INTO crm_accounts (
                                        id, workspace_id, domain, name, industry, company_size,
                                        annual_revenue, description, account_status, account_type,
                                        lead_source, website_url, phone_number, city, state, country,
                                        owner, last_contact_date, source_tables
                                    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)`,
                                    [
                                        crmAccountId,
                                        workspaceId,
                                        domain,
                                        company.company_name,
                                        company.industries[0],
                                        company.company_sizes[0],
                                        Math.floor(Math.random() * 50000000) +
                                            1000000, // Revenue between 1M-50M
                                        company.company_overview,
                                        "active",
                                        "prospect",
                                        "campaign_generation",
                                        company.company_url,
                                        "+1-555-0100",
                                        "San Francisco",
                                        "CA",
                                        "United States",
                                        crmUserId,
                                        new Date(),
                                        ["campaign_contacts"],
                                    ],
                                );
                                console.log(
                                    `Created new CRM account for domain: ${domain}`,
                                );
                            }

                            for (const contact of contacts) {
                                // Create contact first (or get existing one)
                                let contactId;
                                const existingContact = await client.query(
                                    `SELECT id FROM contacts WHERE email = $1`,
                                    [contact.email],
                                );

                                if (existingContact.rows.length > 0) {
                                    contactId = existingContact.rows[0].id;
                                    console.log(
                                        `Using existing contact: ${contact.email}`,
                                    );
                                } else {
                                    contactId = uuidv4();
                                    await client.query(
                                        `INSERT INTO contacts (
                  id, email, first_name, last_name, name, title,
                  company_name, linkedin_url, email_status, state,
                                            city, country, timezone, source, created_at, updated_at, phone_number
                                        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, NOW(), NOW(), $15)`,
                                        [
                                            contactId,
                                            contact.email,
                                            contact.first_name,
                                            contact.last_name,
                                            contact.name,
                                            contact.title,
                                            contact.company_name,
                                            contact.linkedin_url,
                                            contact.email_status,
                                            contact.state,
                                            contact.city,
                                            contact.country,
                                            contact.timezone,
                                            contact.source,
                                            contact.phone,
                                        ],
                                    );
                                    console.log(
                                        `Created new contact: ${contact.email}`,
                                    );
                                }

                                // Create CRM lead for the contact (check for duplicates first)
                                const existingLead = await client.query(
                                    `SELECT id FROM crm_leads WHERE workspace_id = $1 AND email = $2`,
                                    [workspaceId, contact.email],
                                );

                                let crmLeadId;
                                let leadStatus =
                                    leadStatuses[
                                        Math.floor(
                                            Math.random() * leadStatuses.length,
                                        )
                                    ];
                                let leadScore = generateLeadScore();

                                if (existingLead.rows.length > 0) {
                                    crmLeadId = existingLead.rows[0].id;
                                    console.log(
                                        `Using existing CRM lead: ${contact.email}`,
                                    );
                                } else {
                                    crmLeadId = uuidv4();

                                    await client.query(
                                        `INSERT INTO crm_leads (
                                            id, workspace_id, crm_account_id, email, first_name, last_name,
                                            job_title, phone_number, linkedin_url, lead_source, lead_status,
                                                                                    lead_score, city, state, country, timezone, owner,
                                        last_contact_date, next_followup_date, qualification_notes,
                                        tags, source_tables
                                    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22)`,
                                        [
                                            crmLeadId,
                                            workspaceId,
                                            crmAccountId,
                                            contact.email,
                                            contact.first_name,
                                            contact.last_name,
                                            contact.title,
                                            contact.phone,
                                            contact.linkedin_url,
                                            contact.source,
                                            leadStatus,
                                            leadScore,
                                            contact.city,
                                            contact.state,
                                            contact.country,
                                            contact.timezone,
                                            crmUserId,
                                            Math.random() > 0.3
                                                ? new Date(
                                                      Date.now() -
                                                          Math.floor(
                                                              Math.random() *
                                                                  30 *
                                                                  24 *
                                                                  60 *
                                                                  60 *
                                                                  1000,
                                                          ),
                                                  )
                                                : null,
                                            new Date(
                                                Date.now() +
                                                    Math.floor(
                                                        Math.random() *
                                                            21 *
                                                            24 *
                                                            60 *
                                                            60 *
                                                            1000,
                                                    ),
                                            ),
                                            `Initial contact from ${campaign.name}. ${leadStatus === "qualified" ? "Qualified lead with budget and timeline." : "Needs further qualification."}`,
                                            [
                                                campaign.type,
                                                company.industries[0],
                                            ],
                                            ["campaign_contacts"],
                                        ],
                                    );
                                    console.log(
                                        `Created new CRM lead: ${contact.email}`,
                                    );
                                }

                                // Create CRM activities for each lead
                                const numActivities =
                                    Math.floor(Math.random() * 6) + 2; // 2-7 activities per lead
                                for (let i = 0; i < numActivities; i++) {
                                    const activity =
                                        sampleCrmActivities[
                                            Math.floor(
                                                Math.random() *
                                                    sampleCrmActivities.length,
                                            )
                                        ];
                                    const activityId = uuidv4();

                                    // Generate realistic due dates
                                    const dueDate = new Date(
                                        Date.now() +
                                            Math.floor(
                                                Math.random() *
                                                    30 *
                                                    24 *
                                                    60 *
                                                    60 *
                                                    1000,
                                            ),
                                    ); // Within 30 days
                                    const completedDate =
                                        activity.status === "completed"
                                            ? new Date(
                                                  Date.now() -
                                                      Math.floor(
                                                          Math.random() *
                                                              14 *
                                                              24 *
                                                              60 *
                                                              60 *
                                                              1000,
                                                      ),
                                              ) // Completed within last 14 days
                                            : null;

                                    await client.query(
                                        `INSERT INTO crm_activities (
                                            id, workspace_id, crm_account_id, crm_lead_id, activity_type,
                                            subject, description, activity_date, due_date, completed, owner
                                        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
                                        [
                                            activityId,
                                            workspaceId,
                                            crmAccountId,
                                            crmLeadId,
                                            activity.type,
                                            activity.subject,
                                            activity.description,
                                            completedDate || new Date(), // Use completed date or now for activity_date
                                            dueDate,
                                            activity.status === "completed",
                                            crmUserId,
                                        ],
                                    );
                                }

                                // Then create campaign_contact relationship (if not exists)
                                const existingCampaignContact =
                                    await client.query(
                                        `SELECT contact_id FROM campaign_contacts WHERE contact_id = $1 AND campaign_id = $2`,
                                        [contactId, campaignId],
                                    );

                                if (existingCampaignContact.rows.length === 0) {
                                    await client.query(
                                        `INSERT INTO campaign_contacts (
                  contact_id, campaign_id, workspace_id,
                  created_at, updated_at
                ) VALUES ($1, $2, $3, NOW(), NOW())`,
                                        [contactId, campaignId, workspaceId],
                                    );
                                    console.log(
                                        `Added contact ${contact.email} to campaign ${campaign.name}`,
                                    );
                                } else {
                                    console.log(
                                        `Contact ${contact.email} already exists in campaign ${campaign.name}`,
                                    );
                                }

                                // Set next_action_status with realistic distribution
                                const statusOptions = [
                                    ...Array(3).fill("completed"),
                                    ...Array(2).fill("send_email_4"),
                                    ...Array(2).fill("send_email_3"),
                                    "send_email_2",
                                    "send_email_1",
                                    "error",
                                ];
                                const nextActionStatus =
                                    statusOptions[
                                        Math.floor(
                                            Math.random() *
                                                statusOptions.length,
                                        )
                                    ];
                                await client.query(
                                    `UPDATE campaign_contacts SET next_action_status = $1 WHERE contact_id = $2 AND campaign_id = $3`,
                                    [nextActionStatus, contactId, campaignId],
                                );

                                // Create multiple sample emails for each contact (email sequence)
                                const emailSequences = [
                                    {
                                        subject: `Quick question about ${company.company_name}'s sales process`,
                                        body_text: `Hi ${contact.first_name},\n\nI noticed your work at ${company.company_name} and thought you might be interested in our AI-powered sales development platform.\n\nOur tool helps companies like yours automate outreach while maintaining a personal touch. We've helped similar ${company.industries[0]} companies increase their response rates by 3x.\n\nWould you be open to a quick 15-minute call to discuss how InstSDR could help ${company.company_name} improve sales efficiency?\n\nBest regards,\n${user.name}\nSenior Sales Executive\nInstSDR`,
                                        sentiments:
                                            leadScore > 60
                                                ? ["Replied", "Positive"]
                                                : [],
                                        sequence: 1,
                                    },
                                    {
                                        subject: `Re: Quick question about ${company.company_name}'s sales process`,
                                        body_text: `Hi ${contact.first_name},\n\nI wanted to follow up on my previous email about InstSDR's AI-powered sales development platform.\n\nI've attached a case study from ${company.industries[0]} company that increased their qualified leads by 250% using our platform.\n\nWould you have 15 minutes this week for a brief call?\n\nBest regards,\n${user.name}`,
                                        sentiments:
                                            leadScore > 70
                                                ? ["Replied", "Positive"]
                                                : leadScore > 40
                                                  ? ["Replied"]
                                                  : [],
                                        sequence: 2,
                                    },
                                    {
                                        subject: `Last follow-up - ${company.company_name}`,
                                        body_text: `Hi ${contact.first_name},\n\nI don't want to be a pest, but I noticed you haven't responded to my previous emails about InstSDR.\n\nIf you're not interested, no worries - just let me know and I'll stop reaching out.\n\nIf you are interested but now isn't the right time, when would be a better time to reconnect?\n\nBest regards,\n${user.name}`,
                                        sentiments:
                                            leadScore > 30 ? ["Replied"] : [],
                                        sequence: 3,
                                    },
                                ];

                                for (const [
                                    index,
                                    emailTemplate,
                                ] of emailSequences.entries()) {
                                    const emailId = uuidv4();
                                    const emailDate = new Date(
                                        Date.now() -
                                            (emailSequences.length - index) *
                                                3 *
                                                24 *
                                                60 *
                                                60 *
                                                1000,
                                    ); // Spread over days

                                    await client.query(
                                        `INSERT INTO emails (
                                      id, contact_id, campaign_id, mailbox_id,
                                      status, subject, body_text, body_html, from_email,
                                            to_email, has_attachments, created_at, sent_at,
                                      updated_at, workspace_id, sequence_number, sentiments
                                        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, NOW(), $14, $15, $16)`,
                                        [
                                            emailId,
                                            contactId,
                                            campaignId,
                                            mailboxId,
                                            "Sent",
                                            emailTemplate.subject,
                                            emailTemplate.body_text,
                                            `<div>\n    <p>${emailTemplate.body_text.replace(/\n/g, "</p>\n    <p>")}</p>\n</div>`,
                                            userEmail,
                                            [contact.email],
                                            index === 1, // Second email has attachment
                                            emailDate,
                                            emailDate,
                                            workspaceId,
                                            emailTemplate.sequence,
                                            `{${emailTemplate.sentiments.join(",")}}`,
                                        ],
                                    );

                                    // Create realistic email activities with proper timing
                                    const activities = [];
                                    let currentTime = new Date(
                                        emailDate.getTime() + 5 * 60 * 1000,
                                    ); // 5 minutes after send

                                    // Always add Send event
                                    activities.push({
                                        type: "Send",
                                        timestamp: emailDate,
                                    });

                                    // Add other activities based on engagement level
                                    if (Math.random() > 0.1) {
                                        // 90% open rate
                                        activities.push({
                                            type: "Open",
                                            timestamp: new Date(
                                                currentTime.getTime() +
                                                    Math.random() *
                                                        60 *
                                                        60 *
                                                        1000,
                                            ),
                                        });
                                        currentTime = new Date(
                                            currentTime.getTime() +
                                                30 * 60 * 1000,
                                        );

                                        // Multiple opens
                                        if (Math.random() > 0.7) {
                                            activities.push({
                                                type: "Open",
                                                timestamp: new Date(
                                                    currentTime.getTime() +
                                                        Math.random() *
                                                            2 *
                                                            60 *
                                                            60 *
                                                            1000,
                                                ),
                                            });
                                        }
                                    }

                                    if (Math.random() > 0.7) {
                                        // 30% click rate
                                        activities.push({
                                            type: "LinkClick",
                                            timestamp: new Date(
                                                currentTime.getTime() +
                                                    Math.random() *
                                                        30 *
                                                        60 *
                                                        1000,
                                            ),
                                        });
                                        currentTime = new Date(
                                            currentTime.getTime() +
                                                15 * 60 * 1000,
                                        );
                                    }

                                    if (Math.random() > 0.85) {
                                        // 15% video click rate
                                        activities.push({
                                            type: "VideoClick",
                                            timestamp: new Date(
                                                currentTime.getTime() +
                                                    Math.random() *
                                                        45 *
                                                        60 *
                                                        1000,
                                            ),
                                        });

                                        if (Math.random() > 0.5) {
                                            // 50% of video clicks result in watches
                                            activities.push({
                                                type: "VideoWatch",
                                                timestamp: new Date(
                                                    currentTime.getTime() +
                                                        2 * 60 * 1000,
                                                ),
                                            });
                                        }
                                    }

                                    if (
                                        emailTemplate.sentiments.includes(
                                            "Replied",
                                        )
                                    ) {
                                        activities.push({
                                            type: "Reply",
                                            timestamp: new Date(
                                                currentTime.getTime() +
                                                    Math.random() *
                                                        24 *
                                                        60 *
                                                        60 *
                                                        1000,
                                            ),
                                        });
                                    }

                                    if (Math.random() > 0.98) {
                                        // 2% unsubscribe rate
                                        activities.push({
                                            type: "Unsubscribe",
                                            timestamp: new Date(
                                                currentTime.getTime() +
                                                    Math.random() *
                                                        60 *
                                                        60 *
                                                        1000,
                                            ),
                                        });
                                    }

                                    if (Math.random() > 0.95) {
                                        // 5% bounce rate
                                        activities.push({
                                            type: "Bounced",
                                            timestamp: new Date(
                                                emailDate.getTime() +
                                                    2 * 60 * 1000,
                                            ),
                                        });
                                    }

                                    // Insert all activities
                                    for (const activity of activities) {
                                        await client.query(
                                            `INSERT INTO email_activity_events (
                      id, email_id, type, payload, timestamp,
                      created_at
                    ) VALUES ($1, $2, $3, $4, $5, NOW())`,
                                            [
                                                uuidv4(),
                                                emailId,
                                                activity.type,
                                                JSON.stringify({
                                                    user_agent:
                                                        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
                                                    ip_address: "192.168.1.100",
                                                    location: `${contact.city}, ${contact.state}`,
                                                    device_type:
                                                        Math.random() > 0.6
                                                            ? "desktop"
                                                            : "mobile",
                                                }),
                                                activity.timestamp,
                                            ],
                                        );
                                    }
                                }

                                // Create inbound reply emails for leads that replied
                                if (leadScore > 60 && Math.random() > 0.5) {
                                    const replyEmailId = uuidv4();
                                    const replyDate = new Date(
                                        Date.now() -
                                            Math.floor(
                                                Math.random() *
                                                    5 *
                                                    24 *
                                                    60 *
                                                    60 *
                                                    1000,
                                            ),
                                    ); // Reply within last 5 days

                                    const replyBodies = [
                                        `Hi ${user.name},\n\nThanks for reaching out. I'd be interested in learning more about InstSDR and how it could help us improve our sales process.\n\nI have 15 minutes available this Thursday at 2pm PT. Would that work for you?\n\nBest regards,\n${contact.first_name}`,
                                        `${user.name},\n\nInteresting timing - we've been evaluating sales automation tools. Could you send me more information about your AI features and pricing?\n\nAlso, do you have any case studies in the ${company.industries[0]} industry?\n\nThanks,\n${contact.first_name}`,
                                        `Hi ${user.name},\n\nI saw your email about InstSDR. We're currently using SalesLoft but aren't getting the results we want.\n\nCould we schedule a brief call to discuss how your platform compares? I'm particularly interested in the personalization capabilities.\n\nBest,\n${contact.first_name}`,
                                    ];

                                    const replyBody =
                                        replyBodies[
                                            Math.floor(
                                                Math.random() *
                                                    replyBodies.length,
                                            )
                                        ];

                                    await client.query(
                                        `INSERT INTO emails (
                                            id, contact_id, campaign_id, mailbox_id,
                                            status, subject, body_text, body_html, from_email,
                                            to_email, has_attachments, created_at, sent_at, received_at,
                                            updated_at, workspace_id, sequence_number, sentiments
                                        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, NOW(), $15, $16, $17)`,
                                        [
                                            replyEmailId,
                                            contactId,
                                            campaignId,
                                            mailboxId,
                                            "Received",
                                            `Re: Quick question about ${company.company_name}'s sales process`,
                                            replyBody,
                                            `<div>\n    <p>${replyBody.replace(/\n/g, "</p>\n    <p>")}</p>\n</div>`,
                                            contact.email,
                                            [userEmail],
                                            false,
                                            replyDate,
                                            replyDate,
                                            replyDate,
                                            workspaceId,
                                            0, // Inbound emails have sequence 0
                                            [
                                                leadScore > 80
                                                    ? "Replied"
                                                    : "Replied",
                                                leadScore > 80
                                                    ? "Positive"
                                                    : "Neutral",
                                            ],
                                        ],
                                    );
                                }
                            }
                        }
                    }
                } else {
                    console.log(
                        `Skipping campaign generation for ${userEmail}'s workspace as requested`,
                    );
                }
            }

            // Create additional standalone CRM leads from imports (not tied to campaigns)
            for (const [userEmail, workspaceId] of workspaceIds) {
                const _userId = userIds.get(userEmail);
                const crmUserId = crmUserIds.get(userEmail);

                // Clear existing imported CRM data for this workspace if campaigns weren't generated
                if (!generateCampaigns) {
                    console.log(
                        `Clearing existing imported CRM data for ${userEmail}'s workspace`,
                    );
                    await client.query(
                        "DELETE FROM crm_activities WHERE workspace_id = $1 AND crm_account_id IN (SELECT id FROM crm_accounts WHERE lead_source = 'import')",
                        [workspaceId],
                    );
                    await client.query(
                        "DELETE FROM crm_leads WHERE workspace_id = $1 AND lead_source = 'import'",
                        [workspaceId],
                    );
                    await client.query(
                        "DELETE FROM crm_accounts WHERE workspace_id = $1 AND lead_source = 'import'",
                        [workspaceId],
                    );
                }

                console.log(
                    `Creating imported CRM leads for ${userEmail}'s workspace`,
                );

                // Create 5-10 imported leads per workspace
                const numImportedLeads = Math.floor(Math.random() * 6) + 5;

                for (let i = 0; i < numImportedLeads; i++) {
                    const leadId = uuidv4();
                    const companyName = `Imported Company ${i + 1}`;
                    const firstName = [
                        `Alex`,
                        `Jordan`,
                        `Taylor`,
                        `Casey`,
                        `Morgan`,
                        `Riley`,
                        `Avery`,
                        `Quinn`,
                        `Sage`,
                        `Blake`,
                    ][i];
                    const lastName = [
                        `Williams`,
                        `Brown`,
                        `Davis`,
                        `Miller`,
                        `Wilson`,
                        `Moore`,
                        `Taylor`,
                        `Anderson`,
                        `Thomas`,
                        `Jackson`,
                    ][i];
                    const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}@imported-company-${i + 1}.com`;

                    // Create CRM account for imported lead (or get existing one)
                    let importedAccountId;
                    const importedDomain = `${companyName.toLowerCase().replace(/\s+/g, "-")}.com`;

                    // Check if CRM account already exists for this workspace and domain
                    const existingImportedAccount = await client.query(
                        `SELECT id FROM crm_accounts WHERE workspace_id = $1 AND domain = $2`,
                        [workspaceId, importedDomain],
                    );

                    if (existingImportedAccount.rows.length > 0) {
                        importedAccountId = existingImportedAccount.rows[0].id;
                        console.log(
                            `Using existing imported CRM account for domain: ${importedDomain}`,
                        );
                    } else {
                        importedAccountId = uuidv4();
                        await client.query(
                            `INSERT INTO crm_accounts (
                                id, workspace_id, domain, name, industry, company_size,
                                annual_revenue, description, account_status, account_type,
                                lead_source, website_url, owner, source_tables
                            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
                            [
                                importedAccountId,
                                workspaceId,
                                importedDomain,
                                companyName,
                                [
                                    "Technology",
                                    "Healthcare",
                                    "Finance",
                                    "Manufacturing",
                                    "Retail",
                                ][Math.floor(Math.random() * 5)],
                                ["1-10", "11-50", "51-100", "101-500"][
                                    Math.floor(Math.random() * 4)
                                ],
                                Math.floor(Math.random() * 20000000) + 500000,
                                "Imported from external lead list",
                                "active",
                                "prospect",
                                "import",
                                `https://${importedDomain}`,
                                crmUserId,
                                ["imported_contacts"],
                            ],
                        );
                        console.log(
                            `Created new imported CRM account for domain: ${importedDomain}`,
                        );
                    }

                    // Check if lead already exists for this workspace and email
                    const existingImportedLead = await client.query(
                        `SELECT id FROM crm_leads WHERE workspace_id = $1 AND email = $2`,
                        [workspaceId, email],
                    );

                    let finalLeadId;
                    if (existingImportedLead.rows.length > 0) {
                        finalLeadId = existingImportedLead.rows[0].id;
                        console.log(
                            `Using existing imported CRM lead: ${email}`,
                        );
                    } else {
                        finalLeadId = leadId;
                        const leadStatus =
                            leadStatuses[
                                Math.floor(Math.random() * leadStatuses.length)
                            ];
                        const leadScore = generateLeadScore();

                        await client.query(
                            `INSERT INTO crm_leads (
                                id, workspace_id, crm_account_id, email, first_name, last_name,
                                job_title, phone_number, linkedin_url, lead_source, lead_status,
                                lead_score, city, state, country, timezone, owner,
                                last_contact_date, next_followup_date, qualification_notes,
                                tags, source_tables
                            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22)`,
                            [
                                leadId,
                                workspaceId,
                                importedAccountId,
                                email,
                                firstName,
                                lastName,
                                [
                                    "Director of Sales",
                                    "VP Marketing",
                                    "Sales Manager",
                                    "Business Development",
                                    "Growth Lead",
                                ][Math.floor(Math.random() * 5)],
                                `+1-555-${String(Math.floor(Math.random() * 9000) + 1000)}`,
                                `https://linkedin.com/in/${firstName.toLowerCase()}-${lastName.toLowerCase()}-${uuidv4().slice(0, 8)}`,
                                "import",
                                leadStatus,
                                leadScore,
                                [
                                    "New York",
                                    "San Francisco",
                                    "Chicago",
                                    "Austin",
                                    "Boston",
                                ][Math.floor(Math.random() * 5)],
                                ["NY", "CA", "IL", "TX", "MA"][
                                    Math.floor(Math.random() * 5)
                                ],
                                "United States",
                                "America/New_York",
                                crmUserId,
                                Math.random() > 0.3
                                    ? new Date(
                                          Date.now() -
                                              Math.floor(
                                                  Math.random() *
                                                      30 *
                                                      24 *
                                                      60 *
                                                      60 *
                                                      1000,
                                              ),
                                      )
                                    : null,
                                new Date(
                                    Date.now() +
                                        Math.floor(
                                            Math.random() *
                                                21 *
                                                24 *
                                                60 *
                                                60 *
                                                1000,
                                        ),
                                ),
                                `Imported lead from external list. ${leadStatus === "qualified" ? "Pre-qualified based on company size and industry." : "Requires qualification call."}`,
                                ["import", leadStatus],
                                ["imported_contacts"],
                            ],
                        );
                        console.log(`Created new imported CRM lead: ${email}`);
                    }

                    // Create some activities for imported leads
                    const numActivities = Math.floor(Math.random() * 4) + 1; // 1-4 activities
                    for (let j = 0; j < numActivities; j++) {
                        const activity =
                            sampleCrmActivities[
                                Math.floor(
                                    Math.random() * sampleCrmActivities.length,
                                )
                            ];
                        const activityId = uuidv4();

                        await client.query(
                            `INSERT INTO crm_activities (
                                id, workspace_id, crm_account_id, crm_lead_id, activity_type,
                                subject, description, activity_date, due_date, completed, owner
                            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
                            [
                                activityId,
                                workspaceId,
                                importedAccountId,
                                finalLeadId,
                                activity.type,
                                activity.subject,
                                activity.description,
                                activity.status === "completed"
                                    ? new Date(
                                          Date.now() -
                                              Math.floor(
                                                  Math.random() *
                                                      14 *
                                                      24 *
                                                      60 *
                                                      60 *
                                                      1000,
                                              ),
                                      )
                                    : new Date(),
                                new Date(
                                    Date.now() +
                                        Math.floor(
                                            Math.random() *
                                                30 *
                                                24 *
                                                60 *
                                                60 *
                                                1000,
                                        ),
                                ),
                                activity.status === "completed",
                                crmUserId,
                            ],
                        );
                    }
                }
            }

            await client.query("COMMIT");
            console.log("Sample data generated successfully!");
        } catch (err) {
            if (client) {
                await client
                    .query("ROLLBACK")
                    .catch((e) => console.error("Error during rollback:", e));
            }
            throw err;
        } finally {
            if (client) {
                // Make sure to release the client back to the pool
                client.release();
                console.log("Database client released");
            }
        }
    } catch (err) {
        console.error("Error generating sample data:", err);
        throw err;
    }
}

// Run the main function
main();
