#!/usr/bin/env tsx
/**
 * Test to demonstrate how custom messages are transformed vs sent directly
 * Shows the difference between raw custom_message and AI-generated personalized response
 */

import {
    selectBestFAQForQuestion,
    generateFAQBasedResponse,
} from "../../src/services/llm";

// Example rule from the default configuration
const wrongPersonRule = {
    id: "default-neutral-wrong-person",
    response_type: "neutral_wrong_person",
    response_mode: "pattern_match",
    actions: {
        stop_campaign: true,
        unsubscribe: false,
        cc_owner: true,
        update_crm: true,
    },
    question_pattern: "You should contact our IT department for this",
    custom_message:
        "Thanks for the direction! Could you please connect me with someone from your IT department or provide their contact information?",
    priority: 8,
    is_enabled: true,
};

// Test scenarios showing how messages are transformed
const testScenarios = [
    {
        name: "Wrong Person - Exact Pattern Match",
        prospectEmail: "You should contact our IT department for this.",
        prospectName: "Sarah Johnson",
        prospectCompany: "TechCorp",
        expectedPattern: wrongPersonRule.question_pattern,
        rawCustomMessage: wrongPersonRule.custom_message,
    },
    {
        name: "Wrong Person - Similar Intent",
        prospectEmail:
            "This isn't my area - you need to talk to our IT team instead.",
        prospectName: "Michael Chen",
        prospectCompany: "InnovateCorp",
        expectedPattern: wrongPersonRule.question_pattern,
        rawCustomMessage: wrongPersonRule.custom_message,
    },
    {
        name: "Wrong Person - Different Phrasing",
        prospectEmail:
            "I'm not the right person for this. Please reach out to our technical team.",
        prospectName: "Lisa Rodriguez",
        prospectCompany: "DataSystems Inc",
        expectedPattern: wrongPersonRule.question_pattern,
        rawCustomMessage: wrongPersonRule.custom_message,
    },
];

async function testCustomMessageTransformation() {
    // Convert rule to FAQ format (same as follower controller does)
    const availableFAQs = [
        {
            id: wrongPersonRule.id,
            name: `Response Rule ${wrongPersonRule.priority}`,
            priority: wrongPersonRule.priority,
            patterns: wrongPersonRule.question_pattern
                ? [wrongPersonRule.question_pattern]
                : [],
            auto_response_text: wrongPersonRule.custom_message,
            enabled: wrongPersonRule.is_enabled,
        },
    ];

    for (const scenario of testScenarios) {
        try {
            // Step 1: AI selects the best FAQ
            const faqSelection = await selectBestFAQForQuestion({
                prospectQuestion: scenario.prospectEmail,
                availableFAQs,
            });

            if (
                faqSelection.selected_faq_id &&
                faqSelection.confidence_score >= 70
            ) {
                const selectedFAQ = availableFAQs.find(
                    (faq) => faq.id === faqSelection.selected_faq_id,
                );

                if (selectedFAQ && selectedFAQ.auto_response_text) {
                    // Step 2: AI generates personalized response
                    const _faqResponse = await generateFAQBasedResponse({
                        prospectQuestion: scenario.prospectEmail,
                        prospectName: scenario.prospectName,
                        prospectCompany: scenario.prospectCompany,
                        selectedFAQContent: selectedFAQ.auto_response_text,
                        sellerName: "Raja Rao",
                        sellerTitle: "CEO & Founder",
                        companyContext:
                            "ReachPilot-AI - AI-powered sales automation",
                        ctaUrl: "https://calendly.com/raja-reachpilot/demo",
                    });

                    // Response generated successfully
                }
            }
        } catch (_error) {
            // Ignore errors during testing
        }
    }
}

// Export for reuse
export { testCustomMessageTransformation };

// Run if called directly
if (require.main === module) {
    testCustomMessageTransformation().catch(() => {
        // Ignore errors during testing
    });
}
