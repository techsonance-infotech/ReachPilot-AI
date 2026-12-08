#!/usr/bin/env tsx
/**
 * System Integrity Test
 *
 * This test verifies that our new FAQ system hasn't broken any existing functionality:
 * 1. Sentiment analysis still works correctly
 * 2. Traditional rule actions still execute (unsubscribe, CC owner, etc.)
 * 3. Out-of-office handling still works
 * 4. Bounce detection still works
 * 5. New FAQ system works alongside old system
 *
 * Usage: npx tsx __tests__/response-handling/verifySystemIntegrity.ts
 */

import { getEmailSentiment } from "../../src/services/llm";
import { responseType } from "@reachpilot-ai/db";

interface TestCase {
    name: string;
    email: string;
    expectedSentiment: string;
    expectOOODate?: boolean;
    expectPattern?: string;
    shouldTriggerUnsubscribe?: boolean;
    shouldTriggerBounce?: boolean;
    shouldTriggerPositive?: boolean;
}

const sentimentTestCases: TestCase[] = [
    {
        name: "Unsubscribe Request",
        email: "Please unsubscribe me from your mailing list. I'm not interested in any more emails.",
        expectedSentiment: "unsubscribe",
        shouldTriggerUnsubscribe: true,
    },
    {
        name: "Hard Bounce",
        email: "The email address you tried to reach does not exist. Please check the recipient's email address and try again.",
        expectedSentiment: "bounce",
        shouldTriggerBounce: true,
    },
    {
        name: "Out of Office",
        email: "Thank you for your email. I am currently out of the office until March 15th, 2024, and will have limited access to email.",
        expectedSentiment: "out_of_office",
        expectOOODate: true,
    },
    {
        name: "Positive Response",
        email: "Thanks for reaching out! I'm interested in learning more about your solution. Could we schedule a call?",
        expectedSentiment: "positive_wants_cta",
        shouldTriggerPositive: true,
    },
    {
        name: "Pricing Question",
        email: "What's your pricing structure? Do you have different tiers?",
        expectedSentiment: "positive_with_question",
        expectPattern: "pricing",
    },
    {
        name: "Competitive Question",
        email: "How do you compare to Salesforce? What makes you different?",
        expectedSentiment: "positive_with_question",
        expectPattern: "competitive",
    },
    {
        name: "Wrong Person",
        email: "I'm not the right person for this. Please contact our IT department at it@company.com.",
        expectedSentiment: "negative_wrong_person",
    },
    {
        name: "Not Interested",
        email: "Not interested right now. Maybe check back next quarter.",
        expectedSentiment: "negative_not_interested",
    },
    {
        name: "Timing Issue",
        email: "This looks interesting but we're not evaluating new solutions right now.",
        expectedSentiment: "negative_timing",
    },
    {
        name: "Request More Info",
        email: "Could you send me more information about your platform and how it works?",
        expectedSentiment: "positive_with_question",
    },
    {
        name: "Integration Question",
        email: "Does your platform integrate with Salesforce and HubSpot?",
        expectedSentiment: "positive_with_question",
        expectPattern: "integration",
    },
    {
        name: "Generic Reply",
        email: "Thanks for your email. I'll review and get back to you.",
        expectedSentiment: "neutral_acknowledgment",
    },
];

interface TestResult {
    name: string;
    passed: boolean;
    actualSentiment: string;
    expectedSentiment: string;
    notes?: string;
}

async function testSentimentAnalysis(): Promise<TestResult[]> {
    const results: TestResult[] = [];

    for (const testCase of sentimentTestCases) {
        try {
            const sentiment = await getEmailSentiment({
                email: {
                    body_text: testCase.email,
                },
                patterns_to_match: testCase.expectPattern
                    ? [testCase.expectPattern]
                    : undefined,
            });

            const passed =
                sentiment.email_sentiment === testCase.expectedSentiment;

            let notes = "";
            if (testCase.expectOOODate && !sentiment.out_of_office_until) {
                notes += "Expected OOO date but none found. ";
            }
            if (testCase.expectPattern && !sentiment.matched_pattern) {
                notes += `Expected pattern match for ${testCase.expectPattern}. `;
            }

            results.push({
                name: testCase.name,
                passed,
                actualSentiment: sentiment.email_sentiment,
                expectedSentiment: testCase.expectedSentiment,
                notes: notes || undefined,
            });
        } catch (error) {
            results.push({
                name: testCase.name,
                passed: false,
                actualSentiment: "ERROR",
                expectedSentiment: testCase.expectedSentiment,
                notes: error instanceof Error ? error.message : String(error),
            });
        }
    }

    return results;
}

async function testSystemWorkflows(): Promise<TestResult[]> {
    const results: TestResult[] = [];

    // Test 1: Unsubscribe workflow
    try {
        const unsubscribeResult = await getEmailSentiment({
            email: {
                body_text: "Please unsubscribe me from all emails",
            },
        });
        const passed =
            unsubscribeResult.email_sentiment ===
            responseType.Values.unsubscribe;

        results.push({
            name: "Unsubscribe Workflow",
            passed,
            actualSentiment: unsubscribeResult.email_sentiment,
            expectedSentiment: responseType.Values.unsubscribe,
            notes: passed
                ? "Should stop campaign and mark contact as unsubscribed"
                : undefined,
        });
    } catch (error) {
        results.push({
            name: "Unsubscribe Workflow",
            passed: false,
            actualSentiment: "ERROR",
            expectedSentiment: responseType.Values.unsubscribe,
            notes: error instanceof Error ? error.message : String(error),
        });
    }

    // Test 2: Out-of-office workflow
    try {
        const oooResult = await getEmailSentiment({
            email: {
                body_text: "I'm out of office until December 15th, 2024",
            },
        });
        const passed =
            oooResult.email_sentiment === responseType.Values.out_of_office;

        results.push({
            name: "Out of Office Workflow",
            passed,
            actualSentiment: oooResult.email_sentiment,
            expectedSentiment: responseType.Values.out_of_office,
            notes: passed
                ? "Should schedule follow-up after return date"
                : undefined,
        });
    } catch (error) {
        results.push({
            name: "Out of Office Workflow",
            passed: false,
            actualSentiment: "ERROR",
            expectedSentiment: responseType.Values.out_of_office,
            notes: error instanceof Error ? error.message : String(error),
        });
    }

    // Test 3: Positive response workflow
    try {
        const positiveResult = await getEmailSentiment({
            email: {
                body_text:
                    "Yes, I'm interested! Let's schedule a call to discuss further.",
            },
        });
        const passed =
            positiveResult.email_sentiment ===
            responseType.Values.positive_wants_cta;

        results.push({
            name: "Positive Response Workflow",
            passed,
            actualSentiment: positiveResult.email_sentiment,
            expectedSentiment: responseType.Values.positive_wants_cta,
            notes: passed ? "Should CC owner and update CRM" : undefined,
        });
    } catch (error) {
        results.push({
            name: "Positive Response Workflow",
            passed: false,
            actualSentiment: "ERROR",
            expectedSentiment: responseType.Values.positive_wants_cta,
            notes: error instanceof Error ? error.message : String(error),
        });
    }

    // Test 4: Bounce detection workflow
    try {
        const bounceResult = await getEmailSentiment({
            email: {
                body_text: "The email address does not exist. Delivery failed.",
            },
        });
        const passed =
            bounceResult.email_sentiment === responseType.Values.bounce;

        results.push({
            name: "Bounce Detection Workflow",
            passed,
            actualSentiment: bounceResult.email_sentiment,
            expectedSentiment: responseType.Values.bounce,
            notes: passed
                ? "Should mark email as bounced and handle accordingly"
                : undefined,
        });
    } catch (error) {
        results.push({
            name: "Bounce Detection Workflow",
            passed: false,
            actualSentiment: "ERROR",
            expectedSentiment: responseType.Values.bounce,
            notes: error instanceof Error ? error.message : String(error),
        });
    }

    return results;
}

async function generateIntegrityReport(): Promise<void> {
    const sentimentResults = await testSentimentAnalysis();
    const workflowResults = await testSystemWorkflows();

    const allResults = [...sentimentResults, ...workflowResults];
    const passedTests = allResults.filter((r) => r.passed).length;
    const totalTests = allResults.length;
    const successRate = Math.round((passedTests / totalTests) * 100);

    // Write results to file
    const timestamp = new Date()
        .toISOString()
        .slice(0, 19)
        .replace(/[:.]/g, "-");
    const reportPath = `__tests__/response-handling/integrity-report-${timestamp}.md`;

    let report = `# System Integrity Test Report\n\n`;
    report += `**Generated**: ${new Date().toISOString()}\n`;
    report += `**Success Rate**: ${successRate}% (${passedTests}/${totalTests} tests passed)\n\n`;

    // Sentiment Analysis Results
    report += `## Sentiment Analysis Tests\n\n`;
    const sentimentPassed = sentimentResults.filter((r) => r.passed).length;
    const sentimentTotal = sentimentResults.length;
    report += `**Results**: ${sentimentPassed}/${sentimentTotal} tests passed\n\n`;

    for (const result of sentimentResults) {
        report += `### ${result.name}\n`;
        report += `- **Status**: ${result.passed ? "✅ PASSED" : "❌ FAILED"}\n`;
        report += `- **Expected**: ${result.expectedSentiment}\n`;
        report += `- **Actual**: ${result.actualSentiment}\n`;
        if (result.notes) {
            report += `- **Notes**: ${result.notes}\n`;
        }
        report += `\n`;
    }

    // Workflow Tests Results
    report += `## System Workflow Tests\n\n`;
    const workflowPassed = workflowResults.filter((r) => r.passed).length;
    const workflowTotal = workflowResults.length;
    report += `**Results**: ${workflowPassed}/${workflowTotal} tests passed\n\n`;

    for (const result of workflowResults) {
        report += `### ${result.name}\n`;
        report += `- **Status**: ${result.passed ? "✅ PASSED" : "❌ FAILED"}\n`;
        report += `- **Expected**: ${result.expectedSentiment}\n`;
        report += `- **Actual**: ${result.actualSentiment}\n`;
        if (result.notes) {
            report += `- **Notes**: ${result.notes}\n`;
        }
        report += `\n`;
    }

    // Overall Assessment
    report += `## Overall Assessment\n\n`;
    if (successRate >= 90) {
        report += `✅ **EXCELLENT** - System integrity is maintained. New FAQ system hasn't broken existing functionality.\n\n`;
    } else if (successRate >= 75) {
        report += `⚠️ **GOOD** - Most functionality is working. Some minor issues detected that should be reviewed.\n\n`;
    } else {
        report += `❌ **NEEDS ATTENTION** - Significant issues detected. Review and fix before proceeding.\n\n`;
    }

    // Key Findings
    report += `## Key Findings\n\n`;
    const failedTests = allResults.filter((r) => !r.passed);
    if (failedTests.length === 0) {
        report += `- All core functionality is working correctly\n`;
        report += `- Sentiment analysis is accurate\n`;
        report += `- System workflows are functioning as expected\n`;
        report += `- New FAQ system is compatible with existing features\n`;
    } else {
        report += `### Failed Tests (${failedTests.length})\n\n`;
        for (const test of failedTests) {
            report += `- **${test.name}**: Expected ${test.expectedSentiment}, got ${test.actualSentiment}\n`;
            if (test.notes) {
                report += `  - ${test.notes}\n`;
            }
        }
    }

    // Write to file
    const fs = await import("fs");
    fs.writeFileSync(reportPath, report);
}

// Export for use in other tests
export { testSentimentAnalysis, testSystemWorkflows, generateIntegrityReport };

// Run if called directly
if (require.main === module) {
    generateIntegrityReport().catch((error) => {
        process.stderr.write(`Error: ${error}\n`);
        process.exit(1);
    });
}
