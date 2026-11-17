/* eslint-disable @typescript-eslint/ban-ts-comment */
/**
 * Prepares an object for formatting in an LLM prompt
 * 1. Removes any nullish values from the 2nd level of the object
 *    This is to ensure that empty strings aren't sent to the LLM
 * 2. Omits keys that are "extra", not needed to generate output from LLM
 *    This is to lessen the cost of the LLM calls by removing unneccessary information
 *    That's not needed for output generation, e.g. dates, ids, etc.
 * 3. Stringifies the top level values of the object
 *    The input parser requires all values to be strings, thus objects cannot be
 *    Passed in directly
 */
export function prepareInputForLLM<
    T extends Record<string, unknown>,
    K extends readonly string[] = never,
>(
    obj: T,
    options?: { additionalKeysToOmit?: K },
): Record<
    keyof OmitRecursively<
        T,
        ((K extends never ? readonly string[] : K) | typeof keysToOmit)[number]
    >,
    string
> {
    const { additionalKeysToOmit } = options ?? {};

    let returnObject = { ...obj };

    for (const key in returnObject) {
        if (
            typeof returnObject[key] === "object" &&
            returnObject[key] !== null &&
            returnObject[key] !== undefined
        ) {
            // @ts-expect-error
            returnObject[key] = removeNullishValues(returnObject[key]);
        }
    }

    // @ts-expect-error
    returnObject = omitKeys(returnObject, [
        ...keysToOmit,
        ...(additionalKeysToOmit ?? []),
    ]);

    // @ts-expect-error
    returnObject = stringifyValues(returnObject);

    // @ts-expect-error
    return returnObject;
}

export function stringifyValues<T extends Record<string, unknown>>(
    obj: T,
): Record<string, unknown> {
    return Object.fromEntries(
        Object.entries(obj).map(([key, value]) => {
            if (typeof value === "object" && value !== null) {
                return [key, JSON.stringify(value)];
            } else if (
                typeof value === "object" &&
                (value === null || value === undefined)
            ) {
                return [key, "<No information provided>"];
            }
            return [key, value];
        }),
    );
}

export function removeNullishValues<
    T extends Record<string, unknown> | unknown[],
>(obj: T): Partial<T> {
    // @ts-expect-error
    const cleanedObj: Partial<T> = Array.isArray(obj) ? [] : {};

    if (Array.isArray(obj)) {
        // Handle the case where the input is an array
        for (const item of obj) {
            if (item && typeof item === "object") {
                const cleanedItem = removeNullishValues(
                    item as Record<string, unknown>,
                );
                if (Object.keys(cleanedItem).length > 0) {
                    // @ts-expect-error
                    cleanedObj.push(cleanedItem);
                }
            } else if (item !== null && item !== undefined && item !== "") {
                // @ts-expect-error
                cleanedObj.push(item);
            }
        }
    } else {
        for (const key in obj) {
            const value = obj[key];

            if (value !== null && value !== undefined && value !== "") {
                if (Array.isArray(value)) {
                    // Recursively remove nullish values from arrays
                    const cleanedArray = value
                        .map((item) => {
                            if (item && typeof item === "object") {
                                return removeNullishValues(
                                    item as Record<string, unknown>,
                                );
                            }
                            return item;
                        })
                        .filter(
                            (item) =>
                                item !== null &&
                                item !== undefined &&
                                item !== "",
                        );

                    if (cleanedArray.length > 0) {
                        // @ts-expect-error
                        cleanedObj[key] = cleanedArray;
                    }
                } else if (typeof value === "object") {
                    // Recursively remove nullish values from objects
                    const cleanedValue = removeNullishValues(
                        value as Record<string, unknown>,
                    );
                    if (Object.keys(cleanedValue).length > 0) {
                        // @ts-expect-error
                        cleanedObj[key] = cleanedValue;
                    }
                } else {
                    cleanedObj[key] = value;
                }
            }
        }
    }

    return cleanedObj;
}

// These are all keys that are not needed in LLM calls
export const keysToOmit = [
    "id",
    "_id",
    "apollo_id",
    "apolloId",
    "key",
    "startDate",
    "endDate",
    "start_date",
    "end_date",
    "createdAt",
    "updatedAt",
    "deletedAt",
    "created_at",
    "updated_at",
    "deleted_at",
    "organizationId",
    "organization_id",
    "twitter_url",
    "facebook_url",
    "github_url",
    "phone",
    "phone_number",
    "phone_numbers",
    "revealed_for_current_team",
    "show_intent",
    "is_likely_to_engage",
    "account_id",
    "workspace_id",
    "workspaceId",
] as const;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type OmitDistributive<T, K extends PropertyKey> = T extends any
    ? T extends object
        ? Id<OmitRecursively<T, K>>
        : T
    : never;
type Id<T> = {} & { [P in keyof T]: T[P] }; // Cosmetic use only makes the tooltips expad the type can be removed
type OmitRecursively<T, K extends PropertyKey> = Omit<
    { [P in keyof T]: OmitDistributive<T[P], K> },
    K
>;

export function omitKeys<
    T extends Record<string, unknown>,
    K extends readonly string[],
>(obj: T, keys: K): OmitRecursively<T, K[number]> {
    return (
        obj !== Object(obj)
            ? obj
            : Array.isArray(obj)
              ? obj.map((item) => omitKeys(item, keys))
              : Object.keys(obj)
                    .filter((k) => !keys.includes(k))
                    .reduce(
                        (acc, x) =>
                            // @ts-expect-error
                            Object.assign(acc, { [x]: omitKeys(obj[x], keys) }),
                        {},
                    )
    ) as OmitRecursively<T, K[number]>;
}

export function areLinkedInUrlsMatching(urlA: string, urlB: string) {
    const fullUrlA = new URL(urlA);
    const fullUrlB = new URL(urlB);
    const areLinkedInUrlsMatching =
        fullUrlA.pathname.includes(fullUrlB.pathname) ||
        fullUrlB.pathname.includes(fullUrlA.pathname) ||
        urlA === urlB;

    return areLinkedInUrlsMatching;
}

export type RequiredProperty<T, K extends keyof T> = T & { [P in K]-?: T[P] };
