import { GenerateEmailOptions } from "../../models/emails/generate-email";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { z } from "zod";
import perplexityPrompt from "../../services/perplexity";

export interface ResearchInput {
    context: GenerateEmailOptions;
    campaignId?: string; // Add campaignId for caching
}

export interface ResearchOutput {
    best_insight: string;
    insight_type:
        | "person_achievement"
        | "company_news"
        | "timing_opportunity"
        | "hiring_growth"
        | "media_coverage"
        | "industry_trend"
        | "none_found";
    email_opener: string;
    confidence_level: "high" | "medium" | "low";
    source_link?: string;
    citations?: string[];
    cached_at?: string; // Add timestamp for cache validation
}

// Simple in-memory cache for research results
const researchCache = new Map<string, ResearchOutput>();

// Cache duration in milliseconds (2 hours)
const CACHE_DURATION = 2 * 60 * 60 * 1000;

function generateCacheKey(
    personName: string,
    companyName: string,
    campaignOffer: string,
): string {
    // Create a consistent cache key based on person, company, and campaign context
    const key = `${personName.toLowerCase().trim()}_${companyName.toLowerCase().trim()}_${campaignOffer.toLowerCase().trim()}`;
    // Replace spaces and special characters with underscores
    return key.replace(/[^a-z0-9]/g, "_");
}

function isCacheValid(cachedResult: ResearchOutput): boolean {
    if (!cachedResult.cached_at) return false;

    const cacheTime = new Date(cachedResult.cached_at).getTime();
    const currentTime = Date.now();

    return currentTime - cacheTime < CACHE_DURATION;
}

const researchSchema = z.object({
    best_insight: z
        .string()
        .describe(
            "The single most relevant and timely insight to use as an email opener or icebreaker",
        ),
    insight_type: z
        .enum([
            "person_achievement",
            "company_news",
            "timing_opportunity",
            "hiring_growth",
            "media_coverage",
            "industry_trend",
            "none_found",
        ])
        .describe("Type of insight found"),
    email_opener: z
        .string()
        .describe(
            "A natural, conversational way to reference this insight. NEVER use phrases like 'I've been impressed', 'I saw that', 'I noticed', 'I researched', 'Looking at', or em dashes (—). Sound like a normal person having a conversation, not a bot. Example: 'Your work on community technology initiatives during the wildfires really shows your leadership focus.' NOT: 'I've been impressed by your work on community technology—your leadership really stands out.'",
        ),
    confidence_level: z
        .enum(["high", "medium", "low"])
        .describe("Confidence in the accuracy and relevance of this insight"),
    source_link: z
        .string()
        .optional()
        .describe("URL to the source of this information"),
});

function extractDomainFromEmail(email: string): string | null {
    if (!email) return null;
    const match = email.match(/@(.+)$/);
    return match ? match[1] : null;
}

function getCompanyDomain(context: GenerateEmailOptions): string | null {
    // Priority 1: Organization primary domain
    if (context.lead.organization?.primary_domain) {
        return context.lead.organization.primary_domain;
    }

    // Priority 2: Organization website URL
    if (context.lead.organization?.website_url) {
        try {
            const url = new URL(context.lead.organization.website_url);
            return url.hostname;
        } catch (e) {
            // Invalid URL, continue
        }
    }

    // Priority 3: Extract from lead's email
    if (context.lead.email) {
        return extractDomainFromEmail(context.lead.email);
    }

    return null;
}

export async function researchRecipientAndCompany(
    input: ResearchInput,
): Promise<ResearchOutput> {
    const context = input.context;

    // Get person name using the same logic as toName function
    const personName =
        context.lead.name ||
        (context.lead.first_name && context.lead.last_name
            ? `${context.lead.first_name} ${context.lead.last_name}`
            : context.lead.first_name || "");

    // Get PROSPECT's company name (not seller's company!)
    const prospectCompanyName =
        context.lead.company_name || context.lead.organization?.name || "";

    const campaignOffer =
        context.company.campaign_offer?.offer || "our solution";

    // Skip research if no person or company name
    if (!personName || !prospectCompanyName) {
        return {
            best_insight: "",
            insight_type: "none_found" as const,
            email_opener: "",
            confidence_level: "low" as const,
            source_link: undefined,
        };
    }

    // Check cache first
    const cacheKey = generateCacheKey(
        personName,
        prospectCompanyName,
        campaignOffer,
    );

    const cachedResult = researchCache.get(cacheKey);
    if (cachedResult && isCacheValid(cachedResult)) {
        return cachedResult;
    }

    try {
        // Simplified prompt based on successful Perplexity format
        const researchPrompt = ChatPromptTemplate.fromMessages([
            {
                role: "system",
                content: `CRITICAL: NO HALLUCINATION OR FABRICATION
NEVER make up facts, statistics, or information not found in your research
NEVER invent company news, achievements, or partnerships that don't exist
NEVER create false information about people, their roles, or activities
NEVER mention specific events, dates, or details unless verified through actual sources
If you cannot find specific information, return "none_found" rather than making up details
ONLY use information explicitly found through your research sources
When in doubt, be honest about limited information rather than fabricating

You are a sales research assistant. Your job is to find specific, factual, and recent information about a person or company that can be used for personalized sales outreach.

Search thoroughly using multiple sources including news articles, press releases, podcasts, webinars, event participation, technical forums, social media profiles, and company websites.

If direct information is limited, include relevant industry trends, notable client projects, partnerships, or technology initiatives.

Focus Areas:
- Recent company news, funding, partnerships, or product launches
- Leadership background, achievements, or recent activities  
- Company growth, hiring, or expansion
- Industry recognition, awards, or media coverage
- Technical expertise or projects relevant to the campaign offer
- Technology challenges that align with our solution
- Conference presentations, thought leadership, or community involvement

CRITICAL EMAIL OPENER RULES:
NEVER use these phrases (they sound robotic and creepy):
- "I've been impressed" / "I'm impressed" 
- "I saw that" / "I noticed that" / "I found that"
- "I researched" / "Looking at your profile"
- "Your leadership really stands out" 
- Em dashes (—) anywhere in the opener

Instead, sound like a normal person having a conversation:
 GOOD: "Your work on community technology initiatives during the wildfires shows real leadership."
 GOOD: "The way you've kept Maui Now connected during challenging times speaks to your tech expertise."
 GOOD: "Your community-focused approach at Maui Now caught my attention."

 BAD: "I've been impressed by how you've used technology to keep the Maui community connected—your leadership at Maui Now really stands out."
 BAD: "I noticed your work on community initiatives."
 BAD: "Looking at your background, I saw that you've been focused on technology solutions."

Response Format:
- best_insight: The most compelling piece of information you found
- insight_type: Choose from "person_achievement", "company_news", "timing_opportunity", "hiring_growth", "media_coverage", "industry_trend", or "none_found"
- email_opener: A natural conversation starter that references the insight WITHOUT using any of the forbidden phrases above
- confidence_level: "high", "medium", or "low"
- source_link: Direct URL to the source for verification

If no relevant information is found, return "none_found" for best_insight.`,
            },
            {
                role: "user",
                content: `Find research insights for sales outreach:

Person: {person_name}
Title: {person_title}  
Company: {company_name}

Campaign Context: {campaign_offer}

Please search thoroughly and return the most compelling information about this person or company for a personalized icebreaker.`,
            },
        ]);

        const requestData = {
            person_name: personName,
            person_title: context.lead.title || "executive",
            company_name: prospectCompanyName,
            campaign_offer: campaignOffer,
            campaign_benefits: context.company.campaign_offer?.benefits || "",
        };

        const response = await perplexityPrompt({
            promptTemplate: researchPrompt,
            data: requestData,
            schema: researchSchema,
            options: {
                temperature: 0.1, // Lower temperature to reduce hallucinations
                max_tokens: 800,
                return_citations: true,
                search_recency_filter: "month",
            },
            debug: false,
        });

        // Prepare the result with cache timestamp
        const result: ResearchOutput = {
            best_insight: response.data.best_insight || "",
            insight_type: response.data.insight_type || "none_found",
            email_opener: response.data.email_opener || "",
            confidence_level: response.data.confidence_level || "low",
            source_link: response.data.source_link,
            citations: response.citations,
            cached_at: new Date().toISOString(),
        };

        // Cache the result for future use
        researchCache.set(cacheKey, result);

        return result;
    } catch (error) {
        return {
            best_insight: "",
            insight_type: "none_found" as const,
            email_opener: "",
            confidence_level: "low" as const,
            source_link: undefined,
        };
    }
}

// Export cache management functions for debugging/maintenance
export function clearResearchCache(): void {
    researchCache.clear();
}

export function getCacheStats(): { size: number; keys: string[] } {
    return {
        size: researchCache.size,
        keys: Array.from(researchCache.keys()),
    };
}
