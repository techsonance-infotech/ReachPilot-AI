import { z } from "zod";

export const workspaceRole = z.enum(["Owner", "Manager", "Viewer"]);
export const workspaceUserRow = z.object({
    id: z.string(),
    workspace_id: z.string(),
    user_id: z.string(),
    role: workspaceRole,
    created_at: z.string(),
    updated_at: z.string(),
});

export interface UserIdentity {
    id: string;
    user_id: string;
    identity_data?: {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        [key: string]: any;
    };
    identity_id: string;
    provider: string;
    created_at?: string;
    last_sign_in_at?: string;
    updated_at?: string;
}

export const userIdentity = z.object({
    id: z.string(),
    user_id: z.string(),
    identity_data: z.record(z.string(), z.any()).optional() as z.ZodType<
        UserIdentity["identity_data"]
    >,
    identity_id: z.string(),
    provider: z.string(),
    created_at: z.string().optional(),
    last_sign_in_at: z.string().optional(),
    updated_at: z.string().optional(),
});

export interface UserAppMetadata {
    provider?: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    [key: string]: any;
}

export const userAppMetadata = z.record(z.string(), z.any()).and(
    z.object({
        provider: z.string().optional(),
    }),
) as z.ZodType<UserAppMetadata>;

export interface UserMetadata {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    [key: string]: any;
}

export const factor = z.object({
    /** ID of the factor. */
    id: z.string(),

    /** Friendly name of the factor, useful to disambiguate between multiple factors. */
    friendly_name: z.string().optional(),

    /**
     * Type of factor. Only `totp` supported with this version but may change in
     * future versions.
     */
    factor_type: z.string().or(z.enum(["totp"])),

    /** Factor's status. */
    status: z.enum(["verified", "unverified"]),

    created_at: z.string(),
    updated_at: z.string(),
});

export const userRow = z.object({
    id: z.string(),
    app_metadata: userAppMetadata,
    user_metadata: z.record(z.string(), z.any()) as z.ZodType<UserMetadata>,
    aud: z.string(),
    confirmation_sent_at: z.string().optional(),
    recovery_sent_at: z.string().optional(),
    email_change_sent_at: z.string().optional(),
    new_email: z.string().optional(),
    new_phone: z.string().optional(),
    invited_at: z.string().optional(),
    action_link: z.string().optional(),
    email: z.string().optional(),
    phone: z.string().optional(),
    created_at: z.string(),
    confirmed_at: z.string().optional(),
    email_confirmed_at: z.string().optional(),
    phone_confirmed_at: z.string().optional(),
    last_sign_in_at: z.string().optional(),
    role: z.string().optional(),
    updated_at: z.string().optional(),
    identities: z.array(userIdentity).optional(),
    is_anonymous: z.boolean().optional(),
    factors: z.array(factor).optional(),
});
export const workspaceUserRowWithRelationships = workspaceUserRow.extend({
    user: userRow,
});

export type WorkspaceUserRowWithRelationships = z.infer<
    typeof workspaceUserRowWithRelationships
>;

export const enum HTTP_CODES {
    HTTP_SUCCESS = 200,
    HTTP_CREATED = 201,
    HTTP_PERMANENT_REDIRECT = 301,
    HTTP_TEMPORARY_REDIRECT = 302,
    HTTP_CLIENT_ERROR = 400,
    HTTP_INVALID_TOKEN = 401,
    HTTP_NOT_AUTHORIZED = 403,
    HTTP_NOT_FOUND = 404,
    HTTP_ALREADY_EXISTS = 409,
    HTTP_TOO_MANY = 429,
    HTTP_SERVER_ERROR = 500,
    HTTP_NOT_ACCESSABLE = 405,
}

export class ApiError {
    status: HTTP_CODES;
    message?: string;
    errors?: Error[];
    error?: Error;
    validationErrors?: z.ZodIssue[];

    constructor(options: ApiError) {
        this.status = options.status;

        Object.defineProperty(this, "message", {
            enumerable: true,
            value: options.message,
        });

        this.errors = options.errors;
        this.error = options.error;
        this.validationErrors = options.validationErrors;
    }
}
