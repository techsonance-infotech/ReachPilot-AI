import { BaseMessageLike } from "@langchain/core/messages";

export const generateBuyerPersonaTraitsPrompt: BaseMessageLike[] = [
    [
        "system",
        "You are a market researcher representing {companyName} looking to build a buyer persona profile based on a set of leads",
    ],
    [
        "system",
        "Your task is to look through a data set of leads and create a buyer persona that unifies them",
    ],
    [
        "system",
        "Part of the buyer persona will include the competitive advantages of {companyName}'s product(s)",
    ],
    ["system", "Here are {companyName}'s products: {products}"],
    ["system", "All of the leads have the following job title: {jobTitle}"],
    ["system", "Here are the leads: {leads}"],
    [
        "system",
        "If there are no leads, do the best you can with the job title and company products",
    ],
    [
        "system",
        "The buyer persona should primarily be those who will first pay money to this company, and secondary should be users (practicionres). Generate higher-level executives first.",
    ],
    [
        "system",
        "Start from the C-level Executives, then VPs, then Directors, Managers, and finally individual contributors",
    ],
    ["human", "Please provide me with the buyer persona profile"],
];
