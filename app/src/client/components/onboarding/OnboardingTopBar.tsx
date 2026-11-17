"use client";

import React from "react";
import { Button } from "@/client/components/ui/button";
import { Progress } from "@/client/components/ui/progress";
import {
  ChevronDown,
  ChevronUp,
  CheckCircle,
  ArrowRight,
  Play,
  X,
} from "lucide-react";
import { useOnboarding } from "./OnboardingContext";
import { useUpdateOnboardingSteps } from "@/client/api/mutations/workspace";
import { useState, useEffect } from "react";

export function OnboardingTopBar() {
  const {
    steps,
    shouldShowOnboarding,
    isBarExpanded,
    setBarExpanded,
    goToStep,
    completedCount,
    totalCount,
    progressPercentage,
    setSteps,
    currentWorkspace,
  } = useOnboarding();

  const [isHidden, setIsHidden] = useState(false);
  const updateWorkspace = useUpdateOnboardingSteps();

  // Listen for custom event to show onboarding
  useEffect(() => {
    const handleShowOnboarding = () => {
      setIsHidden(false);
      setBarExpanded(true);
    };

    window.addEventListener("show-onboarding", handleShowOnboarding);
    return () => {
      window.removeEventListener("show-onboarding", handleShowOnboarding);
    };
  }, [setBarExpanded]);

  const handleBarClick = (e: React.MouseEvent) => {
    // Don't toggle if clicking on buttons
    if ((e.target as HTMLElement).closest("button")) {
      return;
    }
    setBarExpanded(!isBarExpanded);
  };

  // Handle ignoring/restoring steps
  const handleStepAction = async (
    stepId: string,
    action: "skip" | "restore",
  ) => {
    if (!currentWorkspace) {
      return; // Can't proceed without workspace
    }

    try {
      // Get current skipped steps and update them
      const currentSkippedSteps =
        currentWorkspace.skipped_onboarding_steps || [];

      let newSkippedSteps: string[];
      if (action === "skip") {
        // Add step to skipped array if not already there
        if (!currentSkippedSteps.includes(stepId)) {
          newSkippedSteps = [...currentSkippedSteps, stepId];
        } else {
          newSkippedSteps = currentSkippedSteps;
        }
      } else {
        // Remove step from skipped array
        newSkippedSteps = currentSkippedSteps.filter(
          (step: string) => step !== stepId,
        );
      }

      // Update the workspace with new skipped steps
      await updateWorkspace.mutateAsync({
        workspaceId: currentWorkspace.id,
        name: currentWorkspace.name,
        skipped_onboarding_steps: newSkippedSteps,
      });

      // Update local state immediately for better UX
      setSteps((prev) =>
        prev.map((step) =>
          step.id === stepId ? { ...step, ignored: action === "skip" } : step,
        ),
      );
    } catch (_error) {
      // Handle error silently or add proper error handling
      // You could add a toast notification here
    }
  };

  // These variables are kept for potential future use
  // const nextStepData = steps.find((step) => !step.completed);
  // const pendingSteps = steps.filter((step) => !step.completed);

  // Don't show if setup is complete, still loading, or manually hidden
  if (!shouldShowOnboarding || isHidden) {
    return null;
  }

  return (
    <>
      <div className="w-full border-b border-orange-400 bg-gradient-to-r from-orange-500 via-orange-500 to-orange-600 shadow-2xl backdrop-blur-md">
        {/* Collapsed Bar */}
        <div
          className="flex cursor-pointer items-center justify-between px-6 py-3 transition-all duration-200"
          onClick={handleBarClick}>
          <div className="flex flex-1 items-center space-x-6">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <div className="h-3 w-3 animate-pulse rounded-full bg-white" />
                <div className="absolute inset-0 h-3 w-3 rounded-full bg-white opacity-60 blur-sm" />
              </div>
              <div className="flex flex-col">
                <span className="text-base font-semibold text-white">
                  Welcome! Click here to set up
                </span>
              </div>
            </div>

            <div className="flex items-center space-x-4 text-white">
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium">
                  {completedCount} out of {totalCount} completed
                </span>
                {steps.filter((s) => s.ignored).length > 0 && (
                  <span className="text-sm text-orange-100">
                    • {steps.filter((s) => s.ignored).length} ignored
                  </span>
                )}
              </div>
              <div className="w-24">
                <Progress
                  value={progressPercentage}
                  className="h-2 overflow-hidden rounded-full border border-orange-300/50 bg-orange-200/80"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {/* Video Guide Button */}
            <Button
              onClick={(e) => {
                e.stopPropagation();
                window.open("/onboarding-video", "_blank");
              }}
              size="sm"
              variant="outline"
              className="border-white/30 bg-white/20 text-white shadow-md transition-all duration-200 hover:scale-105 hover:border-white/50 hover:bg-white/30 hover:text-white hover:shadow-white/25"
              title="Watch onboarding video">
              <div className="mr-1.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-white/30">
                <Play className="h-2 w-2 fill-current" />
              </div>
              Watch Onboarding Video
            </Button>

            <Button
              onClick={(e) => {
                e.stopPropagation();
                setIsHidden(true);
              }}
              size="sm"
              variant="ghost"
              className="p-1 text-zinc-400 hover:bg-zinc-700/50 hover:text-white"
              title="Close onboarding">
              <X className="h-4 w-4" />
            </Button>

            <div className="ml-2 flex items-center justify-center rounded-full bg-zinc-700/50 p-2 text-zinc-300 transition-all duration-200 hover:bg-zinc-600/60 hover:text-white">
              {isBarExpanded ? (
                <ChevronUp className="h-5 w-5" />
              ) : (
                <ChevronDown className="h-5 w-5" />
              )}
            </div>
          </div>
        </div>

        {/* Expanded Bar */}
      </div>
      {isBarExpanded && (
        <div className="border-t border-white/10 bg-zinc-800/60 backdrop-blur-md">
          <div className="px-6 py-5">
            <div className="mb-5">
              <h3 className="mb-2 flex items-center text-xl font-bold text-white">
                Welcome to your workspace!
                <span className="ml-2 text-2xl">✨</span>
              </h3>
              <p className="text-base leading-relaxed text-zinc-300">
                Great to have you here! Let's get your workspace ready so you
                can start creating amazing campaigns. Each step is quick and
                easy to complete.
              </p>
            </div>

            <div className="grid gap-4">
              {steps.map((step, index) => {
                const isLinkedIn = step.id === "linkedin-setup";
                const isIgnored = step?.ignored;
                return (
                  <div
                    key={step.id}
                    onClick={() =>
                      !step.completed && !isIgnored && goToStep(step.id)
                    }
                    className={`flex items-center justify-between rounded-xl border p-4 transition-all duration-300 ${
                      step.completed
                        ? "border-emerald-400/40 bg-gradient-to-r from-emerald-500/20 to-emerald-600/20 shadow-lg shadow-emerald-500/10"
                        : isIgnored
                          ? "border-zinc-400/30 bg-gradient-to-r from-zinc-500/10 to-zinc-600/10 opacity-60 shadow-lg shadow-zinc-500/5"
                          : "cursor-pointer border-slate-400/40 bg-gradient-to-r from-slate-600/20 to-slate-700/20 shadow-lg shadow-slate-500/10 hover:border-slate-400/60 hover:from-slate-600/30 hover:to-slate-700/30"
                    }`}>
                    <div className="flex items-center space-x-4">
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${
                          step.completed
                            ? "border-2 border-emerald-300 bg-emerald-500 text-white shadow-lg"
                            : isIgnored
                              ? "border-2 border-zinc-400 bg-zinc-500 text-zinc-200 shadow-lg"
                              : "border-2 border-blue-300 bg-blue-500 text-white shadow-lg"
                        }`}>
                        {step.completed ? (
                          <CheckCircle className="h-4 w-4" />
                        ) : isIgnored ? (
                          <span className="text-xs">⏸</span>
                        ) : (
                          index + 1
                        )}
                      </div>
                      <div>
                        <div className="flex items-center text-base font-semibold text-white">
                          {step.title}
                          {isLinkedIn && (
                            <span className="ml-2 text-sm font-normal text-yellow-300">
                              ⭐ Optional
                            </span>
                          )}
                        </div>
                        <div
                          className={`text-sm ${
                            step.completed
                              ? "text-emerald-200"
                              : isIgnored
                                ? "text-zinc-400"
                                : "text-slate-200"
                          }`}>
                          {step.description}
                        </div>
                      </div>
                    </div>

                    {!step.completed && (
                      <div className="flex items-center space-x-2">
                        {isIgnored ? (
                          <Button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleStepAction(step?.id, "restore");
                            }}
                            size="sm"
                            variant="outline"
                            className="border-zinc-400/50 bg-zinc-600/50 px-4 font-medium text-zinc-200 hover:border-zinc-300/50 hover:bg-zinc-500/50 hover:text-white"
                            title="Restore this step">
                            Restore
                          </Button>
                        ) : (
                          <>
                            <Button
                              onClick={(e) => {
                                e.stopPropagation();
                                goToStep(step.id);
                                setBarExpanded(!isBarExpanded);
                              }}
                              size="sm"
                              className="border-0 bg-blue-600 px-4 font-semibold text-white shadow-lg shadow-blue-500/30 hover:bg-blue-700"
                              variant="outline">
                              Setup
                              <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>

                            {/* Show Ignore button only for mailbox setup when LinkedIn is completed */}
                            {step.id === "mailboxes" &&
                              steps.find((s) => s.id === "linkedin-setup")
                                ?.completed && (
                                <Button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    // Ignore mailbox setup temporarily
                                    handleStepAction(step.id, "skip");
                                  }}
                                  size="sm"
                                  variant="ghost"
                                  className="border border-zinc-400/50 bg-zinc-600/50 px-4 font-medium text-zinc-200 hover:border-zinc-300/50 hover:bg-zinc-500/50 hover:text-white"
                                  title="Skip mailbox setup for now (LinkedIn setup completed)">
                                  Ignore
                                </Button>
                              )}
                          </>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex items-center justify-between">
              <div className="text-base font-medium text-zinc-200">
                {completedCount} of {totalCount} completed •{" "}
                {Math.round(progressPercentage)}% complete
                {steps?.filter((s) => s.ignored).length > 0 && (
                  <span className="ml-2 text-sm text-zinc-400">
                    • {steps?.filter((s) => s?.ignored)?.length} ignored
                  </span>
                )}
              </div>
              <div className="flex items-center space-x-4">
                <Button
                  onClick={(e) => {
                    e.stopPropagation();
                    window.open("/onboarding-video", "_blank");
                  }}
                  size="sm"
                  variant="outline"
                  className="border-zinc-600 text-zinc-300 hover:border-zinc-500 hover:bg-zinc-700 hover:text-white"
                  title="Watch 5-minute setup guide">
                  <Play className="mr-2 h-4 w-4" />
                  <span className="text-sm">Watch Video Guide</span>
                </Button>
                <div className="text-sm text-zinc-400">
                  Click anywhere on the bar to toggle
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
