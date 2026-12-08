import React from "react";
import Link from "next/link";
import { getSEOTags } from "@/client/utils/seo";

export const metadata = getSEOTags({
  title: "Terms of Service | ReachPilot AI",
  description: "Terms of Service for ReachPilot AI.",
  canonicalUrlRelative: "/terms-of-service",
});

export default function TermsOfServicePage() {
  return (
    <article style={{ paddingBlock: "var(--space-2xl)" }}>
      <div className="wf-container max-w-3xl space-y-8">
        <div className="space-y-2">
          <h1>Terms of service</h1>
          <p className="text-sm" style={{ color: "var(--color-muted)" }}>
            ReachPilot AI,{" "}
            <a href="mailto:hello@reachpilot.ai">hello@reachpilot.ai</a>
          </p>
        </div>

        <div className="space-y-6 text-sm leading-relaxed" style={{ color: "var(--color-ink-2)" }}>
          <section className="space-y-2">
            <h3>1. Use of service</h3>
            <p>
              ReachPilot AI provides campaign management, outbound email, and
              LinkedIn workflow tools for business use. You are responsible for
              ensuring your outreach complies with applicable laws and platform
              policies.
            </p>
          </section>

          <section className="space-y-2">
            <h3>2. Subscriptions and credits</h3>
            <p>
              Paid plans and optional add-ons are billed monthly or annually via
              Stripe. Plan changes, cancellations, and credit allocations follow
              your active subscription tier.
            </p>
          </section>

          <section className="space-y-2">
            <h3>3. Contact</h3>
            <p>
              For questions regarding these terms, reach out to{" "}
              <a
                href="mailto:hello@reachpilot.ai"
                style={{ color: "var(--color-accent)" }}>
                hello@reachpilot.ai
              </a>{" "}
              or visit our{" "}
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
