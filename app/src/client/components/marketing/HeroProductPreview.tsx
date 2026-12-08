"use client";

import React, { useState } from "react";
import { Mail, Linkedin, Target, Inbox, CheckCircle2, Calendar } from "lucide-react";

interface WorkspaceMode {
  id: string;
  label: string;
  channel: string;
  status: string;
  schedule: string;
  quota: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  steps: { title: string; subtitle: string }[];
}

const MODES: WorkspaceMode[] = [
  {
    id: "one-click",
    label: "One-Click Email",
    channel: "Sample campaign from https://example.com",
    status: "Active",
    schedule: "Mon–Fri, 08:00–19:00",
    quota: "400 / mo",
    icon: Mail,
    steps: [
      {
        title: "Target: VP of Marketing (100 matched leads)",
        subtitle: "AI analyzed website offer, buyer personas, and account fit",
      },
      {
        title: "Email 1: Scaling outbound at Example Corp",
        subtitle:
          "\"Hi Jordan, noticed your team is expanding pipeline operations...\"",
      },
      {
        title: "Email 2 (Day 3): Automated follow-up + Email QA passed",
        subtitle: "Sends in recipient timezone and pauses automatically on reply",
      },
    ],
  },
  {
    id: "linkedin",
    label: "LinkedIn Workflow",
    channel: "Node-based LinkedIn sequence",
    status: "Active",
    schedule: "50 messages / day",
    quota: "Daily cap",
    icon: Linkedin,
    steps: [
      {
        title: "1. Profile visit and follow",
        subtitle: "Queued for prospects from Sales Navigator or campaign list",
      },
      {
        title: "2. Personalized connection request",
        subtitle:
          "\"Hi Jordan, saw your post on outbound ops. Would love to connect.\"",
      },
      {
        title: "3. Follow-up message after acceptance",
        subtitle: "Tracked inside Unibox with daily sending caps enforced",
      },
    ],
  },
  {
    id: "abm",
    label: "ABM Domains",
    channel: "Account-based domain targeting",
    status: "Scheduled",
    schedule: "Recipient timezone",
    quota: "100 / mo",
    icon: Target,
    steps: [
      {
        title: "Upload target company domains",
        subtitle: "Score accounts with AI fit analysis and intent signals",
      },
      {
        title: "Map decision makers per account",
        subtitle: "Filter by role, seniority, department, and location",
      },
      {
        title: "Launch coordinated outreach",
        subtitle: "Run A/B prompt tests and sync engagement to your CRM",
      },
    ],
  },
  {
    id: "unibox",
    label: "Unibox & CRM",
    channel: "Unified email and LinkedIn replies",
    status: "Synced",
    schedule: "HubSpot / Salesforce",
    quota: "2-way sync",
    icon: Inbox,
    steps: [
      {
        title: "Jordan · VP Marketing (Email reply)",
        subtitle:
          "\"Looks relevant for Q1. Can you share your Calendly link?\"",
      },
      {
        title: "AI sentiment: Interested · Follow-ups paused",
        subtitle: "Draft reply ready or auto-handled from your knowledge base",
      },
      {
        title: "Synced to CRM pipeline",
        subtitle: "Lead, Account, and Opportunity updated in HubSpot / Salesforce",
      },
    ],
  },
];

export function HeroProductPreview() {
  const [selectedId, setSelectedId] = useState<string>("one-click");
  const current = MODES.find((m) => m.id === selectedId) || MODES[0];

  return (
    <div
      className="wf-plate overflow-hidden shadow-2xl"
      aria-label="ReachPilot AI campaign workspace preview">
      {/* Top Workspace Bar */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
        style={{
          backgroundColor: "var(--color-paper-2)",
          borderBottom: "var(--rule-hair) solid var(--color-rule)",
        }}>
        <div className="flex items-center gap-2.5">
          <span className="text-sm font-semibold" style={{ color: "var(--color-ink)" }}>
            ReachPilot AI Workspace
          </span>
          <span className="wf-live-tag">{current.status}</span>
        </div>
        <div
          className="flex items-center gap-2 text-xs"
          style={{ color: "var(--color-muted)" }}>
          <Calendar className="h-3.5 w-3.5" />
          <span>{current.schedule}</span>
        </div>
      </div>

      {/* Interactive Split Workspace */}
      <div className="grid grid-cols-1 md:grid-cols-12">
        {/* Left: Mode Selector */}
        <div
          className="flex flex-col gap-1 p-3 md:col-span-5"
          style={{
            borderBottom: "var(--rule-hair) solid var(--color-rule)",
            backgroundColor: "var(--color-paper-3)",
          }}>
          {MODES.map((mode) => {
            const Icon = mode.icon;
            const active = mode.id === selectedId;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => setSelectedId(mode.id)}
                className="flex w-full items-center justify-between gap-3 px-3.5 py-3 text-left transition-colors"
                style={{
                  borderRadius: "var(--radius-control)",
                  backgroundColor: active ? "var(--color-paper-2)" : "transparent",
                  border: active
                    ? "var(--rule-hair) solid var(--color-ink-rule)"
                    : "var(--rule-hair) solid transparent",
                  transitionDuration: "var(--dur-micro)",
                }}>
                <span className="flex items-center gap-2.5">
                  <Icon
                    className="h-4 w-4 shrink-0"
                    style={{
                      color: active ? "var(--color-accent-2)" : "var(--color-muted)",
                    }}
                  />
                  <span
                    className="text-sm font-medium"
                    style={{
                      color: active ? "var(--color-ink)" : "var(--color-ink-2)",
                    }}>
                    {mode.label}
                  </span>
                </span>
                <span
                  className="text-xs"
                  style={{ color: "var(--color-muted)" }}>
                  {mode.quota}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right: Active Sequence Steps */}
        <div
          className="flex flex-col justify-between p-5 md:col-span-7"
          style={{
            borderLeft: "var(--rule-hair) solid var(--color-rule)",
            backgroundColor: "var(--color-paper)",
          }}>
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span
                className="text-xs font-semibold"
                style={{ color: "var(--color-accent-2)" }}>
                {current.channel}
              </span>
            </div>

            <div style={{ borderTop: "var(--rule-hair) solid var(--color-rule)" }}>
              {current.steps.map((step) => (
                <div
                  key={step.title}
                  className="py-3.5"
                  style={{
                    borderBottom: "var(--rule-hair) solid var(--color-rule)",
                  }}>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0"
                      style={{ color: "var(--color-accent-2)" }}
                    />
                    <div>
                      <p
                        className="text-sm font-semibold"
                        style={{ color: "var(--color-ink)" }}>
                        {step.title}
                      </p>
                      <p
                        className="mt-0.5 text-xs leading-relaxed"
                        style={{ color: "var(--color-ink-2)" }}>
                        {step.subtitle}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
