import apiClient from "@/client/services/api";
import { SellerPersonaRowWithMailboxes } from "@/common/models/api/sellerPersonas/relationships";
import { createQueryKeys } from "@lukemorales/query-key-factory";

export interface SellerPersonaCampaignResponse {
    created_at: string;
    campaign_id: string;
    seller_persona_id: string;
    campaigns: {
        id: string;
        name: string;
        status: string;
    };
}
export const sellerPersonaApi = createQueryKeys("sellerPersonas", {
    all: {
        queryKey: null,
        queryFn: function () {
            return apiClient.get<SellerPersonaRowWithMailboxes[]>(
                "/seller-personas",
            );
        },
    },
    single: (personaId: string) => ({
        queryKey: [personaId],
        queryFn: function () {
            return apiClient.get<SellerPersonaRowWithMailboxes>(
                `/seller-personas/${personaId}`,
            );
        },
    }),
    campaign: (sellerPersonaId: string) => ({
        queryKey: [sellerPersonaId, "campaign"],
        queryFn: function () {
            return apiClient.get<SellerPersonaCampaignResponse[]>(
                `/seller-personas/sellerPersonaCampaign/${sellerPersonaId}`,
            );
        },
    }),
});
