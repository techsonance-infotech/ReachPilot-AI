import Link from "next/link";
import { getSEOTags } from "@/client/utils/seo";
import { FinalCta } from "@/client/components/marketing/FinalCta";

export const metadata = getSEOTags({
  title: "How It Works | ReachPilot AI",
  description:
    "See how ReachPilot AI takes your outbound team from target URL or account list to coordinated email and LinkedIn execution.",
  canonicalUrlRelative: "/how-it-works",
});

const STEPS = [
  {
    number: "01",
    title: "Identify your target audience",
    description:
      "Submit your company website URL for One-Click discovery, upload a target domain list for ABM, or import leads via CSV or HubSpot.",
  },
  {
    number: "02",
    title: "Run account and lead fit analysis",
    description:
      "Review AI-generated company profiles, buyer personas, and intent signals so your outreach focuses on qualified prospects.",
  },
  {
    number: "03",
    title: "Configure email and LinkedIn sequences",
    description:
      "Generate multi-step email sequences with A/B prompt testing, or build a visual LinkedIn workflow with connection and follow-up nodes.",
  },
  {
    number: "04",
    title: "Validate QA, schedule, and launch",
    description:
      "Run Email QA checks, select connected mailboxes or LinkedIn seats, set working-hour schedules, and launch.",
  },
  {
    number: "05",
    title: "Manage replies and sync CRM",
    description:
      "Handle replies in Unibox, track campaign and prompt analytics, and keep HubSpot or Salesforce records up to date.",
  },
];

export default function HowItWorksPage() {
  return (
    <>
      <section style={{ paddingBlock: "var(--space-2xl)" }}>
        <div className="wf-container space-y-12">
          <div className="space-y-4">
            <h1>From target audience to consistent pipeline.</h1>
            <p className="wf-lead">
              A five-stage workflow connecting discovery, sequence creation,
              quality checks, execution, and reply management.
            </p>
          </div>

          <ol style={{ borderTop: "var(--rule-bar) solid var(--color-rule)" }}>
            {STEPS.map((s) => (
              <li
                key={s.number}
                className="grid grid-cols-1 gap-4 py-6 sm:grid-cols-12 sm:items-baseline"
                style={{ borderBottom: "var(--rule-hair) solid var(--color-rule)" }}>
                <span className="wf-figure text-2xl sm:col-span-2">
                  {s.number}
                </span>
                <h2 className="text-xl sm:col-span-4">{s.title}</h2>
                <p className="wf-copy text-sm sm:col-span-6">{s.description}</p>
              </li>
            ))}
          </ol>

          <div>
            <Link
              href="/register"
              className="wf-btn wf-btn--primary"
              style={{ textDecoration: "none" }}>
              Create your first campaign
            </Link>
          </div>
        </div>
      </section>

      <FinalCta />
    </>
  );
}
