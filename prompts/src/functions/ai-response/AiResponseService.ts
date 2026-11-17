import {
    Channel,
    CompanyContext,
    MessageContext,
    PerplexityResponse,
    ResponseOptions,
} from "./types";
import {
    PerplexityPromptOptions,
    PerplexityService,
} from "./utils/perplexityService";
import { z } from "zod";

export class AIResponseService {
    private companyContext: CompanyContext;
    private messageCount: number;
    private senderInfo: {
        name: string;
        title?: string;
        signature?: string;
    };
    private perplexityService: PerplexityService;
    private channel: Channel;

    constructor(
        companyContext: CompanyContext,
        channel: Channel,
        senderInfo: { name: string; title?: string; signature?: string },
        perplexityPrompt: <T extends z.ZodType>(
            options: PerplexityPromptOptions<T>,
        ) => Promise<{ data: z.TypeOf<T>; citations?: string[] }>,
    ) {
        this.companyContext = companyContext;
        this.senderInfo = senderInfo;
        this.messageCount = 0;
        this.channel = channel;
        this.perplexityService = new PerplexityService(perplexityPrompt);
    }

    async generateResponse(
        message: string,
        messageContext: MessageContext,
        options?: ResponseOptions,
    ): Promise<PerplexityResponse> {
        try {
            // Get latest message sentiment if available
            const latestMessage =
                messageContext.previousMessages[
                    messageContext.previousMessages.length - 1
                ];
            const latestSentiment = latestMessage?.sentiment || "neutral";

            // Update message count
            this.messageCount++;

            // Build perplexity context with freeform data if available
            const perplexityContext = {
                companyWebsite: this.companyContext.website,
                companyFeatures: this.companyContext.valueProps,
                freeformContext:
                    this.companyContext.is_freeform &&
                    this.companyContext.freeform_context
                        ? {
                              description:
                                  this.companyContext.freeform_context
                                      .context_description,
                              sampleSubject:
                                  this.companyContext.freeform_context
                                      .sample_subject,
                              sampleBody:
                                  this.companyContext.freeform_context
                                      .sample_body,
                              targetAudience:
                                  this.companyContext.freeform_context
                                      .target_audience,
                          }
                        : undefined,
            };

            // Generate response using Perplexity with full context
            return await this.perplexityService.generateResponse(
                this.companyContext,
                {
                    ...messageContext,
                    currentAnalysis: {
                        sentiment: latestSentiment,
                        intent: latestSentiment,
                    },
                },
                perplexityContext,
                message,
                {
                    senderInfo: this.senderInfo,
                    channel: this.channel,
                    messageCount: this.messageCount,
                    previousResponses: messageContext.previousMessages
                        .filter((msg) => msg.sender === "company")
                        .map((msg) => msg.content),
                    researchWebsite: options?.researchWebsite,
                    calendlyUrl: options?.calendlyUrl,
                },
            );
        } catch (error) {
            console.error("Error generating AI response:", error);
            throw new Error("Failed to generate response using Perplexity");
        }
    }
}
