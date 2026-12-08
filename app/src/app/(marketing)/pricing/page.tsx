import React from "react";
import { getSEOTags } from "@/client/utils/seo";
import { PricingSection } from "@/client/components/marketing/PricingSection";
import { FaqAccordion } from "@/client/components/marketing/FaqAccordion";
import { FinalCta } from "@/client/components/marketing/FinalCta";

export const metadata = getSEOTags({
  title: "Pricing | ReachPilot AI",
  description:
    "Compare ReachPilot AI Free Trial, Starter Tier, Pro Tier, and Enterprise plans with monthly or annual billing.",
  canonicalUrlRelative: "/pricing",
});

export default function PricingPage() {
  return (
    <>
      <section style={{ paddingBlock: "var(--space-2xl)" }}>
        <div className="wf-container space-y-12">
          <div className="space-y-4">
            <h1>Plans and monthly quotas.</h1>
            <p className="wf-lead">
              Start on the Free Trial or choose Starter, Pro, or custom
              Enterprise plans. Annual billing includes a 20% discount.
            </p>
          </div>
          <PricingSection />
        </div>
      </section>

      <section style={{ paddingBlock: "var(--section-gap-s)" }}>
        <div className="wf-container">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <h2 className="lg:col-span-4">Billing questions</h2>
            <div className="lg:col-span-8">
              <FaqAccordion />
            </div>
          </div>
        </div>
      </section>

      <FinalCta />
    </>
  );
}
