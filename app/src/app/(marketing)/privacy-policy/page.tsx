import React from "react";
import Link from "next/link";
import { getSEOTags } from "@/client/utils/seo";

export const metadata = getSEOTags({
  title: "Privacy Policy | ReachPilot AI",
  description: "Privacy Policy for ReachPilot AI.",
  canonicalUrlRelative: "/privacy-policy",
});

export default function PrivacyPolicyPage() {
  return (
    <article style={{ paddingBlock: "var(--space-2xl)" }}>
      <div className="wf-container max-w-3xl space-y-8">
        <div className="space-y-2">
          <h1>Privacy policy</h1>
          <p className="text-sm" style={{ color: "var(--color-muted)" }}>
            ReachPilot AI,{" "}
            <a href="mailto:hello@reachpilot.ai">hello@reachpilot.ai</a>
          </p>
        </div>

        <div className="space-y-6 text-sm leading-relaxed" style={{ color: "var(--color-ink-2)" }}>
          <section className="space-y-2">
            <h3>1. Information we collect</h3>
            <p>
              We collect account details you provide during registration (such
              as name and work email), workspace and campaign configuration
              data, and integration credentials required to operate your
              connected email, LinkedIn, and CRM workflows.
            </p>
          </section>

          <section className="space-y-2">
            <h3>2. How we use information</h3>
            <p>
              Information is used to deliver outbound campaign execution, email
              and LinkedIn sequence scheduling, reply tracking in Unibox, CRM
              synchronization, billing via Stripe, and customer support.
            </p>
          </section>

          <section className="space-y-2">
            <h3>3. Data security and contact</h3>
            <p>
              If you have questions about your data or wish to request
              deletion, contact us at{" "}
              <a
                href="mailto:hello@reachpilot.ai"
                style={{ color: "var(--color-accent)" }}>
                hello@reachpilot.ai
              </a>{" "}
              or via our{" "}
              <Link href="/contact" style={{ color: "var(--color-accent)" }}>
                Contact page
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </article>
  );
}
