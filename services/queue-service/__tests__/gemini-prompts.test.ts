import { describe, it, expect } from "vitest";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import {
    getCompanyAndOfferPrompt,
    getEventCompanyAndOfferPrompt,
    getFreeformCompanyAndOfferPrompt,
    generateCompanyAndOfferPrompt,
    eventCompanyAndOfferPrompt,
    freeformCompanyAndOfferPrompt,
    getCompanyDetailsPrompt,
    generateCompanyDetailsPrompt,
    getFAQResponsePrompt,
    generateFAQResponsePrompt,
    generateLinkedInFAQResponsePrompt,
    generateGeminiEmailPrompt,
    ChannelType,
} from "@reachpilot-ai/prompts";

describe("Gemini Campaign and Generation Prompts", () => {
    it("should select OpenAI prompt when provider is openai", () => {
        expect(getCompanyAndOfferPrompt(false, "openai")).toEqual(
            generateCompanyAndOfferPrompt(false),
        );
        expect(getCompanyAndOfferPrompt(true, "openai")).toEqual(
            generateCompanyAndOfferPrompt(true),
        );
        expect(getEventCompanyAndOfferPrompt("openai")).toEqual(
            eventCompanyAndOfferPrompt,
        );
        expect(getFreeformCompanyAndOfferPrompt("openai")).toEqual(
            freeformCompanyAndOfferPrompt,
        );
        expect(getCompanyDetailsPrompt("openai")).toEqual(
            generateCompanyDetailsPrompt,
        );
        expect(getFAQResponsePrompt(undefined, "openai")).toEqual(
            generateFAQResponsePrompt,
        );
        expect(getFAQResponsePrompt("linkedin", "openai")).toEqual(
            generateLinkedInFAQResponsePrompt,
        );
    });

    it("should assemble standard Gemini prompt without error", async () => {
        const promptTemplate = getCompanyAndOfferPrompt(true, "gemini");
        const prompt = ChatPromptTemplate.fromMessages(promptTemplate);
        const formatted = await prompt.formatMessages({
            url: "https://example.com",
            overview: "Example company overview",
            companyDetail: "<No information provided>",
            job_titles: "CTO, VP Engineering, Senior Developer",
        });

        expect(formatted.length).toBe(2);
        const text = formatted.map((m) => m.content.toString()).join("\n");
        expect(text).toContain("https://example.com");
        expect(text).toContain("Example company overview");
        expect(text).toContain("seller_personas: Return an empty array []");
        expect(text).toContain("campaign_offer");
    });

    it("should assemble event Gemini prompt without error", async () => {
        const promptTemplate = getEventCompanyAndOfferPrompt("gemini");
        const prompt = ChatPromptTemplate.fromMessages(promptTemplate);
        const formatted = await prompt.formatMessages({
            url: "https://example.com/webinar",
            overview: "Webinar on scalable architecture",
        });

        expect(formatted.length).toBe(2);
        const text = formatted.map((m) => m.content.toString()).join("\n");
        expect(text).toContain("https://example.com/webinar");
        expect(text).toContain("Webinar on scalable architecture");
    });

    it("should assemble freeform Gemini prompt without error", async () => {
        const promptTemplate = getFreeformCompanyAndOfferPrompt("gemini");
        const prompt = ChatPromptTemplate.fromMessages(promptTemplate);
        const formatted = await prompt.formatMessages({
            campaignContext: "Launch of new analytics dashboard",
            targetAudience: "Head of Growth",
            sampleSubject: "Quick idea on analytics",
            sampleBody: "Hi, saw your team is expanding analytics.",
        });

        expect(formatted.length).toBe(2);
        const text = formatted.map((m) => m.content.toString()).join("\n");
        expect(text).toContain("Launch of new analytics dashboard");
        expect(text).toContain("Head of Growth");
    });

    it("should assemble Gemini email prompt without error", async () => {
        const promptTemplate = generateGeminiEmailPrompt(
            ChannelType.EMAIL,
            true,
            1,
            false,
        );
        const prompt = ChatPromptTemplate.fromMessages(promptTemplate);
        const formatted = await prompt.formatMessages({
            subject_prompt: "Write a short subject line",
            body_prompt: "Write a 3 sentence email body",
            research_insight: "",
            research_opener: "",
            recipient_first_name: "Jane",
            recipient_title: "VP Engineering",
            recipient_company: "Acme Corp",
            recipient_headline: "Engineering leader",
            persona_title: "VP Engineering",
            persona_challenges: "challenge 1: Scale issues",
            persona_solutions: "solution 1: Better tooling",
            persona_offers: "offer 1: Free consultation",
            sender_name: "John",
            sender_title: "Director",
            sender_company: "TechSonance",
            offer_details: JSON.stringify({ description: "Dev consulting" }),
        });

        expect(formatted.length).toBe(2);
        const text = formatted.map((m) => m.content.toString()).join("\n");
        expect(text).toContain("Acme Corp");
        expect(text).toContain("Jane");
        expect(text).not.toContain("research the author style");
    });

    it("should assert none of the Gemini prompts contain forbidden strings", async () => {
        const forbiddenStrings = [
            "web search",
            "research findings",
            "search the web",
            "extensive web research",
            "urgency",
            "FOMO",
            "matters now",
            "limited seating",
            "statistics",
        ];

        const standardMessages = await ChatPromptTemplate.fromMessages(
            getCompanyAndOfferPrompt(false, "gemini"),
        ).formatMessages({
            url: "https://test.com",
            overview: "test",
            companyDetail: "test",
        });

        const eventMessages = await ChatPromptTemplate.fromMessages(
            getEventCompanyAndOfferPrompt("gemini"),
        ).formatMessages({
            url: "https://test.com",
            overview: "test",
        });

        const freeformMessages = await ChatPromptTemplate.fromMessages(
            getFreeformCompanyAndOfferPrompt("gemini"),
        ).formatMessages({
            campaignContext: "test",
            targetAudience: "test",
            sampleSubject: "test",
            sampleBody: "test",
        });

        const emailMessages = await ChatPromptTemplate.fromMessages(
            generateGeminiEmailPrompt(ChannelType.EMAIL, false, 1, false),
        ).formatMessages({
            subject_prompt: "test",
            body_prompt: "test",
            research_insight: "",
            research_opener: "",
            recipient_first_name: "test",
            recipient_title: "test",
            recipient_company: "test",
            recipient_headline: "test",
            persona_title: "test",
            persona_challenges: "test",
            persona_solutions: "test",
            persona_offers: "test",
            sender_name: "test",
            sender_title: "test",
            sender_company: "test",
            offer_details: "test",
        });

        const allTexts = [
            ...standardMessages.map((m) => m.content.toString().toLowerCase()),
            ...eventMessages.map((m) => m.content.toString().toLowerCase()),
            ...freeformMessages.map((m) => m.content.toString().toLowerCase()),
            ...emailMessages.map((m) => m.content.toString().toLowerCase()),
        ];

        for (const text of allTexts) {
            for (const forbidden of forbiddenStrings) {
                expect(
                    text.includes(forbidden.toLowerCase()),
                    `Expected not to contain forbidden string "${forbidden}", but found in prompt: "${text.substring(0, 100)}..."`,
                ).toBe(false);
            }
        }
    });

    it("should assert NO em dashes or en dashes exist in any Gemini prompt", () => {
        const promptsToCheck = [
            getCompanyAndOfferPrompt(false, "gemini"),
            getCompanyAndOfferPrompt(true, "gemini"),
            getEventCompanyAndOfferPrompt("gemini"),
            getFreeformCompanyAndOfferPrompt("gemini"),
            getCompanyDetailsPrompt("gemini"),
            getFAQResponsePrompt(undefined, "gemini"),
            getFAQResponsePrompt("linkedin", "gemini"),
            generateGeminiEmailPrompt(ChannelType.EMAIL, false, 1, false),
        ];

        for (const prompt of promptsToCheck) {
            for (const msg of prompt) {
                const content =
                    Array.isArray(msg) && typeof msg[1] === "string"
                        ? msg[1]
                        : typeof msg === "object" && "content" in msg
                          ? String(msg.content)
                          : "";
                expect(content).not.toContain("\u2014"); // em dash
                expect(content).not.toContain("\u2013"); // en dash
            }
        }
    });

    it("should verify OpenAI prompts remain byte-identical via snapshots", () => {
        expect(generateCompanyAndOfferPrompt(false)).toMatchSnapshot();
        expect(generateCompanyAndOfferPrompt(true)).toMatchSnapshot();
        expect(eventCompanyAndOfferPrompt).toMatchSnapshot();
        expect(freeformCompanyAndOfferPrompt).toMatchSnapshot();
        expect(generateCompanyDetailsPrompt).toMatchSnapshot();
        expect(generateFAQResponsePrompt).toMatchSnapshot();
        expect(generateLinkedInFAQResponsePrompt).toMatchSnapshot();
    });
});
