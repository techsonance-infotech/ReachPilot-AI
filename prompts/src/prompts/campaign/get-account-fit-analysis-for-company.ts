import { BaseMessageLike } from "@langchain/core/messages";

export type GetAccountFitAnalysisForCompanyPromptInput = Record<
    "intentSignals" | "organization",
    string
>;

export const getAccountFitAnalysisForCompanyPrompt: BaseMessageLike[] = [
    [
        "system",
        "You are a sales development representative and you want to identify if the company is a fit based on a list of criteria.",
    ],
    [
        "system",
        "You are given a list of signals (criteria) that are used to determine if a company is a fit to sell to.",
    ],
    ["system", "The list of signals is: {intentSignals}"],
    ["system", "The company to analyze is: {organization}"],
    [
        "user",
        "Search the web and analyze the company based on the signals and provide a score between 0 and 100, provide a detailed explanation of why the company is a fit or not and which signals it matched. Return your response as a JSON object with these fields: score (number), reason (string), and signalsMatched (array of strings). Only include signals from the list that were explicitly matched. Respond with ONLY valid JSON, nothing else.",
    ],
];
