import React from "react";
import {
  ShieldCheck,
  KeyRound,
  Gauge,
  Ban,
  Users,
  CreditCard,
} from "lucide-react";

const SAFEGUARDS = [
  {
    icon: KeyRound,
    title: "Official OAuth connections",
    detail:
      "Connect Google Workspace and Microsoft Outlook via OAuth 2.0 without sharing your raw account password.",
  },
  {
    icon: ShieldCheck,
    title: "Pre-launch Email QA & warmup",
    detail:
      "Every sequence passes automated spam and link checks before launch, backed by built-in mailbox warmup.",
  },
  {
    icon: Gauge,
    title: "Daily LinkedIn & email caps",
    detail:
      "Enforced daily limits on LinkedIn messages and invites plus Monday to Friday recipient-timezone windows.",
  },
  {
    icon: Ban,
    title: "Auto-pause & suppression lists",
    detail:
      "Follow-ups stop the moment a prospect replies, and suppression lists block excluded domains and contacts.",
  },
  {
    icon: Users,
    title: "Role-based workspace access",
    detail:
      "Separate Admin, Member, and Viewer permissions keep team and client workspaces cleanly isolated.",
  },
  {
    icon: CreditCard,
    title: "Transparent Stripe billing",
    detail:
      "Start on the $0 Free Trial and upgrade, downgrade, or cancel anytime through Stripe.",
  },
];

export function TrustSafeguards() {
  return (
    <div
      className="grid grid-cols-1 gap-px overflow-hidden md:grid-cols-2 lg:grid-cols-3"
      style={{
        backgroundColor: "var(--color-rule)",
        border: "var(--rule-hair) solid var(--color-rule)",
        borderRadius: "var(--radius-card)",
      }}>
      {SAFEGUARDS.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.title}
            className="space-y-2.5 p-6"
            style={{ backgroundColor: "var(--color-paper-3)" }}>
            <div className="flex items-center gap-2.5">
              <Icon
                className="h-4 w-4 shrink-0"
                style={{ color: "var(--color-accent-2)" }}
              />
              <h3 className="text-base">{item.title}</h3>
            </div>
            <p className="wf-copy text-sm">{item.detail}</p>
          </div>
        );
      })}
    </div>
  );
}
