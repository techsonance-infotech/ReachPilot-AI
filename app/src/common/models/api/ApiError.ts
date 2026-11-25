import { z } from "zod";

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
    HTTP_SERVICE_UNAVAILABLE = 503,
    HTTP_NOT_ACCESSABLE = 405,
}

// TODO: allow passing in `PostgrestError`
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
