export function toName({
    name,
    first_name,
    last_name,
}: {
    name?: string | null;
    first_name?: string | null;
    last_name?: string | null;
} = {}) {
    if (typeof name === "string") {
        return name;
    }

    const haveFirst = typeof first_name === "string";
    const haveLast = typeof last_name === "string";

    if (haveFirst && haveLast) {
        return `${first_name} ${last_name}`;
    } else if (haveFirst) {
        return first_name;
    }

    return "";
}

export function toLocation({
    state,
    country,
}: {
    state?: string | null;
    country?: string | null;
}) {
    const isInUnitedStates =
        country?.toLowerCase() === "united states" ||
        country?.toLowerCase() === "usa";
    if (isInUnitedStates && state) {
        return `${country}, ${state}`;
    }

    return country || "-";
}
