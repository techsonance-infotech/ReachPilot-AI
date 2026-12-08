#!/usr/bin/env tsx
/**
 * Real Response Samples Generator
 *
 * This script generates real AI responses using:
 * 1. Our new FAQ selection system
 * 2. Our new FAQ-based response generation
 * 3. Perplexity AI research fallbacks
 *
 * All responses are saved to a file for manual quality review.
 *
 * Usage: npx tsx __tests__/response-handling/generateRealResponseSamples.ts
 */

import * as fs from "fs";
import * as path from "path";
import {
    denodoCampaign,
    isvContacts,
    denodoCompanyContext,
    denodoSellerPersona,
} from "./denodoMockData";
import {
    selectBestFAQForQuestion,
    generateFAQBasedResponse,
} from "../../src/services/llm";
import { AIResponseService } from "@reachpilot-ai/prompts";
import perplexityPrompt from "../../src/services/llm/perplexity";
import { normalizeSubject } from "../../src/utils/email";

// Test scenarios covering all types of responses
const testScenarios = [
    {
        category: "💰 Pricing & Cost Questions",
        scenarios: [
            {
                name: "Direct Pricing Inquiry",
                contact: isvContacts[0], // Sarah from Accenture
                email: "What's the cost structure for your partner program? Are there different pricing tiers?",
            },
            {
                name: "Investment Requirements",
                contact: isvContacts[1], // Michael from Deloitte
                email: "What's the investment required to become a Denodo partner? Are there certification costs and minimum commitments?",
            },
            {
                name: "Revenue Share Details",
                contact: isvContacts[2], // Priya from Cognizant
                email: "Can you share details about the revenue sharing model and typical deal sizes for partners?",
            },
        ],
    },
    {
        category: "🔧 Technical & Integration Questions",
        scenarios: [
            {
                name: "Platform Integration",
                contact: isvContacts[1], // Michael from Deloitte
                email: "How does Denodo's platform integrate with cloud data warehouses like Snowflake and Databricks? What are the technical requirements?",
            },
            {
                name: "API Availability",
                contact: isvContacts[0], // Sarah from Accenture
                email: "What APIs are available and do you have pre-built connectors for major enterprise applications like SAP and Oracle?",
            },
            {
                name: "Implementation Timeline",
                contact: isvContacts[2], // Priya from Cognizant
                email: "What's the typical integration timeline and what technical resources would we need from our side?",
            },
        ],
    },
    {
        category: "⚔️ Competitive Questions",
        scenarios: [
            {
                name: "Informatica Comparison",
                contact: isvContacts[1], // Michael from Deloitte
                email: "We currently work with Informatica PowerCenter. How does Denodo compare and what advantages would we gain by partnering with you instead?",
            },
            {
                name: "Talend vs Denodo",
                contact: isvContacts[0], // Sarah from Accenture
                email: "How does Denodo differentiate from Talend and other ETL platforms in the market?",
            },
            {
                name: "Microsoft Azure Comparison",
                contact: isvContacts[2], // Priya from Cognizant
                email: "What's your advantage versus Microsoft Azure Data Factory? Why should we choose Denodo?",
            },
        ],
    },
    {
        category: "🚫 Administrative Responses",
        scenarios: [
            {
                name: "Wrong Person Referral",
                contact: isvContacts[0], // Sarah from Accenture
                email: "I'm not the right person for partnership discussions. You should contact our Business Development team at partnerships@accenture.com.",
            },
            {
                name: "Timing Not Right",
                contact: isvContacts[1], // Michael from Deloitte
                email: "This looks interesting but we're not evaluating new partnerships right now. Maybe check back with us in Q3?",
            },
            {
                name: "Out of Office",
                contact: isvContacts[2], // Priya from Cognizant
                email: "Thank you for your email. I am currently out of the office until March 15th and will have limited access to email. I will respond when I return.",
            },
        ],
    },
    {
        category: "🤝 Partnership & Strategic Questions",
        scenarios: [
            {
                name: "Partnership Benefits",
                contact: isvContacts[0], // Sarah from Accenture
                email: "We're exploring new technology partnerships to enhance our consulting practice. What are the key benefits of partnering with Denodo?",
            },
            {
                name: "Company Culture Inquiry",
                contact: isvContacts[1], // Michael from Deloitte
                email: "Can you tell me about Denodo's company culture and values? We want to ensure alignment with our own values.",
            },
            {
                name: "Market Position",
                contact: isvContacts[2], // Priya from Cognizant
                email: "What's Denodo's position in the data virtualization market and who are your main competitors?",
            },
        ],
    },
    {
        category: "📈 Future & Roadmap Questions",
        scenarios: [
            {
                name: "Product Roadmap",
                contact: isvContacts[0], // Sarah from Accenture
                email: "What's on Denodo's product roadmap for the next 12-18 months? We want to understand future capabilities.",
            },
            {
                name: "Industry Trends",
                contact: isvContacts[1], // Michael from Deloitte
                email: "How do you see the data virtualization market evolving and what trends should we be aware of?",
            },
            {
                name: "Innovation Focus",
                contact: isvContacts[2], // Priya from Cognizant
                email: "What areas of innovation is Denodo focusing on and how might this impact our partnership potential?",
            },
        ],
    },
];

interface TestResult {
    scenario: string;
    contact: string;
    email: string;
    faqSelection: unknown;
    faqResponse: unknown;
    aiResponse: unknown;
    finalChoice: "FAQ" | "AI" | "None";
    error?: string;
}

async function generateAllResponses(): Promise<string> {
    const results: TestResult[] = [];
    let totalTests = 0;
    let faqResponses = 0;
    let aiResponses = 0;
    let errors = 0;

    // Convert campaign rules to FAQ format
    const availableFAQs = denodoCampaign.response_handling_rules
        .filter(
            (rule) =>
                rule.enabled &&
                rule.auto_response_enabled &&
                rule.auto_response_text,
        )
        .map((rule) => ({
            id: rule.id || `rule-${rule.priority}`,
            name: rule.name,
            priority: rule.priority,
            patterns: rule.patterns,
            auto_response_text: rule.auto_response_text,
            enabled: rule.enabled,
        }));

    for (const category of testScenarios) {
        for (const scenario of category.scenarios) {
            totalTests++;
            const contact = scenario.contact;

            const result: TestResult = {
                scenario: scenario.name,
                contact: `${contact.first_name} ${contact.last_name} (${contact.company_name})`,
                email: scenario.email,
                faqSelection: null,
                faqResponse: null,
                aiResponse: null,
                finalChoice: "None",
            };

            try {
                // Step 1: Try FAQ Selection
                const faqSelection = await selectBestFAQForQuestion(
                    {
                        prospectQuestion: scenario.email,
                        availableFAQs,
                    },
                    // No workspace/campaign IDs for testing
                );

                result.faqSelection = faqSelection;

                // Step 2A: Generate FAQ Response if good match
                if (
                    faqSelection.selected_faq_id &&
                    faqSelection.confidence_score >= 70
                ) {
                    const selectedFAQ = availableFAQs.find(
                        (faq) => faq.id === faqSelection.selected_faq_id,
                    );

                    if (selectedFAQ && selectedFAQ.auto_response_text) {
                        const faqResponse = await generateFAQBasedResponse(
                            {
                                prospectQuestion: scenario.email,
                                prospectName: contact.first_name,
                                prospectCompany: contact.company_name,
                                selectedFAQContent:
                                    selectedFAQ.auto_response_text,
                                sellerName: denodoSellerPersona.name,
                                sellerTitle: denodoSellerPersona.title,
                                companyContext: `${denodoCompanyContext.name} - Data virtualization solutions`,
                                ctaUrl: "https://calendly.com/denodo-partners/partnership-discussion",
                            },
                            // No workspace/campaign IDs for testing
                        );

                        result.faqResponse = faqResponse;
                        result.finalChoice = "FAQ";
                        faqResponses++;
                    }
                } else {
                    // Step 2B: AI Research Fallback
                    const companyContext = {
                        name: denodoCompanyContext.name,
                        website: denodoCompanyContext.website,
                        industry: "Technology",
                        valueProps: [
                            "Data virtualization",
                            "Real-time data access",
                            "60-80% faster implementation",
                        ],
                        tone: "professional" as const,
                        campaign_offer: [] as never[],
                        buyer_persona: undefined,
                        seller_persona: denodoSellerPersona as never,
                        campaign_type: "outbound",
                        is_freeform: false,
                    };

                    const senderInfo = {
                        name: denodoSellerPersona.name,
                        title: denodoSellerPersona.title,
                        signature: denodoSellerPersona.signature,
                    };

                    const aiService = new AIResponseService(
                        companyContext,
                        "email",
                        senderInfo,
                        perplexityPrompt,
                    );

                    // Convert contact to proper lead format (simplified for testing)
                    const lead = {
                        ...contact,
                        apollo_account_id: null,
                        apollo_id: null,
                        company_id: null,
                        created_at: new Date().toISOString(),
                        updated_at: new Date().toISOString(),
                    } as never;

                    const messageContext = {
                        channel: "email" as const,
                        lead,
                        previousMessages: [],
                    };

                    const responseOptions = {
                        researchWebsite: denodoCompanyContext.website,
                        calendlyUrl:
                            "https://calendly.com/denodo-partners/partnership-discussion",
                    };

                    const aiResponse = await aiService.generateResponse(
                        scenario.email,
                        messageContext,
                        responseOptions,
                    );

                    result.aiResponse = aiResponse;
                    result.finalChoice = "AI";
                    aiResponses++;
                }
            } catch (error) {
                result.error =
                    error instanceof Error ? error.message : String(error);
                errors++;
            }

            results.push(result);

            // Small delay to avoid rate limiting
            await new Promise((resolve) => {
                setTimeout(resolve, 1000);
            });
        }
    }

    // Save results to file
    const timestamp = new Date()
        .toISOString()
        .replace(/[:.]/g, "-")
        .slice(0, 19);
    const filename = `response-samples-${timestamp}.md`;
    const filepath = path.join(__dirname, filename);

    let fileContent = `# Denodo Partner Program - AI Response Samples\n\n`;
    fileContent += `Generated on: ${new Date().toISOString()}\n\n`;
    fileContent += `## Summary\n\n`;
    fileContent += `- **Total Tests**: ${totalTests}\n`;
    fileContent += `- **FAQ Responses**: ${faqResponses}\n`;
    fileContent += `- **AI Responses**: ${aiResponses}\n`;
    fileContent += `- **Errors**: ${errors}\n\n`;
    fileContent += `---\n\n`;

    for (const category of testScenarios) {
        fileContent += `## ${category.category}\n\n`;

        for (const scenario of category.scenarios) {
            const result = results.find((r) => r.scenario === scenario.name);
            if (!result) {
                continue;
            }

            fileContent += `### ${scenario.name}\n\n`;
            fileContent += `**Contact**: ${result.contact}\n\n`;
            fileContent += `**Original Email**:\n`;
            fileContent += `> ${result.email}\n\n`;

            if (result.error) {
                fileContent += `**❌ Error**: ${result.error}\n\n`;
                continue;
            }

            if (result.faqSelection) {
                const faqSelection = result.faqSelection as {
                    selected_faq_id?: string;
                    confidence_score: number;
                    question_category: string;
                    reasoning: string;
                };
                fileContent += `**🔍 FAQ Selection**:\n`;
                fileContent += `- Selected FAQ: ${faqSelection.selected_faq_id || "None"}\n`;
                fileContent += `- Confidence Score: ${faqSelection.confidence_score}%\n`;
                fileContent += `- Question Category: ${faqSelection.question_category}\n`;
                fileContent += `- Reasoning: ${faqSelection.reasoning}\n\n`;
            }

            if (result.faqResponse) {
                const faqResponse = result.faqResponse as {
                    subject: string;
                    body_text: string;
                    tone: string;
                    personalization_elements: string[];
                };
                fileContent += `**💬 FAQ-Based Response** (${result.finalChoice}):\n\n`;
                fileContent += `**Subject**: ${faqResponse.subject}\n\n`;
                fileContent += `**Body**:\n`;
                fileContent += `${faqResponse.body_text}\n\n`;
                fileContent += `**Tone**: ${faqResponse.tone}\n`;
                fileContent += `**Personalization**: ${faqResponse.personalization_elements.join(", ")}\n\n`;
            }

            if (result.aiResponse) {
                const aiResponse = result.aiResponse as {
                    message: { text: string };
                    metadata?: {
                        sentiment?: string;
                        citations?: string[];
                    };
                };
                fileContent += `**🤖 AI Research Response** (${result.finalChoice}):\n\n`;
                fileContent += `**Subject**: Re: ${normalizeSubject(scenario.name) || scenario.name}\n\n`;
                fileContent += `**Body**:\n`;
                fileContent += `${aiResponse.message.text}\n\n`;
                if (aiResponse.metadata?.sentiment) {
                    fileContent += `**Sentiment**: ${aiResponse.metadata.sentiment}\n`;
                }
                if (aiResponse.metadata?.citations?.length) {
                    fileContent += `**Citations**: ${aiResponse.metadata.citations.length} sources\n`;
                    aiResponse.metadata.citations.forEach(
                        (citation: string, i: number) => {
                            fileContent += `  ${i + 1}. ${citation}\n`;
                        },
                    );
                }
                fileContent += `\n`;
            }

            fileContent += `---\n\n`;
        }
    }

    fs.writeFileSync(filepath, fileContent);
    return filepath;
}

// Export for reuse
export { generateAllResponses, testScenarios };

// Run if called directly
if (require.main === module) {
    generateAllResponses().catch((error) => {
        process.stderr.write(`Error: ${error}\n`);
        process.exit(1);
    });
}
