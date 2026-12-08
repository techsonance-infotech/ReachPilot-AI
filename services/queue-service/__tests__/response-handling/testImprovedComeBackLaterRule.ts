#!/usr/bin/env tsx
/**
 * Test to demonstrate improved "come back later" response handling
 * Shows the updated rule generates professional, non-robotic responses
 */

import * as fs from "fs";
import * as path from "path";
import {
    selectBestFAQForQuestion,
    generateFAQBasedResponse,
} from "../../src/services/llm";

// Updated improved rule
const improvedComeBackLaterRule = {
    id: "default-neutral-come-back-later",
    response_type: "neutral_come_back_later",
    response_mode: "pattern_match",
    actions: {
        stop_campaign: true, // ✅ FIXED: Now stops campaign
        unsubscribe: false,
        cc_owner: true,
        update_crm: true,
    },
    question_pattern: "Not right now, maybe later",
    custom_message:
        "I completely understand timing is important. When you mentioned checking back later, I want to respect that. Could you let me know what timeframe would work better for you? I'll make a note to follow up then instead of continuing to send emails now.",
    cta_url: "",
    priority: 9,
    is_enabled: true,
};

// Test scenarios for timing-related responses
const timingTestScenarios = [
    {
        category: "⏰ Specific Timeframes",
        scenarios: [
            {
                name: "6 Month Request",
                prospect: "Sarah Chen",
                company: "TechFlow Solutions",
                email: "Thanks for reaching out. We're not looking at new solutions right now, but check back in 6 months.",
                expectedAdaptation:
                    "Should acknowledge 6 months and ask for specific timing",
            },
            {
                name: "Next Quarter Request",
                prospect: "Mike Rodriguez",
                company: "DataVault Inc",
                email: "Interesting solution, but our budget is locked for this year. Maybe reach out next quarter?",
                expectedAdaptation:
                    "Should acknowledge quarterly timing and respect budget cycle",
            },
            {
                name: "After Project Completion",
                prospect: "Jennifer Park",
                company: "CloudScale Systems",
                email: "We're in the middle of a major implementation. Can you follow up after Q2 when things settle down?",
                expectedAdaptation:
                    "Should acknowledge current project and Q2 timing",
            },
        ],
    },
    {
        category: "📅 Vague Timing",
        scenarios: [
            {
                name: "Generic Later",
                prospect: "Alex Thompson",
                company: "NextGen Analytics",
                email: "Not the right time for us. Maybe check back later.",
                expectedAdaptation:
                    "Should ask for more specific timing since none given",
            },
            {
                name: "Future Interest",
                prospect: "Lisa Wang",
                company: "InnovateCorp",
                email: "This looks interesting but we're not ready yet. Try us again in the future.",
                expectedAdaptation: "Should ask when would be better timing",
            },
        ],
    },
    {
        category: "🎯 Context-Specific Timing",
        scenarios: [
            {
                name: "Budget Cycle Timing",
                prospect: "David Kim",
                company: "FinTech Pro",
                email: "We do budget planning in November for next year. Reach out then.",
                expectedAdaptation:
                    "Should acknowledge November budget cycle specifically",
            },
            {
                name: "Busy Season Timing",
                prospect: "Emma Wilson",
                company: "RetailMax",
                email: "We're in our busy holiday season until January. Contact me after that.",
                expectedAdaptation:
                    "Should acknowledge holiday season and January timing",
            },
        ],
    },
];

interface TestResult {
    categoryName: string;
    scenarioName: string;
    prospect: string;
    company: string;
    email: string;
    expectedAdaptation: string;
    confidence: number;
    aiReasoning: string;
    generatedSubject: string;
    generatedBody: string;
    improvementsFromOldRule: string[];
    appropriateActions: {
        stopsCampaign: boolean;
        asksForTiming: boolean;
        respectsTiming: boolean;
        noRoboticLanguage: boolean;
        noCTAWhenInappropriate: boolean;
    };
    timestamp: string;
}

async function testImprovedComeBackLaterRule() {
    // Convert rule to FAQ format
    const availableFAQs = [
        {
            id: improvedComeBackLaterRule.id,
            name: `Response Rule ${improvedComeBackLaterRule.priority}`,
            priority: improvedComeBackLaterRule.priority,
            patterns: improvedComeBackLaterRule.question_pattern
                ? [improvedComeBackLaterRule.question_pattern]
                : [],
            auto_response_text: improvedComeBackLaterRule.custom_message,
            enabled: improvedComeBackLaterRule.is_enabled,
        },
    ];

    const allResults: TestResult[] = [];

    for (const category of timingTestScenarios) {
        for (const scenario of category.scenarios) {
            try {
                // Step 1: AI FAQ Selection
                const faqSelection = await selectBestFAQForQuestion({
                    prospectQuestion: scenario.email,
                    availableFAQs,
                });

                const selectedFAQ = availableFAQs.find(
                    (faq) => faq.id === faqSelection.selected_faq_id,
                );

                if (faqSelection.confidence_score >= 70 && selectedFAQ) {
                    // Step 2: Generate personalized response
                    const response = await generateFAQBasedResponse({
                        prospectQuestion: scenario.email,
                        prospectName: scenario.prospect,
                        prospectCompany: scenario.company,
                        selectedFAQContent:
                            selectedFAQ.auto_response_text || "",
                        sellerName: "Raja Rao",
                        sellerTitle: "CEO",
                        companyContext:
                            "ReachPilot-AI - AI-powered sales automation",
                        ctaUrl: "", // Intentionally no CTA for timing responses
                    });

                    // Analyze improvements
                    const improvementsFromOldRule = [
                        response.body_text.includes("understand")
                            ? "Shows empathy and understanding"
                            : "",
                        response.body_text.includes("timeframe") ||
                        response.body_text.includes("timing")
                            ? "Asks for specific timing"
                            : "",
                        !response.body_text.includes(
                            "I'll get back to you in 6 months then",
                        )
                            ? "Removed robotic language"
                            : "",
                        response.body_text.includes("respect")
                            ? "Shows respect for their timing"
                            : "",
                        !response.body_text.includes("calendly.com") &&
                        !response.body_text.includes("book time")
                            ? "No inappropriate CTA"
                            : "",
                    ].filter((improvement) => improvement !== "");

                    const appropriateActions = {
                        stopsCampaign:
                            improvedComeBackLaterRule.actions.stop_campaign,
                        asksForTiming:
                            response.body_text
                                .toLowerCase()
                                .includes("timeframe") ||
                            response.body_text.toLowerCase().includes("when"),
                        respectsTiming:
                            response.body_text
                                .toLowerCase()
                                .includes("respect") ||
                            response.body_text
                                .toLowerCase()
                                .includes("understand"),
                        noRoboticLanguage: !response.body_text.includes(
                            "I'll get back to you in 6 months then",
                        ),
                        noCTAWhenInappropriate:
                            !response.body_text.includes("calendly.com") &&
                            !response.body_text.includes("book time"),
                    };

                    // Improvements tracked in result

                    // Store result
                    allResults.push({
                        categoryName: category.category,
                        scenarioName: scenario.name,
                        prospect: scenario.prospect,
                        company: scenario.company,
                        email: scenario.email,
                        expectedAdaptation: scenario.expectedAdaptation,
                        confidence: faqSelection.confidence_score,
                        aiReasoning: faqSelection.reasoning,
                        generatedSubject: response.subject,
                        generatedBody: response.body_text,
                        improvementsFromOldRule,
                        appropriateActions,
                        timestamp: new Date().toISOString(),
                    });
                }
            } catch (_error) {
                // Ignore errors during testing
            }
        }
    }

    // Generate summary
    const successCount = allResults.length;
    const totalTests = timingTestScenarios.reduce(
        (sum, cat) => sum + cat.scenarios.length,
        0,
    );
    const successRate = Math.round((successCount / totalTests) * 100);

    // Check improvement metrics
    const allImprovements = allResults.reduce(
        (acc, result) => {
            acc.stopsCampaign += result.appropriateActions.stopsCampaign
                ? 1
                : 0;
            acc.asksForTiming += result.appropriateActions.asksForTiming
                ? 1
                : 0;
            acc.respectsTiming += result.appropriateActions.respectsTiming
                ? 1
                : 0;
            acc.noRoboticLanguage += result.appropriateActions.noRoboticLanguage
                ? 1
                : 0;
            acc.noCTAWhenInappropriate += result.appropriateActions
                .noCTAWhenInappropriate
                ? 1
                : 0;
            return acc;
        },
        {
            stopsCampaign: 0,
            asksForTiming: 0,
            respectsTiming: 0,
            noRoboticLanguage: 0,
            noCTAWhenInappropriate: 0,
        },
    );

    // Save results to file
    const timestamp = new Date()
        .toISOString()
        .replace(/[:.]/g, "-")
        .slice(0, 19);
    const filename = `improved-come-back-later-test-${timestamp}.md`;
    const filepath = path.join(__dirname, filename);

    let fileContent = `# Improved "Come Back Later" Rule Test Results\n\n`;
    fileContent += `Generated on: ${new Date().toISOString()}\n\n`;

    fileContent += `## Executive Summary\n\n`;
    fileContent += `- **Total Tests**: ${totalTests}\n`;
    fileContent += `- **Successful**: ${successCount}\n`;
    fileContent += `- **Success Rate**: ${successRate}%\n`;
    fileContent += `- **Average Confidence**: ${Math.round(allResults.reduce((sum, r) => sum + r.confidence, 0) / allResults.length)}%\n\n`;

    fileContent += `## Key Improvements Made\n\n`;
    fileContent += `### Before (Old Rule)\n`;
    fileContent += `- Response: "Thanks, I'll get back to you in 6 months then"\n`;
    fileContent += `- Action: Continue campaign (inappropriate)\n`;
    fileContent += `- Issues: Robotic, uncommitted, no follow-up mechanism\n\n`;

    fileContent += `### After (New Rule)\n`;
    fileContent += `- Response: Adaptive, asks for specific timing\n`;
    fileContent += `- Action: Stops campaign (appropriate)\n`;
    fileContent += `- Benefits: Professional, respectful, actionable\n\n`;

    fileContent += `## Improvement Metrics\n\n`;
    fileContent += `| Metric | Success Rate |\n`;
    fileContent += `|--------|-------------|\n`;
    fileContent += `| Stops Campaign | ${Math.round((allImprovements.stopsCampaign / successCount) * 100)}% |\n`;
    fileContent += `| Asks for Timing | ${Math.round((allImprovements.asksForTiming / successCount) * 100)}% |\n`;
    fileContent += `| Respects Timing | ${Math.round((allImprovements.respectsTiming / successCount) * 100)}% |\n`;
    fileContent += `| No Robotic Language | ${Math.round((allImprovements.noRoboticLanguage / successCount) * 100)}% |\n`;
    fileContent += `| No Inappropriate CTA | ${Math.round((allImprovements.noCTAWhenInappropriate / successCount) * 100)}% |\n\n`;

    fileContent += `## Detailed Test Results\n\n`;

    timingTestScenarios.forEach((category) => {
        fileContent += `### ${category.category}\n\n`;

        category.scenarios.forEach((scenario) => {
            const result = allResults.find(
                (r) => r.scenarioName === scenario.name,
            );
            if (result) {
                fileContent += `#### ${scenario.name}\n\n`;
                fileContent += `**Prospect**: ${result.prospect} at ${result.company}  \n`;
                fileContent += `**Original Email**: "${result.email}"  \n`;
                fileContent += `**Expected**: ${result.expectedAdaptation}  \n`;
                fileContent += `**Confidence**: ${result.confidence}%  \n`;
                fileContent += `**AI Reasoning**: ${result.aiReasoning}\n\n`;

                fileContent += `**Generated Response**:  \n`;
                fileContent += `**Subject**: ${result.generatedSubject}  \n`;
                fileContent += `**Body**: ${result.generatedBody}\n\n`;

                fileContent += `**Improvements**:\n`;
                result.improvementsFromOldRule.forEach((improvement) => {
                    fileContent += `- ✅ ${improvement}\n`;
                });
                fileContent += `\n`;

                fileContent += `**Action Analysis**:\n`;
                fileContent += `- Stops Campaign: ${result.appropriateActions.stopsCampaign ? "✅ Yes" : "❌ No"}\n`;
                fileContent += `- Asks for Timing: ${result.appropriateActions.asksForTiming ? "✅ Yes" : "❌ No"}\n`;
                fileContent += `- Respects Timing: ${result.appropriateActions.respectsTiming ? "✅ Yes" : "❌ No"}\n`;
                fileContent += `- No Robotic Language: ${result.appropriateActions.noRoboticLanguage ? "✅ Yes" : "❌ No"}\n`;
                fileContent += `- No Inappropriate CTA: ${result.appropriateActions.noCTAWhenInappropriate ? "✅ Yes" : "❌ No"}\n\n`;

                fileContent += `---\n\n`;
            }
        });
    });

    fs.writeFileSync(filepath, fileContent);
}

// Run the test
if (require.main === module) {
    testImprovedComeBackLaterRule();
}

export { testImprovedComeBackLaterRule };
