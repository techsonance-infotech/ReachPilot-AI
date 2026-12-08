import apiClient from "@/client/services/api";
import { EmailProxyRow } from "@reachpilot-ai/db";
import { createQueryKeys } from "@lukemorales/query-key-factory";

export const emailProxiesApi = createQueryKeys("emailProxies", {
    all: {
        queryKey: null,
        queryFn: function () {
            return apiClient.get<EmailProxyRow[]>("/email-proxies");
        },
    },
});
