"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

const NAV_LINKS = [
  { label: "Product", href: "/product" },
  { label: "Features", href: "/features" },
  { label: "Pricing", href: "/pricing" },
  { label: "FAQ", href: "/faq" },
];

export function MarketingNavbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <header
      className="sticky top-0 w-full backdrop-blur-md"
      style={{
        zIndex: "var(--z-sticky-nav)",
        backgroundColor: "var(--color-paper)",
        borderBottom: "var(--rule-hair) solid var(--color-rule)",
      }}>
      <div className="wf-container">
        <nav
          aria-label="Primary navigation"
          className="flex h-16 items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center whitespace-nowrap"
            style={{ color: "var(--color-ink)", textDecoration: "none" }}>
            <Image
              src="/logo.png"
              alt="ReachPilot AI"
              width={160}
              height={32}
              className="h-8 w-auto shrink-0 object-contain"
              priority
            />
          </Link>

          <div className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="whitespace-nowrap px-3.5 py-2 text-sm font-medium transition-colors"
                  style={{
                    borderRadius: "var(--radius-control)",
                    color: active ? "var(--color-ink)" : "var(--color-ink-2)",
                    backgroundColor: active ? "var(--color-paper-2)" : "transparent",
                    textDecoration: "none",
                    transitionDuration: "var(--dur-micro)",
                  }}>
                  {item.label}
                </Link>
              );
            })}
          </div>

          <div className="hidden items-center gap-3 md:flex">
            <Link
              href="/signin"
              className="whitespace-nowrap px-3 py-2 text-sm font-medium transition-colors"
              style={{ color: "var(--color-ink-2)", textDecoration: "none" }}>
              Login
            </Link>
            <Link
              href="/register"
              className="wf-btn wf-btn--primary"
              style={{ minHeight: "38px", paddingBlock: "6px", textDecoration: "none" }}>
              Start free trial
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-10 w-10 items-center justify-center md:hidden"
            style={{
              border: "var(--rule-hair) solid var(--color-rule)",
              borderRadius: "var(--radius-control)",
              color: "var(--color-ink)",
            }}>
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </nav>

        {mobileOpen && (
          <div
            className="pb-4 pt-2 md:hidden"
            style={{ borderTop: "var(--rule-hair) solid var(--color-rule)" }}>
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="px-3 py-2.5 text-sm font-medium"
                    style={{
                      borderRadius: "var(--radius-control)",
                      color: active ? "var(--color-ink)" : "var(--color-ink-2)",
                      backgroundColor: active ? "var(--color-paper-2)" : "transparent",
                      textDecoration: "none",
                    }}>
                    {item.label}
                  </Link>
                );
              })}
              <div className="mt-3 flex flex-col gap-2 pt-3" style={{ borderTop: "var(--rule-hair) solid var(--color-rule)" }}>
                <Link href="/signin" className="wf-btn w-full" style={{ textDecoration: "none" }}>
                  Login
                </Link>
                <Link href="/register" className="wf-btn wf-btn--primary w-full" style={{ textDecoration: "none" }}>
                  Start free trial
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
