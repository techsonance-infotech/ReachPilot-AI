"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Globe,
  Sparkles,
  Send,
  Inbox,
  CheckCircle2,
  Mail,
  Linkedin,
  Clock,
  Calendar,
} from "lucide-react";

interface StepItem {
  num: string;
  title: string;
  summary: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
}

const STEPS: StepItem[] = [
  {
    num: "01",
    title: "You pick the target",
    summary: "Paste your website URL, upload a CSV, or add ABM domains.",
    icon: Globe,
  },
  {
    num: "02",
    title: "AI writes the outreach",
    summary: "Personalized email sequences and LinkedIn messages are drafted for each lead.",
    icon: Sparkles,
  },
  {
    num: "03",
    title: "Auto-sends from your accounts",
    summary: "Delivered from your connected Gmail, Outlook, and LinkedIn in business hours.",
    icon: Send,
  },
  {
    num: "04",
    title: "Replies book meetings",
    summary: "Follow-ups pause on reply and interested leads sync to your CRM.",
    icon: Inbox,
  },
];

export function HowItWorksInteractive() {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
      {/* Left: Interactive Step Rail */}
      <div className="flex flex-col gap-2.5 lg:col-span-5">
        {STEPS.map((step, idx) => {
          const Icon = step.icon;
          const isActive = idx === activeIndex;
          return (
            <button
              key={step.num}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className="relative flex w-full items-start gap-3.5 p-4 text-left transition-colors"
              style={{
                borderRadius: "var(--radius-card)",
                backgroundColor: isActive
                  ? "var(--color-paper-2)"
                  : "transparent",
                border: isActive
                  ? "var(--rule-hair) solid var(--color-ink-rule)"
                  : "var(--rule-hair) solid var(--color-rule)",
                transitionDuration: "var(--dur-micro)",
              }}>
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center"
                style={{
                  borderRadius: "var(--radius-control)",
                  backgroundColor: isActive
                    ? "var(--color-accent)"
                    : "var(--color-paper-3)",
                  color: isActive
                    ? "var(--color-accent-ink)"
                    : "var(--color-muted)",
                }}>
                <Icon className="h-4 w-4" />
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-base font-semibold"
                    style={{
                      color: isActive
                        ? "var(--color-ink)"
                        : "var(--color-ink-2)",
                    }}>
                    {step.title}
                  </span>
                  <span
                    className="text-xs font-medium"
                    style={{ color: "var(--color-muted)" }}>
                    {step.num}
                  </span>
                </div>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: "var(--color-muted)" }}>
                  {step.summary}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Right: Rich Visual Product Stage */}
      <div
        className="wf-plate p-6 lg:col-span-7"
        style={{
          background:
            "radial-gradient(ellipse 90% 60% at 50% 0%, var(--color-paper-2), var(--color-paper-3))",
        }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeIndex}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="flex flex-col gap-5">
            {activeIndex === 0 && (
              <>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold" style={{ color: "var(--color-accent-2)" }}>
                      One-Click Campaign Input
                    </span>
                    <span className="wf-status-tag">Account &amp; Lead Fit</span>
                  </div>

                  <div
                    className="flex items-center justify-between gap-3 px-4 py-3"
                    style={{
                      borderRadius: "var(--radius-control)",
                      backgroundColor: "var(--color-paper)",
                      border: "var(--rule-hair) solid var(--color-ink-rule)",
                    }}>
                    <span className="truncate text-sm" style={{ color: "var(--color-ink)" }}>
                      https://yourcompany.com
                    </span>
                    <span className="wf-live-tag shrink-0">100 leads matched</span>
                  </div>
                </div>

                <div style={{ borderTop: "var(--rule-hair) solid var(--color-rule)" }}>
                  {[
                    { name: "Jordan Lee", role: "VP Marketing · Northwind", fit: "High fit" },
                    { name: "Priya Nair", role: "Head of Sales · Contoso", fit: "High fit" },
                    { name: "Samir Patel", role: "Founder · Fabrikam", fit: "Matched" },
                  ].map((lead) => (
                    <div
                      key={lead.name}
                      className="flex items-center justify-between py-3.5"
                      style={{ borderBottom: "var(--rule-hair) solid var(--color-rule)" }}>
                      <div>
                        <p className="text-sm font-semibold" style={{ color: "var(--color-ink)" }}>
                          {lead.name}
                        </p>
                        <p className="text-xs" style={{ color: "var(--color-muted)" }}>
                          {lead.role}
                        </p>
                      </div>
                      <span className="text-xs font-semibold" style={{ color: "var(--color-accent-2)" }}>
                        {lead.fit}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}

            {activeIndex === 1 && (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold" style={{ color: "var(--color-accent-2)" }}>
                    Generated Multi-Channel Sequence
                  </span>
                  <span className="wf-live-tag">Email QA Passed</span>
                </div>

                <div className="space-y-4">
                  <div
                    className="space-y-2 p-4"
                    style={{
                      borderRadius: "var(--radius-control)",
                      backgroundColor: "var(--color-paper)",
                    }}>
                    <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: "var(--color-ink)" }}>
                      <Mail className="h-3.5 w-3.5" style={{ color: "var(--color-accent-2)" }} />
                      <span>Email 1 · Variant A</span>
                    </div>
                    <p className="text-sm font-semibold" style={{ color: "var(--color-ink)" }}>
                      Subject: Quick question on Northwind&apos;s outbound
                    </p>
                    <p className="text-xs leading-relaxed" style={{ color: "var(--color-ink-2)" }}>
                      Hi Jordan, noticed your team is hiring SDRs this quarter.
                      We help B2B teams coordinate email and LinkedIn sequences
                      from one workspace.
                    </p>
                  </div>

                  <div
                    className="space-y-2 p-4"
                    style={{
                      borderRadius: "var(--radius-control)",
                      backgroundColor: "var(--color-paper)",
                    }}>
                    <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: "var(--color-ink)" }}>
                      <Linkedin className="h-3.5 w-3.5" style={{ color: "var(--color-accent-2)" }} />
                      <span>LinkedIn Step · Connection Note</span>
                    </div>
                    <p className="text-xs leading-relaxed" style={{ color: "var(--color-ink-2)" }}>
                      &ldquo;Hi Jordan, saw your recent post on outbound ops at
                      Northwind. Would love to connect.&rdquo;
                    </p>
                  </div>
                </div>
              </>
            )}

            {activeIndex === 2 && (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold" style={{ color: "var(--color-accent-2)" }}>
                    Automated Sending &amp; Pacing
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs" style={{ color: "var(--color-muted)" }}>
                    <Clock className="h-3.5 w-3.5" />
                    Mon–Fri · 08:00–19:00
                  </span>
                </div>

                <div style={{ borderTop: "var(--rule-hair) solid var(--color-rule)" }}>
                  {[
                    {
                      account: "alex@yourcompany.com",
                      provider: "Google Workspace OAuth",
                      status: "Warmup active",
                    },
                    {
                      account: "sales@yourcompany.com",
                      provider: "Microsoft Outlook",
                      status: "Recipient TZ",
                    },
                    {
                      account: "LinkedIn Seat #1",
                      provider: "50 messages / day limit",
                      status: "Pacing active",
                    },
                  ].map((sender) => (
                    <div
                      key={sender.account}
                      className="flex items-center justify-between py-4"
                      style={{ borderBottom: "var(--rule-hair) solid var(--color-rule)" }}>
                      <div>
                        <p className="text-sm font-semibold" style={{ color: "var(--color-ink)" }}>
                          {sender.account}
                        </p>
                        <p className="text-xs" style={{ color: "var(--color-muted)" }}>
                          {sender.provider}
                        </p>
                      </div>
                      <span className="wf-status-tag">{sender.status}</span>
                    </div>
                  ))}
                </div>
              </>
            )}

            {activeIndex === 3 && (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold" style={{ color: "var(--color-accent-2)" }}>
                    Unibox Reply &amp; CRM Sync
                  </span>
                  <span className="wf-live-tag">Follow-ups paused</span>
                </div>

                <div
                  className="space-y-3 p-5"
                  style={{
                    borderRadius: "var(--radius-control)",
                    backgroundColor: "var(--color-paper)",
                  }}>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold" style={{ color: "var(--color-ink)" }}>
                      Jordan Lee · VP Marketing
                    </span>
                    <span className="text-xs font-semibold" style={{ color: "var(--color-accent-2)" }}>
                      Interested
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed" style={{ color: "var(--color-ink-2)" }}>
                    &ldquo;This looks relevant for Q1. Can you send over your
                    Calendly link so we can book 15 minutes?&rdquo;
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs" style={{ color: "var(--color-ink-2)" }}>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4" style={{ color: "var(--color-accent-2)" }} />
                    Synced to HubSpot &amp; Salesforce
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-4 w-4" style={{ color: "var(--color-accent-2)" }} />
                    Calendly link ready
                  </span>
                </div>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
