"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { useQuery } from "@tanstack/react-query";
import { companyDetailApi } from "@/client/api/query-keys/companyDetail";
import { sellerPersonaApi } from "@/client/api/query-keys/sellerPersona";
import { mailboxApi } from "@/client/api/query-keys/mailbox";
import { linkedAccountApi } from "@/client/api/query-keys/linkedinAccounts";
import { workspaceApi } from "@/client/api/query-keys/workspace";

import { useRouter } from "next/navigation";

interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  ignored?: boolean;
  path?: string;
}

interface OnboardingContextType {
  steps: OnboardingStep[];
  currentStep: string | null;
  isSetupComplete: boolean;
  shouldShowOnboarding: boolean;
  isBarExpanded: boolean;
  setBarExpanded: (expanded: boolean) => void;
  markStepCompleted: (stepId: string) => void;
  goToStep: (stepId: string) => void;
  refreshOnboardingStatus: () => void;
  completedCount: number;
  totalCount: number;
  progressPercentage: number;
  setSteps: (
    steps: OnboardingStep[] | ((prev: OnboardingStep[]) => OnboardingStep[]),
  ) => void;
  currentWorkspace: {
    id: string;
    name: string;
    skipped_onboarding_steps: string[];
  } | null;
}

const OnboardingContext = createContext<OnboardingContextType | undefined>(
  undefined,
);

export function useOnboarding() {
  const context = useContext(OnboardingContext);
  if (!context) {
    throw new Error("useOnboarding must be used within OnboardingProvider");
  }
  return context;
}

interface OnboardingProviderProps {
  children: React.ReactNode;
}

export function OnboardingProvider({ children }: OnboardingProviderProps) {
  const [isBarExpanded, setBarExpanded] = useState(false);
  const [currentStep, setCurrentStep] = useState<string | null>(null);

  const router = useRouter();

  // Determine if we need to keep checking for onboarding completion
  const [isSetupComplete, setIsSetupComplete] = useState(false);
  const [hasInitiallyCalculated, setHasInitiallyCalculated] = useState(false);

  // Fetch current state - no polling, but allow mutations to invalidate and update
  const { data: companyDetail, isLoading: isCompanyLoading } = useQuery({
    ...companyDetailApi.single,
    staleTime: 5 * 60 * 1000, // 5 minutes - reasonable cache but allows updates
    refetchInterval: false, // Never poll
    refetchOnWindowFocus: false, // Don't refetch on focus
  });
  const { data: sellerPersonas, isLoading: isPersonasLoading } = useQuery({
    ...sellerPersonaApi.all,
    staleTime: 5 * 60 * 1000, // 5 minutes - reasonable cache but allows updates
    refetchInterval: false, // Never poll
    refetchOnWindowFocus: false, // Don't refetch on focus
  });
  const { data: mailboxes, isLoading: isMailboxesLoading } = useQuery({
    ...mailboxApi.all,
    staleTime: 5 * 60 * 1000, // 5 minutes - reasonable cache but allows updates
    refetchInterval: false, // Never poll
    refetchOnWindowFocus: false, // Don't refetch on focus
  });
  const { data: linkedinAccounts, isLoading: isLinkedinLoading } = useQuery({
    ...linkedAccountApi.all,
    staleTime: 5 * 60 * 1000, // 5 minutes - reasonable cache but allows updates
    refetchInterval: false, // Never poll
    refetchOnWindowFocus: false, // Don't refetch on focus
  });

  // Fetch current workspace to get skipped onboarding steps
  const { data: currentWorkspace, isLoading: isWorkspaceLoading } = useQuery(
    workspaceApi.current,
  );

  const isLoading =
    isCompanyLoading ||
    isPersonasLoading ||
    isMailboxesLoading ||
    isLinkedinLoading ||
    isWorkspaceLoading;

  // Define onboarding steps
  const [steps, setSteps] = useState<OnboardingStep[]>([
    {
      id: "company",
      title: "Add your company information",
      description: "Settings > Company tab",
      completed: false,
      path: "/settings/company",
    },
    {
      id: "mailboxes",
      title: "Set up mailboxes",
      description: "Connect your email accounts",
      completed: false,
      ignored: false,
      path: "/mailboxes/add",
    },
    {
      id: "linkedin-setup",
      title: "LinkedIn setup",
      description: "Connect LinkedIn for social outreach campaigns",
      completed: false,
      path: "/settings/linkedin",
    },
    {
      id: "sender-persona",
      title: "Create and connect sender persona",
      description:
        "Set up your outreach identity and then connect your mailboxes and linkedin accounts to that identity",
      completed: false,
      path: "/settings/sender-persona",
    },
  ]);

  // Update step completion based on fetched data
  useEffect(() => {
    if (isLoading) {
      return;
    }

    // Get skipped steps from database
    const dbSkippedSteps = currentWorkspace?.skipped_onboarding_steps || [];

    setSteps((prev) =>
      prev.map((step) => {
        // First, check if step is skipped in database
        const isSkippedInDb = dbSkippedSteps.includes(step.id);

        // Update ignored state based on database
        const updatedStep = { ...step, ignored: isSkippedInDb };

        switch (step.id) {
          case "company":
            return { ...updatedStep, completed: !!companyDetail };
          case "mailboxes":
            return {
              ...updatedStep,
              completed: !!(mailboxes && mailboxes.length > 0),
            };
          case "sender-persona":
            // Complete when personas exist AND at least one persona has connected mailboxes
            // This combines both persona creation and mailbox connection requirements

            // Check if personas exist
            const hasPersonas = sellerPersonas && sellerPersonas.length > 0;

            if (!hasPersonas) {
              return { ...updatedStep, completed: false };
            }

            // Check if mailboxes are ignored
            const isMailboxesIgnored = dbSkippedSteps.includes("mailboxes");

            // Check if LinkedIn is completed
            const isLinkedInCompleted =
              linkedinAccounts && linkedinAccounts.length > 0;

            // Check if personas have connected mailboxes
            const hasConnectedMailboxes = !sellerPersonas.every(
              (persona) => (persona.mailboxes || []).length === 0,
            );

            // Check if personas have connected LinkedIn accounts
            const hasConnectedLinkedIn = !sellerPersonas.every(
              (persona) => (persona.linkedin_accounts || []).length === 0,
            );

            const isCompleted =
              hasConnectedMailboxes ||
              (isMailboxesIgnored &&
                isLinkedInCompleted &&
                hasConnectedLinkedIn);

            return { ...updatedStep, completed: !!isCompleted };
          case "linkedin-setup":
            // LinkedIn is optional, but mark as completed when LinkedIn accounts are connected
            // Check for LinkedIn accounts in our database (more reliable than external service)
            const hasLinkedInAccounts =
              linkedinAccounts && linkedinAccounts.length > 0;
            return {
              ...updatedStep,
              completed: !!hasLinkedInAccounts,
            };
          default:
            return updatedStep;
        }
      }),
    );

    // Mark that we've done the initial calculation
    setHasInitiallyCalculated(true);
  }, [
    companyDetail,
    sellerPersonas,
    mailboxes,
    linkedinAccounts,
    currentWorkspace,
    isLoading,
  ]);

  // Determine current step (first incomplete step)
  useEffect(() => {
    const firstIncomplete = steps.find((step) => !step.completed);
    setCurrentStep(firstIncomplete?.id || null);
  }, [steps]);

  // Calculate completion for all 4 steps (for UI display)
  const completedSteps = steps.filter((step) => step.completed);
  const activeSteps = steps.filter((step) => !step.ignored);
  const completedCount = completedSteps.length;
  const totalCount = activeSteps.length;
  const calculatedSetupComplete = completedCount === totalCount;
  const progressPercentage =
    totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  // Calculate core completion (excluding LinkedIn which is optional) for API refetching control
  const coreStepsComplete =
    !!companyDetail &&
    !!(mailboxes && mailboxes.length > 0) &&
    !!(
      sellerPersonas &&
      sellerPersonas.length > 0 &&
      !sellerPersonas.every((persona) => (persona.mailboxes || []).length === 0)
    );

  const coreStepsCompleted =
    steps.filter((step, index) => {
      return (index === 0 || index === 1 || index === 3) && step.completed;
    }).length === 3;

  // Update setup completion state to control refetching - stop when core steps are done
  useEffect(() => {
    if (coreStepsComplete && !isSetupComplete) {
      setIsSetupComplete(true);
    } else if (!coreStepsComplete && isSetupComplete) {
      // User went backwards - removed mailboxes, personas, etc.
      setIsSetupComplete(false);
    }
  }, [coreStepsComplete, isSetupComplete]);

  // Only show onboarding after we've loaded data AND calculated steps AND confirmed setup is incomplete
  // This prevents flashing the bar if everything is already configured
  const shouldShowOnboarding =
    !isLoading &&
    hasInitiallyCalculated &&
    !calculatedSetupComplete &&
    !coreStepsCompleted;

  const markStepCompleted = (stepId: string) => {
    setSteps((prev) =>
      prev.map((step) =>
        step.id === stepId ? { ...step, completed: true } : step,
      ),
    );
  };

  const goToStep = (stepId: string) => {
    const step = steps.find((s) => s.id === stepId);
    if (step?.path) {
      // Add query parameter to indicate navigation came from onboarding bar
      const url = new URL(step.path, window.location.origin);
      url.searchParams.set("from", "onboarding");
      router.push(url.toString());
    }
  };

  // Helper function for mutations to trigger onboarding status refresh
  const refreshOnboardingStatus = useCallback(() => {
    // This function can be called by mutations after they invalidate their queries
    // It forces a recalculation of the onboarding state
    setHasInitiallyCalculated(false); // Force recalculation on next render
    setIsSetupComplete(false); // Reset completion state to allow re-evaluation
  }, []);

  return (
    <OnboardingContext.Provider
      value={{
        steps,
        currentStep,
        isSetupComplete: calculatedSetupComplete,
        shouldShowOnboarding,
        isBarExpanded,
        setBarExpanded,
        markStepCompleted,
        goToStep,
        refreshOnboardingStatus,
        completedCount,
        totalCount,
        progressPercentage,
        setSteps,
        currentWorkspace: currentWorkspace
          ? {
              id: currentWorkspace.id,
              name: currentWorkspace.name,
              skipped_onboarding_steps:
                currentWorkspace.skipped_onboarding_steps || [],
            }
          : null,
      }}>
      {children}
    </OnboardingContext.Provider>
  );
}
