import React from "react";
import {
  User,
  Building2,
  TrendingUp,
  Users,
  Newspaper,
  Search,
  ExternalLink,
  CheckCircle,
  AlertTriangle,
  MinusCircle,
} from "lucide-react";

interface ResearchInsightsDisplayProps {
  researchData?: {
    best_insight?: string;
    insight_type?:
      | "person_achievement"
      | "company_news"
      | "timing_opportunity"
      | "hiring_growth"
      | "media_coverage"
      | "industry_trend"
      | "none_found";
    email_opener?: string;
    confidence_level?: "high" | "medium" | "low";
    source_link?: string;
    citations?: string[];
  };
  researchDisabled?: boolean;
  className?: string;
}

const INSIGHT_TYPE_CONFIG = {
  person_achievement: {
    label: "Person Achievement",
    icon: User,
    color: "text-blue-500 bg-blue-50 border-blue-200",
    description: "Recent personal accomplishments or activities",
  },
  company_news: {
    label: "Company News",
    icon: Building2,
    color: "text-green-500 bg-green-50 border-green-200",
    description: "Recent company announcements or developments",
  },
  timing_opportunity: {
    label: "Timing Opportunity",
    icon: TrendingUp,
    color: "text-purple-500 bg-purple-50 border-purple-200",
    description: "Good timing based on recent events",
  },
  hiring_growth: {
    label: "Hiring & Growth",
    icon: Users,
    color: "text-orange-500 bg-orange-50 border-orange-200",
    description: "Active recruitment or team expansion",
  },
  media_coverage: {
    label: "Media Coverage",
    icon: Newspaper,
    color: "text-indigo-500 bg-indigo-50 border-indigo-200",
    description: "Recent media mentions or coverage",
  },
  industry_trend: {
    label: "Industry Trend",
    icon: TrendingUp,
    color: "text-teal-500 bg-teal-50 border-teal-200",
    description: "Relevant industry trends or market insights",
  },
  none_found: {
    label: "No Research",
    icon: Search,
    color: "text-gray-500 bg-gray-50 border-gray-200",
    description: "No recent insights found",
  },
};

const CONFIDENCE_CONFIG = {
  high: {
    label: "High Confidence",
    icon: CheckCircle,
    color: "text-green-600",
    bgColor: "bg-green-100",
    description: "Verified with specific sources and dates",
  },
  medium: {
    label: "Medium Confidence",
    icon: AlertTriangle,
    color: "text-yellow-600",
    bgColor: "bg-yellow-100",
    description: "Relevant but less specific findings",
  },
  low: {
    label: "Low Confidence",
    icon: MinusCircle,
    color: "text-red-600",
    bgColor: "bg-red-100",
    description: "Generic or uncertain information",
  },
};

export function ResearchInsightsDisplay({
  researchData,
  researchDisabled = false,
  className = "",
}: ResearchInsightsDisplayProps) {
  // Show research disabled message
  if (researchDisabled) {
    return (
      <div
        className={`rounded-lg border border-dashed border-orange-300 bg-gray-50 p-3 ${className}`}>
        <div className="flex items-center gap-2 text-gray-500">
          <AlertTriangle className="h-4 w-4" />
          <span className="text-sm font-medium">
            Research intentionally disabled
          </span>
        </div>
        <p className="mt-1 text-xs text-gray-400">
          This test intentionally runs without deep research to ensure a fair
          A/B comparison.
        </p>
      </div>
    );
  }

  if (
    !researchData ||
    researchData.insight_type === "none_found" ||
    !researchData.best_insight
  ) {
    return (
      <div
        className={`rounded-lg border border-dashed border-gray-300 bg-gray-50 p-3 ${className}`}>
        <div className="flex items-center gap-2 text-gray-500">
          <Search className="h-4 w-4" />
          <span className="text-sm font-medium">No Research Insights</span>
        </div>
        <p className="mt-1 text-xs text-gray-400">
          Deep research was either disabled or no insights were found for this
          lead.
        </p>
      </div>
    );
  }

  const insightType = researchData.insight_type || "none_found";
  const confidenceLevel = researchData.confidence_level || "low";
  const citations = researchData.citations || [];

  const insightConfig = INSIGHT_TYPE_CONFIG[insightType];
  const confidenceConfig = CONFIDENCE_CONFIG[confidenceLevel];
  const IconComponent = insightConfig.icon;
  const ConfidenceIcon = confidenceConfig.icon;

  return (
    <div className={`rounded-lg border bg-white p-3 ${className}`}>
      {/* Header with insight type and confidence */}
      <div className="mb-2 flex items-center justify-between">
        <div
          className={`flex items-center gap-2 rounded-md border px-2 py-1 ${insightConfig.color}`}>
          <IconComponent className="h-3 w-3" />
          <span className="text-xs font-medium">{insightConfig.label}</span>
        </div>

        <div
          className={`flex items-center gap-1 rounded px-2 py-1 ${confidenceConfig.bgColor}`}>
          <ConfidenceIcon className={`h-3 w-3 ${confidenceConfig.color}`} />
          <span className={`text-xs font-medium ${confidenceConfig.color}`}>
            {confidenceConfig.label}
          </span>
        </div>
      </div>

      {/* Research insight content */}
      <div className="mb-2">
        <p className="text-xs leading-relaxed text-gray-700">
          {researchData.best_insight}
        </p>
      </div>

      {/* Email opener if different from insight */}
      {researchData.email_opener &&
        researchData.email_opener !== researchData.best_insight && (
          <div className="mb-2 rounded border border-blue-200 bg-blue-50 p-2">
            <p className="mb-1 text-xs font-medium text-blue-900">
              Suggested Email Opener (may not be used if not relevant):
            </p>
            <p className="text-xs leading-relaxed text-blue-800">
              "{researchData.email_opener}"
            </p>
          </div>
        )}

      {/* Source Link and Citations */}
      {(researchData.source_link || citations.length > 0) && (
        <div className="mt-2 border-t border-gray-200 pt-2">
          <p className="mb-1 text-xs font-medium text-gray-600">
            Sources ({(researchData.source_link ? 1 : 0) + citations.length}):
          </p>
          <div className="flex flex-wrap gap-1">
            {/* Primary source link */}
            {researchData.source_link && (
              <a
                href={researchData.source_link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded bg-blue-100 px-2 py-1 text-xs font-medium text-blue-600 transition-colors hover:bg-blue-200 hover:text-blue-800">
                <ExternalLink className="h-2.5 w-2.5" />
                Primary Source
              </a>
            )}

            {/* Additional citations */}
            {citations.slice(0, 3).map((citation, index) => {
              const domain = citation.replace(/^https?:\/\//, "").split("/")[0];
              return (
                <a
                  key={index}
                  href={citation}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded bg-gray-100 px-2 py-1 text-xs text-gray-600 transition-colors hover:bg-gray-200 hover:text-gray-800">
                  <ExternalLink className="h-2.5 w-2.5" />
                  {domain}
                </a>
              );
            })}
            {citations.length > 3 && (
              <span className="text-xs text-gray-500">
                +{citations.length - 3} more
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
