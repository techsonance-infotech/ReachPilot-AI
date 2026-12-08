"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/client/components/ui/button";
import { Card, CardContent } from "@/client/components/ui/card";
import { X, Sparkles, ArrowRight, CheckCircle, Play } from "lucide-react";
import { useOnboarding } from "./OnboardingContext";
import { usePathname } from "next/navigation";

interface PopupConfig {
  stepId: string;
  path: string;
  title: string;
  message: string;
  actionText: string;
  onAction?: () => void;
}

const POPUP_CONFIGS: PopupConfig[] = [
  {
    stepId: "sender-persona",
    path: "/settings/sender-persona",
    title: "👤 Sender Persona Required",
    message:
      "You need to create a sender persona to launch campaigns. This defines your outreach identity and connects your email accounts.",
    actionText: "Create Persona",
    onAction: () => {
      window.location.href = "/settings/sender-persona";
    },
  },
  {
    stepId: "linkedin-setup",
    path: "/settings/linkedin",
    title: "🔗 LinkedIn Setup",
    message:
      "Connect your LinkedIn account to enable social outreach campaigns and expand your reach beyond email.",
    actionText: "Connect LinkedIn",
    onAction: () => {
      window.location.href = "/settings/linkedin";
    },
  },
];

export function OnboardingPopup() {
  const { currentStep, shouldShowOnboarding, completedCount, steps } =
    useOnboarding();
  const pathname = usePathname();
  const [showPopup, setShowPopup] = useState(false);
  const [currentPopup, setCurrentPopup] = useState<PopupConfig | null>(null);
  const [cameFromOnboardingBar, setCameFromOnboardingBar] = useState(false);
  const [showVideoModal, setShowVideoModal] = useState(false);

  // Check if user came from onboarding bar by looking for a special query parameter
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get("from") === "onboarding") {
      setCameFromOnboardingBar(true);
      // Clean up the URL parameter
      urlParams.delete("from");
      const newUrl =
        window.location.pathname +
        (urlParams.toString() ? "?" + urlParams.toString() : "");
      window.history.replaceState({}, "", newUrl);
    } else {
      setCameFromOnboardingBar(false);
    }
  }, [pathname]);

  useEffect(() => {
    if (!shouldShowOnboarding) {
      setShowPopup(false);
      return;
    }

    // Special case: Show welcome popup when no steps are completed on /settings/company
    // BUT only if user didn't come from onboarding bar
    if (
      completedCount === 0 &&
      pathname === "/settings/company" &&
      !cameFromOnboardingBar
    ) {
      const welcomePopup = {
        stepId: "welcome",
        path: "/settings/company",
        title: "🎉 Welcome! Let's get you set up",
        message:
          "Great to have you here! Let's get your workspace ready so you can start creating amazing campaigns. Each step is quick and easy to complete.",
        actionText: "Get Started",
        onAction: () => {
          window.location.href = "/settings/company";
        },
      };
      setCurrentPopup(welcomePopup);
      // Small delay to ensure page is loaded
      setTimeout(() => setShowPopup(true), 1000);
      return;
    }

    // Only show step-specific popups if user didn't come from onboarding bar
    if (!cameFromOnboardingBar) {
      // Find popup config for current step and path (exact match only)
      const popupConfig = POPUP_CONFIGS.find(
        (config) => config.stepId === currentStep && pathname === config.path,
      );

      if (popupConfig) {
        setCurrentPopup(popupConfig);
        // Small delay to ensure page is loaded
        setTimeout(() => setShowPopup(true), 1000);
      } else {
        setShowPopup(false);
        setCurrentPopup(null);
      }
    } else {
      setShowPopup(false);
      setCurrentPopup(null);
    }
  }, [
    currentStep,
    pathname,
    shouldShowOnboarding,
    completedCount,
    cameFromOnboardingBar,
  ]);

  if (!showPopup || !currentPopup) {
    return null;
  }

  const handleAction = () => {
    if (currentPopup.onAction) {
      currentPopup.onAction();
    }
    setShowPopup(false);
  };

  const handleDismiss = () => {
    setShowPopup(false);
  };

  return (
    <>
      {/* Backdrop */}
      <div className="animate-in fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 sm:p-6 backdrop-blur-md duration-300">
        <Card
          className={`${currentPopup.stepId === "welcome" ? "max-w-[90vw] sm:max-w-md md:max-w-xl" : "max-w-[90vw] sm:max-w-sm"
            } animate-in slide-in-from-bottom-4 w-full overflow-hidden border-0 duration-500`}
        >
          <div className="relative rounded-2xl border border-white/[0.03] bg-[radial-gradient(circle_at_30%_20%,rgba(25,25,28,0.95),rgba(12,12,14,0.98))] shadow-[0_15px_35px_rgba(0,0,0,0.9)] backdrop-blur-[10px]">
            {/* Close Button */}
            <Button
              onClick={handleDismiss}
              size="sm"
              variant="ghost"
              className="absolute right-3 top-3 sm:right-4 sm:top-4 z-10 h-8 w-8 p-0 text-white/60 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </Button>

            <CardContent
              className={`${currentPopup.stepId === "welcome" ? "p-4 sm:p-6 sm:pr-12" : "p-3 sm:p-5 sm:pr-10"
                }`}
            >
              <div className="space-y-4 sm:space-y-6">
                {/* Enhanced Header for Welcome */}
                {currentPopup.stepId === "welcome" ? (
                  <div className="space-y-3 text-center">
                    {/* Animated icon */}
                    <div className="relative mx-auto mb-3 h-12 w-12">
                      <div className="absolute inset-0 animate-pulse rounded-full bg-gradient-to-r from-zinc-600 to-zinc-500 opacity-30 blur-xl"></div>
                      <div className="relative rounded-full h-full border border-white/10 bg-gradient-to-r from-zinc-700 to-zinc-600 flex items-center justify-center shadow-2xl">
                        <Sparkles className="h-7 w-7 animate-pulse text-white" />
                      </div>
                    </div>

                    {/* Enhanced title */}
                    <div className="space-y-2">
                      <h2 className="text-2xl font-bold leading-tight text-white">
                        {currentPopup.title}
                      </h2>
                      <div className="mx-auto h-1 w-16 sm:w-20 rounded-full bg-gradient-to-r from-zinc-500 to-zinc-400"></div>
                    </div>

                    <p className="text-sm leading-relaxed text-zinc-300">
                      {currentPopup.message}
                    </p>
                  </div>
                ) : (
                  /* Regular Header for other popups */
                  <div className="flex items-start space-x-2 sm:space-x-3">
                    <div className="flex-shrink-0 rounded-lg border border-white/5 bg-zinc-600/20 p-1.5 sm:p-2">
                      <Sparkles className="h-5 w-5 sm:h-6 sm:w-6 text-zinc-400" />
                    </div>
                    <div className="flex-1 pr-2">
                      <h3 className="mb-1 sm:mb-2 text-base sm:text-lg font-semibold leading-tight text-white">
                        {currentPopup.title}
                      </h3>
                      <p className="text-xs sm:text-sm leading-relaxed text-zinc-300">
                        {currentPopup.message}
                      </p>
                    </div>
                  </div>
                )}

                {/* Show video and steps list for welcome popup */}
                {currentPopup.stepId === "welcome" && (
                  <div className="flex flex-col items-center space-y-3 sm:space-y-4">
                    {/* Embedded Video */}
                    <div className="relative w-full max-w-[75%]">
                      <div
                        className="group relative aspect-video cursor-pointer overflow-hidden rounded-lg border border-white/20 bg-zinc-800"
                        onClick={() => setShowVideoModal(true)}
                      >
                        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-zinc-700 to-zinc-900">
                          <div className="relative">
                            <div className="absolute inset-0 animate-pulse rounded-full bg-white/20 blur-xl"></div>
                            <div className="relative rounded-full border border-white/30 bg-white/10 p-3 sm:p-4 backdrop-blur-md transition-all duration-300 group-hover:bg-white/20">
                              <Play className="ml-1 h-6 w-6 sm:h-8 sm:w-8 fill-white text-white" />
                            </div>
                          </div>
                        </div>
                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-2 sm:p-3">
                          <p className="text-xs sm:text-sm font-medium text-white">
                            🎥 5-Minute Setup Guide
                          </p>
                          <p className="text-xs text-zinc-300">Learn how to set up your workspace</p>
                        </div>
                      </div>
                    </div>

                    {/* Compact Steps List */}
                    <div className="w-full max-w-[75%] space-y-2">
                      {steps.map((step, index) => {
                        const isLinkedIn = step.id === "linkedin-setup";
                        const stepNumber = index + 1;

                        return (
                          <div
                            key={step.id}
                            className="flex items-center space-x-2 sm:space-x-3 rounded-md border border-white/10 bg-zinc-800/40 p-2 transition-all duration-200 hover:bg-zinc-800/60"
                          >
                            <div className="flex-shrink-0">
                              {step.completed ? (
                                <CheckCircle className="h-4 w-4 text-blue-400" />
                              ) : (
                                <div className="flex h-4 w-4 items-center justify-center rounded-full border border-white/40 bg-white/10 text-xs font-bold text-white">
                                  {stepNumber}
                                </div>
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <span className="text-xs sm:text-sm font-medium text-white">
                                {step.title}
                                {isLinkedIn && (
                                  <span className="ml-1 sm:ml-2 text-xs text-yellow-300">
                                    ⭐ Optional
                                  </span>
                                )}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div
                className={`space-y-2 sm:space-y-3 ${currentPopup.stepId === "welcome" ? "pt-2 sm:pt-3" : "pt-1 sm:pt-2"
                  }`}
              >
                <Button
                  onClick={handleAction}
                  className={`w-full rounded-lg py-2 sm:py-2.5 font-semibold shadow-lg transition-all duration-300 hover:scale-[1.02] hover:shadow-xl ${currentPopup.stepId === "welcome"
                      ? "border border-white/10 bg-gradient-to-r from-zinc-700 to-zinc-800 text-white hover:from-zinc-600 hover:to-zinc-700"
                      : "border border-white/10 bg-zinc-700 text-white hover:bg-zinc-600"
                    }`}
                  style={
                    currentPopup.stepId === "welcome"
                      ? {
                        boxShadow:
                          "0 4px 15px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.1)",
                      }
                      : {}
                  }
                >
                  {currentPopup.stepId === "welcome"
                    ? "🚀 Let's Get Started!"
                    : currentPopup.actionText}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>

              {/* Skip Option */}
              <div className="text-center">
                <button
                  onClick={handleDismiss}
                  className="text-xs text-zinc-500 transition-colors hover:text-zinc-400"
                >
                  I'll explore on my own
                </button>
              </div>
            </CardContent>
          </div>
        </Card>
      </div>

      {/* Video Modal */}
      {showVideoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="relative w-[80vw] h-[80vh] rounded-lg bg-zinc-900 p-6 shadow-xl flex flex-col">
            {/* Header */}
            <div className="mb-4 flex items-center justify-between flex-shrink-0">
              <h2 className="text-xl font-semibold text-white">ReachPilot-AI Setup Guide</h2>
              <button
                onClick={() => setShowVideoModal(false)}
                className="rounded-full p-2 text-zinc-400 hover:bg-zinc-800 hover:text-white"
                aria-label="Close video">
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Video Player */}
            <div className="flex-1 relative overflow-hidden rounded-md bg-black">
              <iframe
                src="https://fast.wistia.net/embed/iframe/cf089i45kp?autoPlay=true&controlsVisibleOnLoad=true&version=v1&volumeControl=true&fullscreenButton=true&settingsControl=true&playButton=false&smallPlayButton=false"
                title="ReachPilot-AI Setup Guide"
                allow="autoplay; fullscreen"
                allowFullScreen
                className="absolute top-0 left-0 w-full h-full"
                style={{ border: 'none' }}
              />
            </div>

            {/* Footer */}
            <div className="mt-4 text-center text-sm text-zinc-500 flex-shrink-0">
              5-minute walkthrough to get you started with ReachPilot AI.
            </div>
          </div>
        </div>
      )}
    </>
  );
}
