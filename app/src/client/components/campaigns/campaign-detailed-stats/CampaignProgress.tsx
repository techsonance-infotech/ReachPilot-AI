import React, { useState } from "react";
import { createPortal } from "react-dom";
import INTooltip from "@/client/components/common/INTooltip";
import {
  Info,
  Clock,
  Play,
  CheckCircle,
  X,
  Users,
  ArrowRight,
} from "lucide-react";

interface CampaignProgressProps {
  prospect: number; // total prospects
  entered: number;
  completed: number;
  waiting: number;
  skipped?: number;
  accountProspect?: number;
  accountsInProgress?: number;
  accountCompleted?: number;
  accountWaiting?: number;
  accountSkipped?: number;
  campaignType?: string;
  onViewAccounts?: (type: string) => void;
  onViewProspects?: (type: string) => void;
  onViewSkippedDetails?: () => void;
}

const CampaignProgress = ({
  prospect,
  entered,
  completed,
  waiting,
  skipped,
  accountProspect,
  accountsInProgress,
  accountCompleted,
  accountWaiting,
  accountSkipped,
  campaignType,
  onViewAccounts,
  onViewProspects,
  onViewSkippedDetails,
}: CampaignProgressProps) => {
  const [hovered, setHovered] = useState<
    null | "waiting" | "inProgress" | "completed" | "skipped"
  >(null);
  const [mousePos, setMousePos] = useState<{ x: number; y: number } | null>(
    null,
  );

  const total = prospect;

  const inProgress = entered - completed;

  const accountTotal = accountProspect ?? 0;

  // Percentages
  const completedPct = total > 0 ? (completed / total) * 100 : 0;
  const inProgressPct = total > 0 ? (inProgress / total) * 100 : 0;
  const skippedPct =
    total > 0 && skipped !== undefined ? (skipped / total) * 100 : 0;
  const waitingPct =
    total > 0
      ? (Math.min(waiting, total - completed - inProgress - (skipped || 0)) /
          total) *
        100
      : 0;
  const accountCompletedPct =
    accountTotal > 0 ? ((accountCompleted ?? 0) / accountTotal) * 100 : 0;
  const accountInProgressPct =
    accountTotal > 0 ? ((accountsInProgress ?? 0) / accountTotal) * 100 : 0;
  const accountSkippedPct =
    accountTotal > 0 ? ((accountSkipped ?? 0) / accountTotal) * 100 : 0;
  const accountWaitingPct =
    accountTotal > 0 ? ((accountWaiting ?? 0) / accountTotal) * 100 : 0;

  // Enhanced tooltip content with explanations
  let tooltipContent = "";
  if (hovered === "waiting") {
    tooltipContent = `${waiting} Not Started - Leads waiting to begin the outreach sequence (${waitingPct.toFixed(1)}%)`;
  } else if (hovered === "inProgress") {
    tooltipContent = `${inProgress} In Progress - Leads currently going through the campaign (${inProgressPct.toFixed(1)}%)`;
  } else if (hovered === "completed") {
    tooltipContent = `${completed} Completed - Leads who have finished the entire outreach sequence (${completedPct.toFixed(1)}%)`;
  } else if (hovered === "skipped" && skipped !== undefined) {
    tooltipContent = `${skipped} Skipped - Leads that were skipped due to errors, poor fit, or enrichment issues (${skippedPct.toFixed(1)}%)`;
  }

  // Handle mouse events for tooltip
  const handleMouseMove = (
    e: React.MouseEvent,
    section: "waiting" | "inProgress" | "completed" | "skipped",
  ) => {
    setHovered(section);

    // Calculate optimal position to prevent overflow
    const rect = e.currentTarget.getBoundingClientRect();
    const tooltipWidth = 250; // Approximate tooltip width for main tooltips
    const tooltipHeight = 50; // Approximate tooltip height
    const padding = 10;

    let x = rect.left + rect.width / 2 - tooltipWidth / 2; // Center on element
    let y = rect.top - tooltipHeight - padding;

    // Check if tooltip would overflow on the right
    if (x + tooltipWidth > window.innerWidth - padding) {
      x = window.innerWidth - tooltipWidth - padding;
    }

    // Check if tooltip would overflow on the left
    if (x < padding) {
      x = padding;
    }

    // Check if tooltip would overflow on the top
    if (y < padding) {
      y = rect.bottom + padding;
    }

    setMousePos({ x, y });
  };

  const handleMouseLeave = () => {
    setHovered(null);
    setMousePos(null);
  };

  // If LinkedIn, forcibly ignore account fields
  const showAccounts =
    campaignType !== "linkedin" && accountProspect !== undefined;

  return (
    <div className="relative mx-auto w-full max-w-full">
      {/* Tooltip Portal */}
      {hovered &&
        mousePos &&
        typeof window !== "undefined" &&
        createPortal(
          <div
            className={`pointer-events-none fixed z-[9999] flex w-fit items-center justify-center rounded-lg border px-3 py-1.5 text-xs font-semibold text-white shadow-xl backdrop-blur-md transition-all duration-200 ${
              hovered === "waiting"
                ? "border-amber-400/50 bg-amber-500/90"
                : hovered === "completed"
                  ? "border-emerald-400/50 bg-emerald-500/90"
                  : hovered === "skipped"
                    ? "border-red-400/50 bg-red-500/90"
                    : "border-zinc-400/50 bg-zinc-500/90"
            }`}
            style={{
              left: mousePos.x,
              top: mousePos.y,
              maxWidth: 250,
            }}>
            {tooltipContent}
            <div className="absolute -bottom-0.5 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rotate-45 border-b border-r border-inherit bg-inherit" />
          </div>,
          document.body,
        )}

      {/* Main Container with lean, clean styling */}
      <div className="relative overflow-hidden rounded-xl border border-zinc-800 shadow-lg">
        {/* Content */}
        <div className="relative z-10 p-6">
          {/* Header */}
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="mb-2 text-2xl font-bold text-white">
                Campaign Progress
              </h2>
              <p className="text-sm text-zinc-400">
                Track how many{" "}
                {showAccounts ? "accounts and leads" : "prospects"} are at each
                stage of your campaign
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="rounded-lg border border-zinc-600 bg-zinc-700/50 px-4 py-2">
                <div className="flex items-center space-x-2">
                  <div className="h-2 w-2 rounded-full bg-zinc-300" />
                  <span className="font-semibold text-white">{total}</span>
                  <span className="text-sm text-zinc-400">Total Prospects</span>
                </div>
              </div>
              {showAccounts && (
                <div className="rounded-lg border border-zinc-600 bg-zinc-700/50 px-4 py-2">
                  <div className="flex items-center space-x-2">
                    <div className="h-2 w-2 rounded-full bg-emerald-400" />
                    <span className="font-semibold text-white">
                      {accountTotal}
                    </span>
                    <span className="text-sm text-zinc-400">
                      Total Accounts
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Progress Section */}
          <div className="mb-8">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-lg font-semibold text-white">
                Campaign Progress Overview
              </span>
              <span className="text-sm text-zinc-400">
                {total > 0 ? ((entered / total) * 100).toFixed(1) : 0}% Have
                Started
              </span>
            </div>

            {/* Progress Bar Legend */}
            <div className="mb-4 flex flex-wrap items-center gap-6 text-sm text-zinc-400">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-yellow-400"></div>
                <span>Not Started</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-blue-500"></div>
                <span>In Progress</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-emerald-500"></div>
                <span>Completed</span>
              </div>
              {skipped !== undefined && (
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-red-500"></div>
                  <span>Skipped</span>
                </div>
              )}
            </div>

            {/* Enhanced Progress Bar for Leads */}
            <div className="relative mb-8 h-5 w-full overflow-hidden rounded-lg border border-zinc-800">
              {/* Waiting Segment */}
              {waitingPct > 0 && (
                <div
                  className={`absolute top-0 h-full cursor-pointer bg-gradient-to-r from-yellow-400 to-yellow-500 transition-all duration-500 ease-out hover:shadow-[0_0_15px_rgba(251,191,36,0.3)] ${
                    inProgressPct === 0 &&
                    completedPct === 0 &&
                    skippedPct === 0
                      ? "rounded-lg"
                      : "rounded-l-lg"
                  }`}
                  style={{
                    width: `${waitingPct}%`,
                    zIndex: 1,
                  }}
                  onMouseMove={(e) => handleMouseMove(e, "waiting")}
                  onMouseLeave={handleMouseLeave}
                />
              )}

              {/* In Progress Segment */}
              {inProgressPct > 0 && (
                <div
                  className={`absolute top-0 h-full cursor-pointer bg-gradient-to-r from-blue-500 to-blue-600 transition-all duration-500 ease-out hover:shadow-[0_0_15px_rgba(59,130,246,0.3)] ${
                    waitingPct === 0 && completedPct === 0 && skippedPct === 0
                      ? "rounded-lg"
                      : waitingPct === 0
                        ? "rounded-l-lg"
                        : completedPct === 0 && skippedPct === 0
                          ? "rounded-r-lg"
                          : ""
                  }`}
                  style={{
                    left: `${waitingPct}%`,
                    width: `${inProgressPct}%`,
                    zIndex: 1,
                  }}
                  onMouseMove={(e) => handleMouseMove(e, "inProgress")}
                  onMouseLeave={handleMouseLeave}
                />
              )}

              {/* Completed Segment */}
              {completedPct > 0 && (
                <div
                  className={`absolute top-0 h-full cursor-pointer bg-gradient-to-r from-emerald-500 to-emerald-600 transition-all duration-500 ease-out hover:shadow-[0_0_15px_rgba(16,185,129,0.3)] ${
                    waitingPct === 0 && inProgressPct === 0 && skippedPct === 0
                      ? "rounded-lg"
                      : waitingPct === 0 && inProgressPct === 0
                        ? "rounded-l-lg"
                        : skippedPct === 0
                          ? "rounded-r-lg"
                          : ""
                  }`}
                  style={{
                    left: `${waitingPct + inProgressPct}%`,
                    width: `${completedPct}%`,
                    zIndex: 1,
                  }}
                  onMouseMove={(e) => handleMouseMove(e, "completed")}
                  onMouseLeave={handleMouseLeave}
                />
              )}

              {/* Skipped Segment - Show when skipped data is available */}
              {skippedPct > 0 && skipped !== undefined && (
                <div
                  className={`absolute top-0 h-full cursor-pointer bg-gradient-to-r from-red-500 to-red-600 transition-all duration-500 ease-out hover:shadow-[0_0_15px_rgba(239,68,68,0.3)] ${
                    waitingPct === 0 &&
                    inProgressPct === 0 &&
                    completedPct === 0
                      ? "rounded-lg"
                      : "rounded-r-lg"
                  }`}
                  style={{
                    left: `${waitingPct + inProgressPct + completedPct}%`,
                    width: `${skippedPct}%`,
                    zIndex: 1,
                  }}
                  onMouseMove={(e) => handleMouseMove(e, "skipped")}
                  onMouseLeave={handleMouseLeave}
                />
              )}

              {/* Progress bar shine effect */}
              <div className="absolute inset-0 animate-pulse bg-gradient-to-r from-transparent via-white/5 to-transparent" />
            </div>
          </div>

          {/* Completely separate card rendering for LinkedIn and Email */}
          {campaignType === "linkedin" ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
              {/* Not Started Card */}
              <div className="group relative overflow-hidden rounded-lg border border-zinc-800 transition-all duration-300 hover:border-yellow-500/40 hover:shadow-lg">
                <div className="p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="mr-3 flex h-8 w-8 items-center justify-center rounded-lg bg-yellow-500/20">
                        <Clock className="h-4 w-4 text-yellow-400" />
                      </div>
                      <span className="text-base font-semibold text-white">
                        Not Started
                      </span>
                    </div>
                    <INTooltip content="Prospects waiting to start the outreach sequence">
                      <Info className="h-4 w-4 cursor-pointer text-zinc-400" />
                    </INTooltip>
                  </div>
                  <div className="mb-3 text-3xl font-bold text-yellow-400">
                    {waiting.toLocaleString()}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-zinc-400">
                      {waitingPct.toFixed(1)}% of total
                    </span>
                    <div className="h-1.5 w-16 rounded-full bg-zinc-600">
                      <div
                        className="h-full rounded-full bg-yellow-400 transition-all duration-700 ease-out"
                        style={{ width: `${Math.min(waitingPct * 2, 100)}%` }}
                      />
                    </div>
                  </div>
                  <div className="mt-2">
                    {onViewProspects && (
                      // Add these classes to the wrapping div
                      <div className="flex w-full flex-col gap-2">
                        {onViewProspects && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onViewProspects("NotStarted");
                            }}
                            className="flex w-full items-center justify-center space-x-2 rounded-lg bg-zinc-800/50 px-3 py-2 text-xs text-zinc-300 transition-colors hover:bg-zinc-700/50">
                            <Users className="h-3 w-3" />
                            <span>View Leads</span>
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* In Progress Card */}
              <div className="group relative overflow-hidden rounded-lg border border-zinc-800 transition-all duration-300 hover:border-blue-500/40 hover:shadow-lg">
                <div className="p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="mr-3 flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/20">
                        <Play className="h-4 w-4 text-blue-400" />
                      </div>
                      <span className="text-base font-semibold text-white">
                        In Progress
                      </span>
                    </div>
                    <INTooltip content="Prospects currently going through the LinkedIn campaign">
                      <Info className="h-4 w-4 cursor-pointer text-zinc-400" />
                    </INTooltip>
                  </div>
                  <div className="mb-3 text-3xl font-bold text-blue-400">
                    {inProgress.toLocaleString()}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-zinc-400">
                      {inProgressPct.toFixed(1)}% of total
                    </span>
                    <div className="h-1.5 w-16 rounded-full bg-zinc-600">
                      <div
                        className="h-full rounded-full bg-blue-400 transition-all duration-700 ease-out"
                        style={{
                          width: `${Math.min(inProgressPct * 2, 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                  <div className="mt-2">
                    {onViewProspects && (
                      // Add these classes to the wrapping div
                      <div className="flex w-full flex-col gap-2">
                        {onViewProspects && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onViewProspects("InProgress");
                            }}
                            className="flex w-full items-center justify-center space-x-2 rounded-lg bg-zinc-800/50 px-3 py-2 text-xs text-zinc-300 transition-colors hover:bg-zinc-700/50">
                            <Users className="h-3 w-3" />
                            <span>View Leads</span>
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Completed Card */}
              <div className="group relative overflow-hidden rounded-lg border border-zinc-800 transition-all duration-300 hover:border-emerald-500/40 hover:shadow-lg">
                <div className="p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="mr-3 flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/20">
                        <CheckCircle className="h-4 w-4 text-emerald-400" />
                      </div>
                      <span className="text-base font-semibold text-white">
                        Completed
                      </span>
                    </div>
                    <INTooltip content="Prospects who completed the entire outreach sequence">
                      <Info className="h-4 w-4 cursor-pointer text-zinc-400" />
                    </INTooltip>
                  </div>
                  <div className="mb-3 text-3xl font-bold text-emerald-400">
                    {completed.toLocaleString()}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-zinc-400">
                      {completedPct.toFixed(1)}% of total
                    </span>
                    <div className="h-1.5 w-16 rounded-full bg-zinc-600">
                      <div
                        className="h-full rounded-full bg-emerald-400 transition-all duration-700 ease-out"
                        style={{ width: `${Math.min(completedPct * 2, 100)}%` }}
                      />
                    </div>
                  </div>
                  <div className="mt-2">
                    {onViewProspects && (
                      // Add these classes to the wrapping div
                      <div className="flex w-full flex-col gap-2">
                        {onViewProspects && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onViewProspects("Completed");
                            }}
                            className="flex w-full items-center justify-center space-x-2 rounded-lg bg-zinc-800/50 px-3 py-2 text-xs text-zinc-300 transition-colors hover:bg-zinc-700/50">
                            <Users className="h-3 w-3" />
                            <span>View Leads</span>
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Skipped Card */}
              <div className="group relative overflow-hidden rounded-lg border border-zinc-800 transition-all duration-300 hover:border-red-500/40 hover:shadow-lg">
                <div className="p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="mr-3 flex h-8 w-8 items-center justify-center rounded-lg bg-red-500/20">
                        <X className="h-4 w-4 text-red-400" />
                      </div>
                      <span className="text-base font-semibold text-white">
                        Skipped
                      </span>
                    </div>
                    <INTooltip content="Leads that were skipped due to prospect wrong URL or error">
                      <Info className="h-4 w-4 cursor-pointer text-zinc-400" />
                    </INTooltip>
                  </div>
                  <div className="mb-3 text-3xl font-bold text-red-400">
                    {skipped || 0}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-zinc-400">
                      {skippedPct.toFixed(1)}% of total
                    </span>
                    <div className="h-1.5 w-16 rounded-full bg-zinc-600">
                      <div
                        className="h-full rounded-full bg-red-400 transition-all duration-700 ease-out"
                        style={{ width: `${Math.min(skippedPct * 2, 100)}%` }}
                      />
                    </div>
                  </div>
                  <div className="mt-2">
                    {onViewProspects && (
                      // Add these classes to the wrapping div
                      <div className="flex w-full flex-col gap-2">
                        {onViewProspects && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onViewProspects("Skipped");
                            }}
                            className="flex w-full items-center justify-center space-x-2 rounded-lg bg-zinc-800/50 px-3 py-2 text-xs text-zinc-300 transition-colors hover:bg-zinc-700/50">
                            <Users className="h-3 w-3" />
                            <span>View Leads</span>
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div
              className={`grid grid-cols-1 ${showAccounts ? "gap-3" : "gap-6"} ${skipped !== undefined ? "md:grid-cols-4" : "md:grid-cols-3"}`}>
              {/* Not Started Card */}
              <div
                className={`group relative overflow-hidden rounded-lg border border-zinc-800 transition-all duration-300 hover:border-yellow-500/40 hover:shadow-lg ${showAccounts ? "p-3" : "p-4"}`}>
                <div className="relative z-10">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="mr-3 flex h-8 w-8 items-center justify-center rounded-lg bg-yellow-500/20">
                        <Clock className="h-4 w-4 text-yellow-400" />
                      </div>
                      <span
                        className={`font-semibold text-white ${showAccounts ? "text-sm" : "text-base"}`}>
                        Not Started
                      </span>
                    </div>
                    <INTooltip content="Prospects waiting to start the outreach sequence">
                      <Info className="h-4 w-4 cursor-pointer text-zinc-400" />
                    </INTooltip>
                  </div>
                  {showAccounts ? (
                    <div className="flex flex-col items-center gap-2">
                      <div>
                        <span className="text-lg font-bold text-white">
                          {accountWaiting ?? 0}
                        </span>
                        <span className="ml-1 text-xs text-zinc-400">
                          ({accountWaitingPct.toFixed(0)}%)
                        </span>
                      </div>
                      <div className="text-center text-xs text-zinc-400">
                        Accounts not started
                        <p>(from discovered accounts)</p>
                      </div>
                      {onViewAccounts && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onViewAccounts("NotStarted");
                          }}
                          className="flex w-full items-center justify-center space-x-2 rounded-lg bg-blue-600/20 px-3 py-2 text-xs text-blue-300 transition-colors hover:bg-blue-600/30">
                          <Users className="h-3 w-3" />
                          <span>View Accounts</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      )}
                      <div className="my-2 w-full border-t border-zinc-600" />
                      <div>
                        <span className="text-lg font-bold text-white">
                          {waiting}
                        </span>
                        <span className="ml-1 text-xs text-zinc-400">
                          ({waitingPct.toFixed(0)}%)
                        </span>
                      </div>
                      <div className="text-xs text-zinc-400">
                        Leads not started
                      </div>

                      {onViewProspects && (
                        // Add these classes to the wrapping div
                        <div className="flex w-full flex-col gap-2">
                          {onViewProspects && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onViewProspects("NotStarted");
                              }}
                              className="flex w-full items-center justify-center space-x-2 rounded-lg bg-zinc-800/50 px-3 py-2 text-xs text-zinc-300 transition-colors hover:bg-zinc-700/50">
                              <Users className="h-3 w-3" />
                              <span>View Leads</span>
                              <ArrowRight className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2">
                      <div>
                        <span className="text-2xl font-bold text-white">
                          {waiting}
                        </span>
                        <span className="ml-1 text-base text-zinc-400">
                          ({waitingPct.toFixed(0)}%)
                        </span>
                      </div>
                      <div className="text-xs text-zinc-400">
                        {waitingPct.toFixed(1)}% of total
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* In Progress Card */}
              <div
                className={`group relative overflow-hidden rounded-lg border border-zinc-800 transition-all duration-300 hover:border-blue-500/40 hover:shadow-lg ${showAccounts ? "p-3" : "p-4"}`}>
                <div className="relative z-10">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="mr-3 flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/20">
                        <Play className="h-4 w-4 text-blue-400" />
                      </div>
                      <span
                        className={`font-semibold text-white ${showAccounts ? "text-sm" : "text-base"}`}>
                        In-Progress
                      </span>
                    </div>
                    <INTooltip content="Prospects currently going through the Email campaign">
                      <Info className="h-4 w-4 cursor-pointer text-zinc-400" />
                    </INTooltip>
                  </div>
                  {showAccounts ? (
                    <div className="flex flex-col items-center gap-2">
                      <div>
                        <span className="text-lg font-bold text-white">
                          {accountsInProgress}
                        </span>
                        <span className="ml-1 text-xs text-zinc-400">
                          ({accountInProgressPct.toFixed(0)}%)
                        </span>
                      </div>
                      <div className="text-xs text-zinc-400">
                        Accounts in progress
                      </div>
                      {onViewAccounts && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onViewAccounts("InProgress");
                          }}
                          className="flex w-full items-center justify-center space-x-2 rounded-lg bg-blue-600/20 px-3 py-2 text-xs text-blue-300 transition-colors hover:bg-blue-600/30">
                          <Users className="h-3 w-3" />
                          <span>View Accounts</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      )}
                      <div className="my-2 w-full border-t border-zinc-600" />
                      <div>
                        <span className="text-lg font-bold text-white">
                          {inProgress}
                        </span>
                        <span className="ml-1 text-xs text-zinc-400">
                          ({inProgressPct.toFixed(0)}%)
                        </span>
                      </div>
                      <div className="text-xs text-zinc-400">
                        Leads in progress
                      </div>
                      {onViewProspects && (
                        // Add these classes to the wrapping div
                        <div className="flex w-full flex-col gap-2">
                          {onViewProspects && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onViewProspects("InProgress");
                              }}
                              className="flex w-full items-center justify-center space-x-2 rounded-lg bg-zinc-800/50 px-3 py-2 text-xs text-zinc-300 transition-colors hover:bg-zinc-700/50">
                              <Users className="h-3 w-3" />
                              <span>View Leads</span>
                              <ArrowRight className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2">
                      <div>
                        <span className="text-2xl font-bold text-white">
                          {inProgress}
                        </span>
                        <span className="ml-1 text-base text-zinc-400">
                          ({inProgressPct.toFixed(0)}%)
                        </span>
                      </div>
                      <div className="text-xs text-zinc-400">
                        {inProgressPct.toFixed(1)}% of total
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Completed Card */}
              <div
                className={`group relative overflow-hidden rounded-lg border border-zinc-800 transition-all duration-300 hover:border-emerald-500/40 hover:shadow-lg ${showAccounts ? "p-3" : "p-4"}`}>
                <div className="relative z-10">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="mr-3 flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/20">
                        <CheckCircle className="h-4 w-4 text-emerald-400" />
                      </div>
                      <span
                        className={`font-semibold text-white ${showAccounts ? "text-sm" : "text-base"}`}>
                        Completed
                      </span>
                    </div>
                    <INTooltip content="Prospects who completed the entire outreach sequence">
                      <Info className="h-4 w-4 cursor-pointer text-zinc-400" />
                    </INTooltip>
                  </div>
                  {showAccounts ? (
                    <div className="flex flex-col items-center gap-2">
                      <div>
                        <span className="text-lg font-bold text-white">
                          {accountCompleted ?? 0}
                        </span>
                        <span className="ml-1 text-xs text-zinc-400">
                          ({accountCompletedPct.toFixed(0)}%)
                        </span>
                      </div>
                      <div className="text-xs text-zinc-400">
                        Accounts completed
                      </div>
                      {onViewAccounts && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onViewAccounts("Completed");
                          }}
                          className="flex w-full items-center justify-center space-x-2 rounded-lg bg-blue-600/20 px-3 py-2 text-xs text-blue-300 transition-colors hover:bg-blue-600/30">
                          <Users className="h-3 w-3" />
                          <span>View Accounts</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      )}
                      <div className="my-2 w-full border-t border-zinc-600" />
                      <div>
                        <span className="text-lg font-bold text-white">
                          {completed}
                        </span>
                        <span className="ml-1 text-xs text-zinc-400">
                          ({completedPct.toFixed(0)}%)
                        </span>
                      </div>
                      <div className="text-xs text-zinc-400">
                        Leads completed
                      </div>
                      {onViewProspects && (
                        // Add these classes to the wrapping div
                        <div className="flex w-full flex-col gap-2">
                          {onViewProspects && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onViewProspects("Completed");
                              }}
                              className="flex w-full items-center justify-center space-x-2 rounded-lg bg-zinc-800/50 px-3 py-2 text-xs text-zinc-300 transition-colors hover:bg-zinc-700/50">
                              <Users className="h-3 w-3" />
                              <span>View Leads</span>
                              <ArrowRight className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2">
                      <div>
                        <span className="text-2xl font-bold text-white">
                          {completed}
                        </span>
                        <span className="ml-1 text-base text-zinc-400">
                          ({completedPct.toFixed(0)}%)
                        </span>
                      </div>
                      <div className="text-xs text-zinc-400">
                        {completedPct.toFixed(1)}% of total
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Skipped Card - Only show for if skipped is defined */}
              {skipped !== undefined && (
                <div
                  className={`group relative overflow-hidden rounded-lg border border-zinc-800 transition-all duration-300 hover:border-red-500/40 hover:shadow-lg ${showAccounts ? "p-3" : "p-4"}`}>
                  <div className="relative z-10">
                    <div className="mb-3 flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="mr-3 flex h-8 w-8 items-center justify-center rounded-lg bg-red-500/20">
                          <X className="h-4 w-4 text-red-400" />
                        </div>
                        <span
                          className={`font-semibold text-white ${showAccounts ? "text-sm" : "text-base"}`}>
                          Skipped
                        </span>
                      </div>
                      <INTooltip content="Prospects skipped due to errors, poor fit, or enrichment issues">
                        <Info className="h-4 w-4 cursor-pointer text-zinc-400" />
                      </INTooltip>
                    </div>
                    {showAccounts ? (
                      <div className="flex flex-col items-center gap-2">
                        <div>
                          <span className="text-lg font-bold text-white">
                            {accountSkipped ?? 0}
                          </span>
                          <span className="ml-1 text-xs text-zinc-400">
                            ({accountSkippedPct.toFixed(0)}%)
                          </span>
                        </div>
                        <div className="text-xs text-zinc-400">
                          Accounts skipped
                        </div>
                        {onViewAccounts && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onViewAccounts("Skipped");
                            }}
                            className="flex w-full items-center justify-center space-x-2 rounded-lg bg-blue-600/20 px-3 py-2 text-xs text-blue-300 transition-colors hover:bg-blue-600/30">
                            <Users className="h-3 w-3" />
                            <span>View Accounts</span>
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        )}
                        <div className="my-2 w-full border-t border-zinc-600" />
                        <div>
                          <span className="text-lg font-bold text-white">
                            {skipped || 0}
                          </span>
                          <span className="ml-1 text-xs text-zinc-400">
                            ({skippedPct.toFixed(0)}%)
                          </span>
                        </div>
                        <div className="text-xs text-zinc-400">
                          Leads skipped
                        </div>
                        {onViewProspects && (
                          // Add these classes to the wrapping div
                          <div className="flex w-full flex-col gap-2">
                            {onViewProspects && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onViewProspects("Skipped");
                                }}
                                className="flex w-full items-center justify-center space-x-2 rounded-lg bg-zinc-800/50 px-3 py-2 text-xs text-zinc-300 transition-colors hover:bg-zinc-700/50">
                                <Users className="h-3 w-3" />
                                <span>View Leads</span>
                                <ArrowRight className="h-3 w-3" />
                              </button>
                            )}
                            {onViewSkippedDetails && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onViewSkippedDetails();
                                }}
                                className="flex w-full items-center justify-center space-x-2 rounded-lg bg-red-600/20 px-3 py-2 text-xs text-red-300 transition-colors hover:bg-red-600/30">
                                <Info className="h-3 w-3" />
                                <span>View Details</span>
                                <ArrowRight className="h-3 w-3" />
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2">
                        <div>
                          <span className="text-2xl font-bold text-white">
                            {skipped || 0}
                          </span>
                          <span className="ml-1 text-base text-zinc-400">
                            ({skippedPct.toFixed(0)}%)
                          </span>
                        </div>
                        <div className="text-xs text-zinc-400">
                          {skippedPct.toFixed(1)}% of total
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CampaignProgress;
