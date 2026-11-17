import { z } from "zod";

export const userAppAccessPermissionRow = z.object({
    allow_app_access: z.boolean(),
    created_at: z.string(),
    email: z.string(),
    id: z.string(),
});

export const userAppAccessPermissionInsert = userAppAccessPermissionRow.partial(
    {
        allow_app_access: true,
        created_at: true,
        id: true,
    },
);

export const userAppAccessPermissionUpdate =
    userAppAccessPermissionRow.partial();

export type UserAppAccessPermissionRow = z.infer<
    typeof userAppAccessPermissionRow
>;
export type UserAppAccessPermissionInsert = z.infer<
    typeof userAppAccessPermissionInsert
>;
export type UserAppAccessPermissionUpdate = z.infer<
    typeof userAppAccessPermissionUpdate
>;
