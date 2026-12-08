import { createQueryKeys } from "@lukemorales/query-key-factory";
import { MailboxIds } from "@reachpilot-ai/db";
import apiClient from "@/client/services/api";

export const mailboxSellerPersonasApi = createQueryKeys(
    "mailboxSellerPersonas",
    {
        single: (personaId: string) => ({
            queryKey: [personaId],
            queryFn: function () {
                return apiClient.get<MailboxIds>(
                    `/seller-personas/mailbox/${personaId}`,
                );
            },
        }),
    },
);
