import { Check, Copy } from "lucide-react";

import { Lock } from "lucide-react";
import { useCopyToClipboard } from "@/client/hooks/useCopyToClipboard";
import { supabaseGreen } from "./ApiTokensPage";

export const NewlyCreatedToken = ({
  token,
  onDismiss,
  message = "New API token created",
}: {
  token: string;
  onDismiss: () => void;
  message?: string;
}) => {
  const { isCopied, copyToClipboard } = useCopyToClipboard();

  return (
    <div
      className="mb-8 rounded-md border bg-zinc-900/50 p-4"
      style={{ borderColor: `${supabaseGreen}30` }}>
      <div className="flex items-start">
        <div className="mt-0.5 flex-shrink-0">
          <Lock className="h-5 w-5" style={{ color: supabaseGreen }} />
        </div>
        <div className="ml-3 flex-1">
          <h3 className="text-sm font-medium" style={{ color: supabaseGreen }}>
            {message}
          </h3>
          <div className="mt-2 text-sm text-zinc-400">
            <p>
              Make sure to copy your API token now. You won't be able to see it
              again!
            </p>
            <div className="mt-3 flex items-center justify-between rounded-md bg-zinc-950 p-3">
              <code
                className="break-all font-mono text-xs md:text-sm"
                style={{ color: supabaseGreen }}>
                {token}
              </code>
              <button
                onClick={() => copyToClipboard(token)}
                className="ml-2 rounded-md p-1.5 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white"
                title="Copy to clipboard">
                {isCopied ? (
                  <Check className="h-4 w-4 text-green-500" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
          <div className="mt-3">
            <button
              onClick={onDismiss}
              className="text-xs text-zinc-500 hover:text-zinc-300">
              Dismiss
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
