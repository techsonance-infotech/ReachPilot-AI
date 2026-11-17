import { getApiTokens } from "@/server/components/api-tokens/database";
import { createQueryKeys } from "@lukemorales/query-key-factory";

export const apiTokenApi = createQueryKeys("api-tokens", {
    all: (workspaceId: string) => ({
        queryKey: [workspaceId],
        queryFn: () => getApiTokens(workspaceId),
    }),
});
