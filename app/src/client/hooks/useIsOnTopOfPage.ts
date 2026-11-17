"use client";

import { useEffect, useState } from "react";

export const useIsOnTopOfPage = () => {
    const [isOnTopOfPage, setIsOnTopOfPage] = useState(
        !(typeof window !== "undefined" && window.scrollY !== 0),
    );

    useEffect(() => {
        const scrollFunction = () => {
            setIsOnTopOfPage(() => window.scrollY === 0);
        };
        window.addEventListener("scroll", scrollFunction);

        return () => {
            window.removeEventListener("scroll", scrollFunction);
        };
    }, []);

    return isOnTopOfPage;
};
