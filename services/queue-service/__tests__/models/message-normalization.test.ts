import { describe, it, expect } from "vitest";
import { SystemMessage, HumanMessage } from "@langchain/core/messages";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { normalizeMessagesForGemini } from "@reachpilot-ai/prompts";

describe("Message Normalization for Gemini", () => {
    it("moves a system message placed after a human message to index 0", () => {
        const messages = [
            new HumanMessage("Hello AI"),
            new SystemMessage("You are a helpful SDR assistant"),
        ];

        const normalized = normalizeMessagesForGemini(messages);

        expect(normalized).toHaveLength(2);
        expect(normalized[0]._getType()).toBe("system");
        expect(normalized[0].content).toBe("You are a helpful SDR assistant");
        expect(normalized[1]._getType()).toBe("human");
        expect(normalized[1].content).toBe("Hello AI");
    });

    it("merges multiple scattered system messages into a single system message at position 0", () => {
        const messages = [
            new SystemMessage("Instruction Part 1"),
            new HumanMessage("First user query"),
            new SystemMessage("Instruction Part 2: Always be concise"),
            new HumanMessage("Second user query"),
            new SystemMessage("Instruction Part 3: Return JSON"),
        ];

        const normalized = normalizeMessagesForGemini(messages);

        expect(normalized).toHaveLength(3);
        // Position 0 is the single merged system message
        expect(normalized[0]._getType()).toBe("system");
        expect(normalized[0].content).toBe(
            "Instruction Part 1\n\nInstruction Part 2: Always be concise\n\nInstruction Part 3: Return JSON",
        );
        // Position 1 and 2 preserve original relative order
        expect(normalized[1]._getType()).toBe("human");
        expect(normalized[1].content).toBe("First user query");
        expect(normalized[2]._getType()).toBe("human");
        expect(normalized[2].content).toBe("Second user query");
    });

    it("works with ChatPromptTemplate where system message is declared after human message", async () => {
        const promptTemplate = ChatPromptTemplate.fromMessages([
            ["human", "Analyze the company: {company}"],
            ["system", "You are an SDR intelligence researcher."],
        ]);

        const formatted = await promptTemplate.formatMessages({
            company: "TechSonance",
        });

        // Initially formatted[0] is human, formatted[1] is system
        expect(formatted[0]._getType()).toBe("human");
        expect(formatted[1]._getType()).toBe("system");

        // After normalization: system is first
        const normalized = normalizeMessagesForGemini(formatted);
        expect(normalized[0]._getType()).toBe("system");
        expect(normalized[0].content).toBe(
            "You are an SDR intelligence researcher.",
        );
        expect(normalized[1]._getType()).toBe("human");
        expect(normalized[1].content).toBe("Analyze the company: TechSonance");
    });

    it("handles prompt templates with dozens of consecutive system messages", async () => {
        const systemRules: [string, string][] = Array.from(
            { length: 89 },
            (_, i) => ["system", `Rule ${i + 1}: Check domain`],
        );
        const promptTemplate = ChatPromptTemplate.fromMessages([
            ...systemRules,
            ["human", "Perform company research"],
        ]);

        const formatted = await promptTemplate.formatMessages({});
        expect(formatted).toHaveLength(90);

        const normalized = normalizeMessagesForGemini(formatted);
        // All 89 system rules collapsed into exactly 1 SystemMessage at index 0
        expect(normalized).toHaveLength(2);
        expect(normalized[0]._getType()).toBe("system");
        expect(normalized[0].content).toContain("Rule 1: Check domain");
        expect(normalized[0].content).toContain("Rule 89: Check domain");
        expect(normalized[1]._getType()).toBe("human");
        expect(normalized[1].content).toBe("Perform company research");
    });
});
