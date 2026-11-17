"use client";

export const handleWorkspaceChanged = () => {
    if (typeof window === "undefined") {
        return {
            encodedKey: null,
            decodedValue: null,
            encodedNoValue: null,
            encodedYesValue: null,
            isChanged: false,
        };
    }

    const encodedKey = btoa("isWorkspaceChanged");
    const encodedValue = window.localStorage.getItem(encodedKey);

    let decodedValue: string | null = null;
    if (encodedValue !== null) {
        decodedValue = atob(encodedValue);
    }

    const encodedNoValue = btoa("no");
    const encodedYesValue = btoa("yes");

    let isChanged = false;
    if (decodedValue === "yes") {
        isChanged = true;
    }

    return {
        encodedKey,
        decodedValue,
        encodedNoValue,
        encodedYesValue,
        isChanged,
    };
};
