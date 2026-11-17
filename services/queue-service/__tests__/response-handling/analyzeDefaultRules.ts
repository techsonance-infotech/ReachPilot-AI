#!/usr/bin/env tsx
/**
 * Analysis of Default Response Handling Rules
 *
 * This script analyzes each default rule for logical consistency,
 * appropriate actions, and realistic scenarios.
 */

import * as fs from "fs";
import * as path from "path";

// Default rules from the campaign controller
const DEFAULT_RULES = [
    {
        id: "default-bounce",
        response_type: "bounce",
        response_mode: "dont_respond",
        actions: {
            stop_campaign: true,
            unsubscribe: true,
            cc_owner: false,
            update_crm: false,
        },
        question_pattern: "Email delivery failed or bounced",
        custom_message: "",
        priority: 1,
        scenario:
            "Email server rejects delivery (invalid address, full mailbox, server down)",
        analysis: {
            logic: "✅ EXCELLENT",
            reasoning:
                "Perfect - bounced emails should stop campaigns and mark as unsubscribed",
            actions_appropriate: true,
            response_mode_appropriate: true,
            real_world_frequency: "Common (5-15% of emails)",
            issues: "None",
        },
    },
    {
        id: "default-out-of-office",
        response_type: "out_of_office",
        response_mode: "dont_respond",
        actions: {
            stop_campaign: false,
            unsubscribe: false,
            cc_owner: false,
            update_crm: false,
        },
        question_pattern: "Out of office or vacation auto-reply",
        custom_message: "",
        priority: 2,
        scenario: "Automatic 'I'm out of office until...' messages",
        analysis: {
            logic: "✅ GOOD",
            reasoning:
                "Don't respond to auto-replies, but continue campaign when they return",
            actions_appropriate: true,
            response_mode_appropriate: true,
            real_world_frequency: "Moderate (varies by season)",
            issues: "Should we pause campaign briefly and resume later?",
        },
    },
    {
        id: "default-unsubscribe",
        response_type: "unsubscribe",
        response_mode: "dont_respond",
        actions: {
            stop_campaign: true,
            unsubscribe: true,
            cc_owner: false,
            update_crm: false,
        },
        question_pattern: "Unsubscribe request",
        custom_message: "",
        priority: 3,
        scenario: "Someone explicitly asks to unsubscribe",
        analysis: {
            logic: "✅ EXCELLENT",
            reasoning:
                "Must honor unsubscribe requests immediately - legal requirement",
            actions_appropriate: true,
            response_mode_appropriate: true,
            real_world_frequency: "Common (2-5% of recipients)",
            issues: "None - legally required",
        },
    },
    {
        id: "default-negative-nasty",
        response_type: "negative_nasty_unsubscribe",
        response_mode: "pattern_match",
        actions: {
            stop_campaign: true,
            unsubscribe: true,
            cc_owner: true,
            update_crm: false,
        },
        question_pattern: "Stop emailing me or I'll report you as spam",
        custom_message:
            "I sincerely apologize for any inconvenience. You have been immediately removed from our mailing list and will not receive any further emails from us.",
        priority: 6,
        scenario: "Angry responses threatening spam reports",
        analysis: {
            logic: "✅ EXCELLENT",
            reasoning:
                "Handle angry responses professionally with immediate action",
            actions_appropriate: true,
            response_mode_appropriate: true,
            real_world_frequency: "Rare but high impact (0.5-2%)",
            issues: "None - good damage control",
        },
    },
    {
        id: "default-negative-not-interested",
        response_type: "negative_not_interested",
        response_mode: "pattern_match",
        actions: {
            stop_campaign: true,
            unsubscribe: true,
            cc_owner: false,
            update_crm: true,
        },
        question_pattern: "Thanks, but not interested",
        custom_message:
            "I completely understand. Thank you for taking the time to let me know. I'll make sure you don't receive any further emails from us.",
        priority: 7,
        scenario: "Polite decline of interest",
        analysis: {
            logic: "✅ GOOD (Recently Updated)",
            reasoning:
                "Now properly unsubscribes - respects their decision professionally",
            actions_appropriate: true,
            response_mode_appropriate: true,
            real_world_frequency: "Very common (10-20% of responses)",
            issues: "None after recent fix",
        },
    },
    {
        id: "default-neutral-wrong-person",
        response_type: "neutral_wrong_person",
        response_mode: "pattern_match",
        actions: {
            stop_campaign: true,
            unsubscribe: false,
            cc_owner: true,
            update_crm: true,
        },
        question_pattern: "I'm not the right person for this",
        custom_message:
            "I appreciate you letting me know. If they suggested someone specific, thank them and ask for a connection or contact information. If they didn't suggest anyone, politely ask who would be the best person to connect with for this type of partnership discussion.",
        priority: 8,
        scenario: "Person redirects to correct contact (CMO, IT team, etc.)",
        analysis: {
            logic: "✅ EXCELLENT (Recently Updated)",
            reasoning:
                "Adaptive response system - asks for correct contact intelligently",
            actions_appropriate: true,
            response_mode_appropriate: true,
            real_world_frequency: "Very common (15-25% of responses)",
            issues: "None after recent adaptive improvements",
        },
    },
    {
        id: "default-neutral-come-back-later",
        response_type: "neutral_come_back_later",
        response_mode: "pattern_match",
        actions: {
            stop_campaign: false,
            unsubscribe: false,
            cc_owner: true,
            update_crm: true,
        },
        question_pattern: "Not right now, check back in 6 months",
        custom_message: "Thanks, I'll get back to you in 6 months then",
        priority: 9,
        scenario: "Timing not right, suggests future contact",
        analysis: {
            logic: "❌ POOR - NEEDS MAJOR REVISION",
            reasoning:
                "Response sounds like a robot promise - doesn't make business sense",
            actions_appropriate: false, // Should pause campaign, not continue
            response_mode_appropriate: false, // Response is too robotic
            real_world_frequency: "Common (5-10% of responses)",
            issues: [
                "Response sounds robotic and uncommitted",
                "Doesn't actually schedule follow-up",
                "Should pause campaign sequence temporarily",
                "Should ask when would be better timing",
                "No mechanism to actually follow up in 6 months",
            ],
        },
    },
    {
        id: "default-questions-statements",
        response_type: "other",
        response_mode: "ai_research",
        actions: {
            stop_campaign: false,
            unsubscribe: false,
            cc_owner: true,
            update_crm: true,
        },
        question_pattern: "",
        custom_message: "",
        priority: 100,
        scenario: "All other responses - questions, statements, interest",
        analysis: {
            logic: "✅ GOOD",
            reasoning: "Smart fallback using AI research for complex responses",
            actions_appropriate: true,
            response_mode_appropriate: true,
            real_world_frequency: "Variable (remaining responses)",
            issues: "None - good catch-all with intelligent handling",
        },
    },
];

function analyzeDefaultRules() {
    const results = {
        excellent: [] as typeof DEFAULT_RULES,
        good: [] as typeof DEFAULT_RULES,
        poor: [] as typeof DEFAULT_RULES,
        total: DEFAULT_RULES.length,
        issues: [] as string[],
    };

    DEFAULT_RULES.forEach((rule) => {
        if (Array.isArray(rule.analysis.issues)) {
            rule.analysis.issues.forEach((issue: string) => {
                results.issues.push(`${rule.id}: ${issue}`);
            });
        } else if (rule.analysis.issues !== "None") {
            results.issues.push(`${rule.id}: ${rule.analysis.issues}`);
        }

        // Categorize rules
        if (rule.analysis.logic.includes("EXCELLENT")) {
            results.excellent.push(rule);
        } else if (rule.analysis.logic.includes("GOOD")) {
            results.good.push(rule);
        } else if (rule.analysis.logic.includes("POOR")) {
            results.poor.push(rule);
        }
    });

    // Save detailed results to file
    const timestamp = new Date()
        .toISOString()
        .replace(/[:.]/g, "-")
        .slice(0, 19);
    const filename = `default-rules-analysis-${timestamp}.md`;
    const filepath = path.join(__dirname, filename);

    let fileContent = `# Default Response Handling Rules Analysis\n\n`;
    fileContent += `Generated on: ${new Date().toISOString()}\n\n`;
    fileContent += `## Executive Summary\n\n`;
    fileContent += `- **Total Rules**: ${results.total}\n`;
    fileContent += `- **Excellent**: ${results.excellent.length} (${Math.round((results.excellent.length / results.total) * 100)}%)\n`;
    fileContent += `- **Good**: ${results.good.length} (${Math.round((results.good.length / results.total) * 100)}%)\n`;
    fileContent += `- **Poor**: ${results.poor.length} (${Math.round((results.poor.length / results.total) * 100)}%)\n\n`;

    if (results.poor.length > 0) {
        fileContent += `## 🚨 Critical Issues\n\n`;
        results.issues.forEach((issue) => {
            fileContent += `- ${issue}\n`;
        });
        fileContent += `\n`;
    }

    fileContent += `## Detailed Rule Analysis\n\n`;

    DEFAULT_RULES.forEach((rule) => {
        fileContent += `### ${rule.id}\n\n`;
        fileContent += `**Type**: ${rule.response_type}  \n`;
        fileContent += `**Mode**: ${rule.response_mode}  \n`;
        fileContent += `**Priority**: ${rule.priority}  \n`;
        fileContent += `**Scenario**: ${rule.scenario}\n\n`;

        fileContent += `**Analysis**: ${rule.analysis.logic}  \n`;
        fileContent += `**Reasoning**: ${rule.analysis.reasoning}  \n`;
        fileContent += `**Real-world Frequency**: ${rule.analysis.real_world_frequency}\n\n`;

        fileContent += `**Actions**:\n`;
        fileContent += `- Stop Campaign: ${rule.actions.stop_campaign ? "✅ Yes" : "❌ No"}\n`;
        fileContent += `- Unsubscribe: ${rule.actions.unsubscribe ? "✅ Yes" : "❌ No"}\n`;
        fileContent += `- CC Owner: ${rule.actions.cc_owner ? "✅ Yes" : "❌ No"}\n`;
        fileContent += `- Update CRM: ${rule.actions.update_crm ? "✅ Yes" : "❌ No"}\n\n`;

        if (rule.custom_message) {
            fileContent += `**Custom Message**:  \n`;
            fileContent += `> ${rule.custom_message}\n\n`;
        }

        if (
            Array.isArray(rule.analysis.issues) &&
            rule.analysis.issues.length > 0
        ) {
            fileContent += `**Issues**:\n`;
            rule.analysis.issues.forEach((issue: string) => {
                fileContent += `- ❌ ${issue}\n`;
            });
            fileContent += `\n`;
        } else if (rule.analysis.issues !== "None") {
            fileContent += `**Issues**: ${rule.analysis.issues}\n\n`;
        }

        fileContent += `---\n\n`;
    });

    fs.writeFileSync(filepath, fileContent);

    return results;
}

// Run the analysis
if (require.main === module) {
    analyzeDefaultRules();
}

export { analyzeDefaultRules, DEFAULT_RULES };
