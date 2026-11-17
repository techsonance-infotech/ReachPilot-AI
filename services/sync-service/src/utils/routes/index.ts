import { User } from "@supabase/supabase-js";
import { Request, RequestHandler, Response, Router } from "express";
import { z } from "zod";
import log from "../log";
import { supabase } from "../../services/supabase";
import { ApiError } from "./ApiError";

export interface RouteConfig<B extends z.ZodType> {
    path: string;
    method?: "get" | "post" | "put" | "delete";
    auth?: "required" | "optional";
    body?: B;
}

type OptionalAuth<B extends z.ZodType> = RouteConfig<B> & {
    auth: "optional";
};

type RequiresAuth<B extends z.ZodType> = RouteConfig<B> & {
    auth: "required";
};

type RequiresBody<B extends z.ZodType> = RouteConfig<B> & {
    body: B;
};

type OptionalAuthRequiredBody<B extends z.ZodType> = OptionalAuth<B> &
    RequiresBody<B>;

type RequiresAuthAndBody<B extends z.ZodType> = RequiresAuth<B> &
    RequiresBody<B>;

type OptionalUser<Params extends string> = {
    user: User | null;
    params: Record<Params, string>;
};

type WithUser<Params extends string> = {
    user: User;
    params: Record<Params, string>;
};

type WithBody<B extends z.ZodType, Params extends string> = {
    body: z.infer<B>;
    params: Record<Params, string>;
};

type OptionalUserWithBody<
    B extends z.ZodType,
    Params extends string,
> = OptionalUser<Params> & WithBody<B, Params>;

type WithUserAndBody<
    B extends z.ZodType,
    Params extends string,
> = WithUser<Params> & WithBody<B, Params>;

export type RouteHandlerResponse = Promise<unknown | Response>;

type ExpressRoute = RequestHandler;

export function route<B extends z.ZodType, Params extends string = never>(
    config: { path: string },
    handler: (
        options: WithUserAndBody<B, Params>,
        req: Request,
    ) => RouteHandlerResponse,
): ExpressRoute;
export function route<B extends z.ZodType, Params extends string = never>(
    config: RequiresAuthAndBody<B>,
    handler: (
        options: WithUserAndBody<B, Params>,
        req: Request,
    ) => RouteHandlerResponse,
): ExpressRoute;
export function route<B extends z.ZodType, Params extends string = never>(
    config: RequiresAuth<B>,
    handler: (options: WithUser<Params>, req: Request) => RouteHandlerResponse,
): ExpressRoute;
export function route<B extends z.ZodType, Params extends string = never>(
    config: OptionalAuthRequiredBody<B>,
    handler: (
        options: OptionalUserWithBody<B, Params>,
        req: Request,
    ) => RouteHandlerResponse,
): ExpressRoute;
export function route<B extends z.ZodType, Params extends string = never>(
    config: RequiresBody<B>,
    handler: (
        options: WithBody<B, Params>,
        req: Request,
    ) => RouteHandlerResponse,
): ExpressRoute;
export function route<B extends z.ZodType>(
    config: RouteConfig<B>,
    handler: (
        options: { user: null; body: null },
        req: Request,
    ) => RouteHandlerResponse,
): ExpressRoute;
export function route<B extends z.ZodType>(
    config: RouteConfig<B>,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    handler: (options: any, req: Request) => RouteHandlerResponse,
): ExpressRoute {
    const router = Router();

    router.use(config.path, async function (req, res) {
        let body: z.infer<B> | null = null;
        let user: User | null = null;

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

        if (typeof config.auth === "string") {
            const { data, error } = await supabase.auth.getUser();

            if (
                config.auth === "required" &&
                typeof error !== "undefined" &&
                error !== null
            ) {
                res.status(401)
                    .json({ errors: [error] })
                    .send();
                return;
            }

            user = data.user;
        }

        try {
            log.debug(`Handling route: ${req.url}`, {
                url: req.url,
                user_id: user?.id,
                body,
            });
            const params = req.params;

            const result = await handler(
                {
                    user,
                    body,
                    params,
                },
                req,
            );

            res.status(200)
                .json(result ?? { success: true })
                .send();
            return;
        } catch (e) {
            log.error(`Error handling route: ${req.url}`, {
                url: req.url,
                body,
                user_id: user?.id,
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
            return;
        }
    });

    return router;
}
