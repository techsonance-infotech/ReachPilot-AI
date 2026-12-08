"use client";

import { useCreateApiToken } from "@/client/api/mutations/api-token";

import { ApiTokensHeader } from "@/client/components/settings/api/ApiTokensHeader";
import { ApiTokensTable } from "@/client/components/settings/api/ApiTokensTable";
import { NewlyCreatedToken } from "@/client/components/settings/api/NewlyCreatedToken";
import { Button } from "@/client/components/ui/button";
import { useUser } from "@/client/hooks/useUser";
import { ApiTokenRow } from "@reachpilot-ai/db";
import { AlertCircle, Plus } from "lucide-react";
import { useState } from "react";

// Supabase green color
export const supabaseGreen = "#2563eb";

export interface ApiToken {
  id: string;
  name: string;
  token: string;
  createdAt: string;
  lastUsed: string | null;
}

export default function ApiTokensPage() {
  const [showNewTokenForm, setShowNewTokenForm] = useState(false);
  const [newTokenName, setNewTokenName] = useState("");
  const [newlyCreatedToken, setNewlyCreatedToken] =
    useState<ApiTokenRow | null>(null);
  const [regeneratedToken, setRegeneratedToken] = useState<ApiTokenRow | null>(
    null,
  );
  const { user } = useUser();
  const currentWorkspace = user?.app_metadata?.current_workspace_id;
  const { mutateAsync: createToken, isPending: isCreatingToken } =
    useCreateApiToken();

  // Handle token creation
  const handleCreateToken = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const newToken = await createToken({
      name: newTokenName,
      workspace_id: currentWorkspace!,
    });

    setNewlyCreatedToken(newToken);
    setNewTokenName("");
    setShowNewTokenForm(false);
  };

  return (
    <div className="mx-auto max-w-4xl px-12 pb-12">
      <ApiTokensHeader />

      {/* Display newly created token */}
      {newlyCreatedToken && (
        <NewlyCreatedToken
          token={newlyCreatedToken.token}
          onDismiss={() => setNewlyCreatedToken(null)}
        />
      )}

      {/* Display regenerated token */}
      {regeneratedToken && (
        <NewlyCreatedToken
          token={regeneratedToken.token}
          onDismiss={() => setRegeneratedToken(null)}
          message="Token regenerated successfully"
        />
      )}

      {/* Create New Token Button */}
      {!showNewTokenForm && (
        <div className="mb-6">
          <Button
            onClick={() => setShowNewTokenForm(true)}
            className="inline-flex h-10 items-center justify-center rounded-md px-4 py-2 text-base text-white transition-colors">
            <Plus className="h-4 w-4" />
            Create New Token
          </Button>
        </div>
      )}

      {/* New Token Form */}
      {showNewTokenForm && (
        <div className="card-gradient mb-8 rounded-md p-6">
          <h3 className="mb-4 text-lg font-medium">Create New API Token</h3>
          <form onSubmit={handleCreateToken}>
            <div className="mb-4">
              <label
                htmlFor="tokenName"
                className="mb-2 block text-sm font-medium text-zinc-300">
                Token Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="tokenName"
                value={newTokenName}
                onChange={(e) => setNewTokenName(e.target.value)}
                placeholder="e.g. Development, Production, or Integration Name"
                required
                className="w-full rounded-md border border-zinc-800 bg-zinc-900 p-2.5 text-sm text-white transition-all focus:ring-1"
                style={
                  {
                    "--tw-ring-color": `${supabaseGreen}70`,
                    "--tw-border-opacity": 1,
                    "--tw-border-color": `${supabaseGreen}70`,
                  } as React.CSSProperties
                }
              />
            </div>
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => setShowNewTokenForm(false)}
                className="rounded-md border border-zinc-700 px-4 py-2 text-zinc-300 transition-colors hover:bg-zinc-800">
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-md px-4 py-2 text-white transition-colors"
                style={{ backgroundColor: supabaseGreen }}
                onMouseOver={(e) =>
                  (e.currentTarget.style.backgroundColor = "#1d4ed8")
                }
                onMouseOut={(e) =>
                  (e.currentTarget.style.backgroundColor = supabaseGreen)
                }>
                {isCreatingToken ? "Creating..." : "Create"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* API Tokens Table */}
      <ApiTokensTable onTokenRegeneration={setRegeneratedToken} />

      {/* Important information */}
      <div className="mt-8 rounded-md border border-red-900/30 bg-red-950/20 p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <AlertCircle className="h-5 w-5 text-red-500" />
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-red-400">
              Important Security Information
            </h3>
            <div className="mt-2 text-sm text-zinc-400">
              <p>
                API token provides access to the triggerred campaign API and
                other endpoints. Keep your tokens secure and never share them
                publicly.
              </p>
              <p className="mt-2">
                Regenerate or delete tokens if you suspect they've been
                compromised.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
