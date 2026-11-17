"use client";

import * as React from "react";
import log from "../utils/log";

export function useCopyToClipboard({
    timeout = 2000,
    onCopy,
}: {
    timeout?: number;
    onCopy?: () => void;
} = {}) {
    const [isCopied, setIsCopied] = React.useState(false);

    const copyToClipboard = (value: string) => {
        if (
            typeof window === "undefined" ||
            !navigator.clipboard.writeText ||
            !value
        ) {
            return;
        }

        navigator.clipboard.writeText(value).then(
            () => {
                setIsCopied(true);

                if (onCopy) {
                    onCopy();
                }

                setTimeout(() => {
                    setIsCopied(false);
                }, timeout);
            },
            (error) => log.error("Error copying to clipboard", { error }),
        );
    };

    return { isCopied, copyToClipboard };
}
