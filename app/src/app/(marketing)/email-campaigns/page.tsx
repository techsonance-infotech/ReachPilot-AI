import React from "react";
import Link from "next/link";
import { getSEOTags } from "@/client/utils/seo";
import { FinalCta } from "@/client/components/marketing/FinalCta";

export const metadata = getSEOTags({
  title: "Email Campaigns | ReachPilot AI",
  description:
    "Create, test, QA, and schedule personalized outbound email sequences with One-Click, ABM, and CSV workflows.",
  canonicalUrlRelative: "/email-campaigns",
});

export default function EmailCampaignsPage() {
  return (
    <>
      <section style={{ paddingBlock: "var(--space-2xl)" }}>
        <div className="wf-container">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
            <div className="space-y-6 lg:col-span-6">
              <h1>Email sequences built for deliverability.</h1>
              <p className="wf-lead">
                Launch targeted email outreach from a website URL, ABM domain
                list, or CSV upload. Generate personalized sequences, run A/B
                prompt tests, validate with Email QA, and send in recipient
                working hours.
              </p>
              <ul className="space-y-3 text-sm" style={{ color: "var(--color-ink-2)" }}>
                {[
                  "Multi-step follow-up sequences with automatic pause on reply",
                  "Google OAuth, Microsoft Outlook, and custom SMTP/IMAP mailboxes",
                  "Email warmup credits and custom tracking domain support",
                  "Optional personalized video emails and Calendly booking links",
                ].map((item) => (
                  <li
                    key={item}
                    className="pt-3"
                    style={{ borderTop: "var(--rule-hair) solid var(--color-rule)" }}>
                    {item}
                  </li>
                ))}
              </ul>
              <div className="pt-2">
                <Link
                  href="/register"
                  className="wf-btn wf-btn--primary"
                  style={{ textDecoration: "none" }}>
                  Launch an email campaign
                </Link>
              </div>
            </div>

            <div className="wf-plate p-6 sm:p-8 lg:col-span-6">
              <h3>Email campaign sequence</h3>
              <ol className="mt-6 space-y-4">
                {[
                  {
                    step: "1. Audience and fit analysis",
                    detail:
                      "Analyze target accounts, buyer personas, and lead fit before writing copy.",
                  },
                  {
                    step: "2. A/B prompt generation",
                    detail:
                      "Create multi-step emails with personalization fields and prompt variants.",
                  },
                  {
                    step: "3. Email QA and schedule",
                    detail:
                      "Run automated QA checks and configure Monday to Friday working hours.",
                  },
                  {
                    step: "4. Unibox and analytics",
                    detail:
                      "Track Sent, Delivered, Opened, Clicked, Replied, and Bounced.",
                  },
                ].map((s) => (
                  <li
                    key={s.step}
                    className="pt-4"
                    style={{ borderTop: "var(--rule-hair) solid var(--color-rule)" }}>
                    <p className="text-sm font-extrabold" style={{ color: "var(--color-ink)" }}>
                      {s.step}
                    </p>
                    <p className="mt-1 text-xs" style={{ color: "var(--color-ink-2)" }}>
                      {s.detail}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      <FinalCta />
    </>
  );
}
