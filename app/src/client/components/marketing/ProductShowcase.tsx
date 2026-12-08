"use client";

import React, { useState } from "react";

type TabId = "dashboard" | "email" | "linkedin" | "unibox" | "analytics";

interface ShowcaseTab {
  id: TabId;
  label: string;
  title: string;
  description: string;
  rows: { label: string; value: string }[];
}

const TABS: ShowcaseTab[] = [
  {
    id: "dashboard",
    label: "Campaigns",
    title: "Monitor every email and LinkedIn campaign in one view",
    description:
      "Track campaign mode, lead counts, sending schedules, and execution state across your workspace without switching tools.",
    rows: [
      { label: "Campaign modes", value: "One-Click, ABM, CSV, Event" },
      { label: "Mailbox providers", value: "Gmail, Outlook, SMTP/IMAP" },
      { label: "Schedule window", value: "Mon to Fri, working hours" },
      { label: "Workspace roles", value: "Admin, Member, Viewer" },
    ],
  },
  {
    id: "email",
    label: "Email builder",
    title: "AI-assisted email sequences with A/B prompt testing",
    description:
      "Generate multi-step sequences from a website URL, compare prompt variants, and run Email QA checks before launch.",
    rows: [
      { label: "Sequence control", value: "Multi-step, pauses on reply" },
      { label: "Prompt testing", value: "A/B variant comparison" },
      { label: "Deliverability", value: "Email QA, warmup, custom domain" },
      { label: "Media option", value: "Personalized video landing page" },
    ],
  },
  {
    id: "linkedin",
    label: "LinkedIn workflows",
    title: "Visual node-based LinkedIn outreach workflows",
    description:
      "Combine profile visits, connection requests, and follow-up messages with configurable daily limits per LinkedIn seat.",
    rows: [
      { label: "Workflow editor", value: "Visual node canvas" },
      { label: "Starter limit", value: "50 messages per day" },
      { label: "Pro limit", value: "150 messages per day" },
      { label: "Message tracking", value: "Synced to Unibox threads" },
    ],
  },
  {
    id: "unibox",
    label: "Unibox & CRM",
    title: "Unified reply inbox connected to built-in CRM records",
    description:
      "Manage prospect replies across email and LinkedIn in Unibox and sync leads, accounts, and opportunities to your CRM.",
    rows: [
      { label: "Reply handling", value: "Sentiment tags and AI drafts" },
      { label: "CRM objects", value: "Leads, Accounts, Opportunities" },
      { label: "HubSpot", value: "List import and activity sync" },
      { label: "Salesforce", value: "OAuth and field mapping" },
    ],
  },
  {
    id: "analytics",
    label: "Analytics",
    title: "Track delivery, engagement, and prompt performance",
    description:
      "Measure email and LinkedIn progression over time with campaign-level and prompt-level telemetry.",
    rows: [
      { label: "Email delivery", value: "Sent, Delivered, Bounced" },
      { label: "Email engagement", value: "Opened, Clicked, Replied" },
      { label: "LinkedIn activity", value: "Connections and replies" },
      { label: "Prompt reporting", value: "Variant performance breakdown" },
    ],
  },
];

export function ProductShowcase() {
  const [activeTab, setActiveTab] = useState<TabId>("dashboard");
  const current = TABS.find((t) => t.id === activeTab) || TABS[0];

  return (
    <div className="space-y-6">
      {/* Clean segmented pill tabs */}
      <div
        role="tablist"
        aria-label="Product capabilities"
        className="inline-flex flex-wrap gap-1.5 p-1.5"
        style={{
          backgroundColor: "var(--color-paper-2)",
          border: "var(--rule-hair) solid var(--color-rule)",
          borderRadius: "var(--radius-control)",
        }}>
        {TABS.map((tab) => {
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className="px-4 py-2 text-sm font-medium transition-colors"
              style={{
                borderRadius: "6px",
                backgroundColor: isActive ? "var(--color-accent)" : "transparent",
                color: isActive ? "var(--color-accent-ink)" : "var(--color-ink-2)",
                fontWeight: isActive ? 600 : 500,
                transitionDuration: "var(--dur-micro)",
              }}>
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Flat split panel */}
      <div
        role="tabpanel"
        className="wf-plate grid grid-cols-1 gap-8 p-6 sm:p-10 lg:grid-cols-12 lg:items-start">
        <div className="space-y-3 lg:col-span-5">
          <h3>{current.title}</h3>
          <p className="wf-copy text-sm">{current.description}</p>
        </div>

        <div className="lg:col-span-7">
          <dl>
            {current.rows.map((row, idx) => (
              <div
                key={row.label}
                className="flex flex-col justify-between gap-1 py-3.5 sm:flex-row sm:items-center"
                style={{
                  borderTop: idx > 0 ? "var(--rule-hair) solid var(--color-rule)" : "none",
                }}>
                <dt className="text-sm font-medium" style={{ color: "var(--color-muted)" }}>
                  {row.label}
                </dt>
                <dd className="text-sm font-semibold" style={{ color: "var(--color-ink)" }}>
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
