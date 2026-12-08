"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { PRICING_TIERS } from "./marketingData";

export function PricingSection() {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">(
    "monthly",
  );

  return (
    <div className="space-y-8">
      {/* Clean segmented billing toggle */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          className="inline-flex gap-1 p-1"
          style={{
            backgroundColor: "var(--color-paper-3)",
            border: "var(--rule-hair) solid var(--color-rule)",
            borderRadius: "var(--radius-control)",
          }}>
          <button
            type="button"
            onClick={() => setBillingCycle("monthly")}
            className="px-4 py-2 text-sm font-semibold transition-colors"
            style={{
              borderRadius: "6px",
              backgroundColor:
                billingCycle === "monthly" ? "var(--color-accent)" : "transparent",
              color:
                billingCycle === "monthly"
                  ? "var(--color-accent-ink)"
                  : "var(--color-ink-2)",
              transitionDuration: "var(--dur-micro)",
            }}>
            Monthly billing
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle("annual")}
            className="px-4 py-2 text-sm font-semibold transition-colors"
            style={{
              borderRadius: "6px",
              backgroundColor:
                billingCycle === "annual" ? "var(--color-accent)" : "transparent",
              color:
                billingCycle === "annual"
                  ? "var(--color-accent-ink)"
                  : "var(--color-ink-2)",
              transitionDuration: "var(--dur-micro)",
            }}>
            Annual billing (20% off)
          </button>
        </div>

        <p className="text-sm" style={{ color: "var(--color-muted)" }}>
          Non-expiring credit add-ons available on Starter Tier and above.
        </p>
      </div>

      {/* Plan Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
        {PRICING_TIERS.map((tier) => {
          const isCustom = tier.monthlyPrice === null;
          const displayPrice =
            billingCycle === "annual" && tier.annualPrice !== null
              ? Math.round(tier.annualPrice / 12)
              : tier.monthlyPrice;

          return (
            <div
              key={tier.id}
              className="wf-plate flex flex-col justify-between p-6"
              style={{
                borderColor: tier.popular
                  ? "var(--color-accent)"
                  : "var(--color-rule)",
              }}>
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3>{tier.name}</h3>
                  {tier.popular && <span className="wf-live-tag">Popular</span>}
                </div>

                <p className="mt-2 text-sm" style={{ color: "var(--color-muted)" }}>
                  {tier.description}
                </p>

                <div className="mt-6 flex items-baseline gap-1.5">
                  {isCustom ? (
                    <span className="wf-figure text-3xl">Custom</span>
                  ) : (
                    <>
                      <span className="wf-figure text-4xl">
                        ${displayPrice}
                      </span>
                      <span className="text-sm" style={{ color: "var(--color-muted)" }}>
                        /month
                      </span>
                    </>
                  )}
                </div>
                {billingCycle === "annual" &&
                  tier.annualPrice !== null &&
                  tier.annualPrice > 0 && (
                    <p className="mt-1 text-xs" style={{ color: "var(--color-accent-2)" }}>
                      Billed ${tier.annualPrice} per year
                    </p>
                  )}

                <ul
                  className="mt-6 space-y-2.5 pt-6"
                  style={{ borderTop: "var(--rule-hair) solid var(--color-rule)" }}>
                  {tier.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2.5 text-sm"
                      style={{ color: "var(--color-ink-2)" }}>
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0"
                        style={{ color: "var(--color-accent-2)" }}
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href={tier.ctaHref}
                className={`wf-btn mt-8 w-full ${
                  tier.popular ? "wf-btn--primary" : ""
                }`}
                style={{ textDecoration: "none" }}>
                {tier.ctaLabel}
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
