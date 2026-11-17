/**
 * Mock Data for Denodo Partner Program Campaign
 *
 * This file contains realistic mock data for testing Denodo's partner program
 * outreach to ISVs like Accenture, with priority-based response handling.
 */

// Mock Denodo Partner Program Campaign
export const denodoCampaign = {
    id: "denodo-partner-campaign-001",
    name: "Denodo Partner Program - ISV Outreach",
    type: "partner_program" as const,
    status: "active" as const,
    workspace_id: "denodo-workspace",
    offer: [
        {
            details:
                "Join Denodo's Technology Partner Program and expand your data integration capabilities. Access our data virtualization platform to deliver faster, more comprehensive solutions to your clients.",
            benefits:
                "• Up to 30% revenue share on joint deals\n• Technical certification and training\n• Co-marketing opportunities\n• Dedicated partner support\n• Early access to new features",
            social_proof:
                "Over 800+ global partners including Accenture, Deloitte, Cognizant, and Wipro have successfully integrated Denodo's data virtualization into their service offerings, generating $500M+ in combined partner revenue.",
            cta_text: "Schedule Partnership Discussion",
            cta_url:
                "https://calendly.com/denodo-partners/partnership-discussion",
            buyer_personas: [
                {
                    persona_name: "ISV Technology Leader",
                    job_titles: [
                        "CTO",
                        "VP of Technology",
                        "Head of Data",
                        "Principal Architect",
                        "Director of Engineering",
                        "Solutions Architect",
                    ],
                    challenges: [
                        "Clients struggle with data silos across multiple systems",
                        "Traditional ETL processes are too slow for real-time analytics",
                        "Complex data integration projects eat up resources",
                        "Need to deliver faster time-to-value for clients",
                        "Difficulty scaling data solutions for enterprise clients",
                    ],
                    solutions: [
                        "Data virtualization eliminates need for complex ETL",
                        "Real-time access to disparate data sources",
                        "Reduce project timelines by 60-80%",
                        "Enable self-service analytics for clients",
                        "Scale data solutions without infrastructure overhead",
                    ],
                    tantalizing_offers: [
                        "30% revenue share on co-sold deals",
                        "Technical certification program with hands-on training",
                        "Joint go-to-market support and co-branded collateral",
                        "Access to $2M partner development fund",
                        "Dedicated technical account management",
                    ],
                },
            ],
        },
    ],

    // Priority-based Response Handling Rules
    response_handling_rules: [
        {
            id: "unsubscribe-rule",
            name: "Unsubscribe Request",
            priority: 1, // Highest priority
            enabled: true,
            mode: "pattern" as const,
            sentiment_types: [],
            patterns: [
                "unsubscribe",
                "remove me",
                "stop emailing",
                "take me off",
                "no longer interested",
                "don't contact",
                "opt out",
                "stop sending",
            ],
            actions: [
                {
                    type: "unsubscribe_contact" as const,
                    enabled: true,
                },
                {
                    type: "stop_campaign" as const,
                    enabled: true,
                },
            ],
            // No auto-response for unsubscribe
            auto_response_enabled: false,
            auto_response_text: null,
        },
        {
            id: "out-of-office-rule",
            name: "Out of Office Response",
            priority: 2,
            enabled: true,
            mode: "pattern" as const,
            sentiment_types: [],
            patterns: [
                "out of office",
                "OOO",
                "away from office",
                "on vacation",
                "on leave",
                "temporarily unavailable",
                "automatic reply",
                "auto-reply",
            ],
            actions: [
                {
                    type: "pause_contact" as const,
                    enabled: true,
                    pause_days: 14, // Resume in 2 weeks
                },
            ],
            auto_response_enabled: false,
            auto_response_text: null,
        },
        {
            id: "wrong-person-rule",
            name: "Not the Right Person",
            priority: 3,
            enabled: true,
            mode: "pattern" as const,
            sentiment_types: [],
            patterns: [
                "not the right person",
                "wrong person",
                "not my area",
                "not responsible",
                "not my department",
                "forward to",
                "contact our",
                "try reaching",
                "speak to someone else",
            ],
            actions: [
                {
                    type: "update_crm" as const,
                    enabled: true,
                    crm_field: "notes",
                    crm_value: "Not decision maker - needs referral",
                },
            ],
            auto_response_enabled: true,
            auto_response_text:
                "Thanks for letting me know! Could you please point me to the right person who handles technology partnerships at {company}? I'd appreciate a quick introduction or their contact information.",
        },
        {
            id: "timing-not-right-rule",
            name: "Timing Not Right / Come Back Later",
            priority: 4,
            enabled: true,
            mode: "pattern" as const,
            sentiment_types: [],
            patterns: [
                "not right now",
                "maybe later",
                "come back",
                "revisit",
                "not at this time",
                "in the future",
                "next quarter",
                "next year",
                "check back",
            ],
            actions: [
                {
                    type: "pause_contact" as const,
                    enabled: true,
                    pause_days: 90, // Follow up in 3 months
                },
                {
                    type: "update_crm" as const,
                    enabled: true,
                    crm_field: "notes",
                    crm_value:
                        "Timing not right - follow up in Q{next_quarter}",
                },
            ],
            auto_response_enabled: true,
            auto_response_text:
                "I completely understand timing is important. I'll circle back with you in a few months. In the meantime, if anything changes or you'd like to explore this sooner, feel free to reach out!",
        },
        {
            id: "integration-faq-rule",
            name: "FAQ: Integration Questions",
            priority: 5,
            enabled: true,
            mode: "sentiment" as const,
            sentiment_types: ["technical_question"],
            patterns: [
                "how does it integrate",
                "integration process",
                "connect with our systems",
                "technical requirements",
                "APIs available",
                "data sources",
                "connectors",
            ],
            actions: [
                {
                    type: "update_crm" as const,
                    enabled: true,
                    crm_field: "interest_level",
                    crm_value: "high - technical questions",
                },
            ],
            auto_response_enabled: true,
            auto_response_text:
                "Great question! Denodo connects to 150+ data sources including all major databases, cloud platforms, and enterprise applications. Our platform provides universal connectivity through pre-built connectors and REST APIs. We typically complete integration POCs in 2-4 weeks. Would you like to schedule a technical deep-dive to discuss your specific integration requirements?",
        },
        {
            id: "pricing-faq-rule",
            name: "FAQ: Pricing Questions",
            priority: 6,
            enabled: true,
            mode: "sentiment" as const,
            sentiment_types: ["pricing_question"],
            patterns: [
                "cost",
                "pricing",
                "price",
                "budget",
                "investment",
                "license",
                "subscription",
            ],
            actions: [
                {
                    type: "update_crm" as const,
                    enabled: true,
                    crm_field: "interest_level",
                    crm_value: "high - pricing inquiry",
                },
            ],
            auto_response_enabled: true,
            auto_response_text:
                "Thanks for asking! Our partner program offers flexible licensing options with up to 30% revenue share on joint deals. Partner pricing varies based on implementation scope and your commitment level. Many partners see ROI within the first 2-3 joint engagements. I'd be happy to discuss specific pricing scenarios based on your client pipeline and technical capabilities.",
        },
        {
            id: "competitive-faq-rule",
            name: "FAQ: Competitive Questions",
            priority: 7,
            enabled: true,
            mode: "sentiment" as const,
            sentiment_types: ["competitive_question"],
            patterns: [
                "vs ",
                "versus",
                "compared to",
                "different from",
                "better than",
                "why choose",
                "advantage over",
            ],
            actions: [
                {
                    type: "update_crm" as const,
                    enabled: true,
                    crm_field: "interest_level",
                    crm_value: "medium - evaluating options",
                },
            ],
            auto_response_enabled: true,
            auto_response_text:
                "Excellent question! While there are several data integration solutions in the market, Denodo's logical data architecture approach eliminates the need for data movement, reducing implementation time by 60-80% compared to traditional ETL. Our partners consistently report faster time-to-market and higher project margins. I'd be happy to share some specific competitive comparisons and partner success stories.",
        },
        {
            id: "positive-interest-rule",
            name: "Positive Interest Response",
            priority: 8,
            enabled: true,
            mode: "sentiment" as const,
            sentiment_types: ["positive_interested"],
            patterns: [
                "interested",
                "sounds good",
                "tell me more",
                "want to learn",
                "schedule",
                "call",
                "meeting",
                "discuss",
            ],
            actions: [
                {
                    type: "update_crm" as const,
                    enabled: true,
                    crm_field: "interest_level",
                    crm_value: "very high - ready to engage",
                },
            ],
            auto_response_enabled: false, // Use AI for personalized response
            auto_response_text: null,
        },
        {
            id: "disabled-rule-example",
            name: "Disabled Rule Example",
            priority: 9,
            enabled: false, // This rule is disabled
            mode: "pattern" as const,
            sentiment_types: [],
            patterns: ["test pattern"],
            actions: [],
            auto_response_enabled: true,
            auto_response_text:
                "This should never be sent because the rule is disabled",
        },
    ],
};

// Mock ISV Contacts (Accenture, Deloitte, etc.)
export const isvContacts = [
    {
        id: "contact-accenture-cto",
        first_name: "Sarah",
        last_name: "Johnson",
        email: "sarah.johnson@accenture.com",
        title: "CTO, Technology Innovation",
        company_name: "Accenture",
        company_domain: "accenture.com",
        linkedin_url: "https://linkedin.com/in/sarahjohnsontech",
        location: "New York, NY",
    },
    {
        id: "contact-deloitte-head-data",
        first_name: "Michael",
        last_name: "Chen",
        email: "mchen@deloitte.com",
        title: "Head of Data & Analytics",
        company_name: "Deloitte",
        company_domain: "deloitte.com",
        linkedin_url: "https://linkedin.com/in/michaelchen-data",
        location: "Chicago, IL",
    },
    {
        id: "contact-cognizant-architect",
        first_name: "Priya",
        last_name: "Patel",
        email: "priya.patel@cognizant.com",
        title: "Principal Solutions Architect",
        company_name: "Cognizant",
        company_domain: "cognizant.com",
        linkedin_url: "https://linkedin.com/in/priyapatel-architect",
        location: "Boston, MA",
    },
];

// Mock Email Responses for Different Scenarios
export const mockEmailResponses = {
    unsubscribe: [
        "Please unsubscribe me from this list.",
        "Remove me from your mailing list please.",
        "I'm not interested, stop emailing me.",
        "Unsubscribe me immediately.",
        "Take me off this list.",
    ],
    outOfOffice: [
        "I am currently out of the office until March 15th and will have limited access to email.",
        "This is an automated reply. I'm on vacation until next week.",
        "OOO - Back in office Monday. Will respond to emails then.",
        "Away from office on business travel. Will respond when I return.",
        "Auto-reply: Currently attending a conference. Limited email access.",
    ],
    wrongPerson: [
        "I'm not the right person for this. You should contact our Business Development team.",
        "This isn't my area of responsibility. Try reaching out to John Smith in our Technology Partnerships group.",
        "Not the right person - please contact partnerships@accenture.com instead.",
        "You'll want to speak with our head of alliances about partnership opportunities.",
        "Forward this to our BD team - they handle all vendor partnerships.",
    ],
    timingNotRight: [
        "Interesting but not the right time for us. Maybe circle back next quarter?",
        "We're not looking at new partnerships right now, but check back with us in 6 months.",
        "Come back to us in Q3 when our partnership evaluation cycle reopens.",
        "Not at this time, but I'll keep you in mind for future opportunities.",
        "Timing isn't right currently. Revisit this with me early next year.",
    ],
    integrationQuestions: [
        "How does Denodo integrate with Salesforce and our existing data warehouse?",
        "What APIs are available and what's the typical integration timeline?",
        "Can you connect to our SAP systems and cloud databases simultaneously?",
        "What are the technical requirements for implementing your data virtualization?",
        "Do you have pre-built connectors for major enterprise applications?",
    ],
    pricingQuestions: [
        "What's the cost structure for your partner program?",
        "Can you share pricing information and revenue share details?",
        "What's the licensing model and minimum commitment required?",
        "How much investment would we need to make upfront?",
        "What are the different partner tier pricing options?",
    ],
    competitiveQuestions: [
        "How does Denodo compare to Informatica PowerCenter?",
        "Why should we choose Denodo over Talend or SnapLogic?",
        "What's your advantage versus Microsoft Azure Data Factory?",
        "How do you differentiate from Fivetran and other ELT platforms?",
        "What makes Denodo better than building custom data pipelines?",
    ],
    positiveInterest: [
        "This sounds interesting! I'd like to schedule a call to learn more about the partner program.",
        "Yes, I'm definitely interested. Can we set up a meeting to discuss partnership opportunities?",
        "We're actively looking for data integration partners. Let's schedule a conversation.",
        "I'd like to explore this further. When can we have a detailed discussion?",
        "Sounds like a good fit for our clients. Let's schedule a call to discuss next steps.",
    ],
    disabledRuleTest: [
        "This message contains test pattern but rule is disabled so should use AI fallback.",
    ],
};

// Mock Denodo Company Context for AI Research
export const denodoCompanyContext = {
    name: "Denodo",
    website: "https://www.denodo.com",
    industry: "Data Management Technology",
    valueProps: [
        "Logical data fabric approach eliminates data movement and duplication",
        "60-80% faster implementation vs traditional ETL solutions",
        "Real-time access to disparate data sources without data copying",
        "150+ pre-built connectors to enterprise systems",
        "800+ global partners generating $500M+ in combined revenue",
        "Reduces data integration costs by 50-70%",
    ],
    tone: "professional" as const,
    campaign_offer: denodoCampaign.offer,
    buyer_persona: denodoCampaign.offer[0].buyer_personas[0],
    campaign_type: denodoCampaign.type,
    is_freeform: false,
};

// Mock Seller Persona (Denodo Partner Development Manager)
export const denodoSellerPersona = {
    name: "Alex Rodriguez",
    title: "Partner Development Manager",
    signature:
        "Alex Rodriguez\nPartner Development Manager\nDenodo Technologies\n📧 alex.rodriguez@denodo.com\n📞 (555) 123-4567\n🌐 denodo.com/partners",
};

export default {
    denodoCampaign,
    isvContacts,
    mockEmailResponses,
    denodoCompanyContext,
    denodoSellerPersona,
};
