"use client";
import { workspaceApi } from "@/client/api/query-keys/workspace";
import { createSupabaseClient } from "@/client/services/supabase";
import { workspaceRole } from "@reachpilot-ai/db";
import { useQuery } from "@tanstack/react-query";

export const useUser = () => {
    const supabase = createSupabaseClient();

    const { data: user } = useQuery({
        queryKey: ["user"],
        queryFn: async function () {
            const { data } = await supabase.auth.getUser();

            return data.user;
        },
        staleTime: Infinity,
    });

    const { data: currentWorkspace } = useQuery({
        ...workspaceApi.current,
        staleTime: Infinity,
    });
    const { data: workspaceUsers } = useQuery({
        ...workspaceApi.single(currentWorkspace?.id!)._ctx.users,
        enabled: !!currentWorkspace,
        staleTime: Infinity,
    });

    const currentUserRole = workspaceUsers?.find(
        (workspaceUser) => workspaceUser.user_id === user?.id,
    )?.role;

    return {
        user,
        role: currentUserRole,
        canEdit:
            currentUserRole === workspaceRole.Values.Manager ||
            currentUserRole === workspaceRole.Values.Owner,
        canManageBilling: currentUserRole === workspaceRole.Values.Owner,
    };
};
