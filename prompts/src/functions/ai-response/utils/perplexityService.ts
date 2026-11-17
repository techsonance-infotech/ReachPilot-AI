import {
    PerplexityContext,
    CompanyContext,
    MessageContext,
    PerplexityResponse,
} from "../types";
import { buildResponsePrompt } from "../../../prompts/ai-response-handle";
import { z } from "zod";
import { ChatPromptTemplate } from "@langchain/core/prompts";

// Define sentiment status enum to match the database
export type ProspectSentimentStatus = "positive" | "neutral" | "negative";

export interface PerplexityGenerationOptions {
    senderInfo: {
        name: string;
        title?: string;
        signature?: string;
    };
    channel: string;
    messageCount: number;
    previousResponses: string[];
    researchWebsite?: string;
    calendlyUrl?: string;
}

export interface PerplexityPromptOptions<T extends z.ZodType> {
    promptTemplate: ChatPromptTemplate;
    data?: Record<string, any>;
    schema: T;
    options?: {
        model?: string;
        temperature?: number;
        maxTokens?: number;
    };
    debug?: boolean;
    retryIndex?: number;
    timeout?: number;
}

export class PerplexityService {
    private perplexityPrompt: <T extends z.ZodType>(
        options: PerplexityPromptOptions<T>,
    ) => Promise<{
        data: z.TypeOf<T>;
        citations?: string[];
    }>;

    constructor(
        perplexityPrompt: <T extends z.ZodType>(
            options: PerplexityPromptOptions<T>,
        ) => Promise<{ data: z.TypeOf<T>; citations?: string[] }>,
    ) {
        this.perplexityPrompt = perplexityPrompt;
    }

    // Detect if message contains competitive questions
    private isCompetitiveQuestion(message: string): boolean {
        const competitivePatterns = [
            /how\s+(?:is|are)\s+(?:you|your\s+product|this)\s+(?:better|different)/i,
            /why\s+should\s+i\s+(?:use|choose|pick)\s+(?:you|your|this)/i,
            /what\s+(?:makes|sets)\s+(?:you|your\s+product)\s+(?:different|apart|better)/i,
            /how\s+do\s+you\s+compare\s+to/i,
            /vs\s+\w+/i,
            /compared\s+to\s+\w+/i,
            /instead\s+of\s+\w+/i,
            /alternatives?\s+to/i,
            /competitors?/i,
            /what's\s+the\s+difference/i,
            /why\s+not\s+just\s+use/i,
            /convince\s+me/i,
            /prove\s+(?:it|that)/i,
            /show\s+me\s+(?:evidence|proof|results)/i,
        ];

        return competitivePatterns.some((pattern) => pattern.test(message));
    }

    // Detect if prospect is showing interest
    private isInterestedProspect(message: string, sentiment?: string): boolean {
        const interestPatterns = [
            /interested/i,
            /tell me more/i,
            /learn more/i,
            /sounds good/i,
            /looks interesting/i,
            /i'd like to/i,
            /would like to know/i,
            /how does it work/i,
            /what's the process/i,
            /what are the next steps/i,
            /let's discuss/i,
            /when can we/i,
            /schedule.*call/i,
            /book.*meeting/i,
            /available.*call/i,
            /set up.*time/i,
            /yes.*call/i,
            /yes.*meeting/i,
            /yes.*demo/i,
            /interested.*call/i,
            /want.*call/i,
            /need.*call/i,
            /quick call/i,
        ];

        const hasInterestPattern = interestPatterns.some((pattern) =>
            pattern.test(message),
        );
        const isPositiveSentiment = sentiment === "positive";

        return hasInterestPattern || isPositiveSentiment;
    }

    // Detect if prospect explicitly wants to book a call/meeting
    private isExplicitCallRequest(message: string): boolean {
        const callRequestPatterns = [
            /yes.*(?:interested|want).*(?:call|meeting|demo)/i,
            /(?:yes|sure).*(?:call|meeting|demo)/i,
            /(?:interested|want|need).*(?:quick|brief)?.*call/i,
            /let's.*(?:do|schedule|book).*(?:call|meeting)/i,
            /book.*(?:call|meeting|demo)/i,
            /schedule.*(?:call|meeting|demo)/i,
            /set up.*(?:call|meeting|time)/i,
            /(?:when|how).*can.*(?:call|meet|demo)/i,
            /(?:available|free).*for.*(?:call|meeting)/i,
        ];

        return callRequestPatterns.some((pattern) => pattern.test(message));
    }

    // Detect if message contains questions that need to be addressed
    private hasQuestions(message: string): boolean {
        const questionPatterns = [
            /\?/, // Contains question marks
            /^(?:what|how|why|when|where|who|which|can you|could you|would you|do you|are you|is it|will you)/i,
            /(?:explain|tell me|show me|help me understand)/i,
            /(?:what's|how's|why's|when's|where's)/i,
            /(?:clarify|elaborate|expand on)/i,
        ];

        // Remove call-related expressions first to check for actual questions
        const cleanMessage = message
            .replace(/yes.*(?:interested|want).*(?:call|meeting|demo)/i, "")
            .trim();

        return questionPatterns.some((pattern) => pattern.test(cleanMessage));
    }

    // Check if it's a pure call request (no questions, just wants to book)
    private isPureCallRequest(message: string): boolean {
        const isCallRequest = this.isExplicitCallRequest(message);
        const hasQuestionsToAnswer = this.hasQuestions(message);

        return isCallRequest && !hasQuestionsToAnswer;
    }

    // Extract competitor name from message
    private extractCompetitorName(message: string): string {
        // Look for patterns like "How are you better than X", "vs X", "compared to X", etc.
        const patterns = [
            /(?:better than|vs\.?|versus|compared to|instead of|over)\s+([A-Za-z0-9\s]{2,20})/i,
            /how\s+(?:is|are)\s+(?:you|your\s+product|this)\s+(?:better|different).*?(?:than|from)\s+([A-Za-z0-9\s]{2,20})/i,
            /why\s+(?:should|would)\s+i\s+(?:use|choose|pick)\s+(?:you|your|this).*?(?:over|instead of)\s+([A-Za-z0-9\s]{2,20})/i,
        ];

        for (const pattern of patterns) {
            const match = message.match(pattern);
            if (match && match[1]) {
                return match[1].trim();
            }
        }

        // Fallback: look for any company/product names that might be competitors
        const words = message.split(/\s+/);
        for (let i = 0; i < words.length; i++) {
            const word = words[i];
            // Look for capitalized words that might be company names
            if (/^[A-Z][a-z0-9]*$/.test(word) && word.length > 2) {
                return word;
            }
        }

        return "the competitor";
    }

    // Build channel-specific competitive prompt
    private buildCompetitiveResearchPrompt(
        message: string,
        companyContext: CompanyContext,
        messageContext: MessageContext,
        researchWebsite: string,
        calendlyUrl?: string,
        isInterested?: boolean,
    ): string {
        const competitorName = this.extractCompetitorName(message);
        const prospectInfo = `${messageContext.lead.first_name} ${messageContext.lead.last_name}, ${messageContext.lead.title || "Professional"} at ${messageContext.lead.company_name || "their company"}`;

        const conversationHistory = messageContext.previousMessages
            .map(
                (msg) =>
                    `${msg.sender === "company" ? "You" : "Prospect"}: ${msg.content}`,
            )
            .join("\n");

        const channelName =
            messageContext.channel === "linkedin" ? "LinkedIn InMail" : "email";

        let responseFormatInstructions = "";
        if (messageContext.channel === "linkedin") {
            responseFormatInstructions = `4. LinkedIn Message Format:
🚨 CRITICAL: MAXIMUM 2 sentences - NO EXCEPTIONS!
🚨 Each sentence must be SHORT (under 20 words)
🚨 NO greetings ("Hi [Name]") or signatures

🚨 MANDATORY: Start your response with warm acknowledgment:
- "Great question!" or "Thanks for asking!" or "Good point!"

LINKEDIN COMPETITIVE RESPONSE STYLE:
- Start with warm acknowledgment: "Great question!" or "Thanks for asking!"
- Acknowledge competitor strengths first: "While [Competitor] is a solid platform..."
- Focus on differentiation through value, not aggressive claims
- Soft meeting suggestion: "Open to showing you..." or "Would you be interested in..."
- Sound consultative and helpful, not pushy or sales-y

RESEARCH-DRIVEN APPROACH:
- Research the specific competitor mentioned in their question
- Acknowledge what they actually do well (based on research)
- Explain our differentiation using real data from our website
- Use specific features, numbers, or customer evidence from research
- Make it conversational and consultative, not templated`;
        } else {
            responseFormatInstructions = `4. Email Message Format:
- Professional but warm tone (3-4 sentences)
- Include appropriate greeting: "Hi [Name]," 
- Structure with proper paragraphs
- Include professional closing: "Best regards," or "Thanks,"
- More detailed explanations acceptable
- Include Calendly link naturally in context

🚨 MANDATORY: Start your main content with warm acknowledgment:
- "Great question!" or "Thanks for asking!" or "Excellent question!"

EMAIL COMPETITIVE RESPONSE STYLE:
- Acknowledge their thoughtful question warmly
- Acknowledge competitor strengths before differentiating 
- Focus on value and benefits rather than aggressive claims
- Soft, consultative transition to meeting suggestion
- Sound like a helpful advisor who understands their challenges`;
        }

        const calendlyInstruction =
            isInterested && calendlyUrl
                ? `\n\n⭐ IMPORTANT: Since the prospect is showing interest, include the Calendly link with a soft transition like "Open to showing you how this works?" or "Would you be interested in seeing this in action?"`
                : `\n\n🚨 CRITICAL: DO NOT include Calendly unless prospect shows genuine interest. Just answer their question helpfully and consultatively.`;

        return `
We are trying to sell our ${companyContext.name} product as part of our ${messageContext.customData?.campaignName || "sales"} campaign and are reaching out to prospects via ${channelName}.

PROSPECT DETAILS:
- Name: ${prospectInfo}
- They are asking: "${message}"

CONVERSATION HISTORY:
${conversationHistory}

RESEARCH INSTRUCTIONS:
1. COMPETITOR RESEARCH: First research "${competitorName}" specifically to understand:
   - What they're known for in the market
   - Their main features, strengths, and positioning
   - Their target audience and use cases
   - What customers typically praise them for

2. OUR COMPANY RESEARCH: Then research our website: ${researchWebsite}
   - Find specific numbers, percentages, metrics, ROI data
   - Customer case studies and success stories
   - Unique features and differentiators
   - Awards, certifications, or recognitions

3. COMPARATIVE ANALYSIS: Compare both solutions objectively:
   - Where does ${competitorName} excel? (be honest and specific)
   - What are our unique strengths and differentiators?
   - Different approaches or target markets
   - Complementary vs competing positioning

4. Create a CONSULTATIVE RESPONSE that:
   - Acknowledges ${competitorName}'s genuine strengths (be specific about what they do well)
   - Explains our differentiation based on actual research findings
   - Uses real data from research to make informed, honest comparisons
   - Focuses on value and fit rather than superiority claims
   - Sounds like a knowledgeable advisor who understands both solutions

${responseFormatInstructions}
${calendlyInstruction}

6. TONE & STYLE:
   - Sound like a helpful advisor who's knowledgeable but not pushy
   - Be engaging and consultative, acknowledging competitor strengths first
   - Use phrases like "While [Competitor] is solid..." or "has good features..."
   - Focus on value ("helping clients boost conversions") vs claims ("30% better")
   - Ask permission for meetings: "Open to showing you..." vs demanding attention

Please provide a response that directly addresses their competitive question with researched, specific information from our website in a polished, professional manner.
        `;
    }

    // Get enhanced channel-specific instructions
    private getChannelInstructions(
        channel: string,
        isInterested: boolean = false,
        calendlyUrl?: string,
    ): string {
        if (channel === "linkedin") {
            const interestInstruction =
                isInterested && calendlyUrl
                    ? `\n- ONLY include Calendly since prospect is interested: "Open to showing you how this works? ${calendlyUrl}"`
                    : `\n- DO NOT include Calendly unless prospect shows genuine interest - just answer their question helpfully`;

            return `FOR LINKEDIN MESSAGE - STRICT FORMAT RULES:
🚨 CRITICAL: MAXIMUM 2 sentences - NO EXCEPTIONS
🚨 EACH sentence must be SHORT (under 20 words)
🚨 NO email-style greetings ("Hi [Name]") or signatures ("Best regards")

LINKEDIN RULES:
- Write like texting a friend or colleague
- Use contractions: I'm, we're, let's, can't, won't, here's
- Be super direct - get to the point immediately
- Focus on ONE key benefit or fact only
- Sound conversational, not corporate
- NO feature lists or long explanations
- NO multiple thoughts per message${interestInstruction}

🚨 CHANNEL-SPECIFIC LANGUAGE:
- Say "messages" NOT "emails" (this is LinkedIn, not email)
- Say "reach out" or "connect" instead of "email you"
- Use LinkedIn-appropriate terminology throughout

🚨 CALL INTEREST DETECTED: If prospect mentions call/meeting/demo, provide Calendly DIRECTLY - don't ask "when are you available"

🚨 QUESTION + CALL HANDLING:
- If prospect has questions AND wants a call: Answer briefly (1 sentence) + Calendly
- If pure call request (no questions): Direct Calendly only

EXAMPLES OF GOOD LINKEDIN FORMAT:
"We helped TechCorp boost conversions 40% in 3 months. Want a quick call?"
"Unlike X, we offer Y leading to 30% better results. Available for a demo?"
"500+ companies increased lead quality by 35% with us. Interested?"

FOR CALL REQUESTS (Pure Interest):
"Great to hear you're interested! Feel free to book a time that works for you: ${calendlyUrl || "[Calendly link]"}"
"Awesome! Here's my calendar link to book a quick call at your convenience: ${calendlyUrl || "[Calendly link]"}"
"Perfect! You can schedule a time that suits you using this link: ${calendlyUrl || "[Calendly link]"}"

FOR QUESTIONS + CALL REQUESTS:
"Our pricing starts at $X/month with custom plans. Here's my Calendly: ${calendlyUrl || "[Calendly link]"}"
"We integrate with 50+ tools including yours. Here's my Calendly to show you: ${calendlyUrl || "[Calendly link]"}"

FOR COMPETITIVE QUESTIONS - RESEARCH-DRIVEN APPROACH:
- Research both companies thoroughly
- Start with genuine acknowledgment of competitor's strengths
- Differentiate based on actual research findings  
- Use specific data, features, or evidence from research
- Soft meeting suggestion based on real value proposition

FOR UNSUBSCRIBE/OPT-OUT RESPONSES:
- Say "I'll make sure you don't receive any further messages from us" (NOT emails)
- Use "Thanks for letting me know" or "I completely understand"
- Keep it brief and respectful
- Example: "I completely understand. Thanks for letting me know - I'll make sure you don't receive any further messages from us."

AVOID ON LINKEDIN:
- Long sentences (over 20 words each)
- Corporate language or jargon
- Email-style formatting
- Multiple points in one message
- Formal greetings or closings
- More than 2 sentences total
- Asking "when are you available" when they want a call
- Using "email" terminology (say "message" instead)`;
        } else {
            const interestInstruction =
                isInterested && calendlyUrl
                    ? `\n- Include Calendly since prospect is interested with proper email formatting`
                    : `\n- DO NOT include Calendly unless prospect shows genuine interest - focus on answering their question`;

            return `FOR EMAIL RESPONSE:
- Professional but warm tone (3-4 sentences)
- Include greeting: "Hi [Name]," or "Hello [Name],"
- Structure with proper paragraphs if needed
- Include professional closing: "Best regards," "Thanks," or "Regards,"
- More detailed explanations acceptable
- Use proper email etiquette and formatting${interestInstruction}

🚨 CHANNEL-SPECIFIC LANGUAGE:
- Use "emails" when referring to communications (this is email context)
- Say "email you" or "send you emails" when appropriate
- Use email-appropriate terminology throughout

🚨 QUESTION + CALL HANDLING:
- If prospect has questions AND wants a call: Answer their questions first (1-2 sentences), then provide Calendly
- If pure call request (no questions): Direct Calendly response with greeting and closing

FOR UNSUBSCRIBE/OPT-OUT RESPONSES:
- Say "I'll make sure you don't receive any further emails from us"
- Use professional language: "Thank you for letting me know" 
- Include proper greeting and closing
- Example: "Hi [Name], I completely understand. Thank you for letting me know - I'll make sure you don't receive any further emails from us. Best regards,"

EMAIL STRUCTURE:
- Greeting
- Main content (answer questions if any)
- Calendly suggestion 
- Professional closing`;
        }
    }

    async generateResponse(
        companyContext: CompanyContext,
        messageContext: MessageContext,
        perplexityContext: PerplexityContext,
        message: string,
        options: PerplexityGenerationOptions,
    ): Promise<PerplexityResponse> {
        try {
            const responseSchema = z.object({
                text: z.string(),
                html: z.string(),
                sentiment: z.enum(["positive", "neutral", "negative"] as const),
                nextAction: z.enum(["send_message", "done"] as const),
                research_summary: z.string().optional(),
                confidence_level: z
                    .enum(["high", "medium", "low"] as const)
                    .optional(),
            });

            const prompt = buildResponsePrompt();
            const isCompetitive = this.isCompetitiveQuestion(message);

            // Detect if prospect is interested
            const currentSentiment = messageContext.currentAnalysis?.sentiment;
            const isInterested = this.isInterestedProspect(
                message,
                currentSentiment,
            );

            // Check if this is an explicit call request
            const isExplicitCall = this.isExplicitCallRequest(message);
            const hasQuestions = this.hasQuestions(message);
            const isPureCall = this.isPureCallRequest(message);

            // Build prompt data with enhanced context for competitive questions
            const promptData: Record<string, any> = {
                message,
                companyName: companyContext.name,
                industry: companyContext.industry,
                valueProps: companyContext.valueProps.join(", "),
                website: perplexityContext.companyWebsite || "",
                lead: `${messageContext.lead.first_name} ${messageContext.lead.last_name}`,
                analysis: messageContext.currentAnalysis
                    ? messageContext.currentAnalysis.sentiment
                    : "neutral",
                channel: options.channel,
                messageCount: options.messageCount.toString(),
                tone: companyContext.tone,
                previousMessages: messageContext.previousMessages
                    .map((msg) => `${msg.sender}: ${msg.content}`)
                    .join("\n"),
                research_website:
                    options.researchWebsite ||
                    perplexityContext.companyWebsite ||
                    "",
                calendly_url: options.calendlyUrl || "",
                channel_instructions: this.getChannelInstructions(
                    options.channel,
                    isInterested,
                    options.calendlyUrl,
                ),
                channel_terminology:
                    options.channel === "linkedin"
                        ? "Use 'messages' not 'emails'. Say 'reach out' or 'connect' instead of 'email you'."
                        : "Use 'emails' when referring to communications. Say 'email you' when appropriate.",
                is_interested: isInterested,
                is_explicit_call_request: isExplicitCall,
                has_questions: hasQuestions,
                is_pure_call_request: isPureCall,
                // Template variables for consistent formatting
                senderName: options.senderInfo.name || "Sales Representative",
                campaign_type: companyContext.campaign_type || "outreach",
            };

            // For competitive questions, add special research instructions
            if (
                isCompetitive &&
                (options.researchWebsite || perplexityContext.companyWebsite)
            ) {
                const competitorName = this.extractCompetitorName(message);
                const competitivePrompt = this.buildCompetitiveResearchPrompt(
                    message,
                    companyContext,
                    messageContext,
                    options.researchWebsite ||
                        perplexityContext.companyWebsite ||
                        "",
                    options.calendlyUrl,
                    isInterested,
                );

                // Override the message with enhanced research instructions
                promptData.message = competitivePrompt;
                promptData.competitor_name = competitorName;
                promptData.response_style =
                    "- Research both companies thoroughly to provide objective, consultative comparison";
                promptData.context_rule =
                    "- Use extensive web research to understand both solutions and provide honest, value-focused differentiation";
            }

            // Construct sections based on context type
            if (companyContext.is_freeform && companyContext.freeform_context) {
                promptData.freeform_section = `Freeform Campaign Context:
- Context: ${companyContext.freeform_context.context_description}
- Target Audience: ${companyContext.freeform_context.target_audience}
- Sample Subject: ${companyContext.freeform_context.sample_subject}
- Sample Body: ${companyContext.freeform_context.sample_body}`;
                promptData.standard_section = "";

                if (!isCompetitive) {
                    promptData.response_style =
                        "- Follow the style and context of the sample messages";
                    promptData.context_rule =
                        "- Stay within the provided campaign context";
                }
            } else {
                promptData.freeform_section = "";

                // Build comprehensive company and campaign context
                let standardSection = `COMPANY PROFILE:
- Company Name: ${companyContext.name}
- Industry: ${companyContext.industry}
- Website: ${promptData.research_website}
- Communication Tone: ${companyContext.tone}
- Key Value Propositions: ${companyContext.valueProps.length > 0 ? companyContext.valueProps.join(" | ") : "Not specified"}`;

                // Add campaign type context
                if (companyContext.campaign_type) {
                    standardSection += `\n- Campaign Type: ${companyContext.campaign_type}`;
                }

                // Add seller persona context if available
                if (companyContext.seller_persona) {
                    standardSection += `\n\nSALES REPRESENTATIVE:
- Name: ${companyContext.seller_persona.name || "Sales Representative"}
- Title: ${companyContext.seller_persona.title || "Sales Professional"}`;
                    if (companyContext.seller_persona.linkedin_url) {
                        standardSection += `\n- LinkedIn: ${companyContext.seller_persona.linkedin_url}`;
                    }
                }

                // Enhanced campaign offers section
                if (
                    companyContext.campaign_offer &&
                    companyContext.campaign_offer.length > 0
                ) {
                    standardSection += "\n\nCampaign Offers:";
                    companyContext.campaign_offer.forEach((offer, index) => {
                        const personaText =
                            offer.buyer_personas
                                ?.map(
                                    (persona) =>
                                        `${persona.persona_name}: ${persona.job_titles.join(", ")}\n` +
                                        `Challenges: ${persona.challenges.join(", ")}\n` +
                                        `Solutions: ${persona.solutions.join(", ")}\n` +
                                        `Offers: ${persona.tantalizing_offers.join(", ")}`,
                                )
                                .join("\n\n") || "";

                        standardSection += `\nOffer ${index + 1}:
- Details: ${offer.details || ""}
- Benefits: ${offer.benefits || ""}
- Social Proof: ${offer.social_proof || ""}
- CTA: ${offer.cta_text || ""} (${offer.cta_url || ""})
- Buyer Personas: ${personaText}`;
                    });
                }
                promptData.standard_section = standardSection;

                if (!isCompetitive) {
                    promptData.response_style =
                        "- Leverage company profile, campaign offers, and buyer personas for personalized responses";
                    promptData.context_rule =
                        "- Use specific campaign context and persona insights to address prospect's likely challenges and interests";
                }
            }

            // Use higher timeout for competitive questions that require research
            const timeout = isCompetitive ? 180_000 : 120_000;

            const response = await this.perplexityPrompt({
                promptTemplate: prompt,
                data: promptData,
                schema: responseSchema,
                timeout,
                options: {
                    temperature: isCompetitive ? 0.1 : 0.3, // Lower temperature for more factual responses
                    maxTokens: isCompetitive ? 1000 : 800, // More tokens for detailed competitive responses
                },
            });

            // Auto-set nextAction to "done" if response contains actual Calendly URL or booking link
            let finalNextAction = response.data.nextAction;
            const responseText = response.data.text.toLowerCase();

            // Only detect actual URLs or specific booking phrases, not just mentions of demo/meeting
            const hasActualBookingLink =
                /https?:\/\/[^\s]+/i.test(responseText) || // Contains actual URL
                /calendly[:\s]/i.test(responseText) || // Contains "calendly:" or "calendly "
                /here'?s my calendly/i.test(responseText) || // "Here's my Calendly"
                /my calendar/i.test(responseText) || // "my calendar"
                /book.*time.*works.*you/i.test(responseText) || // "book a time that works for you"
                /schedule.*call.*convenience/i.test(responseText); // "schedule a call at your convenience"

            if (hasActualBookingLink) {
                finalNextAction = "done";
            }

            return {
                message: {
                    text: response.data.text.trim(),
                    html: response.data.html.trim(),
                },
                nextAction: finalNextAction,
                metadata: {
                    sentiment: response.data.sentiment,
                    citations: response.citations,
                    isCompetitiveQuestion: isCompetitive,
                    isInterestedProspect: isInterested,
                },
            };
        } catch (error) {
            console.error("Error generating response with Perplexity:", error);
            throw new Error("Failed to generate response");
        }
    }
}
