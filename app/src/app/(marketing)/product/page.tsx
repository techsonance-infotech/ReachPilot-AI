import React from "react";
import Link from "next/link";
import { getSEOTags } from "@/client/utils/seo";
import { ProductShowcase } from "@/client/components/marketing/ProductShowcase";
import { FinalCta } from "@/client/components/marketing/FinalCta";

export const metadata = getSEOTags({
  title: "Product Overview | ReachPilot AI",
  description:
    "Explore how ReachPilot AI unifies campaign creation, email and LinkedIn sequences, Unibox, CRM, and analytics.",
  canonicalUrlRelative: "/product",
});

export default function ProductPage() {
  return (
    <>
      <section style={{ paddingBlock: "var(--space-2xl)" }}>
        <div className="wf-container space-y-12">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="space-y-4 lg:col-span-7">
              <h1>One workspace for every outbound channel.</h1>
              <p className="wf-lead">
                ReachPilot AI connects target discovery, email sequences,
                LinkedIn workflows, Unibox reply handling, and CRM sync.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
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
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: "AI fit and discovery",
                body: "Analyze target websites, ABM domains, and buyer personas before generating outreach.",
              },
              {
                title: "Multi-mode campaigns",
                body: "Launch One-Click, ABM Domain, CSV/Existing List, Event, and LinkedIn campaigns.",
              },
              {
                title: "Unibox and built-in CRM",
                body: "Manage replies with sentiment tagging alongside Leads, Accounts, and Opportunities.",
              },
              {
                title: "Campaign telemetry",
                body: "Monitor delivery, opens, clicks, replies, and A/B prompt performance.",
              },
            ].map((card) => (
              <div key={card.title} className="wf-plate space-y-3 p-6">
                <h3>{card.title}</h3>
                <p className="wf-copy text-sm">{card.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="wf-band">
        <div className="wf-container">
          <ProductShowcase />
        </div>
      </section>

      <FinalCta />
    </>
  );
}
