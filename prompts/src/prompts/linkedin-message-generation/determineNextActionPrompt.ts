import { BaseMessageLike } from "@langchain/core/messages";

export type determineNextActionPromptPromptInput = Record<
    "lastConnectStatusCheckAt" | "messagesSentFromReachPilot",
    string
>;
export const determineNextActionPrompt: BaseMessageLike[] = [
    [
        "system",
        "You are tasked with analyzing the status of a LinkedIn outreach campaign. Based on the last message sent time, last connection status check time, and previously sent messages, determine whether to take the next action.",
    ],
    ["system", "Last Connection Status Check: {lastConnectStatusCheckAt}"],
    ["system", "Previously Sent Messages: {messagesSentFromReachPilot}"],
    [
        "system",
        `Decision Logic:
        - Continue: If 2 days have passed since the last message and follow-ups are still valid.
        - Wait: If the last message was sent less than 1 day ago and more time is needed before the next step.
        - Stop: If the recipient has not responded after multiple attempts or further outreach is not recommended.`,
    ],
    [
        "system",
        `Analysis Criteria:
        - Consider the time gap between messages.
        - Ensure follow-ups are spaced out appropriately.
        - Stop further messages if engagement is unlikely.`,
    ],
    [
        "human",
        "Based on the given input, determine whether we should proceed with the next action (Keep in mind that here provided timestamp with date and time both). Respond only with a JSON object containing the 'status' field, with a value of 'Continue', 'Wait', or 'Stop'. And  also 'reason' field with the reason why you think you have responded with that status (Also mention which time and date you got in this reason field).",
    ],
];
