import React from "react";
import { getSEOTags } from "@/client/utils/seo";
import { ContactDemoForm } from "@/client/components/marketing/ContactDemoForm";

export const metadata = getSEOTags({
  title: "Book a Demo and Contact Sales | ReachPilot AI",
  description:
    "Request a walkthrough of ReachPilot AI or discuss Enterprise plans and custom credit volumes.",
  canonicalUrlRelative: "/contact",
});

export default function ContactPage() {
  return (
    <section style={{ paddingBlock: "var(--space-2xl)" }}>
      <div className="wf-container">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          <div className="space-y-6 lg:col-span-5">
            <h1>Talk with the ReachPilot AI team.</h1>
            <p className="wf-lead">
              Request a walkthrough of One-Click, ABM, and LinkedIn workflows or
              discuss custom Enterprise credit pools.
            </p>

            <ul className="space-y-3 text-sm" style={{ color: "var(--color-ink-2)" }}>
              {[
                "Walkthrough of email sequences and LinkedIn workflows",
                "Guidance on mailbox warmup, custom domains, and deliverability",
                "Custom Enterprise seat, workspace, and credit configurations",
              ].map((item) => (
                <li
                  key={item}
                  className="pt-3"
                  style={{ borderTop: "var(--rule-hair) solid var(--color-rule)" }}>
                  {item}
                </li>
              ))}
            </ul>

            <p className="text-sm" style={{ color: "var(--color-muted)" }}>
              Direct email:{" "}
              <a
                href="mailto:hello@reachpilot.ai"
                style={{ color: "var(--color-ink)" }}>
                hello@reachpilot.ai
              </a>
            </p>
          </div>

          <div className="lg:col-span-7">
            <ContactDemoForm />
          </div>
        </div>
      </div>
    </section>
  );
}
