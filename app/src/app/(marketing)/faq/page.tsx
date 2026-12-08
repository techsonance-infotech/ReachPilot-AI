import React from "react";
import Link from "next/link";
import { getSEOTags } from "@/client/utils/seo";
import { FaqAccordion } from "@/client/components/marketing/FaqAccordion";
import { FinalCta } from "@/client/components/marketing/FinalCta";

export const metadata = getSEOTags({
  title: "FAQ | ReachPilot AI",
  description:
    "Answers to common questions about ReachPilot AI email campaigns, LinkedIn workflows, integrations, and pricing.",
  canonicalUrlRelative: "/faq",
});

export default function FaqPage() {
  return (
    <>
      <section style={{ paddingBlock: "var(--space-2xl)" }}>
        <div className="wf-container">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-4">
              <h1>Questions</h1>
              <p className="wf-copy">
                Answers about ReachPilot AI campaigns, workflows, and plans.
                Need specifics?{" "}
                <Link href="/contact" style={{ color: "var(--color-accent)" }}>
                  Contact our team
                </Link>
                .
              </p>
            </div>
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
