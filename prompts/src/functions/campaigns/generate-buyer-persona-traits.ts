import model, {
    call,
    prepareInputForLLM,
    withStructuredOutput,
} from "../../services/llm";
import {
    GenerateBuyerPersonaTraitsInput,
    GenerateBuyerPersonaTraitsOptions,
    generateBuyerPersonaTraits as generateBuyerPersonaTraitsSchema,
} from "../../models/campaigns/generate-buyer-persona-traits";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { generateBuyerPersonaTraitsPrompt } from "../../prompts/campaign/generate-buyer-persona-traits";

export async function generateBuyerPersonaTraits(
    options: GenerateBuyerPersonaTraitsOptions,
) {
    const chat = model();
    const llm = withStructuredOutput({
        chat,
        schema: generateBuyerPersonaTraitsSchema.output,
        name: "buyer_persona_traits",
    });
    const prompt = ChatPromptTemplate.fromMessages(
        generateBuyerPersonaTraitsPrompt,
    );

    const data: GenerateBuyerPersonaTraitsInput = prepareInputForLLM({
        companyName: options.companyName,
        jobTitle: options.jobTitle,
        products: options.products,
        leads: options.leads,
    });

    const result = await call(prompt, llm, data);

    return result;
}
