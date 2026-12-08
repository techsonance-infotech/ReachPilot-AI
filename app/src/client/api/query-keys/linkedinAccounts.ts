import apiClient from "@/client/services/api";
import { LinkedinAccountRow } from "@reachpilot-ai/db";
import { createQueryKeys } from "@lukemorales/query-key-factory";

export const linkedAccountApi = createQueryKeys("linkedinAccount", {
    all: {
        queryKey: null,
        queryFn: function () {
            return apiClient.get<LinkedinAccountRow[]>("/linkedin");
        },
    },
});
