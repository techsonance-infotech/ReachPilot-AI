import { ReactNode } from "react";

export * from "./config";

export type LayoutProps = {
    children: ReactNode;
};

export type RouteParameters<
    RouteParams extends string = never,
    SearchParams extends string = never,
> = {
    params: Promise<Record<RouteParams, string>>;
    searchParams: Promise<Record<SearchParams, string>>;
};
