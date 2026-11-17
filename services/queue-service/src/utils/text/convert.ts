export function trimTrailingSlash(url: string): string {
    return url.replace(/\/$/g, "").trim();
}

export function toName({
    name,
    first_name,
    last_name,
}: {
    name?: string | null;
    first_name?: string | null;
    last_name?: string | null;
} = {}) {
    if (typeof name === "string" && name.trim() !== "") {
        return name;
    }

    const haveFirst =
        typeof first_name === "string" && first_name.trim() !== "";
    const haveLast = typeof last_name === "string" && last_name.trim() !== "";

    if (haveFirst && haveLast) {
        return `${first_name} ${last_name}`;
    } else if (haveFirst) {
        return first_name;
    }

    return "";
}
