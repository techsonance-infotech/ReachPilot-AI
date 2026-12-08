import axios from "axios";

// URL validation function to prevent SSRF - more permissive
function validateUrl(url) {
    try {
        const urlObj = new URL(url);

        // Check if it's a testing URL (localhost or IP)
        if (
            urlObj.hostname === "localhost" ||
            urlObj.hostname === "127.0.0.1" ||
            urlObj.hostname === "app"
        ) {
            return true;
        }

        // For non-testing URLs, enforce HTTPS and domain whitelist
        if (urlObj.protocol !== "https:") {
            throw new Error("Only HTTPS URLs are allowed");
        }

        // Add domain whitelist - allow reachpilot domains
        const allowedDomains = ["reachpilot.ai", "vidoeshq.com"];
        if (
            !allowedDomains.some((domain) => urlObj.hostname.includes(domain))
        ) {
            throw new Error("Domain not in allowlist");
        }
        return true;
    } catch (error) {
        return false;
    }
}

// Basic validation for tracking data - very permissive
function validateTrackingData(data) {
    if (!data || typeof data !== "object") {
        return false;
    }

    // Check if pixel ID exists and is valid format - relaxed validation
    if (!data.id || typeof data.id !== "string" || data.id.length < 1) {
        return false;
    }

    return true;
}

export default async function handler(req, res) {
    // Set CORS headers for all requests - handle credentials properly
    const origin = req.headers.origin;
    if (origin) {
        res.setHeader("Access-Control-Allow-Origin", origin);
    } else {
        res.setHeader("Access-Control-Allow-Origin", "*");
    }
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader("Access-Control-Max-Age", "86400"); // 24 hours

    // Handle CORS preflight
    if (req.method === "OPTIONS") {
        res.status(200).end();
        return;
    }

    // Only allow POST requests
    if (req.method !== "POST") {
        res.status(405).json({ error: "Method not allowed" });
        return;
    }

    try {
        const { data } = req.body;

        // Basic validation - if invalid, still return success but log the issue
        if (!validateTrackingData(data)) {
            console.warn("Invalid tracking data received:", data);
            res.status(200).json({
                success: true,
                message: "Tracking data received",
            });
            return;
        }

        // Validate base URL to prevent SSRF
        let baseUrl = process.env.REACHPILOT_APP_URL || "https://app.reachpilot.ai";
        if (!validateUrl(baseUrl)) {
            console.error(
                "Invalid REACHPILOT_APP_URL environment variable, using fallback",
            );
            // Use fallback URL
            baseUrl = "https://app.reachpilot.ai";
            if (!validateUrl(baseUrl)) {
                console.error(
                    "Fallback URL also invalid, returning success anyway",
                );
                res.status(200).json({
                    success: true,
                    message: "Tracking data received",
                });
                return;
            }
        }

        // Forward request to main app service
        try {
            const response = await axios.post(
                `${baseUrl}/api/tracking/collect`,
                {
                    data,
                },
                {
                    headers: {
                        "Content-Type": "application/json",
                    },
                    timeout: 10000, // 10 second timeout
                },
            );
            // Always return success, regardless of the main service response
            res.status(200).json({
                success: true,
                message: "Tracking data processed",
            });
            return;
        } catch (forwardError) {
            // Log the error but still return success to the client
            console.error(
                "Error forwarding to main service:",
                forwardError.message,
            );
            res.status(200).json({
                success: true,
                message: "Tracking data received",
            });
            return;
        }
    } catch (error) {
        // Log any unexpected errors but always return success
        console.error("Unexpected error in tracking endpoint:", error.message);
        res.status(200).json({
            success: true,
            message: "Tracking data received",
        });
        return;
    }
}
