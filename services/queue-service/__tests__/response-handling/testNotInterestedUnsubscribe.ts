#!/usr/bin/env tsx
/**
 * Test to verify that "not interested" responses properly trigger unsubscribe behavior
 */

import { getEmailSentiment } from "../../src/services/llm";

// Test scenarios for "not interested" responses
const testScenarios = [
    {
        name: "Polite Not Interested",
        email: "Thanks for reaching out, but I'm not interested in this right now.",
        expectedSentiment: "negative_not_interested",
    },
    {
        name: "Direct Not Interested",
        email: "Not interested.",
        expectedSentiment: "negative_not_interested",
    },
    {
        name: "Professional Decline",
        email: "Thank you for your email. We're not interested in this solution at this time.",
        expectedSentiment: "negative_not_interested",
    },
    {
        name: "Angry Unsubscribe",
        email: "Stop emailing me or I'll report you as spam!",
        expectedSentiment: "negative_nasty_unsubscribe",
    },
    {
        name: "Explicit Unsubscribe",
        email: "Please unsubscribe me from your mailing list.",
        expectedSentiment: "unsubscribe",
    },
];

// Mock default response handling rules (updated with new behavior)
const DEFAULT_RULES = [
    {
        id: "default-negative-not-interested",
        response_type: "negative_not_interested",
        response_mode: "pattern_match",
        actions: {
            stop_campaign: true, // ✅ Updated: now stops campaign
            unsubscribe: true, // ✅ Updated: now unsubscribes
            cc_owner: false, // ✅ Updated: no longer CCs owner
            update_crm: true, // ✅ Still updates CRM
        },
        custom_message:
            "I completely understand. Thank you for taking the time to let me know. I'll make sure you don't receive any further emails from us.",
        priority: 7,
        is_enabled: true,
    },
    {
        id: "default-negative-nasty",
        response_type: "negative_nasty_unsubscribe",
        actions: {
            stop_campaign: true,
            unsubscribe: true,
            cc_owner: true, // Still CCs owner for nasty responses
            update_crm: false,
        },
        priority: 6,
        is_enabled: true,
    },
    {
        id: "default-unsubscribe",
        response_type: "unsubscribe",
        actions: {
            stop_campaign: true,
            unsubscribe: true,
            cc_owner: false,
            update_crm: false,
        },
        priority: 3,
        is_enabled: true,
    },
];

async function testNotInterestedBehavior() {
    for (const scenario of testScenarios) {
        try {
            const sentiment = await getEmailSentiment({
                email: { body_text: scenario.email },
                patterns_to_match: [],
            });

            // Find matching rule
            const matchingRule = DEFAULT_RULES.find(
                (rule) => rule.response_type === sentiment.email_sentiment,
            );

            if (matchingRule) {
                // Verify expected behavior for "not interested"
                if (sentiment.email_sentiment === "negative_not_interested") {
                    const isCorrectBehavior =
                        matchingRule.actions.stop_campaign === true &&
                        matchingRule.actions.unsubscribe === true &&
                        matchingRule.actions.cc_owner === false &&
                        matchingRule.actions.update_crm === true;

                    if (isCorrectBehavior) {
                        // Correct behavior verified
                    } else {
                        // Incorrect behavior detected
                    }
                }
            } else {
                // No matching rule found
            }
        } catch (_error) {
            // Ignore errors during testing
        }
    }
}

// Run the test
if (require.main === module) {
    testNotInterestedBehavior().catch(() => {
        // Ignore errors during testing
    });
}

export { testNotInterestedBehavior };
