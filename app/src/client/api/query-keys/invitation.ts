import apiClient from "@/client/services/api";
import { InvitationRow } from "@reachpilot-ai/db";
import { createQueryKeys } from "@lukemorales/query-key-factory";

export const invitationApi = createQueryKeys("invitations", {
    all: {
        queryKey: null,
        queryFn: async () => {
            return apiClient.get<InvitationRow[]>("/workspaces/invitations");
        },
    },
});
