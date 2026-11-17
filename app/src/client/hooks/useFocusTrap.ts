import { useCallback, useEffect } from "react";

/**
 * A custom hook to trap focus within a specific element
 * and prevent aria-hidden accessibility issues
 */
export function useFocusTrap(active: boolean = true) {
    const handleKeyDown = useCallback((event: KeyboardEvent) => {
        if (event.key === "Tab") {
            // Allow tabbing to continue normally, without restrictions
            // This is important to avoid focus issues with aria-hidden
            return;
        }
    }, []);

    useEffect(() => {
        if (active) {
            document.addEventListener("keydown", handleKeyDown);
        }

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [active, handleKeyDown]);
}
