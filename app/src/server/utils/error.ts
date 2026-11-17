export const getErrorMessage = (e: unknown): string => {
    const message =
        typeof e === "object" &&
        e !== null &&
        "message" in e &&
        typeof e.message === "string"
            ? e.message
            : "An error occurred";

    return message;
};
