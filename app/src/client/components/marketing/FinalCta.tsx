import React from "react";
import Link from "next/link";

export function FinalCta() {
  return (
    <section
      className="wf-band"
      style={{ paddingBlock: "var(--space-3xl)" }}>
      <div className="wf-container">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="space-y-4 lg:col-span-7">
            <h2>Run your next campaign from one workspace.</h2>
            <p className="wf-lead">
              Start on the Free Trial with 400 monthly emails, or schedule a
              walkthrough for your team.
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
      </div>
    </section>
  );
}
