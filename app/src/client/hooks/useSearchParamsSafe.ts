import { useSearchParams as useNextSearchParams } from "next/navigation";

export function useSearchParamsSafe() {
    const searchParams = useNextSearchParams();
    return {
        get: (key: string) => searchParams?.get(key) ?? null,
        getAll: (key: string) => searchParams?.getAll(key) ?? [],
        has: (key: string) => searchParams?.has(key) ?? false,
        keys: () => searchParams?.keys() ?? [].values(),
        values: () => searchParams?.values() ?? [].values(),
        entries: () => searchParams?.entries() ?? [].entries(),
        forEach: (callback: (value: string, key: string) => void) =>
            searchParams?.forEach(callback),
        toString: () => searchParams?.toString() ?? "",
        size: searchParams?.size ?? 0,
    };
}
