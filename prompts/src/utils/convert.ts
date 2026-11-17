export function removeNullishValues<T extends Record<string, unknown>>(
    obj: T,
): Partial<T> {
    const cleanedObj: Partial<T> = {};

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
                            item !== null && item !== undefined && item !== "",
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

    return cleanedObj;
}
