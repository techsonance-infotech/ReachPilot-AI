import { useRegenerateApiToken } from "@/client/api/mutations/api-token";
import { apiTokenApi } from "@/client/api/query-keys/apiToken";
import { useUser } from "@/client/hooks/useUser";
import { ApiTokenRow } from "@reachpilot-ai/db";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";

export const RegenerateTokenButton = ({
  tokenId,
  onTokenRegeneration,
}: {
  tokenId: string;
  onTokenRegeneration?: (token: ApiTokenRow) => void;
}) => {
  const queryClient = useQueryClient();
  const { user } = useUser();
  const currentWorkspace = user?.app_metadata?.current_workspace_id;
  const { mutate: regenerateToken, isPending: isRegeneratingToken } =
    useRegenerateApiToken({
      onSuccess: (newToken: ApiTokenRow) => {
        queryClient.setQueryData(
          apiTokenApi.all(currentWorkspace!).queryKey,
          (old: ApiTokenRow[]) => {
            return old?.map((token) =>
              token.id === newToken.id
                ? { ...token, token: newToken.token }
                : token,
            );
          },
        );
        onTokenRegeneration?.(newToken);
        toast.success("Token regenerated successfully");
      },
    });

  return (
    <button
      onClick={() => regenerateToken(tokenId)}
      className="rounded-md p-1.5 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white"
      title="Regenerate token"
      disabled={isRegeneratingToken}>
      {isRegeneratingToken ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <RefreshCw className="h-4 w-4" />
      )}
    </button>
  );
};
