import React from "react";
import Link from "next/link";
import { getSEOTags, renderSchemaTags } from "@/client/utils/seo";
import { HeroProductPreview } from "@/client/components/marketing/HeroProductPreview";
import { HowItWorksInteractive } from "@/client/components/marketing/HowItWorksInteractive";
import { BentoInteractiveGrid } from "@/client/components/marketing/BentoInteractiveGrid";
import { TrustSafeguards } from "@/client/components/marketing/TrustSafeguards";
import { PricingSection } from "@/client/components/marketing/PricingSection";
import { FaqAccordion } from "@/client/components/marketing/FaqAccordion";
import { FinalCta } from "@/client/components/marketing/FinalCta";

export const metadata = getSEOTags({
  title: "ReachPilot AI | Email and LinkedIn Outbound Platform",
  description:
    "Launch, schedule, and track email and LinkedIn outreach campaigns from one workspace.",
  canonicalUrlRelative: "/",
});

export default function HomePage() {
  return (
    <>
      {renderSchemaTags()}

      {/* Hero: Stage posture with subtle top radial depth */}
      <section
        className="flex min-h-[calc(100dvh-65px)] items-center"
        style={{
          paddingBlock: "var(--space-xl)",
          background:
            "radial-gradient(ellipse 80% 50% at 50% 0%, var(--color-paper-2), var(--color-paper))",
        }}>
        <div className="wf-container">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-6 lg:col-span-5">
              <h1>AI outbound for email and LinkedIn.</h1>
              <p className="wf-lead">
                Paste your website URL or upload leads. ReachPilot AI researches
                accounts, writes personalized sequences, and tracks replies in
                one inbox.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/register"
                  className="wf-btn wf-btn--primary"
                  style={{ textDecoration: "none" }}>
                  Start free trial
                </Link>
                <Link
                  href="/contact"
                  className="wf-btn"
                  style={{ textDecoration: "none" }}>
                  Book a demo
                </Link>
              </div>
              <p className="text-xs" style={{ color: "var(--color-muted)" }}>
                $0 Free Trial available. Supports Google OAuth, Outlook,
                LinkedIn, HubSpot, and Salesforce.
              </p>
            </div>

            <div className="lg:col-span-7">
              <HeroProductPreview />
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Interactive 4-step outbound flow */}
      <section style={{ paddingBlock: "var(--section-gap-s)" }}>
        <div className="wf-container space-y-10">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
            <h2 className="lg:col-span-6">
              From website URL to booked reply
            </h2>
            <p className="wf-lead lg:col-span-6">
              Click any step to see what you provide and what ReachPilot AI
              automates.
            </p>
          </div>
          <HowItWorksInteractive />
        </div>
      </section>

      {/* Section 3: Interactive Asymmetric Bento Grid */}
      <section style={{ paddingBlock: "var(--section-gap-s)" }}>
        <div className="wf-container space-y-10">
          <h2>Built for email, LinkedIn, and CRM sync</h2>
          <BentoInteractiveGrid />
        </div>
      </section>

      {/* Section 4: Verified Safeguards & Trust */}
      <section style={{ paddingBlock: "var(--section-gap-s)" }}>
        <div className="wf-container space-y-10">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
            <h2 className="lg:col-span-6">
              Safeguards built into every send
            </h2>
            <p className="wf-lead lg:col-span-6">
              Protect your sender reputation, LinkedIn accounts, and workspace
              data by default.
            </p>
          </div>
          <TrustSafeguards />
        </div>
      </section>

      {/* Section 4: Pricing Band */}
      <section id="pricing" className="wf-band">
        <div className="wf-container space-y-10">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
            <h2 className="lg:col-span-6">Plans and monthly quotas</h2>
            <p className="wf-lead lg:col-span-6">
              Start on the Free Trial or select Starter, Pro, or Enterprise
              billing.
            </p>
          </div>
          <PricingSection />
        </div>
      </section>

      {/* Section 5: FAQ Rows */}
      <section style={{ paddingBlock: "var(--section-gap-s)" }}>
        <div className="wf-container">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-4">
              <h2>Questions</h2>
              <p className="wf-copy">
                Answers based on the ReachPilot AI platform.
              </p>
            </div>
            <div className="lg:col-span-8">
              <FaqAccordion />
            </div>
          </div>
        </div>
      </section>

      {/* Section 6: Final CTA */}
      <FinalCta />
    </>
  );
}
