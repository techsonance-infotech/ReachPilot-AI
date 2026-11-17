import React from "react";
import { AlertCircle } from "lucide-react";
import { Button } from "@/client/components/ui/button";
import { useCampaignCreationContext } from "@/client/components/campaigns/campaign-creation/CampaignCreationContext";
import { useQueryClient } from "@tanstack/react-query";

// Define a proper interface for the metadata
interface AccountFitAnalysisMetadata {
  perplexityError?: string;
  researchAgentError?: string;
  status: string;
  companies: unknown[];
}

export function AccountSearchAnalysisError() {
  const {
    data: { campaign },
    mutations: { generateAccountFitAnalysis },
    state: {
      /* isViewOnly is unused */
    },
  } = useCampaignCreationContext();

  const queryClient = useQueryClient();

  // Extract the error message if available
  const errorMessage = React.useMemo(() => {
    // Use the defined interface instead of 'any' type
    const metadata = campaign.metadata.wizard.steps
      .accountFitAnalysis as AccountFitAnalysisMetadata;

    let message = "";

    if (metadata.perplexityError) {
      message = metadata.perplexityError;
    } else if (metadata.researchAgentError) {
      message = metadata.researchAgentError;
    } else {
      return "We encountered an error while searching for similar companies. Our team has been notified.";
    }

    // Try to clean up JSON strings if present
    if (message.includes("{") && message.includes("}")) {
      try {
        // Extract JSON part if it's part of a larger message
        const jsonMatch = message.match(/\{.*\}/);
        if (jsonMatch) {
          const jsonPart = JSON.parse(jsonMatch[0]);
          if (jsonPart.message) {
            return message.replace(jsonMatch[0], jsonPart.message);
          }
        }
      } catch (_error) {
        // If JSON parsing fails, just use the original message
      }
    }

    return message;
  }, [campaign.metadata.wizard.steps.accountFitAnalysis]);

  // Create a properly typed interface for the function parameters
  interface GenerateAnalysisParams {
    lookAlikeCompanies: unknown[];
    companiesToAnalyze: number;
    company_profile: unknown;
    signals: unknown[];
    promptInstructions: {
      avoidSourceCompanies: boolean;
      avoidExcludedCompanies: boolean;
      sourceCompanies: unknown[];
    };
  }

  // Function to retry the account search
  const handleRetry = async () => {
    if (campaign.account_fit_analysis) {
      try {
        // Use the typed interface
        await (
          generateAccountFitAnalysis as (
            params: GenerateAnalysisParams,
          ) => Promise<void>
        )({
          lookAlikeCompanies: campaign.account_fit_analysis.lookAlikeCompanies,
          companiesToAnalyze: campaign.account_fit_analysis.companiesToAnalyze,
          company_profile: campaign.account_fit_analysis.company_profile,
          signals: campaign.account_fit_analysis.signals || [],
          // Include the instructions as used in AccountSearchAnalysisStep
          promptInstructions: {
            avoidSourceCompanies: true,
            avoidExcludedCompanies: true,
            sourceCompanies: campaign.account_fit_analysis.lookAlikeCompanies,
          },
        });

        // Invalidate the subscription query to refresh the credits display
        queryClient.invalidateQueries({
          queryKey: ["subscription", "current"],
        });
      } catch (_error) {
        // Error handling without console.error
      }
    }
  };

  return (
    <div className="relative isolate flex min-h-[500px] flex-col items-center justify-center rounded-lg border border-red-800/20 bg-gradient-to-br from-zinc-900/95 via-zinc-800/80 to-zinc-900/90 p-8 shadow-lg shadow-black/30 backdrop-blur-[10px]">
      <div className="pointer-events-none absolute inset-0 rounded-lg bg-gradient-to-t from-transparent via-red-950/5 to-red-900/5 opacity-70"></div>

      <div className="relative z-10 mb-6 flex flex-col items-center">
        <div className="relative mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-red-950/40 shadow-inner shadow-red-950/60">
          <AlertCircle className="h-10 w-10 text-red-400" />
        </div>

        <h3 className="mb-3 text-center text-2xl font-medium text-white">
          Something Went Wrong
        </h3>

        <div className="mb-6 max-w-md text-center text-zinc-400">
          <p className="mb-3">{errorMessage}</p>

          {errorMessage.includes("Perplexity API") && (
            <p className="text-sm text-zinc-500">
              The account search service is currently experiencing issues.
              Please try again later.
            </p>
          )}
        </div>

        <Button
          onClick={handleRetry}
          variant="outline"
          size="sm"
          className="mt-4 border-red-700/30 bg-red-900/20 text-red-300 hover:border-red-600/30 hover:bg-red-800/30">
          Try Again
        </Button>
      </div>
    </div>
  );
}
