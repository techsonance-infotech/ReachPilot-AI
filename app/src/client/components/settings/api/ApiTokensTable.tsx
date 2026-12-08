"use client";

import { useCopyToClipboard } from "@/client/hooks/useCopyToClipboard";
import { useUser } from "@/client/hooks/useUser";
import { ApiTokenRow } from "@reachpilot-ai/db";
import { Check, Copy, Key, Loader2 } from "lucide-react";
import { supabaseGreen } from "./ApiTokensPage";
import { DeleteApiTokenButtonWithDialog } from "./DeleteApiTokenButtonWithDialog";
import { RegenerateTokenButton } from "./RegenerateTokenButton";
import { useQuery } from "@tanstack/react-query";
import { apiTokenApi } from "@/client/api/query-keys/apiToken";

export const ApiTokensTable = ({
  onTokenRegeneration,
}: {
  onTokenRegeneration?: (token: ApiTokenRow) => void;
}) => {
  const { user } = useUser();
  const currentWorkspace = user?.app_metadata?.current_workspace_id;
  const { data: tokens, isLoading } = useQuery({
    ...apiTokenApi.all(currentWorkspace!),
    enabled: !!currentWorkspace,
  });

  const formatDate = (dateString: string) => {
    if (!dateString) {
      return "Never";
    }
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };
  return (
    <div className="overflow-hidden rounded-lg border border-zinc-800">
      <table className="min-w-full divide-y divide-zinc-800">
        <thead className="bg-zinc-900">
          <tr>
            <th
              scope="col"
              className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
              Name
            </th>
            <th
              scope="col"
              className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
              Created
            </th>
            <th
              scope="col"
              className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
              Last Used
            </th>
            <th
              scope="col"
              className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-zinc-400">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-800 bg-zinc-950">
          {!tokens?.length ? (
            <tr>
              <td
                colSpan={4}
                className="px-6 py-8 text-center text-sm text-zinc-500">
                {isLoading ? (
                  <Loader2 className="mx-auto h-5 w-5 animate-spin" />
                ) : (
                  "No API tokens found. Create your first token above."
                )}
              </td>
            </tr>
          ) : (
            tokens?.map((token) => (
              <tr
                key={token.id}
                className="transition-colors hover:bg-zinc-900/50">
                <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-white">
                  <div className="flex items-center">
                    <Key
                      className="mr-2 h-4 w-4"
                      style={{ color: supabaseGreen }}
                    />
                    {token.name}
                  </div>
                  <div className="mt-1 text-xs text-zinc-500">
                    {token.token.substring(0, 9)}...
                  </div>
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-sm text-zinc-400">
                  {formatDate(token.created_at)}
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-sm text-zinc-400">
                  {token.last_used_at
                    ? formatDate(token.last_used_at)
                    : "Never"}
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-right text-sm">
                  <div className="flex justify-end space-x-2">
                    <CopyTokenButton token={token.token} />
                    <RegenerateTokenButton
                      tokenId={token.id}
                      onTokenRegeneration={onTokenRegeneration}
                    />
                    <DeleteApiTokenButtonWithDialog token={token} />
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

const CopyTokenButton = ({ token }: { token: string }) => {
  const { isCopied, copyToClipboard } = useCopyToClipboard();

  return (
    <button
      onClick={() => copyToClipboard(token)}
      className="rounded-md p-1.5 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white"
      title="Copy token">
      {isCopied ? (
        <Check className="h-4 w-4 text-blue-500" />
      ) : (
        <Copy className="h-4 w-4" />
      )}
    </button>
  );
};
