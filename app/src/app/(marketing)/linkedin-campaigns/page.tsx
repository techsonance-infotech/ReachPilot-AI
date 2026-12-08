import React from "react";
import Link from "next/link";
import { getSEOTags } from "@/client/utils/seo";
import { FinalCta } from "@/client/components/marketing/FinalCta";

export const metadata = getSEOTags({
  title: "LinkedIn Campaigns | ReachPilot AI",
  description:
    "Build visual LinkedIn outreach workflows with connection requests, profile interactions, follow-up messages, and daily rate limits.",
  canonicalUrlRelative: "/linkedin-campaigns",
});

export default function LinkedInCampaignsPage() {
  return (
    <>
      <section style={{ paddingBlock: "var(--space-2xl)" }}>
        <div className="wf-container">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
            <div className="space-y-6 lg:col-span-6">
              <h1>Visual LinkedIn workflows with daily pacing.</h1>
              <p className="wf-lead">
                Design structured LinkedIn sequences using ReachPilot AI&apos;s
                visual workflow builder. Combine connection requests, profile
                interactions, and follow-up messages within daily limits.
              </p>
              <ul className="space-y-3 text-sm" style={{ color: "var(--color-ink-2)" }}>
                {[
                  "Node-based workflow builder with reusable sequence templates",
                  "Configurable daily caps for connections, messages, and interactions",
                  "Dedicated LinkedIn message thread view inside Unibox",
                  "Campaign-level LinkedIn activity and reply analytics",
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
                  Start a LinkedIn campaign
                </Link>
              </div>
            </div>

            <div className="wf-plate p-6 sm:p-8 lg:col-span-6">
              <h3>LinkedIn workflow architecture</h3>
              <ol className="mt-6 space-y-4">
                {[
                  {
                    step: "1. Prospect targeting and lists",
                    detail:
                      "Select prospects from campaign lists or Sales Navigator and basic workflows.",
                  },
                  {
                    step: "2. Visual workflow builder",
                    detail:
                      "Connect action and condition nodes for profile visits, follows, and connection requests.",
                  },
                  {
                    step: "3. Personalized follow-up messages",
                    detail:
                      "Send tailored follow-up messages after connection acceptance.",
                  },
                  {
                    step: "4. Daily limits and monitoring",
                    detail:
                      "Track daily message quotas and manage LinkedIn replies in Unibox.",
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
