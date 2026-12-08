import React from "react";
import Link from "next/link";
import Image from "next/image";

const PRODUCT_LINKS = [
  { label: "Product overview", href: "/product" },
  { label: "Features", href: "/features" },
  { label: "Email campaigns", href: "/email-campaigns" },
  { label: "LinkedIn campaigns", href: "/linkedin-campaigns" },
  { label: "How it works", href: "/how-it-works" },
];

const PLATFORM_LINKS = [
  { label: "Pricing", href: "/pricing" },
  { label: "FAQ", href: "/faq" },
  { label: "Book a demo", href: "/contact" },
  { label: "Sign in", href: "/signin" },
  { label: "Start free trial", href: "/register" },
];

const LEGAL_LINKS = [
  { label: "Privacy policy", href: "/privacy-policy" },
  { label: "Terms of service", href: "/terms-of-service" },
];

export function MarketingFooter() {
  return (
    <footer
      style={{
        backgroundColor: "var(--color-paper-3)",
        borderTop: "var(--rule-hair) solid var(--color-rule)",
        paddingBlock: "var(--space-2xl)",
      }}>
      <div className="wf-container">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="space-y-4 md:col-span-4">
            <Link
              href="/"
              className="inline-flex items-center"
              style={{ color: "var(--color-ink)", textDecoration: "none" }}>
              <Image
                src="/logo.png"
                alt="ReachPilot AI"
                width={160}
                height={32}
                className="h-8 w-auto object-contain"
              />
            </Link>
            <p className="text-sm leading-relaxed" style={{ color: "var(--color-muted)" }}>
              Campaign-based outbound workspace for email sequences, LinkedIn
              workflows, and CRM reply sync.
            </p>
            <p className="text-sm" style={{ color: "var(--color-ink-2)" }}>
              <a href="mailto:hello@reachpilot.ai">hello@reachpilot.ai</a>
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="mb-4 text-sm font-medium" style={{ color: "var(--color-muted)" }}>
              Product
            </h3>
            <ul className="space-y-2.5 text-sm">
              {PRODUCT_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} style={{ color: "var(--color-ink-2)" }}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="mb-4 text-sm font-medium" style={{ color: "var(--color-muted)" }}>
              Platform
            </h3>
            <ul className="space-y-2.5 text-sm">
              {PLATFORM_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} style={{ color: "var(--color-ink-2)" }}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="mb-4 text-sm font-medium" style={{ color: "var(--color-muted)" }}>
              Legal
            </h3>
            <ul className="space-y-2.5 text-sm">
              {LEGAL_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} style={{ color: "var(--color-ink-2)" }}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div
          className="mt-12 flex flex-col items-start justify-between gap-3 pt-6 text-xs sm:flex-row sm:items-center"
          style={{
            borderTop: "var(--rule-hair) solid var(--color-rule)",
            color: "var(--color-muted)",
          }}>
          <p>© {new Date().getFullYear()} ReachPilot AI</p>
          <p>Outbound email and LinkedIn campaign platform</p>
        </div>
      </div>
    </footer>
  );
}
