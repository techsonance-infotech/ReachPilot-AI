#!/usr/bin/env tsx
/**
 * Test Final FAQ System Implementation
 *
 * This test validates the complete two-step FAQ process:
 * 1. AI selects the best FAQ based on confidence
 * 2. AI generates natural response using FAQ content
 *
 * Usage: npx tsx __tests__/response-handling/testFinalFAQSystem.ts
 */

import {
    selectBestFAQForQuestion,
    generateFAQBasedResponse,
} from "../../src/services/llm";
import { denodoCampaign, isvContacts } from "./denodoMockData";

// Test questions designed to match specific FAQ rules
const testQuestions = [
    {
        email: "What's the cost structure for your partner program?",
        expectedRule: "pricing-faq-rule",
        description: "Direct pricing question",
    },
    {
        email: "How does Denodo integrate with our existing data warehouse?",
        expectedRule: "integration-faq-rule",
        description: "Integration question",
    },
    {
        email: "What makes you different from competitors like Informatica?",
        expectedRule: "competitive-advantage-rule",
        description: "Competitive positioning",
    },
    {
        email: "I'm not the right person for this. Contact our IT department.",
        expectedRule: "wrong-person-rule",
        description: "Wrong person referral",
    },
    {
        email: "Not interested right now, maybe next quarter.",
        expectedRule: "timing-not-right-rule",
        description: "Timing objection",
    },
    {
        email: "What is your company culture like?",
        expectedRule: null,
        description: "Should trigger AI research fallback",
    },
];

// Mock FAQ rules (converted from campaign response rules)
const mockFAQs = denodoCampaign.response_handling_rules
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

interface TestResult {
    question: string;
    expectedRule: string | null;
    actualRule: string | null;
    confidence: number;
    category: string;
    reasoning: string;
    faqResponse: string | null;
    success: boolean;
}

async function testFAQSelection(): Promise<TestResult[]> {
    const results: TestResult[] = [];

    for (const testCase of testQuestions) {
        try {
            // Step 1: Test FAQ Selection
            const faqSelection = await selectBestFAQForQuestion({
                prospectQuestion: testCase.email,
                availableFAQs: mockFAQs,
            });

            const actualRule = faqSelection.selected_faq_id || null;
            const success = testCase.expectedRule
                ? actualRule === testCase.expectedRule
                : actualRule === null;

            let faqResponse = null;

            // Step 2: Test FAQ Response Generation if match found
            if (actualRule && faqSelection.confidence_score >= 70) {
                const selectedFAQ = mockFAQs.find(
                    (faq) => faq.id === actualRule,
                );
                if (selectedFAQ) {
                    const response = await generateFAQBasedResponse({
                        prospectQuestion: testCase.email,
                        prospectName: isvContacts[0].first_name,
                        prospectCompany: isvContacts[0].company_name,
                        selectedFAQContent:
                            selectedFAQ.auto_response_text as string,
                        sellerName: "Alex Rodriguez",
                        sellerTitle: "Partner Development Manager",
                        companyContext:
                            "Denodo - Leading data virtualization platform",
                        ctaUrl: "https://calendly.com/denodo-partners/partnership-discussion",
                    });
                    faqResponse = response.body_text;
                }
            }

            results.push({
                question: testCase.email,
                expectedRule: testCase.expectedRule,
                actualRule,
                confidence: faqSelection.confidence_score,
                category: faqSelection.question_category,
                reasoning: faqSelection.reasoning,
                faqResponse,
                success,
            });
        } catch (error) {
            results.push({
                question: testCase.email,
                expectedRule: testCase.expectedRule,
                actualRule: null,
                confidence: 0,
                category: "error",
                reasoning:
                    error instanceof Error ? error.message : String(error),
                faqResponse: null,
                success: false,
            });
        }
    }

    return results;
}

async function generateTestReport(): Promise<void> {
    const results = await testFAQSelection();

    let successCount = 0;
    const totalTests = results.length;

    for (const result of results) {
        if (result.success) {
            successCount++;
        }
    }

    const accuracy = Math.round((successCount / totalTests) * 100);

    // Write detailed report to file
    const timestamp = new Date()
        .toISOString()
        .slice(0, 19)
        .replace(/[:.]/g, "-");
    const reportPath = `__tests__/response-handling/faq-test-report-${timestamp}.md`;

    let report = `# FAQ System Test Report\n\n`;
    report += `**Generated**: ${new Date().toISOString()}\n`;
    report += `**Overall Accuracy**: ${accuracy}% (${successCount}/${totalTests})\n\n`;

    report += `## Test Results\n\n`;

    for (let i = 0; i < results.length; i++) {
        const result = results[i];
        const testCase = testQuestions[i];

        report += `### ${i + 1}. ${testCase.description}\n\n`;
        report += `**Question**: "${result.question}"\n\n`;
        report += `**Expected FAQ**: ${result.expectedRule || "None (AI Research)"}\n`;
        report += `**Actual FAQ**: ${result.actualRule || "None"}\n`;
        report += `**Confidence**: ${result.confidence}%\n`;
        report += `**Category**: ${result.category}\n`;
        report += `**Success**: ${result.success ? "✅" : "❌"}\n\n`;

        if (result.faqResponse) {
            report += `**Generated Response**:\n`;
            report += `${result.faqResponse}\n\n`;
        }

        report += `**AI Reasoning**: ${result.reasoning}\n\n`;
        report += `---\n\n`;
    }

    // Summary insights
    report += `## Analysis\n\n`;

    const highConfidence = results.filter((r) => r.confidence >= 80).length;
    const mediumConfidence = results.filter(
        (r) => r.confidence >= 50 && r.confidence < 80,
    ).length;
    const lowConfidence = results.filter((r) => r.confidence < 50).length;

    report += `### Confidence Distribution\n`;
    report += `- **High Confidence (≥80%)**: ${highConfidence} tests\n`;
    report += `- **Medium Confidence (50-79%)**: ${mediumConfidence} tests\n`;
    report += `- **Low Confidence (<50%)**: ${lowConfidence} tests\n\n`;

    const successfulMatches = results.filter(
        (r) => r.success && r.actualRule !== null,
    ).length;
    const correctFallbacks = results.filter(
        (r) => r.success && r.actualRule === null,
    ).length;

    report += `### Success Breakdown\n`;
    report += `- **Correct FAQ Matches**: ${successfulMatches}\n`;
    report += `- **Correct AI Fallbacks**: ${correctFallbacks}\n`;
    report += `- **Failed Matches**: ${totalTests - successCount}\n\n`;

    if (accuracy >= 80) {
        report += `✅ **System Performance**: Excellent - Ready for production\n`;
    } else if (accuracy >= 60) {
        report += `⚠️ **System Performance**: Good - Minor tuning recommended\n`;
    } else {
        report += `❌ **System Performance**: Needs improvement - Review FAQ rules and patterns\n`;
    }

    // Write report to file
    const fs = await import("fs");
    fs.writeFileSync(reportPath, report);
}

// Export for use in other tests
export { testFAQSelection, generateTestReport };

// Run if called directly
if (require.main === module) {
    generateTestReport().catch((error) => {
        process.stderr.write(`Error: ${error}\n`);
        process.exit(1);
    });
}
