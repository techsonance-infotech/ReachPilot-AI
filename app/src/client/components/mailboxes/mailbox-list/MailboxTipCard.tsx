import { AlertCircle, CheckCircle, Users } from "lucide-react";

export function MailboxTipCard() {
  return (
    <div
      className="overflow-hidden rounded-xl border border-l-4 border-zinc-700 shadow-lg"
      style={{
        background: "linear-gradient(115deg, #0a0a0a 0%, #0c0c0c 100%)",
        boxShadow:
          "0 10px 25px -5px rgba(0, 0, 0, 0.4), 0 8px 10px -6px rgba(0, 0, 0, 0.5)",
      }}>
      <div className="p-6">
        <div className="mb-4 flex items-start">
          <div className="mr-3 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-zinc-800">
            <Users className="h-5 w-5 text-zinc-400" />
          </div>
          <div>
            <div className="mb-1 text-sm font-medium uppercase tracking-wider text-zinc-400">
              Pro Tip
            </div>
            <h2 className="text-xl font-bold text-white">
              How many mailboxes do you need?
            </h2>
          </div>
        </div>

        <div className="ml-13 space-y-4 text-zinc-300">
          <p className="border-l-2 border-zinc-700 pl-4 italic text-zinc-300/90">
            Based on industry standards and best practices to maximize
            deliverability while avoiding spam filters:
          </p>

          <ul className="mt-4 list-none space-y-3">
            <li className="flex items-start">
              <div className="mr-3 mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-zinc-800">
                <CheckCircle className="h-3 w-3 text-zinc-400" />
              </div>
              <span>
                We send up to{" "}
                <span className="font-medium text-white">
                  30 emails per mailbox per day
                </span>
                , or{" "}
                <span className="font-medium text-white">
                  650 emails per month
                </span>{" "}
                (excluding weekends and holidays)
              </span>
            </li>
            <li className="flex items-start">
              <div className="mr-3 mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-zinc-800">
                <CheckCircle className="h-3 w-3 text-zinc-400" />
              </div>
              <span>
                To avoid bothering prospects and landing in spam, we send{" "}
                <span className="font-medium text-white">
                  max 4 emails per person
                </span>{" "}
                in a campaign
              </span>
            </li>
            <li className="flex items-start">
              <div className="mr-3 mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-zinc-800">
                <CheckCircle className="h-3 w-3 text-zinc-400" />
              </div>
              <span>
                To prevent domain blocking, we recommend{" "}
                <span className="font-medium text-white">
                  only 2 mailboxes per domain
                </span>
              </span>
            </li>
            <li className="flex items-start">
              <div className="mr-3 mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-zinc-800">
                <CheckCircle className="h-3 w-3 text-zinc-400" />
              </div>
              <span>
                You should have{" "}
                <span className="font-medium text-white">
                  1-2 additional backup mailboxes
                </span>{" "}
                in case one gets blocked
              </span>
            </li>
          </ul>

          <div className="mt-4 rounded-lg border border-zinc-800 bg-zinc-900 p-4">
            <h3 className="mb-2 flex items-center font-medium text-zinc-300">
              <AlertCircle className="mr-2 h-4 w-4" /> Example Calculation:
            </h3>
            <p>
              To reach{" "}
              <span className="font-medium text-white">
                1,000 leads per month
              </span>{" "}
              (4,000 emails):
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <div className="rounded-lg bg-zinc-800 p-3 text-center">
                <div className="text-xs uppercase text-zinc-400">
                  Required Mailboxes
                </div>
                <div className="text-xl font-bold text-white">6</div>
              </div>
              <div className="rounded-lg bg-zinc-800 p-3 text-center">
                <div className="text-xs uppercase text-zinc-400">
                  Required Domains
                </div>
                <div className="text-xl font-bold text-white">3</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
