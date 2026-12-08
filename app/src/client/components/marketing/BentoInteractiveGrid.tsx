"use client";

import React from "react";
import Link from "next/link";
import { Mail, Linkedin, ArrowRight, CheckCircle2 } from "lucide-react";

export function BentoInteractiveGrid() {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Tile 1: Email Sequence Visual */}
      <div className="wf-plate flex flex-col justify-between gap-6 p-7 lg:col-span-7">
        <div className="space-y-2">
          <h3>Personalized cold emails</h3>
          <p className="wf-copy text-sm">
            AI writes and sends follow-ups from your Gmail or Outlook, and stops
            the moment someone replies.
          </p>
        </div>

        {/* Visual Timeline */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div
            className="p-3.5"
            style={{
              backgroundColor: "var(--color-paper-2)",
              borderRadius: "var(--radius-control)",
            }}>
            <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: "var(--color-accent-2)" }}>
              <Mail className="h-3.5 w-3.5" />
              <span>Day 1</span>
            </div>
            <p className="mt-1.5 text-sm font-semibold" style={{ color: "var(--color-ink)" }}>
              Intro email sent
            </p>
            <p className="mt-0.5 text-xs" style={{ color: "var(--color-muted)" }}>
              A/B tested &amp; QA checked
            </p>
          </div>

          <div
            className="p-3.5"
            style={{
              backgroundColor: "var(--color-paper-2)",
              borderRadius: "var(--radius-control)",
            }}>
            <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: "var(--color-ink-2)" }}>
              <Mail className="h-3.5 w-3.5" />
              <span>Day 3</span>
            </div>
            <p className="mt-1.5 text-sm font-semibold" style={{ color: "var(--color-ink)" }}>
              Auto follow-up
            </p>
            <p className="mt-0.5 text-xs" style={{ color: "var(--color-muted)" }}>
              Recipient working hours
            </p>
          </div>

          <div
            className="p-3.5"
            style={{
              backgroundColor: "var(--color-paper-2)",
              borderRadius: "var(--radius-control)",
            }}>
            <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: "var(--color-accent-2)" }}>
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Reply</span>
            </div>
            <p className="mt-1.5 text-sm font-semibold" style={{ color: "var(--color-ink)" }}>
              Sequence paused
            </p>
            <p className="mt-0.5 text-xs" style={{ color: "var(--color-muted)" }}>
              Moved to Unibox
            </p>
          </div>
        </div>

        <div>
          <Link
            href="/email-campaigns"
            className="text-sm font-semibold"
            style={{ color: "var(--color-accent-2)" }}>
            See email campaigns
          </Link>
        </div>
      </div>

      {/* Tile 2: LinkedIn Node Flow */}
      <div className="wf-plate flex flex-col justify-between gap-6 p-7 lg:col-span-5">
        <div className="space-y-2">
          <h3>Automated LinkedIn outreach</h3>
          <p className="wf-copy text-sm">
            Visual workflows pace profile visits, invites, and follow-ups within
            daily limits.
          </p>
        </div>

        {/* Visual Node Chain */}
        <div className="flex flex-col gap-2">
          {[
            { label: "Profile visit", meta: "Warm up" },
            { label: "Connection invite", meta: "Personalized note" },
            { label: "Follow-up message", meta: "50 / day cap" },
          ].map((node, i) => (
            <div
              key={node.label}
              className="flex items-center justify-between px-4 py-2.5"
              style={{
                backgroundColor: "var(--color-paper-2)",
                borderRadius: "var(--radius-control)",
              }}>
              <span className="flex items-center gap-2.5 text-sm font-medium" style={{ color: "var(--color-ink)" }}>
                <Linkedin className="h-3.5 w-3.5" style={{ color: "var(--color-accent-2)" }} />
                {i + 1}. {node.label}
              </span>
              <span className="text-xs" style={{ color: "var(--color-muted)" }}>
                {node.meta}
              </span>
            </div>
          ))}
        </div>

        <div>
          <Link
            href="/linkedin-campaigns"
            className="text-sm font-semibold"
            style={{ color: "var(--color-accent-2)" }}>
            See LinkedIn campaigns
          </Link>
        </div>
      </div>

      {/* Tile 3: Lead Finder Visual */}
      <div className="wf-plate flex flex-col justify-between gap-6 p-7 lg:col-span-5">
        <div className="space-y-2">
          <h3>Built-in lead finder</h3>
          <p className="wf-copy text-sm">
            Paste your URL or upload a CSV. AI matches target accounts and
            decision-makers.
          </p>
        </div>

        <div
          className="space-y-3 p-4"
          style={{
            backgroundColor: "var(--color-paper-2)",
            borderRadius: "var(--radius-control)",
          }}>
          <div className="flex items-center justify-between text-xs">
            <span style={{ color: "var(--color-ink)" }}>yourcompany.com</span>
            <span style={{ color: "var(--color-accent-2)" }}>Matched</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {["VP Marketing", "Head of Sales", "Founder", "Growth Lead"].map(
              (role) => (
                <span key={role} className="wf-status-tag">
                  {role}
                </span>
              ),
            )}
          </div>
        </div>

        <div>
          <Link
            href="/how-it-works"
            className="text-sm font-semibold"
            style={{ color: "var(--color-accent-2)" }}>
            See how it works
          </Link>
        </div>
      </div>

      {/* Tile 4: Unibox & CRM Flow */}
      <div className="wf-plate flex flex-col justify-between gap-6 p-7 lg:col-span-7">
        <div className="space-y-2">
          <h3>One inbox synced to your CRM</h3>
          <p className="wf-copy text-sm">
            Every email and LinkedIn reply lands in Unibox and syncs
            automatically with HubSpot and Salesforce.
          </p>
        </div>

        {/* Visual Sync Diagram */}
        <div
          className="flex flex-col items-stretch justify-between gap-3 p-4 sm:flex-row sm:items-center"
          style={{
            backgroundColor: "var(--color-paper-2)",
            borderRadius: "var(--radius-control)",
          }}>
          <div className="flex flex-wrap gap-2">
            {["Gmail", "Outlook", "LinkedIn"].map((ch) => (
              <span key={ch} className="wf-status-tag">
                {ch}
              </span>
            ))}
          </div>

          <ArrowRight className="hidden h-4 w-4 shrink-0 sm:block" style={{ color: "var(--color-muted)" }} />

          <span className="wf-live-tag text-center">Unibox</span>

          <ArrowRight className="hidden h-4 w-4 shrink-0 sm:block" style={{ color: "var(--color-muted)" }} />

          <div className="flex flex-wrap gap-2">
            {["HubSpot", "Salesforce", "Calendly"].map((crm) => (
              <span key={crm} className="wf-status-tag">
                {crm}
              </span>
            ))}
          </div>
        </div>

        <div>
          <Link
            href="/features"
            className="text-sm font-semibold"
            style={{ color: "var(--color-accent-2)" }}>
            View all features
          </Link>
        </div>
      </div>
    </div>
  );
}
