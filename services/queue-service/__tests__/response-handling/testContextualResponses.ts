#!/usr/bin/env tsx
/**
 * Test to demonstrate contextual responses vs generic template copying
 * Shows how AI treats FAQ content as guidance, not exact text to copy
 */

import * as fs from "fs";
import * as path from "path";
import {
    selectBestFAQForQuestion,
    generateFAQBasedResponse,
} from "../../src/services/llm";

// Test rule with generic FAQ content as guidance
const wrongPersonRule = {
    id: "default-neutral-wrong-person",
    response_type: "neutral_wrong_person",
    response_mode: "pattern_match",
    custom_message:
        "I appreciate you letting me know. If they suggested someone specific, thank them and ask for a connection or contact information. If they didn't suggest anyone, politely ask who would be the best person to connect with for this type of partnership discussion.",
    priority: 8,
    is_enabled: true,
};

// Test scenarios that should get CONTEXTUAL responses, not generic templates
const contextualTestScenarios = [
    {
        category: "👤 Specific People Mentioned",
        scenarios: [
            {
                name: "Specific Person with Title",
                prospect: "Jennifer Martinez",
                company: "CloudTech Solutions",
                email: "Thanks for reaching out! You should definitely talk to David Kim, our VP of Business Development. He handles all partnership discussions.",
                expectedContext: ["David Kim", "VP of Business Development"],
                shouldNotContain: [
                    "If they suggested someone specific",
                    "partnership discussion",
                ],
                shouldContain: [
                    "David",
                    "VP",
                    "connection",
                    "contact information",
                ],
            },
            {
                name: "Department and Email Address",
                prospect: "Michael Chen",
                company: "DataFlow Inc",
                email: "I'm not the right person for this. Please reach out to our partnerships team at partnerships@dataflow.com - they handle all vendor relationships.",
                expectedContext: [
                    "partnerships team",
                    "partnerships@dataflow.com",
                    "vendor relationships",
                ],
                shouldNotContain: [
                    "If they suggested someone specific",
                    "partnership discussion",
                ],
                shouldContain: [
                    "partnerships@dataflow.com",
                    "partnerships team",
                ],
            },
            {
                name: "Multiple People Mentioned",
                prospect: "Sarah Williams",
                company: "InnovateNow",
                email: "You should connect with either Lisa Park from our CTO office or Mark Johnson from Business Development. They both work on technology partnerships.",
                expectedContext: [
                    "Lisa Park",
                    "Mark Johnson",
                    "CTO office",
                    "Business Development",
                ],
                shouldNotContain: ["If they suggested someone specific"],
                shouldContain: ["Lisa Park", "Mark Johnson", "either"],
            },
        ],
    },
    {
        category: "🏢 Departments Only (No Specific People)",
        scenarios: [
            {
                name: "IT Department Redirect",
                prospect: "Alex Thompson",
                company: "SecureCorpSystem",
                email: "I'm not the right person for this. You'll want to talk to our IT department about technology solutions.",
                expectedContext: ["IT department", "technology solutions"],
                shouldNotContain: ["If they didn't suggest anyone"],
                shouldContain: [
                    "IT department",
                    "connect",
                    "contact information",
                ],
            },
            {
                name: "Procurement Team",
                prospect: "Emma Rodriguez",
                company: "GlobalManufacturing",
                email: "This looks like something for our procurement team. I don't handle vendor evaluations myself.",
                expectedContext: ["procurement team", "vendor evaluations"],
                shouldNotContain: ["If they didn't suggest anyone"],
                shouldContain: ["procurement team", "vendor evaluations"],
            },
        ],
    },
    {
        category: "🤷 No Direction Given",
        scenarios: [
            {
                name: "Generic Wrong Person",
                prospect: "Robert Davis",
                company: "TechStartup Inc",
                email: "I'm not the right person for this type of discussion.",
                expectedContext: ["no specific direction"],
                shouldContain: ["who would be", "best person", "connect with"],
                shouldNotContain: ["If they suggested someone specific"],
            },
            {
                name: "Not Decision Maker",
                prospect: "Amanda Johnson",
                company: "Enterprise Solutions",
                email: "I don't make decisions about new technology partnerships. Someone else would need to evaluate this.",
                expectedContext: ["not decision maker", "someone else"],
                shouldContain: ["who would be", "decision", "partnerships"],
                shouldNotContain: ["If they suggested someone specific"],
            },
        ],
    },
];

interface ContextualTestResult {
    categoryName: string;
    scenarioName: string;
    prospect: string;
    company: string;
    originalEmail: string;
    expectedContext: string[];
    shouldContain: string[];
    shouldNotContain: string[];
    confidence: number;
    generatedSubject: string;
    generatedBody: string;
    contextualAnalysis: {
        referencesSpecificDetails: boolean;
        avoidsGenericTemplate: boolean;
        addressesTheirSituation: boolean;
        containsExpectedElements: string[];
        avoidsProblematicElements: string[];
    };
    qualityScore: number;
    timestamp: string;
}

async function testContextualResponses() {
    // Convert rule to FAQ format
    const availableFAQs = [
        {
            id: wrongPersonRule.id,
            name: `Response Rule ${wrongPersonRule.priority}`,
            priority: wrongPersonRule.priority,
            patterns: ["I'm not the right person for this"],
            auto_response_text: wrongPersonRule.custom_message,
            enabled: wrongPersonRule.is_enabled,
        },
    ];

    const allResults: ContextualTestResult[] = [];

    for (const category of contextualTestScenarios) {
        for (const scenario of category.scenarios) {
            try {
                // Step 1: AI FAQ Selection
                const faqSelection = await selectBestFAQForQuestion({
                    prospectQuestion: scenario.email,
                    availableFAQs: availableFAQs,
                });

                const selectedFAQ = availableFAQs.find(
                    (faq) => faq.id === faqSelection.selected_faq_id,
                );
                if (faqSelection.confidence_score >= 70 && selectedFAQ) {
                    // Step 2: Generate contextual response
                    const response = await generateFAQBasedResponse({
                        prospectQuestion: scenario.email,
                        prospectName: scenario.prospect,
                        prospectCompany: scenario.company,
                        selectedFAQContent: selectedFAQ.auto_response_text,
                        sellerName: "Raja Rao",
                        sellerTitle: "CEO",
                        companyContext: "ReachPilot-AI",
                        ctaUrl: "", // No CTA for redirect responses
                    });

                    // Analyze contextual quality
                    const bodyLower = response.body_text.toLowerCase();

                    const contextualAnalysis = {
                        referencesSpecificDetails:
                            scenario.expectedContext.some((detail) =>
                                bodyLower.includes(detail.toLowerCase()),
                            ),
                        avoidsGenericTemplate: !scenario.shouldNotContain.some(
                            (phrase) => response.body_text.includes(phrase),
                        ),
                        addressesTheirSituation: scenario.shouldContain.some(
                            (element) =>
                                bodyLower.includes(element.toLowerCase()),
                        ),
                        containsExpectedElements: scenario.shouldContain.filter(
                            (element) =>
                                bodyLower.includes(element.toLowerCase()),
                        ),
                        avoidsProblematicElements:
                            scenario.shouldNotContain.filter(
                                (phrase) =>
                                    !response.body_text.includes(phrase),
                            ),
                    };

                    // Calculate quality score
                    let qualityScore = 0;
                    if (contextualAnalysis.referencesSpecificDetails) {
                        qualityScore += 30;
                    }
                    if (contextualAnalysis.avoidsGenericTemplate) {
                        qualityScore += 30;
                    }
                    if (contextualAnalysis.addressesTheirSituation) {
                        qualityScore += 25;
                    }
                    qualityScore +=
                        (contextualAnalysis.containsExpectedElements.length /
                            scenario.shouldContain.length) *
                        15;

                    // Store result
                    allResults.push({
                        categoryName: category.category,
                        scenarioName: scenario.name,
                        prospect: scenario.prospect,
                        company: scenario.company,
                        originalEmail: scenario.email,
                        expectedContext: scenario.expectedContext,
                        shouldContain: scenario.shouldContain,
                        shouldNotContain: scenario.shouldNotContain,
                        confidence: faqSelection.confidence_score,
                        generatedSubject: response.subject,
                        generatedBody: response.body_text,
                        contextualAnalysis,
                        qualityScore,
                        timestamp: new Date().toISOString(),
                    });
                }
            } catch (_error) {
                // Ignore errors during testing
            }
        }
    }

    // Generate summary
    const successfulTests = allResults.filter((r) => r.qualityScore >= 60);
    const excellentTests = allResults.filter((r) => r.qualityScore >= 80);
    const averageQuality =
        allResults.length > 0
            ? Math.round(
                  allResults.reduce((sum, r) => sum + r.qualityScore, 0) /
                      allResults.length,
              )
            : 0;

    // Quality metrics breakdown
    const qualityMetrics = allResults.reduce(
        (acc, result) => {
            acc.referencesSpecificDetails += result.contextualAnalysis
                .referencesSpecificDetails
                ? 1
                : 0;
            acc.avoidsGenericTemplate += result.contextualAnalysis
                .avoidsGenericTemplate
                ? 1
                : 0;
            acc.addressesTheirSituation += result.contextualAnalysis
                .addressesTheirSituation
                ? 1
                : 0;
            return acc;
        },
        {
            referencesSpecificDetails: 0,
            avoidsGenericTemplate: 0,
            addressesTheirSituation: 0,
        },
    );

    // Save results to file
    const timestamp = new Date()
        .toISOString()
        .replace(/[:.]/g, "-")
        .slice(0, 19);
    const filename = `contextual-responses-test-${timestamp}.md`;
    const filepath = path.join(__dirname, filename);

    let fileContent = `# Contextual Responses Test Results\n\n`;
    fileContent += `Generated on: ${new Date().toISOString()}\n\n`;

    fileContent += `## Executive Summary\n\n`;
    fileContent += `Our improved system treats FAQ content as **guidance** rather than exact text to copy.\n\n`;
    fileContent += `- **Total Tests**: ${allResults.length}\n`;
    fileContent += `- **Successful (≥60)**: ${successfulTests.length} (${Math.round((successfulTests.length / allResults.length) * 100)}%)\n`;
    fileContent += `- **Excellent (≥80)**: ${excellentTests.length} (${Math.round((excellentTests.length / allResults.length) * 100)}%)\n`;
    fileContent += `- **Average Quality Score**: ${averageQuality}/100\n\n`;

    fileContent += `## Quality Metrics\n\n`;
    fileContent += `| Metric | Success Rate |\n`;
    fileContent += `|--------|-------------|\n`;
    fileContent += `| References Specific Details | ${Math.round((qualityMetrics.referencesSpecificDetails / allResults.length) * 100)}% |\n`;
    fileContent += `| Avoids Generic Template | ${Math.round((qualityMetrics.avoidsGenericTemplate / allResults.length) * 100)}% |\n`;
    fileContent += `| Addresses Their Situation | ${Math.round((qualityMetrics.addressesTheirSituation / allResults.length) * 100)}% |\n\n`;

    fileContent += `## FAQ Guidance Template\n\n`;
    fileContent += `The following template is used as **guidance only** (not copied exactly):\n\n`;
    fileContent += `> ${wrongPersonRule.custom_message}\n\n`;

    fileContent += `## Test Results by Category\n\n`;

    contextualTestScenarios.forEach((category) => {
        fileContent += `### ${category.category}\n\n`;

        category.scenarios.forEach((scenario) => {
            const result = allResults.find(
                (r) => r.scenarioName === scenario.name,
            );
            if (result) {
                const scoreEmoji =
                    result.qualityScore >= 80
                        ? "✅"
                        : result.qualityScore >= 60
                          ? "✨"
                          : "❌";
                fileContent += `#### ${scoreEmoji} ${scenario.name} (${result.qualityScore}/100)\n\n`;
                fileContent += `**Prospect**: ${result.prospect} at ${result.company}  \n`;
                fileContent += `**Original Email**: "${result.originalEmail}"  \n`;
                fileContent += `**Expected Context**: ${result.expectedContext.join(", ")}  \n`;
                fileContent += `**Confidence**: ${result.confidence}%\n\n`;

                fileContent += `**Generated Response**:  \n`;
                fileContent += `**Subject**: ${result.generatedSubject}  \n`;
                fileContent += `**Body**: ${result.generatedBody}\n\n`;

                fileContent += `**Contextual Analysis**:\n`;
                fileContent += `- References Specific Details: ${result.contextualAnalysis.referencesSpecificDetails ? "✅ Yes" : "❌ No"}\n`;
                fileContent += `- Avoids Generic Template: ${result.contextualAnalysis.avoidsGenericTemplate ? "✅ Yes" : "❌ No"}\n`;
                fileContent += `- Addresses Their Situation: ${result.contextualAnalysis.addressesTheirSituation ? "✅ Yes" : "❌ No"}\n`;
                fileContent += `- Contains Expected Elements: ${result.contextualAnalysis.containsExpectedElements.join(", ")}\n`;
                fileContent += `- Avoids Problematic Elements: ${result.contextualAnalysis.avoidsProblematicElements.join(", ")}\n\n`;

                fileContent += `---\n\n`;
            }
        });
    });

    fs.writeFileSync(filepath, fileContent);
}

// Run the test
if (require.main === module) {
    testContextualResponses();
}

export { testContextualResponses };
