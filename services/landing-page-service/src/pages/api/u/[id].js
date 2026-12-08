import axios from "axios";

// URL validation function to prevent SSRF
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

        // Add domain whitelist - only allow your own domain
        const allowedDomains = ["reachpilot.ai"];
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

// Validate and sanitize the ID parameter
function validateId(id) {
    if (!id || typeof id !== "string") {
        return false;
    }
    // Allow only alphanumeric characters and hyphens, reasonable length
    const isValid = /^[a-zA-Z0-9-]{1,50}$/.test(id);
    return isValid;
}

// Validate email format
function validateEmail(email) {
    if (!email || typeof email !== "string") {
        return false;
    }
    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email) && email.length <= 254;
}

export default function handler(req, res) {
    const { id } = req.query;
    const { email } = req.body;

    // Validate inputs
    if (!validateId(id)) {
        console.error("Invalid ID parameter:", id);
        return res.status(400).send("Invalid ID parameter");
    }

    if (!validateEmail(email)) {
        console.error("Invalid email parameter:", email);
        return res.status(400).send("Invalid email parameter");
    }

    // Validate base URL to prevent SSRF
    const baseUrl = process.env.REACHPILOT_APP_URL;
    if (!baseUrl || !validateUrl(baseUrl)) {
        console.error(
            "Invalid or missing REACHPILOT_APP_URL environment variable",
        );
        return res.status(500).send("Server configuration error");
    }

    try {
        axios.post(`${baseUrl}/api/campaigns/${id}/unsubscribe`, {
            email,
        });

        res.status(200).send();
    } catch (error) {
        console.error("Error processing unsubscribe request:", error);
        res.status(500).send("Internal server error");
    }
}
