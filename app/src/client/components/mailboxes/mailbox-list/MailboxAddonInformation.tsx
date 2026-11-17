export function MailboxAddonInformation() {
  return (
    <div className="mx-auto mt-8 max-w-5xl px-6">
      <div className="rounded-lg border border-orange-500/30 bg-gradient-to-r from-orange-500/10 to-yellow-500/10 p-6 shadow-[0_0_15px_rgba(249,115,22,0.15)]">
        <div className="flex items-start space-x-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-500/20">
            <svg
              className="h-6 w-6 text-orange-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-orange-400">
              Mailbox Setup Service
            </h3>
            <p className="mt-1 text-sm text-orange-200">
              $799/10 mailboxes and 5 domains (one-time)
            </p>
            <p className="mt-3 text-sm leading-relaxed text-zinc-300">
              Professional one-time setup of mailboxes and domains. Each unit includes 10 mailboxes and 5 domains with 1-year maintenance.
            </p>
            <div className="mt-3 rounded-md bg-zinc-800/50 p-3">
              <p className="text-xs font-semibold text-orange-300 mb-2">Cost Breakdown:</p>
              <ul className="text-xs text-zinc-400 space-y-1">
                <li>• 10 mailboxes at $4.50/month × 12 months = $540</li>
                <li>• 5 domains at $12/year × 5 domains = $60</li>
                <li>• Premium warmup: $5/mailbox × 10 mailboxes = $50</li>
                <li>• Professional setup fee = $199</li>
                <li className="font-semibold text-orange-300 pt-1 border-t border-zinc-700">Total: $799</li>
              </ul>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-zinc-300">
              We'll professionally configure DMARC, DKIM, SPF, email redirection, and custom domain setup for optimal deliverability.
            </p>
            <div className="mt-4">
              <a
                href="/settings/pricing"
                className="inline-flex items-center rounded-md bg-orange-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-orange-700">
                View Pricing Details
                <svg
                  className="ml-2 h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
