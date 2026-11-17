import { useState, useEffect } from "react";
import { hasContactedSales } from "@/client/services/api/contact-sales";

export function useContactSalesStatus() {
    const [hasContacted, setHasContacted] = useState(false);

    // Check localStorage on mount
    useEffect(() => {
        setHasContacted(hasContactedSales());
    }, []);

    const markAsContacted = () => {
        if (typeof window !== "undefined") {
            localStorage.setItem("hasContactedSales", "true");
            setHasContacted(true);
        }
    };

    return { hasContacted, markAsContacted };
}
