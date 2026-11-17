import { cn } from "@/client/utils/cn";
import React, { HTMLAttributes, useEffect, useRef, useState } from "react";
import { Check, Loader2 } from "lucide-react";
import "./ProgressLoader.css";

/**
 * New version of the progress loader component.
 * This component will eventually replace the old version located at `@/client/components/common/ProgressLoaderWithSteps.tsx`
 * Currently in transition - some parts of the application still use the old component.
 */
const defaultSteps = [
  {
    title: "Fetching company information",
    description: "Analyzing your website and extracting key information",
    loadingText: "Analyzing website content and structure...",
  },
  {
    title: "Generating buyer personas",
    description: "Creating audience profiles based on your target market",
    loadingText: "Identifying key customer segments and pain points...",
  },
  {
    title: "Finding ideal prospects",
    description: "Finding potential leads matching your buyer personas",
    loadingText: "Searching our database for matching prospects...",
  },
  {
    title: "Enriching lead data",
    description:
      "Adding contact details and additional information to your leads",
    loadingText: "Adding contact information and company details...",
  },
  {
    title: "Finalizing campaign",
    description: "Creating email sequence and campaign offers",
    loadingText: "Creating personalized email templates and sequences...",
  },
];

const freeformSteps = [
  {
    title: "Processing campaign context",
    description: "Analyzing your campaign context and target audience",
    loadingText: "Understanding your campaign goals and target market...",
  },
  {
    title: "Finding ideal prospects",
    description: "Finding potential leads matching your target audience",
    loadingText: "Searching our database for matching prospects...",
  },
  {
    title: "Enriching lead data",
    description:
      "Adding contact details and additional information to your leads",
    loadingText: "Adding contact information and company details...",
  },
  {
    title: "Finalizing campaign",
    description: "Creating email sequence and campaign offers",
    loadingText: "Creating personalized email templates and sequences...",
  },
];

type CampaignLoaderProps = {
  loadingText?: string;
  description?: string;
  steps?: ProgressStep[];
  minTimeBetweenSteps?: number;
  maxTimeBetweenSteps?: number;
  pauseProgress?: boolean;
  isFreeform?: boolean;
} & HTMLAttributes<HTMLDivElement>;

// Fake loader with steps
// Ticks in random intervals
export function ProgressLoaderWithSteps({
  loadingText = "Generating campaign...",
  description,
  steps,
  minTimeBetweenSteps = 3000,
  maxTimeBetweenSteps = 5000,
  pauseProgress = false,
  className,
  isFreeform = false,
  ...props
}: CampaignLoaderProps) {
  // Use provided steps or default based on campaign type
  const finalSteps = steps || (isFreeform ? freeformSteps : defaultSteps);

  // Set description based on campaign type if not provided
  const finalDescription =
    description ||
    (isFreeform
      ? "Please wait while we analyze your campaign context and create a personalized campaign."
      : "Please wait while we analyze your information and create a personalized campaign.");

  const [step, setStep] = useState(0);

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  useEffect(() => {
    if (pauseProgress) {
      return;
    }

    const getRandomDelay = () => {
      return (
        Math.floor(
          Math.random() * (maxTimeBetweenSteps - minTimeBetweenSteps),
        ) + minTimeBetweenSteps
      );
    };

    const incrementCount = () => {
      setStep((prevCount) => {
        const newCount = prevCount + 1;

        if (prevCount > finalSteps.length - 2) {
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
          }
          return prevCount;
        }
        return newCount;
      });
    };

    intervalRef.current = setInterval(incrementCount, getRandomDelay());

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [
    finalSteps.length,
    maxTimeBetweenSteps,
    minTimeBetweenSteps,
    pauseProgress,
  ]);

  return (
    <div
      className={cn("mx-auto max-w-2xl pt-10 text-center", className)}
      {...props}>
      <div className="header-container">
        <h2 className="header-title">{loadingText}</h2>
        <p className="header-subtitle">{finalDescription}</p>
      </div>
      <ProgressSteps steps={finalSteps} currentStep={step} />
    </div>
  );
}

type ProgressStep = {
  title: string;
  description: string;
  loadingText?: string;
};

type ProgressStepsProps = {
  steps: ProgressStep[];
  currentStep: number;
} & HTMLAttributes<HTMLDivElement>;

function ProgressSteps({ steps, currentStep, ...props }: ProgressStepsProps) {
  return (
    <div className="card-enhanced w-full" {...props}>
      <div className="relative z-10 p-12">
        {steps.map((step, index) => (
          <GenerationStep
            key={index}
            title={step.title}
            description={step.description}
            loadingText={step.loadingText}
            isActive={index === currentStep}
            isComplete={index < currentStep}
            step={index + 1}
            isLast={index === steps.length - 1}
          />
        ))}
      </div>
    </div>
  );
}

interface GenerationStepProps {
  title: string;
  description: string;
  loadingText?: string;
  isActive: boolean;
  isComplete: boolean;
  isLast?: boolean;
  step: number;
}

function GenerationStep({
  title,
  description,
  loadingText,
  isActive,
  isComplete,
  isLast = false,
  step,
}: GenerationStepProps) {
  const stepNumberClasses = cn("step-number", {
    active: isActive,
    complete: isComplete,
  });

  const generationStepClasses = cn("generation-step", {
    active: isActive,
    complete: isComplete,
  });

  return (
    <div className={generationStepClasses}>
      <div className={stepNumberClasses}>
        {isComplete ? (
          <Check className="h-4 w-4 text-black" />
        ) : isActive ? (
          <Loader2 className="h-4 w-4 animate-spin text-white" />
        ) : (
          <span className="text-xs font-medium">{step}</span>
        )}
      </div>

      {!isLast && (
        <div className="progress-line">
          <div className="progress-fill"></div>
        </div>
      )}

      <div className="step-content">
        <h3 className="step-title">{title}</h3>
        <p className="step-description">{description}</p>

        {isActive && (
          <div className="active-indicator">
            <div className="flex items-center">
              <div className="progress-dot"></div>
              {loadingText && (
                <p className="text-sm font-light text-zinc-300">
                  {loadingText}
                </p>
              )}
            </div>

            <div className="progress-bar mt-3"></div>
          </div>
        )}
      </div>
    </div>
  );
}
