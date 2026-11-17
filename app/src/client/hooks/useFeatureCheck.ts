import { useQuery } from "@tanstack/react-query";
import { FeatureCheckResponse } from "@/types/feature";

export const useFeatureCheck = (featureId: string) => {
    return useQuery<FeatureCheckResponse>({
        queryKey: ["featureCheck", featureId],
        queryFn: async () => {
            const response = await fetch(
                `/api/feature-check?featureId=${featureId}`,
            );
            if (!response.ok) {
                throw new Error("Failed to fetch feature check");
            }
            return response.json();
        },
        enabled: !!featureId,
    });
};
