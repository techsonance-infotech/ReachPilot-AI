import { NextResponse } from "next/server";
import log from "@/server/utils/log";
import { route } from "@/server/utils/routes";
import { createSupabaseServerClient } from "@/server/services/supabase";
import { getUser } from "@/server/services/supabase";
import { checkFeatureAccess } from "./database";
import { FEATURES } from "./controller";

export const featureCheck = {
    GET: route(
        {
            auth: "required",
        },
        async (options, req) => {
            try {
                const supabase = await createSupabaseServerClient();
                const { user, error: userError } = await getUser(supabase);

                if (userError || !user) {
                    log.error("Error fetching user data", {
                        error: userError,
                        userId: options.workspace.owner_id,
                    });

                    return NextResponse.json(
                        { error: "Error fetching user data" },
                        { status: 500 },
                    );
                }
                const featureIdParam =
                    req.nextUrl.searchParams.get("featureId");
                const featureIds = (
                    featureIdParam ? featureIdParam.split(",") : []
                ) as (keyof typeof FEATURES)[];

                const entries = await Promise.all(
                    featureIds.map(async (featureId) => {
                        if (!FEATURES[featureId]) {
                            return [
                                featureId,
                                {
                                    allowed: true,
                                    error: "Invalid feature",
                                },
                            ];
                        }

                        const access = await checkFeatureAccess(
                            featureId,
                            user,
                            options.workspace,
                        );

                        return [featureId, access];
                    }),
                );
                const results = Object.fromEntries(entries);
                if (featureIds.length === 1) {
                    return NextResponse.json(results[featureIds[0]]);
                } else {
                    return NextResponse.json(results);
                }
            } catch (error) {
                log.error("Error in feature check", {
                    error,
                    workspaceId: options.workspace.id,
                });
                return NextResponse.json(
                    { error: "Error checking feature access" },
                    { status: 500 },
                );
            }
        },
    ),
};
