import React from "react";
import { getSEOTags } from "@/client/utils/seo";
import { FinalCta } from "@/client/components/marketing/FinalCta";

export const metadata = getSEOTags({
  title: "Features | ReachPilot AI",
  description:
    "Email sequences, LinkedIn workflows, A/B prompt testing, Email QA, Unibox, CRM, and integrations.",
  canonicalUrlRelative: "/features",
});

const FEATURE_GROUPS = [
  {
    title: "Multi-step email sequences",
    items: [
      "One-Click AI campaign generation from any website URL",
      "ABM domain, CSV import, existing list, and event campaign modes",
      "Automated follow-up scheduling in recipient timezones",
      "Custom tracking domains and mailbox warmup support",
    ],
  },
  {
    title: "LinkedIn workflow builder",
    items: [
      "Visual node-based workflow editor for LinkedIn sequences",
      "Connection requests, profile interactions, and follow-up messages",
      "Configurable daily limits per LinkedIn seat",
      "Dedicated LinkedIn campaign performance tracking",
    ],
  },
  {
    title: "AI research and personalization",
    items: [
      "Account Fit Analysis and Lead Fit Analysis with intent signals",
      "A/B prompt testing to compare messaging variants",
      "Seller persona and company offer configuration",
      "AI-assisted response handling in Unibox",
    ],
  },
  {
    title: "Email QA and deliverability",
    items: [
      "Pre-launch Email QA checks across sequence steps",
      "Suppression lists and email verification controls",
      "Google OAuth, Microsoft Outlook, and custom SMTP/IMAP support",
      "Bounce and cancellation status tracking",
    ],
  },
  {
    title: "Unibox and built-in CRM",
    items: [
      "Unified inbox for email replies and LinkedIn messages",
      "Leads, Accounts, Opportunities, and Activity Logs",
      "Two-way sync with HubSpot and Salesforce",
      "Workspace role permissions (Admin, Member, Viewer)",
    ],
  },
  {
    title: "Video emails and analytics",
    items: [
      "Personalized campaign video generation and landing pages",
      "Calendly booking link integration on video pages",
      "Campaign-level email and LinkedIn engagement charts",
      "Prompt performance and workflow analytics",
    ],
  },
];

export default function FeaturesPage() {
  return (
    <>
      <section style={{ paddingBlock: "var(--space-2xl)" }}>
        <div className="wf-container space-y-12">
          <div className="space-y-4">
            <h1>Platform capabilities.</h1>
            <p className="wf-lead">
              Every module in ReachPilot AI is designed to work together from
              audience discovery through reply handling.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {FEATURE_GROUPS.map((group) => (
              <div key={group.title} className="wf-plate space-y-4 p-6">
                <h3>{group.title}</h3>
                <ul className="space-y-2.5 text-sm" style={{ color: "var(--color-ink-2)" }}>
                  {group.items.map((item) => (
                    <li
                      key={item}
                      className="pt-2.5"
                      style={{ borderTop: "var(--rule-hair) solid var(--color-rule)" }}>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <FinalCta />
    </>
  );
}
