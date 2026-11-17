import { useQuery } from "@tanstack/react-query";
import { useUser } from "./useUser";
import { superAdminApi } from "../api/query-keys/super-admin";

export function useSuperAdmin() {
    const { user } = useUser();

    // Check if user is super-admin using dedicated status endpoint
    const { data: statusData, isLoading } = useQuery({
        ...superAdminApi.status,
        enabled: !!user,
        retry: false,
        staleTime: 5 * 60 * 1000, // 5 minutes
    });

    const isSuperAdmin = !!user && !!statusData?.isSuperAdmin;

    return {
        isSuperAdmin,
        user,
        isLoading,
    };
}
