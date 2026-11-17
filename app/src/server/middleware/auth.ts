import { NextRequest, NextResponse } from "next/server";
import config from "@/server/config";
import logger from "@/server/utils/log";

const API_KEY_HEADER = "x-api-key";

export async function verifyApiKey(request: NextRequest) {
    try {
        const apiKey = request.headers.get(API_KEY_HEADER);

        if (!apiKey) {
            return NextResponse.json(
                { error: "API key is required" },
                { status: 401 },
            );
        }

        // Get the API key from config
        const validApiKey = config.nextAuth?.SERVER_API_KEY;

        if (!validApiKey) {
            logger.error("SERVER_API_KEY not configured in server config");
            return NextResponse.json(
                { error: "Server configuration error" },
                { status: 500 },
            );
        }

        if (apiKey !== validApiKey) {
            return NextResponse.json(
                { error: "Invalid API key" },
                { status: 401 },
            );
        }

        // API key is valid, continue
        return null;
    } catch (error) {
        logger.error("Error verifying API key:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 },
        );
    }
}
