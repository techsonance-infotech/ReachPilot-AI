import { Request, RequestHandler, Response, Router } from "express";
import { z } from "zod";
import log from "@/utils/log";
import { ApiError } from "./ApiError";

// 🔒 Security: Sanitize HTML to prevent XSS attacks
function sanitizeHtml(input: unknown): string {
    if (typeof input !== "string") {
        return String(input);
    }

    return input
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#x27;")
        .replace(/\//g, "&#x2F;");
}

export interface RouteConfig<B extends z.ZodType> {
    path: string;
    method?: "get" | "post" | "put" | "delete";
    body?: B;
}

type RequiresBody<B extends z.ZodType> = RouteConfig<B> & {
    body: B;
};

type WithBody<B extends z.ZodType, Params extends string> = {
    body: z.infer<B>;
    params: Record<Params, string>;
};

export type RouteHandlerResponse = Promise<unknown | Response>;

type ExpressRoute = RequestHandler;

export function route<B extends never, Params extends string = never>(
    config: RouteConfig<B>,
    handler: (
        options: { params: Record<Params, string> },
        req: Request,
        res: Response,
    ) => RouteHandlerResponse,
): ExpressRoute;
export function route<B extends z.ZodType, Params extends string = never>(
    config: RequiresBody<B>,
    handler: (
        options: WithBody<B, Params>,
        req: Request,
        res: Response,
    ) => RouteHandlerResponse,
): ExpressRoute;
export function route<B extends z.ZodType>(
    config: RouteConfig<B>,
    handler: (
        options: { body: null },
        req: Request,
        res: Response,
    ) => RouteHandlerResponse,
): ExpressRoute;
export function route<B extends z.ZodType>(
    config: RouteConfig<B>,
    handler: (
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        options: any,
        req: Request,
        res: Response,
    ) => RouteHandlerResponse,
): ExpressRoute {
    const router = Router();

    router.use(config.path, async function (req, res) {
        let body: z.infer<B> | null = null;

        if (typeof config.body === "object") {
            const { success, data, error } = config.body.safeParse(req.body);

            if (!success) {
                log.error(`Zod error parsing body for route ${req.url}`, {
                    zodError: error,
                    url: req.url,
                    body: req.body,
                });

                res.status(400)
                    .json({
                        errors: error.errors,
                    })
                    .send();
                return;
            }

            body = data;
        }

        try {
            log.debug(`Handling route: ${req.url}`, {
                url: req.url,
                body,
            });

            // 🔒 Security: Sanitize URL parameters to prevent XSS
            const sanitizedParams: Record<string, string> = {};
            for (const [key, value] of Object.entries(req.params)) {
                sanitizedParams[key] = sanitizeHtml(value);
            }

            const result = await handler(
                {
                    body,
                    params: sanitizedParams,
                },
                req,
                res,
            );

            if (result === undefined) {
                res.status(200).send();
            } else if (typeof result === "object") {
                res.status(200).json(result).send();
            } else {
                // 🔒 Security: Sanitize string output to prevent XSS
                const sanitizedResult = sanitizeHtml(result);
                res.status(200).send(sanitizedResult);
            }
        } catch (e) {
            log.error(`Error handling route: ${req.url}`, {
                url: req.url,
                body,
                error: e,
            });

            const knownError: ApiError = e as ApiError;
            const status = knownError.status ?? 500;
            const message = knownError.message ?? null;
            const validationErrors = knownError.validationErrors ?? null;
            let errors: Error[] = [];

            if (Array.isArray(knownError.errors)) {
                errors = knownError.errors;
            } else if (knownError.error) {
                errors = [knownError.error];
            } else if (knownError.message) {
                errors = [new Error(knownError.message)];
            }

            res.status(status)
                .json({ errors, message, validationErrors })
                .send();
        }
    });

    return router;
}
